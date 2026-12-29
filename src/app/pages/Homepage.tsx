import {Link} from "react-router-dom";
import {useEffect,useState} from "react";
import {ArrowUpRight} from "lucide-react";
import {safeHttpsUrl} from "../../lib/publicUrl.mjs";
import {fetchProfile,fetchSocialLinks,fetchSubjects,fetchActivitiesPreview} from "../../services/portfolioService";
import {Architecture} from "../inspectable/Architecture";
import {InventoryLab} from "../inspectable/InventoryLab";
import {Skeleton} from "../inspectable/Skeleton";
import {exhibits} from "../inspectable/exhibits";
import "../inspectable/inspectable.css";
type Profile={full_name:string;resume_url:string|null};
type Social={id:string;label:string;url:string};
type Subject={id:string;name:string;course_count:number|null;description:string};
type Activity={id:string;title:string;description:string|null};
const firstSubjects=["computer_science","mathematics","art_photography","electrical_engineering","physics","communication"];
export function Homepage(){
 const [profile,setProfile]=useState<Profile|null>(null),[socials,setSocials]=useState<Social[]>([]),[subjects,setSubjects]=useState<Subject[]>([]),[activities,setActivities]=useState<Activity[]>([]);
 const [profileState,setProfileState]=useState<"loading"|"ready"|"error">("loading"),[subjectState,setSubjectState]=useState<"loading"|"ready"|"error">("loading"),[activityState,setActivityState]=useState<"loading"|"ready"|"error">("loading"),[inspect,setInspect]=useState(false);
 const [width,setWidth]=useState(()=>window.innerWidth);
 useEffect(()=>{
   let active=true;
   const fallback=window.setTimeout(()=>{if(active)setProfileState(s=>s==="loading"?"error":s)},5000);
   fetchProfile().then(r=>{if(!active)return;clearTimeout(fallback);if(r.error)setProfileState("error");else{setProfile(r.data as Profile);setProfileState("ready")}}).catch(()=>{if(active){clearTimeout(fallback);setProfileState("error")}});
   fetchSocialLinks().then(r=>{if(active&&!r.error)setSocials((r.data??[]) as Social[])}).catch(()=>{});
   fetchSubjects().then(r=>{if(active){setSubjects((r.data??[]) as Subject[]);setSubjectState(r.error?"error":"ready")}}).catch(()=>{if(active)setSubjectState("error")});
   fetchActivitiesPreview(3).then(r=>{if(active){setActivities((r.data??[]) as Activity[]);setActivityState(r.error?"error":"ready")}}).catch(()=>{if(active)setActivityState("error")});
   return()=>{active=false;clearTimeout(fallback)};
 },[]);
 useEffect(()=>{if(!inspect)return;const resize=()=>setWidth(window.innerWidth);resize();window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize)},[inspect]);
 const resume=safeHttpsUrl(profile?.resume_url);
 const total=subjects.reduce((n,s)=>n+(s.course_count??0),0);
 const preview=firstSubjects.map(id=>subjects.find(s=>s.id===id)).filter((s):s is Subject=>!!s);
 function scroll(id:string){document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}
 return <div className="ins-page"><div className="ins-wrap">
 {profileState==="loading"?<Skeleton kind="home" label="Loading profile"/>:<section className="ins-hero" aria-label="Introduction">
   <div><p className="ins-kicker">Portfolio / Sacramento, California</p><h1>Software beneath<br/>the <em>surface.</em></h1><p className="ins-mono">{profile?.full_name??"Kanageshwaran Dhakshinamoorthy"} / Computer Science graduate</p><p className="ins-lead">Backend development, databases and systems. Explore what I have built, how it works, and the evidence behind it.</p>
   <div className="ins-actions"><button type="button" className="ins-primary" onClick={()=>scroll("featured-work")}>Explore selected work <ArrowUpRight size={15} aria-hidden/></button><button type="button" onClick={()=>scroll("request-lab")}>Run a request →</button><button type="button" aria-expanded={inspect} aria-controls="portfolio-inspector" onClick={()=>setInspect(v=>!v)}>{inspect?"Close inspection ×":"Inspect this page +"}</button></div>
   <div className="ins-socials">{resume?<a href={resume} target="_blank" rel="noopener noreferrer">Résumé <ArrowUpRight size={13} aria-hidden/></a>:<Link to="/contact">Résumé &amp; contact <ArrowUpRight size={13} aria-hidden/></Link>}{socials.filter(x=>safeHttpsUrl(x.url)).map(x=><a key={x.id} href={safeHttpsUrl(x.url)} target="_blank" rel="noopener noreferrer">{x.label} <ArrowUpRight size={13} aria-hidden/></a>)}<Link to="/contact">Contact <ArrowUpRight size={13} aria-hidden/></Link></div>
   <p className="ins-caption">Selected projects · original coursework · engineering notes</p></div><Architecture/>
 </section>}
 {inspect&&<section id="portfolio-inspector" className="ins-inspector"><p className="ins-kicker">Inspect this page / observed data</p><h2>How this page works.</h2><div className="ins-inspect-grid"><div><strong>Browser / observed state</strong><pre>{'React interface\nViewport: '+width+' CSS px\nProfile: '+profileState+'\nCatalog: '+(subjectState==="ready"?subjects.length+" subjects / "+total+" courses":subjectState)}</pre></div><div><strong>Architecture</strong><pre>Public portfolio → read-only Supabase API{"\n"}Isolated lab → validated HTTP API{"\n"}→ {import.meta.env.VITE_PORTFOLIO_PUBLIC_LAB==="1"?"PostgreSQL":"SQLite"} fictional data → bounded response</pre></div></div><p className="ins-caption">No credentials, raw server logs or private database records are exposed.</p></section>}
 <InventoryLab/>
 <section id="featured-work" className="ins-section" aria-labelledby="ins-featured-heading">
  <div className="ins-rule">02 / Selected systems</div><h2 id="ins-featured-heading" className="ins-title">Evidence, not decoration.</h2><p className="ins-intro-copy">Three doors into my technical work: capstone evidence, image processing and relational databases.</p>
  <div className="ins-exhibit-grid">{exhibits.slice(0,3).map((p,i)=><Link className="ins-exhibit" key={p.id} to={"/exhibit/"+p.id}><figure><img src={p.image} alt={p.alt} width="960" height="560" loading="lazy" decoding="async"/></figure><p className="ins-caption">{String(i+1).padStart(2,"0")} / {p.category}</p><h3>{p.title}</h3><p>{p.summary}</p><span className="ins-link">Enter exhibit →</span></Link>)}</div>
 </section>
 <section className="ins-section"><div className="ins-rule">03 / Field notes</div><div className="ins-archive-preview"><div><h2 className="ins-title">A broader education.</h2><p>Coursework from Sacramento State and American River College. The full collection stays available without overwhelming the engineering work.</p><Link className="ins-link" to="/academic-work">Explore the complete index →</Link>{subjectState==="ready"&&<p className="ins-mono">{subjects.length} subjects / {total} courses</p>}</div><div>{subjectState==="loading"?<Skeleton kind="list" label="Loading academic archive"/>:subjectState==="error"?<p role="status">Archive counts unavailable. <Link to="/academic-work">Browse the catalog.</Link></p>:<div className="ins-mini-index">{preview.map(s=><Link key={s.id} to={"/subject/"+s.id}>{s.name}<span>{s.course_count??0} ↗</span></Link>)}</div>}</div></div></section>
 <section className="ins-section"><div className="ins-rule">04 / Creative practice</div><div className="ins-creative"><Link to="/exhibit/photography"><img src={exhibits[3].image} alt={exhibits[3].alt} width="960" height="560" loading="lazy" decoding="async"/></Link><div><div className="ins-kicker">Photography / original coursework</div><h2 className="ins-title">Light takes shape.</h2><p>Three collections. Film, digital imagery and studio lighting.</p><Link className="ins-link" to="/subject/art_photography">Explore the photography collection →</Link><div className="ins-activities">{activityState==="loading"?<Skeleton kind="list" label="Loading activities"/>:activities.map(a=><Link key={a.id} to={"/activities/"+a.id}><strong>{a.title}</strong>{a.description&&<span>{a.description}</span>}</Link>)}<Link to="/activities">All activities ↗</Link></div></div></div></section>
 <section className="ins-section ins-cta"><div><p className="ins-kicker">Let's connect</p><h2 className="ins-title">See what I can bring to your team.</h2></div><Link className="ins-primary" to="/contact">Contact <ArrowUpRight size={13} aria-hidden/></Link></section>
 </div></div>
}
