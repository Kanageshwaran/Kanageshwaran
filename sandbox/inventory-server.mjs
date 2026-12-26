/** Local-only isolated engineering exhibit. No Supabase credentials or external calls. */
import {createServer} from 'node:http';
import {randomBytes,randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {pathToFileURL} from 'node:url';

const PREFIX='/api/portfolio-lab', COOKIE='portfolio_lab_session';
const SEED=[['mic','Wireless microphone',4],['camera','Demo camera',2],['tripod','Tripod',0]];
const TTL=30*60_000, MAX_SESSIONS=80, MAX_BODY=2048, LIMIT=100;
class HttpError extends Error { constructor(status,message,steps=[]){super(message);this.status=status;this.steps=steps;} }
const cookieValue=(header='')=>header.split(';').map(s=>s.trim().split('=')).find(([k])=>k===COOKIE)?.[1];
const validToken=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
async function readJson(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??''))throw new HttpError(415,'Expected application/json.');
 if(Number(req.headers['content-length']??0)>MAX_BODY)throw new HttpError(413,'Request body too large.');
 let body='',size=0;
 for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY)throw new HttpError(413,'Request body too large.');body+=chunk.toString('utf8')}
 let value;try{value=JSON.parse(body)}catch{throw new HttpError(400,'Invalid JSON.',['interface','validate'])}
 if(!value||typeof value!=='object'||Array.isArray(value))throw new HttpError(400,'Expected an object.',['interface','validate']);
 return value;
}
export function createInventoryServer({allowedOrigins=['http://localhost:5173','http://127.0.0.1:5173'],clock=()=>Date.now(),maxSessions=MAX_SESSIONS}={}){
 const db=new DatabaseSync(':memory:');
 db.exec(`
 PRAGMA foreign_keys=ON;
 CREATE TABLE session(id TEXT PRIMARY KEY, expires INTEGER NOT NULL, window_start INTEGER NOT NULL, calls INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE item(session_id TEXT REFERENCES session(id) ON DELETE CASCADE, id TEXT NOT NULL, name TEXT NOT NULL, available INTEGER NOT NULL CHECK(available>=0), PRIMARY KEY(session_id,id));
 CREATE TABLE request(session_id TEXT PRIMARY KEY REFERENCES session(id) ON DELETE CASCADE, id TEXT NOT NULL UNIQUE, item_id TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 8), status TEXT NOT NULL CHECK(status IN ('PENDING','APPROVED')), FOREIGN KEY(session_id,item_id) REFERENCES item(session_id,id));
 `);
 const sql=(text)=>db.prepare(text);
 const removeExpired=sql('DELETE FROM session WHERE expires<=?'),sessionBy=sql('SELECT id,expires,window_start,calls FROM session WHERE id=?'),sessionCount=sql('SELECT COUNT(*) AS n FROM session');
 const addSession=sql('INSERT INTO session(id,expires,window_start,calls) VALUES(?,?,?,0)');
 const addItem=sql('INSERT INTO item(session_id,id,name,available) VALUES(?,?,?,?)');
 const items=sql('SELECT id,name,available FROM item WHERE session_id=? ORDER BY CASE id WHEN \'mic\' THEN 1 WHEN \'camera\' THEN 2 ELSE 3 END');
 const itemBy=sql('SELECT id,name,available FROM item WHERE session_id=? AND id=?');
 const current=sql('SELECT r.id,r.item_id AS itemId,i.name AS item,r.quantity,r.status FROM request r JOIN item i ON i.session_id=r.session_id AND i.id=r.item_id WHERE r.session_id=?');
 const store=sql('INSERT INTO request(session_id,id,item_id,quantity,status) VALUES(?,?,?,?,\'PENDING\') ON CONFLICT(session_id) DO UPDATE SET id=excluded.id,item_id=excluded.item_id,quantity=excluded.quantity,status=excluded.status');
 const reserve=sql('UPDATE item SET available=available-? WHERE session_id=? AND id=? AND available>=?');
 const approve=sql("UPDATE request SET status='APPROVED' WHERE session_id=? AND id=? AND status='PENDING'");
 const delReq=sql('DELETE FROM request WHERE session_id=?'), delItems=sql('DELETE FROM item WHERE session_id=?');
 const rate=sql('UPDATE session SET expires=?,window_start=?,calls=? WHERE id=?');
 function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
 function state(sid){return {items:items.all(sid),request:current.get(sid)??null}}
 function seed(sid){for(const [key,label,n] of SEED)addItem.run(sid,key,label,n)}
 function getSession(req,res,allowCreate){const n=clock();removeExpired.run(n);const token=cookieValue(req.headers.cookie);let row=validToken(token)?sessionBy.get(token):undefined;
  if(!row){if(!allowCreate)throw new HttpError(401,'Open the sandbox first.');if(sessionCount.get().n>=maxSessions)throw new HttpError(429,'The local sandbox is full. Try again shortly.');const id=randomBytes(16).toString('hex');transaction(()=>{addSession.run(id,n+TTL,n);seed(id)});row=sessionBy.get(id);res.setHeader('Set-Cookie',COOKIE+'='+id+'; HttpOnly; SameSite=Strict; Path='+PREFIX+'; Max-Age=1800')}
  const newWindow=n-row.window_start>=60_000,w=newWindow?n:row.window_start,c=newWindow?1:row.calls+1;if(c>LIMIT)throw new HttpError(429,'Too many requests. Try again in a minute.');rate.run(n+TTL,w,c,row.id);return row.id
 }
 const allowedHeaderHost=/^(localhost|127\.0\.0\.1)(:\d+)?$/;
 function respond(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'"});res.end(JSON.stringify(payload))}
 const server=createServer(async(req,res)=>{
   try{
    if(!allowedHeaderHost.test(req.headers.host??''))throw new HttpError(403,'Local preview only.');
    const route=new URL(req.url,'http://127.0.0.1').pathname;
    const method=req.method??'GET';
    if(!route.startsWith(PREFIX+'/'))throw new HttpError(404,'Not found.');
    if(!['GET','POST','PATCH'].includes(method))throw new HttpError(405,'Method not allowed.');
    if(method!=='GET'&&!allowedOrigins.includes(req.headers.origin??''))throw new HttpError(403,'Origin not allowed.');
    if(method==='GET'&&req.headers.origin&&!allowedOrigins.includes(req.headers.origin))throw new HttpError(403,'Origin not allowed.');
    if(req.headers['sec-fetch-site']==='cross-site')throw new HttpError(403,'Cross-site requests are not permitted.');
    const sid=getSession(req,res,method==='GET'&&route===PREFIX+'/state');
    if(method==='GET'&&route===PREFIX+'/state')return respond(res,200,{...state(sid),trace:{steps:['interface','validate','store','respond'],message:'Read your isolated SQLite rows.'}});
    if(method==='POST'&&route===PREFIX+'/requests'){
      const body=await readJson(req);
      if(Object.keys(body).some(k=>!['itemId','quantity'].includes(k))||typeof body.itemId!=='string'||!Number.isSafeInteger(body.quantity)||body.quantity<1||body.quantity>8)throw new HttpError(400,'Choose a valid item and a whole quantity from 1 to 8.',['interface','validate']);
      transaction(()=>{const item=itemBy.get(sid,body.itemId);if(!item)throw new HttpError(400,'Unknown item.',['interface','validate']);if(current.get(sid)?.status==='PENDING')throw new HttpError(409,'Approve or reset the pending request first.',['interface','validate']);if(item.available<body.quantity)throw new HttpError(409,'Not enough equipment available.',['interface','validate']);store.run(sid,randomUUID(),body.itemId,body.quantity)});
      return respond(res,201,{...state(sid),trace:{steps:['interface','validate','store','respond'],message:'Validated input and inserted a pending SQLite request. Stock unchanged.'}})
    }
    const match=route.match(/^\/api\/portfolio-lab\/requests\/([0-9a-f-]{36})\/approve$/);
    if(method==='PATCH'&&match){
      const body=await readJson(req);if(Object.keys(body).length)throw new HttpError(400,'Approval expects an empty JSON object.',['interface','validate']);
      transaction(()=>{const r=current.get(sid);if(!r||r.id!==match[1])throw new HttpError(404,'Request not found in this demo session.',['interface','validate']);if(r.status!=='PENDING')throw new HttpError(409,'Request already approved.',['interface','validate']);if(reserve.run(r.quantity,sid,r.itemId,r.quantity).changes!==1)throw new HttpError(409,'Available stock changed.',['interface','validate']);if(approve.run(sid,r.id).changes!==1)throw new Error('Approval transaction guard failed')});
      return respond(res,200,{...state(sid),trace:{steps:['interface','validate','store','respond'],message:'Approved request and updated stock within one SQLite transaction.'}})
    }
    if(method==='POST'&&route===PREFIX+'/reset'){
      const body=await readJson(req);if(Object.keys(body).length)throw new HttpError(400,'Reset expects an empty JSON object.',['interface','validate']);
      transaction(()=>{delReq.run(sid);delItems.run(sid);seed(sid)});return respond(res,200,{...state(sid),trace:{steps:['interface','validate','store','respond'],message:'Reset only your isolated session.'}})
    }
    throw new HttpError(404,'Not found.');
   }catch(e){if(res.headersSent)return res.end();const status=e instanceof HttpError?e.status:500;respond(res,status,{error:e instanceof HttpError?e.message:'The local sandbox encountered an error.',trace:{steps:e instanceof HttpError?e.steps:[],message:'No successful operation was committed.'}})}
 });
 server.on('close',()=>db.close());server.requestTimeout=5000;server.headersTimeout=5000;return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=createInventoryServer();
 server.listen(8792,'127.0.0.1',()=>console.log('Local isolated inventory demo listening on 127.0.0.1:8792'));
}
