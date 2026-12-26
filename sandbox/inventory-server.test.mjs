import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createInventoryServer} from './inventory-server.mjs';
const ALLOWED='http://127.0.0.1:5173',PREFIX='/api/portfolio-lab';
async function withServer(body,options={}){const s=createInventoryServer(options);s.listen(0,'127.0.0.1');await once(s,'listening');const base='http://127.0.0.1:'+s.address().port+PREFIX;try{await body(base)}finally{await new Promise(resolve=>s.close(resolve))}}
async function call(base,route,{method='GET',cookie='',origin=ALLOWED,body,extra={}}={}){const r=await fetch(base+route,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...extra},...(body!==undefined?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0],headers:r.headers}}
const stock=(r,id='mic')=>r.data.items.find(i=>i.id===id).available;
test('isolated sessions: pending insert, atomic approval, duplicate protection and reset',async()=>withServer(async base=>{
 const a=await call(base,'/state'),b=await call(base,'/state');assert.equal(a.status,200);assert.equal(b.status,200);assert.notEqual(a.cookie,b.cookie);assert.equal(stock(a),4);assert.equal(a.headers.get('cache-control'),'no-store');assert.equal(a.headers.get('access-control-allow-origin'),null);
 let r=await call(base,'/requests',{method:'POST',cookie:a.cookie,body:{itemId:'mic',quantity:2}});assert.equal(r.status,201);assert.equal(r.data.request.status,'PENDING');assert.equal(stock(r),4);let id=r.data.request.id;
 assert.equal((await call(base,'/requests/'+id+'/approve',{method:'PATCH',cookie:b.cookie,body:{}})).status,404);
 r=await call(base,'/requests/'+id+'/approve',{method:'PATCH',cookie:a.cookie,body:{}});assert.equal(r.status,200);assert.equal(stock(r),2);assert.equal(r.data.request.status,'APPROVED');
 assert.equal((await call(base,'/requests/'+id+'/approve',{method:'PATCH',cookie:a.cookie,body:{}})).status,409);
 assert.equal(stock(await call(base,'/state',{cookie:b.cookie})),4);
 r=await call(base,'/reset',{method:'POST',cookie:a.cookie,body:{}});assert.equal(stock(r),4);assert.equal(r.data.request,null);
}));
test('validated inputs, unavailable stock, pending conflict, origin and session restrictions',async()=>withServer(async base=>{
 const a=await call(base,'/state'),cookie=a.cookie;
 for(const v of [0,-1,1.5,9,'2',null])assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'mic',quantity:v}})).status,400);
 for(const itemId of ['bogus',"mic' OR 1=1 --"])assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId,quantity:1}})).status,400);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'tripod',quantity:1}})).status,409);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'mic',quantity:1,unknown:true}})).status,400);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,origin:'https://example.com',body:{itemId:'mic',quantity:1}})).status,403);
 assert.equal((await call(base,'/requests',{method:'POST',body:{itemId:'mic',quantity:1}})).status,401);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'mic',quantity:1},extra:{'Sec-Fetch-Site':'cross-site'}})).status,403);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'mic',quantity:1},extra:{'Content-Type':'text/plain'}})).status,415);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'x'.repeat(3000),quantity:1}})).status,413);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'mic',quantity:1}})).status,201);
 assert.equal((await call(base,'/requests',{method:'POST',cookie,body:{itemId:'camera',quantity:1}})).status,409);
 assert.equal(stock(await call(base,'/state',{cookie})),4);
}));
test('bounded sessions, expiry and per-session rate limit',async()=>{let time=1000;await withServer(async base=>{const a=await call(base,'/state');assert.equal(a.status,200);assert.equal((await call(base,'/state')).status,429);for(let i=1;i<100;i++)assert.equal((await call(base,'/state',{cookie:a.cookie})).status,200);assert.equal((await call(base,'/state',{cookie:a.cookie})).status,429);time+=61_000;assert.equal((await call(base,'/state',{cookie:a.cookie})).status,200);time+=31*60_000;assert.equal((await call(base,'/requests',{method:'POST',cookie:a.cookie,body:{itemId:'mic',quantity:1}})).status,401);assert.equal((await call(base,'/state')).status,200);},{clock:()=>time,maxSessions:1})});
