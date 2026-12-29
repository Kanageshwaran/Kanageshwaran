import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sceneGeometry,createArchitectureScene} from './architectureScene.mjs';
test('all four architecture stages produce finite geometry with consistent vertex stride',()=>{
 for(const stage of [0,.5,1,1.5,2,2.5,3]){
  const {triangles,lines}=sceneGeometry(stage);
  assert.ok(triangles.length>300);
  assert.equal(triangles.length%18,0);
  assert.equal(lines.length%12,0);
  assert.ok([...triangles,...lines].every(Number.isFinite));
  for(let i=3;i<triangles.length;i+=6)assert.ok(triangles[i]>=0&&triangles[i]<=1&&triangles[i+1]>=0&&triangles[i+1]<=1&&triangles[i+2]>=0&&triangles[i+2]<=1);
 }
 assert.notDeepEqual(sceneGeometry(0).triangles,sceneGeometry(3).triangles);
});

test('unavailable or blocked WebGL reports the accessible static fallback',()=>{
 for(const canvas of [{getContext:()=>null},{getContext:()=>{throw Error('blocked')}}]){
  let status='';
  assert.equal(createArchitectureScene(canvas,m=>{status=m}),null);
  assert.equal(status,'fallback');
 }
});
