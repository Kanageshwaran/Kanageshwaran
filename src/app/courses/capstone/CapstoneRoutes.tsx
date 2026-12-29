import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {fetchCourseById,fetchAssignmentsByCourse} from '../../../services/portfolioService';
import {SolCaseStudyContent} from './SolCaseStudyContent';
import '../../inspectable/inspectable.css';
import './capstone.css';

const phases={
 csc190:{id:'csc190',assignmentId:'0b6d2766-3556-4096-baa8-e05cefd4f425',title:'CSC 190: Senior Project Part I',term:'Spring 2025',heading:'Discovery and planning.',intro:'The first semester focused on understanding client needs and defining the project. The team charter set goals for a mobile app, and requirements, mockups, backlog and feedback established the implementation plan.',work:['Client requirements and project charter','Agile planning and backlog','Figma concept and role-based workflows','Initial architecture and documentation'],tools:'Jira / Figma / GitHub',next:'csc191' as const},
 csc191:{id:'csc191',assignmentId:'edf407e0-ddec-42d4-bdac-c53758832646',title:'CSC 191: Senior Project Part II',term:'Fall 2025',heading:'Implementation and verification.',intro:'The second semester connected the application to data-backed services, integrated features, tested workflows and prepared documentation. My personal contributions included Docker development setup, media integration, inventory workflows and automated testing.',work:['React Native and Expo implementation','Supabase / PostgreSQL integration and developer environment setup','Unit, integration and end-to-end testing','Client documentation and deployment planning'],tools:'React Native / Expo / Docker / Supabase / Jest / Maestro',next:'csc190' as const},
} as const;
type Phase=keyof typeof phases;
type Result={status:'loading'|'ready'|'unavailable',names:Record<string,string>,terms:Record<string,string>};
function useVisibleCapstone(keys:string,retry:number){
 const [result,setResult]=useState<Result>({status:'loading',names:{},terms:{}});
 useEffect(()=>{let active=true;setResult({status:'loading',names:{},terms:{}});(async()=>{
  try{
   const ids=keys.split(',') as Phase[];
   const responses=await Promise.all(ids.map(async id=>{const [course,assignments]=await Promise.all([fetchCourseById(id),fetchAssignmentsByCourse(id)]);return {id,course,assignments}}));
   const ok=responses.every(({id,course,assignments})=>!course.error&&!assignments.error&&course.data?.id===id&&course.data.subject_id==='computer_science'&&course.data.is_visible===true&&(assignments.data??[]).some((a)=>a.id===phases[id].assignmentId&&a.course_id===id&&a.is_visible===true));
   if(!active)return;
   setResult(ok?{status:'ready',names:Object.fromEntries(responses.map(({id,course})=>[id,course.data!.name])),terms:Object.fromEntries(responses.map(({id,course})=>[id,course.data!.term??phases[id].term]))}:{status:'unavailable',names:{},terms:{}});
  }catch{if(active)setResult({status:'unavailable',names:{},terms:{}})}
 })();return()=>{active=false};},[keys,retry]);return result;
}
function Breadcrumb({end}:{end:string}){
 return <nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/academic-work">Academic archive</Link><span>/</span><Link to="/subject/computer_science">Computer Science</Link><span>/</span><span>{end}</span></nav>
}
function Unavailable({retry}:{retry:()=>void}){
 return <section role="alert"><h1 className="ins-title">Capstone information unavailable.</h1><p>The requested course could not be verified as visible in the academic catalog.</p><button type="button" onClick={retry}>Try again</button> <Link to="/subject/computer_science">Return to the course index</Link></section>
}
export function CapstoneCourse({phase}:{phase:Phase}){
 const [retry,setRetry]=useState(0);const result=useVisibleCapstone(phase,retry);const data=phases[phase];
 return <div className="ins-page"><div className="ins-wrap"><Breadcrumb end={phase.toUpperCase()} />{result.status==='loading'?<p role="status">Loading the capstone course…</p>:result.status==='unavailable'?<Unavailable retry={()=>setRetry(n=>n+1)}/>:<article className="sol-course">
 <header className="sol-hero"><div className="sol-hero-text"><p className="sol-eyebrow">{result.names[phase]} / {result.terms[phase]}</p><h1>{data.heading}</h1><p className="sol-lead">Spring of Life Church App</p><p>{data.intro}</p><div className="sol-hero-links"><Link to="/project/sol">Read the complete SOL case study ↗</Link><Link to={'/course/'+data.next}>{data.next.toUpperCase()} / Other semester</Link></div></div><aside className="sol-hero-evidence"><span className="sol-eyebrow">Capstone / two semesters</span><div><strong>{phase==='csc190'?'01':'02'}</strong><span>{result.terms[phase]}</span></div><p>Part of one team project, not a separate standalone app.</p></aside></header>
 <section className="sol-course-record"><p className="sol-eyebrow">Course evidence</p><h2>{data.title}</h2><ul>{data.work.map(x=><li key={x}>{x}</li>)}</ul><p className="sol-stack">Tools: {data.tools}</p><p>Both course records lead to a single project case study, with the team scope, personal contribution records and historical testing evidence clearly distinguished.</p><Link className="ins-primary" to="/project/sol">View SOL capstone case study ↗</Link></section>
 </article>}</div></div>
}
export function SolCapstone(){
 const [retry,setRetry]=useState(0);const result=useVisibleCapstone('csc190,csc191',retry);
 return <div className="ins-page"><div className="ins-wrap"><Breadcrumb end="SOL capstone"/>{result.status==='loading'?<p role="status">Loading the capstone case study…</p>:result.status==='unavailable'?<Unavailable retry={()=>setRetry(n=>n+1)}/>:<SolCaseStudyContent/>}</div></div>
}
