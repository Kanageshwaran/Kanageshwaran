'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');
const path=require('node:path');
const fs=require('node:fs');
const gallery=require('../src/app/courses/csc193a/originals/hw7/ajaxpets-solution/ajaxpets/server.cjs');
const exercise=require('../src/app/courses/csc193a/originals/hw8/app.js');

async function withServer(app,callback){
  // Only the reviewed, hardened app runs on an ephemeral loopback port.
  // No visitor data or production service is used.
  const server=app.listen(0,'127.0.0.1');
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port;
  try{return await callback(url);}
  finally{const closed=once(server,'close');server.close();server.closeAllConnections();await closed;}
}

test('gallery serves only intended client files and fixed existing pet images',async()=>{
  await withServer(gallery.createApp(),async base=>{
    for(const file of ['/','/ajaxpets.html','/ajaxpets.css','/ajaxpets.js']){
      const response=await fetch(base+file);
      assert.equal(response.status,200,file);
      assert.ok((await response.text()).length>0);
    }
    for(const [animal,count] of [['puppy',57],['kitty',13]]){
      const response=await fetch(base+'/api/pets?animal='+animal);
      assert.equal(response.status,200);
      const images=await response.json();
      assert.equal(images.length,count);
      assert.equal(new Set(images).size,count);
      for(const image of images){
        assert.match(image,/^\/images\/(puppy|kitty)\d{1,2}\.jpg$/);
        const filename=path.join(__dirname,'../src/app/courses/csc193a/assets/pets',path.basename(image));
        assert.ok(fs.statSync(filename).isFile());
      }
      const imageResponse=await fetch(base+images[0]);
      assert.equal(imageResponse.status,200);
      assert.match(imageResponse.headers.get('content-type'),/^image\/jpeg/);
      assert.ok((await imageResponse.arrayBuffer()).byteLength>0);
    }
    for(const q of ['animal=bird','animal=puppy&animal=kitty','']){
      const response=await fetch(base+'/api/pets?'+q);
      assert.equal(response.status,400);
      assert.ok((await response.json()).error);
    }
  });
});

test('gallery denies source, manifests, dotfiles, unlisted assets and traversal paths',async()=>{
  await withServer(gallery.createApp(),async base=>{
    const denied=['/server.cjs','/package.json','/package-lock.json','/.env','/.git/config','/images/server.cjs','/images/unknown.jpg','/images/%2e%2e%2fserver.cjs','/%2e%2e%2fpackage.json','/images/puppy01.jpg/extra','/images/%2e%2e%5cpackage.json','/node_modules/express/package.json'];
    for(const file of denied){
      const response=await fetch(base+file);
      assert.ok([400,404].includes(response.status),file+' '+response.status);
      const body=await response.text();
      assert.doesNotMatch(body,/express-rate-limit|require\("express"\)|"dependencies"\s*:/,file);
    }
  });
});

test('global local rate limit rejects repeated requests, ignores forged forwarded IP and recovers',async()=>{
  await withServer(gallery.createApp({limit:3,windowMs:1000}),async base=>{
    for(const route of ['/','/api/pets?animal=kitty','/ajaxpets.js']){
      const response=await fetch(base+route);assert.equal(response.status,200);
    }
    const denied=await fetch(base+'/api/pets?animal=puppy',{headers:{'X-Forwarded-For':'192.0.2.55'}});
    assert.equal(denied.status,429);
    assert.ok(denied.headers.get('retry-after'));
    assert.match((await denied.json()).error,/Too many requests/);
    await delay(1150);
    const recovered=await fetch(base+'/api/pets?animal=kitty');
    assert.equal(recovered.status,200);
    assert.equal((await recovered.json()).length,13);
  });
});

test('greeting returns escaped JSON, nosniff and data-only text for markup-like input',async()=>{
  const model=await import('../src/app/courses/csc193a/models.mjs');
  const marker='<script>window.__archive_test=1</script>';
  await withServer(exercise.createApp(),async base=>{
    const qs=new URLSearchParams({first:marker,last:'A&B'}).toString();
    const response=await fetch(base+'/hello/name?'+qs);
    assert.equal(response.status,200);
    assert.match(response.headers.get('content-type'),/^application\/json/);
    assert.equal(response.headers.get('x-content-type-options'),'nosniff');
    const raw=await response.text();
    assert.doesNotMatch(raw,/<script|<\/script|A&B/i);
    assert.match(raw,/\\u003c/i);assert.match(raw,/\\u0026/i);
    assert.deepEqual(JSON.parse(raw),{message:'Hello '+marker+' A&B'});
    assert.deepEqual(JSON.parse(raw),model.helloResponse(marker,'A&B').body);
  });
});

test('greeting preserves legitimate names and rejects missing, repeated, control and overlong input',async()=>{
  const model=await import('../src/app/courses/csc193a/models.mjs');
  await withServer(exercise.createApp(),async base=>{
    for(const [first,last] of [['Ada','Lovelace'],['José','D’Arcy'],['A'.repeat(60),'L']]){
      const qs=new URLSearchParams({first,last}).toString();
      const response=await fetch(base+'/hello/name?'+qs);
      assert.equal(response.status,200);
      assert.deepEqual(await response.json(),model.helloResponse(first,last).body);
    }
    for(const query of ['first=Ada','last=Lovelace','first=&last=Lovelace','first=Ada&first=Eve&last=Lovelace','first='+encodeURIComponent('x'.repeat(61))+'&last=L','first=%00&last=L','first=%20%20&last=L']){
      const response=await fetch(base+'/hello/name?'+query);
      assert.equal(response.status,400,query);
      assert.equal(response.headers.get('x-content-type-options'),'nosniff');
      assert.ok((await response.json()).error);
    }
    // The separate circle exercise has not been redesigned.
    const circle=await fetch(base+'/math/circle/2');
    assert.equal(circle.status,200);
    assert.deepEqual(await circle.json(),{area:Math.PI*4,circumference:Math.PI*4});
    assert.equal((await fetch(base+'/math/circle/abc')).status,400);
  });
});
