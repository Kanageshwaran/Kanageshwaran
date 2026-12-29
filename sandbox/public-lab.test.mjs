import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {makePublicHandler} from './public-handler.mjs';
const origin='https://preview.example.test';
const ip='203.0.113.4';
const sql=await readFile(new URL('./public-lab.sql',import.meta.url),'utf8');
async function fixture(){
 const db=new PGlite();await db.exec('create role portfolio_lab_runtime nologin;');await db.exec(sql.replace("current_database() <> 'portfolio_lab'","current_database() <> 'postgres'"));
 await db.exec('set role portfolio_lab_runtime;');
 const execute=async p=>(await db.query('select portfolio_lab.perform($1::text,$2::text,$3::text,$4::text,$5::text,$6::int,$7::uuid) as result',p)).rows[0].result;
 const handler=makePublicHandler({execute,origins:[origin],ipSecret:'a'.repeat(64)});
 const call=async(body,cookie='',extra={})=>{
  const res=await handler(new Request(origin+'/api/portfolio-lab',{method:'POST',headers:{'content-type':'application/json','origin':origin,'x-forwarded-for':ip,cookie,...extra},body:JSON.stringify(body)}));
  return {status:res.status,cookie:res.headers.get('set-cookie')?.split(';')[0]??'',headers:res.headers,data:await res.json()};
 };
 return {db,handler,call};
}
test('migration refuses the wrong database',async()=>{ const db=new PGlite();try{await assert.rejects(db.exec(sql),/Refusing migration outside dedicated portfolio_lab database/)}finally{await db.close()} });
test('actual PostgreSQL role, state, isolation, validation, approval, reset and expiry', async()=>{
 const {db,call}=await fixture();try{
  await assert.rejects(db.query('select * from portfolio_lab.sessions'),/permission denied/);
  const a=await call({action:'state'});assert.equal(a.status,200);assert.match(a.cookie,/^__Host-portfolio_lab=[a-f0-9]{64}$/);assert.match(a.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Strict/);assert.match(a.headers.get('cache-control'),/no-store/);
  assert.equal(a.data.items[0].available,4);assert.equal(a.data.request,null);
  const b=await call({action:'state'});assert.notEqual(a.cookie,b.cookie);
  assert.equal((await call({action:'reset'})).status,401);
  assert.equal((await call({action:'request',itemId:'mic',quantity:0},a.cookie)).status,400);
  assert.equal((await call({action:'request',itemId:'tripod',quantity:1},a.cookie)).status,409);
  const r=await call({action:'request',itemId:'mic',quantity:1},a.cookie);assert.equal(r.status,201);assert.equal(r.data.items[0].available,4);
  assert.equal((await call({action:'approve',requestId:r.data.request.id},b.cookie)).status,404);
  const results=await Promise.all([call({action:'approve',requestId:r.data.request.id},a.cookie),call({action:'approve',requestId:r.data.request.id},a.cookie)]);
  assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);assert.equal(results.find(x=>x.status===200).data.items[0].available,3);
  assert.equal((await call({action:'state'},b.cookie)).data.items[0].available,4);
  assert.equal((await call({action:'reset'},a.cookie)).data.items[0].available,4);
  assert.equal((await call({action:'state'},a.cookie,{'origin':'https://evil.invalid'})).status,403);
  assert.equal((await call({action:'state'},a.cookie,{'x-forwarded-for':'evil,203.0.113.4'})).status,403);
  assert.equal((await call({action:'state',extra:'x'.repeat(3000)},a.cookie)).status,413);
  assert.equal((await call({action:'state'},a.cookie,{'content-type':'text/plain'})).status,415);
  await db.exec('reset role; update portfolio_lab.sessions set expires=now()-interval \'1 minute\'; set role portfolio_lab_runtime;');
  assert.equal((await call({action:'reset'},a.cookie)).status,401);
  const c=await call({action:'state'},a.cookie);assert.equal(c.status,200);assert.notEqual(c.cookie,a.cookie);
 }finally{await db.close()}
});
test('persistent rate cap and missing configuration fail closed',async()=>{
 const {db,call}=await fixture();try{
  let session=await call({action:'state'});assert.equal(session.status,200);
  for(let i=0;i<19;i++)assert.equal((await call({action:'state'},session.cookie)).status,200);
  assert.equal((await call({action:'state'},session.cookie)).status,429);
  await db.exec("reset role; insert into portfolio_lab.buckets values ('global-day',date_trunc('day',statement_timestamp()),3000) on conflict(key,period) do update set calls=3000; set role portfolio_lab_runtime;");
  assert.equal((await call({action:'state'},'',{'x-forwarded-for':'203.0.113.5'})).status,429);
  const r=await makePublicHandler({enabled:false})(new Request(origin+'/api/portfolio-lab'));assert.equal(r.status,503);
 }finally{await db.close()}
});

test('admission guard rejects malformed, cross-site and unauthorized requests before executing the database',async()=>{
 let calls=0;
 const handler=makePublicHandler({execute:async()=>{calls++;throw Error('must not execute')},origins:[origin],ipSecret:'a'.repeat(64)});
 const valid={'content-type':'application/json',origin,'x-forwarded-for':ip};
 const request=(body,headers={},method='POST',path='/api/portfolio-lab')=>handler(new Request(origin+path,{method,headers:{...valid,...headers},...(method==='POST'?{body}: {})}));
 for(const [body,headers,status] of [
  ['{',{},400],['[]',{},400],['{"action":"state","role":"admin"}',{},400],
  ['{"action":"request","itemId":"mic","quantity":"1"}',{},400],
  ['{"action":"approve","requestId":"not-a-uuid"}',{},400],
  ['{"action":"state"}',{'sec-fetch-site':'cross-site'},403],
  ['{"action":"state"}',{'origin':'null'},403],
  ['{"action":"reset"}',{cookie:'__Host-portfolio_lab='+'a'.repeat(64)+'; __Host-portfolio_lab='+'b'.repeat(64)},401],
 ]) assert.equal((await request(body,headers)).status,status);
 assert.equal((await request(undefined,{},'GET')).status,405);
 assert.equal((await request('{"action":"state"}',{},'POST','/api/portfolio-lab?extra=1')).status,404);
 assert.equal(calls,0);
});
test('public response contract blocks unexpected database content and strips extra fields',async()=>{
 const item=(id,name,available)=>({id,name,available,internal:'NEVER_RETURN'});
 const good={status:200,newSession:true,items:[item('mic','Wireless microphone',4),item('camera','Demo camera',2),item('tripod','Tripod',0)],request:null,trace:{steps:['interface','validate','store','respond'],message:'Read your isolated PostgreSQL records.',internal:'NEVER_RETURN'},internal:'NEVER_RETURN'};
 let value=good;
 const handler=makePublicHandler({execute:async()=>value,origins:[origin],ipSecret:'a'.repeat(64)});
 const call=()=>handler(new Request(origin+'/api/portfolio-lab',{method:'POST',headers:{'content-type':'application/json',origin,'x-forwarded-for':ip},body:'{"action":"state"}'}));
 let r=await call();assert.equal(r.status,200);assert.doesNotMatch(await r.text(),/NEVER_RETURN/);
 value={...good,items:[...good.items.slice(0,2),item('tripod','unexpected private data',0)]};
 r=await call();assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/unexpected private data/);
 value={status:400,error:'private database details'};r=await call();assert.equal(r.status,400);assert.doesNotMatch(await r.text(),/private database details/);
});
