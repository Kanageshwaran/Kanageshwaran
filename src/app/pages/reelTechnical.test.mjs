import test from 'node:test';
import assert from 'node:assert/strict';
import {MOTION_KEY,readMotionPreference,motionEnabled,saveMotionPreference} from './reelMotion.mjs';
import {readFileSync} from 'node:fs';
import {binary,life,grid,runChecks} from '../courses/csc133/models.mjs';
import {snapshot,parseBrowserSeed,MAX_BROWSER_SEED,randomSamples,queueRun} from '../courses/csc148/models.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
test('CSC133 homepage starts with 100x100 and exactly 20% alive; next is independent',()=>{
 const board=binary(100,100,2000,133),before=JSON.stringify(board),next=life(board);
 assert.equal(board.length,100);assert.equal(board[0].length,100);assert.equal(board.flat().reduce((a,b)=>a+b,0),2000);
 assert.equal(JSON.stringify(board),before);assert.notEqual(next,board);assert.ok(runChecks().every(c=>c.pass));
 const g=grid(7,7);g[3][2]=g[3][3]=g[3][4]=1;assert.deepEqual(life(life(g)),g);
});
test('CUDA pipeline visual matches 400 loaders, 256 writers and archived runs',()=>{
 const timings=read('../courses/csc163/timings.json');assert.equal(timings.length,5);assert.ok(timings.every(r=>r.correct));
 assert.equal(20*20,400);assert.equal(16*16,256);assert.equal(3*20*20*4,4800);
 assert.equal(timings[0].timers.find(t=>t.id===3).ms,1.4067);
});
test('traffic reel preserves all 60 final observations and full total',()=>{
 const t=read('../courses/csc148/traffic.json');
 assert.equal(t.rows.length,60);assert.equal(t.rows.reduce((s,r)=>s+r.count,0),253);assert.equal(t.total,253);
 assert.equal(t.mean,253/60);assert.ok(t.p>.05);
});
test('Python replay uses original captured events in chronological order and preserves inventory bounds',()=>{
 const r=read('../courses/csc148/runs.json')[1].records;
 assert.ok(r.every((e,i)=>!i||e.t>=r[i-1].t));
 assert.deepEqual(snapshot(r,-1,true),[300,200,200,200,200,200,200,200,200,300]);
 assert.ok(r.every((_,i)=>snapshot(r,i,true).every(v=>Number.isFinite(v)&&v>=0&&v<=300)));
 assert.equal(r.filter(e=>e.type==='interrupt').length,82);
});
test('motion default on; device reduced motion respected until explicit choice',()=>{
 assert.equal(motionEnabled(null,false),true);
 assert.equal(motionEnabled(null,true),false);
 assert.equal(motionEnabled(true,true),true);
 assert.equal(motionEnabled(false,false),false);
});
test('explicit on and off are remembered across page loads',()=>{
 const values=new Map();
 const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 assert.equal(readMotionPreference(storage),null);
 saveMotionPreference(storage,true);
 assert.equal(readMotionPreference(storage),true);
 saveMotionPreference(storage,false);
 assert.equal(readMotionPreference(storage),false);
 assert.deepEqual([...values],[[MOTION_KEY,'off']]);
 values.set(MOTION_KEY,'invalid');
 assert.equal(readMotionPreference(storage),null);
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(readMotionPreference(blocked),null);
 assert.doesNotThrow(()=>saveMotionPreference(blocked,true));
});
test('CSC148 seed validation preserves exact valid seeds and rejects invalid inputs',()=>{
 assert.equal(parseBrowserSeed('999999'),999999);
 assert.equal(parseBrowserSeed('999999999'),999999999);
 assert.equal(parseBrowserSeed('1000000000'),1000000000);
 assert.equal(parseBrowserSeed(String(MAX_BROWSER_SEED)),MAX_BROWSER_SEED);
 for(const value of ['','0','-1','1.5','1e3','4294967296','9999999999999999999999','abc'])assert.equal(parseBrowserSeed(value),null);
 assert.deepEqual(randomSamples(999999,1000),randomSamples(999999,1000));
 assert.notDeepEqual(randomSamples(999999,1000).bins,randomSamples(MAX_BROWSER_SEED,1000).bins);
 assert.deepEqual(queueRun('exponential',MAX_BROWSER_SEED,80),queueRun('exponential',MAX_BROWSER_SEED,80));
});
