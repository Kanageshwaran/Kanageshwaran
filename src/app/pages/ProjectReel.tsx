import {useEffect,useRef,useState,lazy,Suspense,type PointerEvent} from "react";
import {ArrowDown,ArrowUpRight,ChevronLeft,ChevronRight,Pause,Play} from "lucide-react";
import {Link} from "react-router-dom";
import {readMotionPreference,motionEnabled,saveMotionPreference} from "./reelMotion.mjs";
import solHome from "../courses/csc193a/assets/sol-home.png";
import solEvent from "../courses/csc193a/assets/sol-event.png";


import "./project-reel.css";
const LifeVisual=lazy(()=>import("./ReelTechnicalScenes").then(m=>({default:m.LifeVisual})));
const GpuVisual=lazy(()=>import("./ReelTechnicalScenes").then(m=>({default:m.GpuVisual})));
const DataVisual=lazy(()=>import("./ReelTechnicalScenes").then(m=>({default:m.DataVisual})));

const projects=[
 {id:"sol",short:"SOL Church App",type:"REAL CLIENT / SENIOR CAPSTONE",period:"2025 / CSC 190 + 191",title:"Spring of Life",second:"Church App.",summary:"A six-person team built a mobile application for a real community client. My work spans developer tooling, media integration, inventory and automated testing.",tech:"React Native / Expo / Docker / Supabase",fact:"11 public merged PRs",destination:"/project/sol",cta:"Explore capstone"},
 {id:"life",short:"Game of Life",type:"OBJECT-ORIENTED GRAPHICS / CELLULAR AUTOMATA",period:"CSC 133 / SACRAMENTO STATE",title:"A living",second:"system.",summary:"My Java/OpenGL final project combines a renderer, geometry manager and double-buffered arrays. Watch cells evolve as each generation reads one array and writes the next.",tech:"Java / LWJGL / OpenGL / Ping-pong arrays",fact:"10,000 cells / two buffers",destination:"/course/csc133/assignment/game-of-life",cta:"Explore cellular automata"},
 {id:"gpu",short:"CUDA Parallel Computing",type:"PARALLEL PROGRAMMING / CUDA",period:"CSC 163 / SACRAMENTO STATE",title:"Inside the",second:"GPU.",summary:"My CUDA convolution submission assigns cooperative input loads and output calculations to a thread block. Follow host-to-device memory access, the shared tile, synchronization and output.",tech:"C++ / CUDA / Shared memory / RGB",fact:"5 archived correctness runs",destination:"/course/csc163/assignment/convolution",cta:"Explore GPU project"},
 {id:"data",short:"Python & Data Modeling",type:"DATA COLLECTION / DISCRETE EVENTS",period:"CSC 148 / SACRAMENTO STATE",title:"From data",second:"to decisions.",summary:"I collected traffic observations, analyzed arrival patterns, and implemented separate Python/SimPy inventory models. Replay the observations and the captured warehouse events.",tech:"Python / SimPy / NumPy / Statistical modeling",fact:"253 observed vehicles / 10 simulation sites",destination:"/course/csc148",cta:"Explore data & simulation"}
] as const;

function motionStorage(){try{return window.localStorage}catch{return undefined}}
type HeroProps={name:string;resume:string|undefined;socials:{id:string;label:string;url:string}[];loading:boolean;inspect:boolean;onInspect:()=>void};
function SolVisual(){
 return <div className="reel-art reel-sol-art">
   <div className="reel-halo" aria-hidden="true"/>
   <div className="reel-phone reel-phone-front"><div className="reel-mobile-frame"><img src={solHome} alt="Archived development screenshot of the SOL team mobile home screen with featured events and navigation" width="912" height="2048" decoding="async"/></div></div>
   <div className="reel-phone reel-phone-back"><div className="reel-mobile-frame"><img src={solEvent} alt="Archived development screenshot of a team event detail screen with share and calendar actions" width="912" height="2048" decoding="async"/></div></div>

   <div className="reel-art-caption">Archived team app screens: home and event detail &middot; not a live installation.</div>
 </div>
}
export function ProjectReel({name,resume,socials,loading,inspect,onInspect}:HeroProps){
 const [index,setIndex]=useState(0),[reduced,setReduced]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches),[override,setOverride]=useState<boolean|null>(()=>readMotionPreference(motionStorage()));
 const motion=motionEnabled(override,reduced),project=projects[index],stage=useRef<HTMLDivElement>(null);
 useEffect(()=>{const q=window.matchMedia("(prefers-reduced-motion: reduce)");const fn=()=>setReduced(q.matches);q.addEventListener("change",fn);return()=>q.removeEventListener("change",fn)},[]);
 function select(i:number){setIndex((i+projects.length)%projects.length);resetPointer()}
 function resetPointer(){stage.current?.style.setProperty("--tilt-x","0deg");stage.current?.style.setProperty("--tilt-y","0deg")}
 function pointer(e:PointerEvent<HTMLDivElement>){if(!motion||e.pointerType==="touch")return;const r=e.currentTarget.getBoundingClientRect();stage.current?.style.setProperty("--tilt-x",((e.clientY-r.top)/r.height-.5)*-7+"deg");stage.current?.style.setProperty("--tilt-y",((e.clientX-r.left)/r.width-.5)*10+"deg")}
 return <section className="reel" data-project={project.id} data-motion={motion?"on":"off"} id="featured-work" aria-label="Selected project exhibition">
  <header className="reel-mast"><div><h1>{name}</h1><p>Computer Science &middot; Software systems &amp; development</p></div><div className="reel-mast-links">{resume?<a className="reel-resume" href={resume} target="_blank" rel="noopener noreferrer">Resume <ArrowUpRight size={16} aria-hidden/></a>:loading?<span className="reel-resume-skeleton" role="status" aria-label="Loading resume"/>:<Link className="reel-resume" to="/contact">Resume &amp; contact <ArrowUpRight size={16} aria-hidden/></Link>}<Link to="/contact">Contact <ArrowUpRight size={14} aria-hidden/></Link></div></header>
  <div className="reel-stage-top"><p>SELECTED WORK / 01 &ndash; 04</p><div><button className="reel-motion" type="button" aria-pressed={motion} title={override===null&&reduced?"Your device requests reduced motion. Turn on to opt in.":"Your choice is remembered on this browser."} onClick={()=>{saveMotionPreference(motionStorage(),!motion);setOverride(!motion);resetPointer()}}>{motion?<Pause size={15} aria-hidden/>:<Play size={15} aria-hidden/>} Motion {motion?"on":"off"}{override===null&&reduced?" (device setting)":""}</button></div></div>
  <div className="reel-stage" ref={stage} onPointerMove={pointer} onPointerLeave={resetPointer}>
   <div className="reel-project-copy" key={project.id+"copy"}><p className="reel-project-type">{project.type}</p><h2>{project.title}<em>{project.second}</em></h2><p className="reel-project-summary">{project.summary}</p><p className="reel-project-tech">{project.tech}</p><Link className="reel-project-cta" to={project.destination}>{project.cta} <ArrowUpRight size={21} aria-hidden/></Link><p className="reel-project-fact"><span>{project.fact}</span><span>{project.period}</span></p></div>
   <div className="reel-visual" key={project.id+"visual"}>{project.id==="sol"?<SolVisual/>:<Suspense fallback={<div className="reel-art" role="status">Loading project visual...</div>}>{project.id==="life"?<LifeVisual motion={motion}/>:project.id==="gpu"?<GpuVisual motion={motion}/>:<DataVisual motion={motion}/>}</Suspense>}</div>
  </div>
  <div className="reel-selector" role="group" aria-label="Choose featured project">{projects.map((p,i)=><button key={p.id} type="button" className="reel-project-tab" aria-pressed={index===i} onClick={()=>select(i)}><small>{String(i+1).padStart(2,"0")}</small><strong>{p.short}</strong><ArrowUpRight size={15} aria-hidden/></button>)}<div className="reel-arrows"><button type="button" aria-label="Previous project" onClick={()=>select(index-1)}><ChevronLeft size={22}/></button><button type="button" aria-label="Next project" onClick={()=>select(index+1)}><ChevronRight size={22}/></button></div></div>
  <div className="reel-bottom"><div>{socials.map(s=><a href={s.url} key={s.id} target="_blank" rel="noopener noreferrer">{s.label} <ArrowUpRight size={12} aria-hidden/></a>)}<button type="button" aria-expanded={inspect} aria-controls="portfolio-inspector" onClick={onInspect}>{inspect?"Close inspection":"Inspect page"}</button><a href="#request-lab">API lab</a></div><a href="#selected-projects">Explore more work <ArrowDown size={16} aria-hidden/></a></div>
 </section>
}
