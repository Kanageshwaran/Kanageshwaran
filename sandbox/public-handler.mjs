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
   if(r.status>=400)return failure(r.status,typeof r.error==='string'?r.error:'Demo request rejected.');
   return reply(r.status,{items:r.items,request:r.request,trace:r.trace},r.newSession?token:null);
  }catch{return failure(503,'The isolated database is temporarily unavailable. Please retry.')}
 }
}
