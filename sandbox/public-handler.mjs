import {createHash,createHmac,randomBytes} from 'node:crypto';
import {isIP} from 'node:net';
const PREFIX='/api/portfolio-lab', COOKIE='__Host-portfolio_lab', MAX_BODY=2048;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN=/^[0-9a-f]{64}$/;
const hash=t=>createHash('sha256').update(t).digest('hex');
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store, private','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','content-security-policy':"default-src 'none'"};
function reply(status,data,token){const h=new Headers(headers);if(token)h.set('set-cookie',COOKIE+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=1800');if(status===429)h.set('retry-after','60');return new Response(JSON.stringify(data),{status,headers:h})}
function failure(status,error){return reply(status,{error,trace:{steps:['interface','validate'],message:status===503?'Operation not confirmed; refresh the session before retrying.':'The request was rejected.'}})}
async function boundedJson(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))return [415,null];if(Number(req.headers.get('content-length')||0)>MAX_BODY)return [413,null];if(!req.body)return [400,null];const reader=req.body.getReader();let len=0;const chunks=[];try{while(true){const {value,done}=await reader.read();if(done)break;len+=value.length;if(len>MAX_BODY){await reader.cancel();return [413,null]}chunks.push(value)}const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));return body&&typeof body==='object'&&!Array.isArray(body)?[200,body]:[400,null]}catch{return [400,null]}}
const exact=(body,keys)=>Object.keys(body).length===keys.length&&keys.every(k=>Object.hasOwn(body,k));
// The browser only needs the public fictional DTO, never arbitrary database payloads.
const ITEM_NAMES={mic:'Wireless microphone',camera:'Demo camera',tripod:'Tripod'};
const STOCK_LIMIT={mic:4,camera:2,tripod:0};
const TRACE_STEPS=['interface','validate','store','respond'];
const TRACE_MESSAGES=new Set([
 'Read your isolated PostgreSQL records.',
 'Validated input and inserted a pending PostgreSQL request. Stock unchanged.',
 'Approved the request and decreased stock within one PostgreSQL transaction.',
 'Reset only your isolated session.'
]);
const PUBLIC_ERRORS=new Set([
 'Invalid operation.','Daily demo limit reached. Try tomorrow.','Demo is busy. Try again shortly.',
 'Too many demo requests. Try again in a minute.','Start or retry the sandbox first.',
 'All demo sessions are in use. Try again shortly.','Session request limit reached.',
 'Choose an item and a whole quantity from 1 to 8.','Approve or reset the pending request first.',
 'Not enough equipment available.','Request not found in this session.',
 'Request already approved.','Available stock changed.'
]);
function publicResult(r,action){
 if(typeof r.newSession!=='boolean'||(r.newSession&&action!=='state')||!Array.isArray(r.items)||r.items.length!==3)throw Error('Invalid public result');
 const seen=new Set();
 const items=r.items.map(i=>{
  if(!i||!Object.hasOwn(ITEM_NAMES,i.id)||seen.has(i.id)||i.name!==ITEM_NAMES[i.id]||!Number.isInteger(i.available)||i.available<0||i.available>STOCK_LIMIT[i.id])throw Error('Invalid fictional stock');
  seen.add(i.id);return {id:i.id,name:i.name,available:i.available};
 });
 let request=null;
 if(r.request!==null){
  const q=r.request;
  if(!q||typeof q.id!=='string'||!UUID.test(q.id)||!Object.hasOwn(ITEM_NAMES,q.itemId)||q.item!==ITEM_NAMES[q.itemId]||!Number.isInteger(q.quantity)||q.quantity<1||q.quantity>8||!['PENDING','APPROVED'].includes(q.status))throw Error('Invalid fictional request');
  request={id:q.id,itemId:q.itemId,item:q.item,quantity:q.quantity,status:q.status};
 }
 const t=r.trace;
 if(!t||!Array.isArray(t.steps)||t.steps.length!==TRACE_STEPS.length||!TRACE_STEPS.every((v,i)=>t.steps[i]===v)||!TRACE_MESSAGES.has(t.message))throw Error('Invalid trace');
 return {items,request,trace:{steps:[...t.steps],message:t.message}};
}
export function makePublicHandler({execute,origins,ipSecret,enabled=true,clientIp=req=>req.headers.get('x-forwarded-for')}) {
 return async req=>{
  if(!enabled||!execute||!ipSecret||ipSecret.length<32)return failure(503,'The public sandbox is not configured.');
  if(req.method!=='POST')return failure(405,'Method not allowed.');
  const url=new URL(req.url),origin=req.headers.get('origin');
  if(url.pathname!==PREFIX||url.search)return failure(404,'Not found.');
  if(url.protocol!=='https:'||origin!==url.origin||!origins.includes(origin)||req.headers.get('sec-fetch-site')==='cross-site')return failure(403,'Origin not permitted.');
  const ip=clientIp(req);
  if(!ip||!isIP(ip))return failure(403,'A trusted client address is required.');
  const [code,body]=await boundedJson(req);
  if(code!==200)return failure(code,code===413?'Request body too large.':code===415?'Expected application/json.':'Invalid JSON.');
  const action=body.action;
  if(!['state','request','approve','reset'].includes(action))return failure(400,'Unknown operation.');
  if(action==='request'){
    if(!exact(body,['action','itemId','quantity'])||!['mic','camera','tripod'].includes(body.itemId)||!Number.isInteger(body.quantity)||body.quantity<1||body.quantity>8)return failure(400,'Choose an item and a whole quantity from 1 to 8.');
  }else if(action==='approve'){
    if(!exact(body,['action','requestId'])||typeof body.requestId!=='string'||!UUID.test(body.requestId))return failure(400,'Invalid request identifier.');
  }else if(!exact(body,['action']))return failure(400,'Unexpected request fields.');
  const cookies=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));
  const claimed=cookies.length===1?cookies[0].slice(COOKIE.length+1):'';
  if(action!=='state'&&!TOKEN.test(claimed))return failure(401,'Start the sandbox first.');
  const token=randomBytes(32).toString('hex');
  const ipHash=createHmac('sha256',ipSecret).update(new Date().toISOString().slice(0,10)+'|'+ip).digest('hex');
  try{
   const r=await execute([TOKEN.test(claimed)?hash(claimed):null,hash(token),ipHash,action,body.itemId??null,body.quantity??null,body.requestId??null]);
   if(!r||!Number.isInteger(r.status)||![200,201,400,401,404,409,429].includes(r.status))throw Error('Unexpected database response');
   if(r.status>=400)return failure(r.status,PUBLIC_ERRORS.has(r.error)?r.error:'Demo request rejected.');
   return reply(r.status,publicResult(r,action),r.newSession?token:null);
  }catch{return failure(503,'The isolated database is temporarily unavailable. Please retry.')}
 }
}
