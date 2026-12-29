/** A small, dependency-free WebGL architectural illustration. It never talks to the API. */
const TOP=[0.16,0.24,0.34],FRONT=[0.08,0.14,0.23],SIDE=[0.11,0.18,0.28];
const ACTIVE=[0.30,0.42,0.73],EDGE=[0.32,0.43,0.58],LIT=[0.68,0.79,1.0],DETAIL=[0.43,0.55,0.72];
const Y=[1.15,.38,-.39,-1.16];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function sceneGeometry(active){
 const triangles=[],lines=[];
 const v=(out,p,c)=>out.push(...p,...c);
 const triangle=(a,b,c,col)=>{v(triangles,a,col);v(triangles,b,col);v(triangles,c,col)};
 const quad=(a,b,c,d,col)=>{triangle(a,b,c,col);triangle(a,c,d,col)};
 const line=(a,b,col)=>{v(lines,a,col);v(lines,b,col)};
 function box(cx,y,cz,w,h,d,col,outline){
  const x=cx-w/2,X=cx+w/2,z=cz-d/2,Z=cz+d/2,Y2=y-h;
  const a=[x,y,z],b=[X,y,z],c=[X,y,Z],e=[x,y,Z],f=[x,Y2,z],g=[X,Y2,z],j=[X,Y2,Z],k=[x,Y2,Z];
  quad(a,b,c,e,col);quad(f,k,j,g,mix(col,FRONT,.6));
  quad(a,f,g,b,mix(col,FRONT,.5));quad(b,g,j,c,mix(col,SIDE,.65));quad(c,j,k,e,mix(col,FRONT,.52));quad(e,k,f,a,mix(col,SIDE,.6));
  if(outline)for(const [p,q] of [[a,b],[b,c],[c,e],[e,a],[f,g],[g,j],[j,k],[k,f],[a,f],[b,g],[c,j],[e,k]])line(p,q,outline);
 }
 function circuit(y,points,col){for(let j=1;j<points.length;j++)line([points[j-1][0],y,points[j-1][1]],[points[j][0],y,points[j][1]],col)}
 function disk(x,y,z,r,h,col){
  const n=24;
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
   const p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,y,z+Math.sin(b)*r];
   triangle([x,y,z],p,q,col);quad(p,[p[0],y-h,p[2]],[q[0],y-h,q[2]],q,mix(col,SIDE,.5));line(p,q,DETAIL);
  }
 }
 for(let i=0;i<4;i++){
  const t=clamp(1-Math.abs(active-i),0,1),y=Y[i]+.10*t;
  const edge=mix(EDGE,LIT,t),detail=mix(DETAIL,LIT,t);
  box(0,y,0,3.0,.115,2.15,mix(TOP,ACTIVE,t),edge);
  // Broad top circuitry and an active-layer border; no photographic assets.
  for(let j=0;j<4;j++){
   const z=-.74+j*.46;
   circuit(y+.013,[[-1.33,z],[-.95,z],[-.77,z+.12],[1.29,z+.12]],mix(EDGE,detail,.6));
  }
  box(-1.22,y+.075,-.80,.26,.06,.22,detail,null);
  box(1.20,y+.075,.77,.26,.06,.22,detail,null);
  if(i===0){
   // Interface: a raised, framed display with a title bar and content strips.
   box(-.35,y+.17,0,1.85,.12,1.25,mix(SIDE,ACTIVE,t*.55),edge);
   box(-.35,y+.23,-.43,1.62,.035,.13,detail,null);
   box(-.82,y+.23,.02,.56,.035,.53,mix(FRONT,LIT,.38),null);
   for(let n=0;n<3;n++)box(.10,y+.23,-.18+n*.26,.65,.025,.075,detail,null);
  } else if(i===1){
   // API: three processing blocks with routed channels.
   for(let n=0;n<3;n++){
    const x=-.82+n*.82;
    box(x,y+.20,0,.57,.15,.70,mix(SIDE,ACTIVE,t*.65),edge);
    for(let p=0;p<4;p++)box(x-.21+p*.14,y+.034,-.47,.065,.02,.13,detail,null);
   }
  } else if(i===2){
   // Data: three separated database disks plus a small index block.
   for(let n=0;n<3;n++)disk(-.48,y+.12+n*.12,.04,.43,.085,mix(TOP,LIT,.2+.4*t));
   box(.65,y+.19,.18,.72,.12,.54,mix(SIDE,ACTIVE,t),edge);
  } else {
   // Response: a compact result panel with three independently highlighted rows.
   box(-.18,y+.16,.02,1.66,.12,1.0,mix(SIDE,ACTIVE,t*.45),edge);
   for(let n=0;n<3;n++)box(-.27,y+.21,-.28+n*.28,1.10-n*.22,.03,.11,mix(DETAIL,LIT,t),null);
  }
  // A small luminous block follows the four conceptual request stages.
  box(1.19,y+.16,-.79,.16+.08*t,.12,.16+.08*t,mix(EDGE,LIT,t),null);
 }
 for(const x of [-1.29,1.29])for(const z of [-.89,.89])line([x,Y[3]-.12,z],[x,Y[0]+.13,z],mix(EDGE,FRONT,.23));
 const movingY=Y[0]+(Y[3]-Y[0])*active/3;
 box(1.19,movingY+.31,-.79,.15,.15,.15,LIT,LIT);
 return {triangles:new Float32Array(triangles),lines:new Float32Array(lines)};
}
export {sceneGeometry};

export function createArchitectureScene(canvas,onStatus){
 let gl;
 try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});}catch{}
 if(!gl){onStatus('fallback');return null}
 const vertexSource='attribute vec3 aPosition;attribute vec3 aColor;uniform vec2 uRotation;uniform float uAspect;varying vec3 vColor;void main(){float cy=cos(uRotation.y);float sy=sin(uRotation.y);float cx=cos(uRotation.x);float sx=sin(uRotation.x);vec3 p=vec3(cy*aPosition.x+sy*aPosition.z,aPosition.y,-sy*aPosition.x+cy*aPosition.z);vec3 q=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);float depth=6.15-q.z;gl_Position=vec4(q.x*2.35/uAspect,q.y*2.35,1.051282*depth-1.025641,depth);vColor=aColor;}';
 const fragmentSource='precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}';
 function compile(type,source){const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s}
 const vs=compile(gl.VERTEX_SHADER,vertexSource),fs=compile(gl.FRAGMENT_SHADER,fragmentSource),program=gl.createProgram();
 if(!vs||!fs||!program){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);if(program)gl.deleteProgram(program);onStatus('fallback');return null}
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);onStatus('fallback');return null}
 const buffer=gl.createBuffer();if(!buffer){gl.deleteProgram(program);onStatus('fallback');return null}
 gl.useProgram(program);
 const pos=gl.getAttribLocation(program,'aPosition'),color=gl.getAttribLocation(program,'aColor'),rot=gl.getUniformLocation(program,'uRotation'),aspect=gl.getUniformLocation(program,'uAspect');
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(color);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(color,3,gl.FLOAT,false,24,12);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 let alive=true,visible=true,lost=false,frame=0,active=0,targetActive=0,yaw=-.68,pitch=.42,targetYaw=yaw,targetPitch=pitch,pointerX=0,pointerY=0,scrollTilt=0;
 let motionAllowed=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const queue=()=>{if(alive&&visible&&!lost&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)};
 function draw(){
  frame=0;if(!alive||lost||!visible||document.hidden)return;
  const width=Math.max(1,Math.min(1200,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,1.7)))),height=Math.max(1,Math.min(1100,Math.round(canvas.clientHeight*Math.min(devicePixelRatio||1,1.7))));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const k=motionAllowed ? .18 : 1;yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k;active+=(targetActive-active)*k;
  const geometry=sceneGeometry(active);
  gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(rot,pitch,yaw);gl.uniform1f(aspect,width/height);
  gl.bufferData(gl.ARRAY_BUFFER,geometry.triangles,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,geometry.triangles.length/6);
  gl.bufferData(gl.ARRAY_BUFFER,geometry.lines,gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINES,0,geometry.lines.length/6);
  if(Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)+Math.abs(active-targetActive)>.003)queue();
 }
 function targets(){targetYaw=-.68+(!motionAllowed?0:pointerX*.30+scrollTilt*.13);targetPitch=.42+(!motionAllowed?0:pointerY*.14+scrollTilt*.11);queue()}
 function point(e){if(e.pointerType!=='mouse'||!motionAllowed)return;const r=canvas.getBoundingClientRect();pointerX=clamp((e.clientX-r.left)/r.width*2-1,-1,1);pointerY=clamp((e.clientY-r.top)/r.height*2-1,-1,1);targets()}
 function leave(){pointerX=pointerY=0;targets()}
 function scroll(){if(!visible)return;const r=canvas.getBoundingClientRect();scrollTilt=clamp((window.innerHeight*.45-r.top)/Math.max(1,window.innerHeight),-.5,.5);targets()}
 function hidden(){if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else queue()}
 function contextLost(){lost=true;if(frame)cancelAnimationFrame(frame);frame=0;onStatus('fallback')}
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(queue):null;resize?.observe(canvas);
 const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){scroll();queue()}else if(frame){cancelAnimationFrame(frame);frame=0}}):null;intersection?.observe(canvas);
 canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',contextLost);window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',queue);document.addEventListener('visibilitychange',hidden);
 onStatus('webgl');queue();
 return {setActive(index){targetActive=clamp(index,0,3);queue()},setMotionEnabled(enabled){motionAllowed=Boolean(enabled);if(!motionAllowed){pointerX=pointerY=0}targets()},dispose(){
  alive=false;if(frame)cancelAnimationFrame(frame);resize?.disconnect();intersection?.disconnect();canvas.removeEventListener('pointermove',point);canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',contextLost);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',queue);document.removeEventListener('visibilitychange',hidden);if(!lost){gl.deleteBuffer(buffer);gl.deleteProgram(program)}
 }};
}
