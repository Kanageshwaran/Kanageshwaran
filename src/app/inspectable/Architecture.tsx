import {useEffect,useRef,useState} from "react";
import {ArrowRight, Box, Play, RotateCcw} from "lucide-react";
import {createArchitectureScene} from "./architectureScene.mjs";
const publicLab=import.meta.env.VITE_PORTFOLIO_PUBLIC_LAB==="1";
const layers=[
 {name:"Interface",code:"REACT / INPUT",description:"The React interface renders the portfolio and collects controlled input."},
 {name:"API",code:"HTTP / VALIDATE",description:"The isolated backend validates the request and returns a bounded JSON response."},
 {name:"Data",code:(publicLab?"POSTGRESQL":"SQLITE")+" / STORE",description:(publicLab?"PostgreSQL":"SQLite")+" stores only fictional, session-scoped records. Approval and inventory changes occur in one transaction."},
 {name:"Response",code:"JSON / STATE",description:"The interface renders the returned state and status, rather than assuming an operation succeeded."},
];
type Scene={setActive:(index:number)=>void;setMotionEnabled:(enabled:boolean)=>void;dispose:()=>void};
function Fallback({active}:{active:number}){
 return <svg className="ins-3d-fallback" viewBox="0 0 540 420" aria-hidden="true">
  {[3,2,1,0].map(i=>{const y=80+i*83;return <g key={i} className={i===active?"is-active":""}>
    <path d={"M70 "+y+" L331 "+(y-44)+" L474 "+(y+26)+" L210 "+(y+71)+" Z"} fill={i===active?"#4d6fb5":"#243349"} stroke={i===active?"#b0c7ff":"#5e7795"} strokeWidth="2"/>
    <path d={"M70 "+y+" L70 "+(y+10)+" L210 "+(y+81)+" L474 "+(y+36)+" L474 "+(y+26)+" L210 "+(y+71)+" Z"} fill="#111e2b" stroke="#5e7795"/>
    <path d={"M108 "+(y+5)+" L224 "+(y-14)+" L290 "+(y+18)+" L410 "+(y-2)} fill="none" stroke="#8da5cc" strokeWidth="1.5"/>
    <text x="237" y={y+29} textAnchor="middle" fill="#e7efff" fontSize="17" fontFamily="monospace">{String(i+1).padStart(2,"0")} / {layers[i].name.toUpperCase()}</text></g>})}
 </svg>;
}
export function Architecture(){
 const [active,setActive]=useState(0),[renderer,setRenderer]=useState<"webgl"|"fallback">("fallback"),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
 const [motionOverride,setMotionOverride]=useState<boolean|null>(null);
 const motionEnabled=motionOverride??!reduced;
 const canvas=useRef<HTMLCanvasElement>(null),scene=useRef<Scene|null>(null),timer=useRef<number|null>(null);
 useEffect(()=>{const match=window.matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(match.matches);match.addEventListener?.("change",update);return()=>match.removeEventListener?.("change",update)},[]);
 useEffect(()=>{if(!canvas.current)return;let mounted=true;const controller=createArchitectureScene(canvas.current,(mode:"webgl"|"fallback")=>{if(mounted)setRenderer(mode)});scene.current=controller;return()=>{mounted=false;controller?.dispose();scene.current=null}},[]);
 useEffect(()=>{scene.current?.setActive(active)},[active,renderer]);
 useEffect(()=>{scene.current?.setMotionEnabled(motionEnabled)},[motionEnabled,renderer]);
 useEffect(()=>()=>{if(timer.current!==null)window.clearTimeout(timer.current)},[]);
 useEffect(()=>{if(!motionEnabled&&timer.current!==null){window.clearTimeout(timer.current);timer.current=null;setPlaying(false)}},[motionEnabled]);
 function stop(){if(timer.current!==null)window.clearTimeout(timer.current);timer.current=null;setPlaying(false)}
 function choose(i:number){stop();setActive(i)}
 function replay(){
  stop();
  if(!motionEnabled){setActive(i=>(i+1)%4);return}
  setActive(0);setPlaying(true);
  let next=1;
  const step=()=>{setActive(next);if(next<3){next++;timer.current=window.setTimeout(step,700)}else{timer.current=window.setTimeout(()=>{timer.current=null;setPlaying(false)},700)}};
  timer.current=window.setTimeout(step,700);
 }
 return <section className="ins-layer-panel ins-3d-panel" aria-label="Interactive systems architecture">
  <div className="ins-3d-top"><span className="ins-3d-label"><Box size={16} aria-hidden="true"/> SYSTEM ANATOMY / 001</span><div className="ins-3d-mode"><span className="ins-renderer" role="status" data-renderer={renderer}><i aria-hidden="true"/>{renderer==="webgl"?"WEBGL / 3D MODEL":"STATIC DIAGRAM"}</span><button className="ins-motion-toggle" type="button" aria-pressed={motionEnabled} aria-label="3D motion" title={motionEnabled?"Disable motion":"Enable motion for this illustration"} onClick={()=>setMotionOverride(!motionEnabled)}>Motion {motionEnabled?"on":"off"}</button></div></div>
  <div className="ins-3d-stage" data-renderer={renderer} role="img" aria-label={"Four stacked software layers. Selected layer: "+layers[active].name+". Use the layer buttons to change the selected layer."}>
   <div className="ins-stage-grid" aria-hidden="true"/>
   <div className="ins-stage-index" aria-hidden="true"><span>PLATE / {String(active+1).padStart(2,"0")}</span><strong>{layers[active].name}</strong></div>
   <canvas ref={canvas} className="ins-webgl-canvas" aria-hidden="true"/>
   {renderer==="fallback"&&<Fallback active={active}/>}
   <div className="ins-stage-corner" aria-hidden="true">{renderer==="webgl"&&motionEnabled?"MOVE POINTER TO EXPLORE":"LAYER VIEW"}<span>+</span></div>
  </div>
  <div className="ins-layer-buttons ins-3d-buttons" aria-label="Choose an architecture layer">{layers.map((l,i)=><button key={l.name} type="button" onClick={()=>choose(i)} aria-pressed={active===i}><span>{String(i+1).padStart(2,"0")}</span><strong>{l.name}</strong><small>{l.code}</small></button>)}</div>
  <div className="ins-layer-detail ins-3d-detail" aria-live="polite"><div><p className="ins-kicker">{layers[active].code}</p><strong>{layers[active].name}</strong><p>{layers[active].description}</p></div><button type="button" className="ins-replay" onClick={playing?stop:replay}>{playing?<><RotateCcw size={15} aria-hidden="true"/> Stop</>:<><Play size={15} aria-hidden="true"/> {!motionEnabled?"Next layer":"Play sample path"}</>}</button></div>
  <p className="ins-caption ins-3d-caption">Illustrated request path. <a href="#request-lab">Run a real request in the isolated lab <ArrowRight size={12} aria-hidden="true"/></a></p>
 </section>
}
