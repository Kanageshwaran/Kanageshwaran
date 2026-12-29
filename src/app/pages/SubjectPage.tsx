import {useEffect,useMemo,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {fetchSubjects,fetchCoursesBySubject,fetchToolsByCourseIds} from "../../services/portfolioService";
import {familyFor,groupFor,courseName} from "../inspectable/catalog";
import {Skeleton} from "../inspectable/Skeleton";
import {portfolioTone} from "../portfolioTheme.mjs";
import "../inspectable/inspectable.css";
type Subject={id:string;name:string;description:string;course_count:number|null};
type Course={id:string;name:string;description:string;term:string|null;assignment_count:number|null};
const math=[{title:"Calculus II",tag:"Integration & series",href:"/course/math401"},{title:"Linear algebra",tag:"Vectors & transformations",href:"/course/math410"},{title:"Differential equations",tag:"Models & change",href:"/course/math420"}];
const photo=[{title:"Light, held still.",tag:"ARTPH 300 / Film",href:"/course/artph300"},{title:"Where time turns.",tag:"ARTNM 328 / Digital imagery",href:"/course/artnm328"},{title:"Light takes shape.",tag:"ARTPH 360 / Studio",href:"/course/artph360"}];
export function SubjectPage(){
 const {subjectId}=useParams<{subjectId:string}>();const id=subjectId?.trim()??"";
 const [subjects,setSubjects]=useState<Subject[]>([]),[courses,setCourses]=useState<Course[]>([]),[tools,setTools]=useState<Record<string,string[]>>({}),[query,setQuery]=useState(""),[area,setArea]=useState(""),[loaded,setLoaded]=useState(""),[error,setError]=useState(false),[toolsError,setToolsError]=useState(false);
 useEffect(()=>{
  let active=true;setLoaded("");setError(false);setToolsError(false);setQuery("");setArea("");setCourses([]);setTools({});
  async function load(){try{const [s,c]=await Promise.all([fetchSubjects(),fetchCoursesBySubject(id)]);if(!active)return;if(s.error||c.error){setError(true);return}const rows=(c.data??[]) as Course[];setSubjects((s.data??[]) as Subject[]);setCourses(rows);
    if(rows.length){try{let t=await fetchToolsByCourseIds(rows.map(r=>r.id));if(!active)return;if(t.error)setToolsError(true);else{let map:Record<string,string[]>={};for(const row of (t.data??[]) as {course_id:string;tool:string}[])(map[row.course_id]??=[]).push(row.tool);setTools(map)}}catch{if(active)setToolsError(true)}}
  }catch{if(active)setError(true)}finally{if(active)setLoaded(id)}}
  if(id)load();else {setError(true);setLoaded(id)}
  return()=>{active=false};
 },[id]);
 const subject=subjects.find(s=>s.id===id);
 const groups=useMemo(()=>[...new Set(courses.map(c=>groupFor(c.id)))],[courses]);
 const visible=courses.filter(c=>(!area||groupFor(c.id)===area)&&(c.name+" "+(c.term??"")+" "+(c.description??"")+" "+(tools[c.id]??[]).join(" ")).toLowerCase().includes(query.trim().toLowerCase()));
 const feature=id==="computer_science"?[{title:"Spring of Life Church App",tag:"CSC 190 + 191 / Real client",href:"/project/sol"},{title:"Game of Life",tag:"CSC 133 / Java & OpenGL",href:"/course/csc133/assignment/game-of-life"},{title:"Inside the GPU",tag:"CSC 163 / CUDA parallel computing",href:"/course/csc163/assignment/convolution"},{title:"Data & simulation",tag:"CSC 148 / Python & SimPy",href:"/course/csc148"}]:id==="mathematics"?math:id==="art_photography"?photo:[];
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/academic-work">Academic archive</Link><span>/</span><span>{subject?.name??"Subject"}</span></nav>
 {loaded!==id?<Skeleton kind="subject" label="Loading subject courses"/>:error?<p className="ins-error" role="alert">The subject could not load. <Link to="/academic-work">Return to the academic archive.</Link></p>:!subject?<><h1 className="ins-title">Subject not found.</h1><Link to="/academic-work">Back to academic archive</Link></>:<>
 <header className="ins-subject-head"><div><p className="ins-kicker">Field {String(subjects.indexOf(subject)+1).padStart(2,"0")} / {familyFor(id)}</p><h1>{subject.name}.</h1><p>{subject.description}</p></div><div className="ins-head-count"><strong>{courses.length}</strong><span>courses</span></div></header>
 <div className="ins-subject-layout"><aside className="ins-field-nav"><h2>Subject index</h2>{subjects.map(s=><Link key={s.id} to={"/subject/"+s.id} aria-current={s.id===id?"page":undefined}><span>{s.name}</span><span>{s.course_count??0}</span></Link>)}</aside>
 <div>{feature.length>0&&<><div className="ins-rule ins-no-margin">Start with selected work</div><div className="ins-feature-strip" data-feature-count={feature.length}>{feature.map(p=><Link key={p.href} to={p.href} data-feature-tone={portfolioTone(p.href)}><span className="ins-caption">{p.tag}</span><h3>{p.title}</h3><span>Explore evidence ↗</span></Link>)}</div></>}
 <div className="ins-search"><label htmlFor="course-search">Find a course</label><input type="search" id="course-search" value={query} placeholder="Course, term, topic or tool" onChange={e=>setQuery(e.target.value)}/><label className="ins-sr" htmlFor="topic-filter">Filter by topic</label><select id="topic-filter" value={area} onChange={e=>setArea(e.target.value)}><option value="">All topics</option>{groups.map(g=><option key={g}>{g}</option>)}</select>{(query||area)&&<button type="button" onClick={()=>{setQuery("");setArea("")}}>Clear filters</button>}<span role="status">{visible.length} of {courses.length} courses</span></div>
 {toolsError&&<p role="status" className="ins-muted">Course tools are temporarily unavailable. Course records are still visible.</p>}
 {visible.length===0?<p>No matching courses.</p>:groups.map(g=>{const rows=visible.filter(c=>groupFor(c.id)===g);return rows.length?<section className="ins-course-group" key={g}><h2>{g}</h2>{rows.map(c=>{const {code,title}=courseName(c.name,c.id);return <article className="ins-course" key={c.id}><div className="ins-course-row"><span className="ins-mono ins-course-code">{code}</span><strong>{title}</strong><span className="ins-course-term">{c.term??"Term not listed"}</span>{(c.assignment_count??0)>0?<Link to={"/course/"+c.id} aria-label={"Open "+c.name}>Open course ↗</Link>:<span className="ins-caption">Overview only</span>}</div><details><summary>Course details{(c.assignment_count??0)>0?" · "+c.assignment_count+" posted "+(c.assignment_count===1?"assignment":"assignments"):""}</summary><p>{c.description}</p>{(tools[c.id]??[]).length>0&&<p className="ins-mono">Tools: {(tools[c.id]??[]).join(" · ")}</p>}</details></article>})}</section>:null})}
 </div></div></>}
 </div></div>
}
