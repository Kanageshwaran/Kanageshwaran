import {useEffect,useMemo,useRef,useState} from "react";
import {ArrowRight,Play,Pause,StepForward,RotateCcw} from "lucide-react";
import {binary,life,type Grid} from "../courses/csc133/models.mjs";
import input0 from "../courses/csc163/originals/input-0.png";
import expected0 from "../courses/csc163/originals/expected-0.png";
import timings from "../courses/csc163/timings.json";
import traffic from "../courses/csc148/traffic.json";
import runs from "../courses/csc148/runs.json";
import {snapshot} from "../courses/csc148/models.mjs";
import "./reel-scenes.css";

type Props={motion:boolean};
const initial=()=>binary(100,100,2000,133);
const population=(g:Grid)=>g.reduce((s,r)=>s+r.reduce((a,b)=>a+b,0),0);
function LifeBoard({board,label}:{board:Grid;label:string}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=ref.current,ctx=c?.getContext("2d");if(!ctx||!c)return;const n=board.length;c.width=n*4;c.height=n*4;ctx.fillStyle="#0b1824";ctx.fillRect(0,0,c.width,c.height);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(board[y][x]){ctx.fillStyle=label==="LIVE"?"#b6ffe5":"#80c5ff";ctx.fillRect(x*4,y*4,3,3)}else{ctx.fillStyle="#1b3744";ctx.fillRect(x*4,y*4,1,1)}}},[board,label]);
 return <canvas ref={ref} aria-label={label+" buffer, "+population(board)+" live cells"} role="img"/>;
}
export function LifeVisual({motion}:Props){
 const [state,setState]=useState(()=>({board:initial(),generation:0})),[playing,setPlaying]=useState(true);
 const next=useMemo(()=>life(state.board),[state.board]);
 const step=()=>setState(s=>({board:life(s.board),generation:s.generation+1}));
 useEffect(()=>{if(!motion||!playing)return;let last=0,frame=0;const tick=(time:number)=>{if(!document.hidden&&time-last>=420){last=time;step()}frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[motion,playing]);
 return <div className="reel-art scene-life">
 <div className="scene-atmosphere"/>
 <div className="scene-scope"><span>JAVA / OPENGL &middot; ARRAY SIMULATION</span><b>GEN {String(state.generation).padStart(3,"0")}</b></div>
 <div className="life-stack">
 <div className="life-plane life-next"><div className="life-plane-head"><b>NEXT</b><span>{population(next)} live cells</span></div><LifeBoard board={next} label="NEXT"/></div>
 <div className="life-plane life-current"><div className="life-plane-head"><b>LIVE</b><span>{population(state.board)} live cells</span></div><LifeBoard board={state.board} label="LIVE"/></div>
 <div className="life-swap"><ArrowRight size={17}/> swap buffers</div>
 </div>
 <div className="scene-bottom"><div className="scene-metadata"><b>100 × 100</b><span>toroidal grid / 8 neighbors</span><span>Birth 3 · survive 2 or 3</span></div><div className="scene-controls"><button type="button" aria-label={playing&&motion?"Pause simulation":"Run simulation"} disabled={!motion} onClick={()=>setPlaying(p=>!p)}>{playing&&motion?<Pause size={16}/>:<Play size={16}/>}</button><button type="button" aria-label="Step one generation" onClick={()=>{setPlaying(false);step()}}><StepForward size={16}/></button><button type="button" aria-label="Reset simulation" onClick={()=>{setPlaying(false);setState({board:initial(),generation:0})}}><RotateCcw size={16}/></button></div></div>
 <div className="reel-art-caption">Live browser reconstruction of the CSC 133 final project. Original Java/OpenGL architecture; browser-generated seeded cells.</div>
 </div>;
}
const phases=[
 ["01","Host input","Allocate device buffers and copy RGB input + mask."],
 ["02","Shared tile","400 threads load the 20 × 20 shared-memory tile."],
 ["03","Synchronize","All loaders meet at __syncthreads()."],
 ["04","Compute","256 interior threads compute 25 terms per RGB channel."],
 ["05","Read back","Copy result to host, then release the GPU buffers."]
];
export function GpuVisual({motion}:Props){
 const [phase,setPhase]=useState(0),[playing,setPlaying]=useState(true);
 useEffect(()=>{if(!motion||!playing)return;const timer=setInterval(()=>{if(!document.hidden)setPhase(p=>(p+1)%phases.length)},2100);return()=>clearInterval(timer)},[motion,playing]);
 const grid=Array.from({length:400},(_,i)=>({x:i%20,y:Math.floor(i/20)}));
 const actual=timings[0].timers.find(t=>t.id===3)?.ms;
 return <div className="reel-art scene-gpu" data-phase={phase}>
 <div className="scene-atmosphere"/>
 <div className="scene-scope"><span>CUDA / A2 CONVOLUTION</span><b>20 × 20 / 16 × 16</b></div>
 <div className="gpu-pipeline">
 <div className="gpu-fixture gpu-input"><small>01 / INPUT</small><img src={input0} alt="Original supplied CSC163 RGB dataset 0" width="64" height="128"/><span>64 × 128 RGB</span></div>
 <div className="gpu-transfer"><i/><i/><i/><ArrowRight size={20}/></div>
 <div className="gpu-tile"><div className="gpu-tile-head"><b>SHARED MEMORY</b><span>4,800 bytes</span></div>
 <svg viewBox="0 0 204 204" role="img" aria-label="20 by 20 cooperative input threads with 16 by 16 output interior and a 2-cell halo">
 {grid.map(({x,y},i)=><rect key={i} x={2+x*10} y={2+y*10} width="8" height="8" rx="1" className={x>=2&&x<18&&y>=2&&y<18?"gpu-worker":"gpu-halo-cell"}/>)}
 <rect x="21" y="21" width="160" height="160" rx="3" fill="none" stroke="#ffdc99" strokeWidth="1.5"/>
 <rect className="gpu-mask-window" x="62" y="62" width="50" height="50" rx="3" fill="#fff4bd22" stroke="#fff4bd" strokeWidth="2"/>
 </svg><div className="gpu-tile-key"><span>16 × 16 output</span><span>Halo loads</span></div></div>
 <div className="gpu-transfer"><i/><i/><i/><ArrowRight size={20}/></div>
 <div className="gpu-fixture gpu-output"><small>05 / EXPECTED</small><img src={expected0} alt="Supplied expected answer for CSC163 RGB dataset 0" width="64" height="128"/><span>Fixture output</span></div>
 </div>
 <div className="gpu-phase"><div><small>{phases[phase][0]} / 05</small><b>{phases[phase][1]}</b><span>{phases[phase][2]}</span></div><div className="gpu-run"><b>{actual?.toFixed(3)} ms</b><small>Archived dataset 0 compute timer</small></div></div>
 <div className="scene-bottom gpu-bottom"><div className="gpu-phase-tabs" role="group" aria-label="CUDA pipeline phases">{phases.map((p,i)=><button key={p[0]} type="button" aria-label={p[1]} aria-pressed={phase===i} onClick={()=>{setPlaying(false);setPhase(i)}}>{p[0]}</button>)}</div><div className="scene-controls"><button type="button" aria-label={playing&&motion?"Pause GPU pipeline":"Play GPU pipeline"} disabled={!motion} onClick={()=>setPlaying(p=>!p)}>{playing&&motion?<Pause size={16}/>:<Play size={16}/>}</button></div></div>
 <div className="reel-art-caption">Original supplied image fixtures and archived GPU timing; thread map is a browser explanation, not a live GPU benchmark.</div>
 </div>;
}

const records=runs[1].records;
const timeSteps=[0,...Array.from(new Set(records.map(r=>r.t)))].sort((a,b)=>a-b);
const indices=timeSteps.map(t=>records.findLastIndex(r=>r.t<=t));
const snapshots=indices.map(i=>snapshot(records,i,true));
const maxCount=Math.max(...traffic.rows.map(r=>r.count));
export function DataVisual({motion}:Props){
 const [mode,setMode]=useState<"traffic"|"inventory">("traffic"),[playing,setPlaying]=useState(true),[cursor,setCursor]=useState(0);
 const length=mode==="traffic"?traffic.rows.length:timeSteps.length;
 useEffect(()=>{if(!motion||!playing)return;const timer=setInterval(()=>{if(!document.hidden)setCursor(s=>(s+1)%length)},mode==="traffic"?380:500);return()=>clearInterval(timer)},[motion,playing,length,mode]);
 const change=(m:"traffic"|"inventory")=>{setMode(m);setCursor(0)};
 const t=traffic.rows[cursor]??traffic.rows[0],observed=traffic.rows.slice(0,cursor+1).reduce((s,r)=>s+r.count,0);
 const vals=snapshots[cursor]??snapshots[0];
 const time=timeSteps[cursor]??0;
 return <div className="reel-art scene-data">
 <div className="scene-atmosphere"/>
 <div className="scene-scope"><span>CSC 148 / MODELLING &amp; EXPERIMENTAL DESIGN</span><b>{mode==="traffic"?"DATA COLLECTION":"PYTHON / SIMPY"}</b></div>
 <div className="data-switch" role="group" aria-label="Select data experiment"><button type="button" aria-pressed={mode==="traffic"} onClick={()=>change("traffic")}>Traffic observations</button><button type="button" aria-pressed={mode==="inventory"} onClick={()=>change("inventory")}>SimPy event replay</button></div>
 {mode==="traffic"?<div className="data-panel"><div className="data-head"><div><small>OBSERVED VEHICLES</small><b>{traffic.total}</b><span>60 intervals · 45 seconds each</span></div><div><small>INTERVAL {String(t.interval).padStart(2,"0")}</small><b>{t.count}</b><span>{observed} counted so far</span></div></div>
 <div className="data-plot" role="img" aria-label="Actual traffic counts across 60 observation intervals"><div className="data-grid"/>{traffic.rows.map((r,i)=><div key={r.interval} className={"data-bar "+(i===cursor?"is-current":i<cursor?"is-read":"")} style={{height:(r.count/maxCount*100)+"%"}} title={"Interval "+r.interval+": "+r.count+" vehicles"}/>)}</div>
 <div className="data-axis"><span>00:00</span><span>45:00 / elapsed minutes</span></div><div className="data-stats"><span>Mean <b>{traffic.mean.toFixed(2)} / interval</b></span><span>Reviewed fit <b>p = {traffic.p.toFixed(3)}</b></span></div>
 </div>:<div className="data-panel"><div className="data-head"><div><small>CAPTURED PYTHON RUN</small><b>t = {time}</b><span>Warehouse / ten sales sites</span></div><div><small>FULL RUN</small><b>80</b><span>Completed restocks</span></div></div>
 <div className="data-inventory" role="img" aria-label={"Inventory snapshot at model time "+time}>{vals.map((v,i)=><div key={i} title={"CO"+(i+1)+": "+v+" units"}><b>{v}</b><div className="data-tank"><i className={v<100?"low":""} style={{height:Math.min(100,v/300*100)+"%"}}/></div><span>CO{i+1}</span></div>)}</div><div className="data-axis"><span>Stock level (units)</span><span>Restock threshold 100</span></div><div className="data-stats"><span>Full run <b>10 stockouts</b></span><span>Full run <b>82 interrupts</b></span></div>
 </div>}
 <div className="scene-bottom data-bottom"><label>Replay <input type="range" aria-label="Replay position" min="0" max={length-1} value={cursor} onChange={e=>{setPlaying(false);setCursor(+e.target.value)}}/></label><div className="scene-controls"><button type="button" aria-label={playing&&motion?"Pause data replay":"Play data replay"} disabled={!motion} onClick={()=>setPlaying(p=>!p)}>{playing&&motion?<Pause size={16}/>:<Play size={16}/>}</button><button type="button" aria-label="Restart data replay" onClick={()=>{setPlaying(false);setCursor(0)}}><RotateCcw size={16}/></button></div></div>
 <div className="reel-art-caption">{mode==="traffic"?"Original HW3 observations and reviewed Poisson fit. A separate experiment from the Python inventory model.":"Captured HW5 Python/SimPy events, grouped by model time. Browser replay, not a live Python runtime."}</div>
 </div>;
}
