import {Link} from "react-router-dom";
import {useEffect,useState} from "react";
import {fetchSubjects} from "../../services/portfolioService";
import {familyFor,families} from "../inspectable/catalog";
import {Skeleton} from "../inspectable/Skeleton";
import "../inspectable/inspectable.css";
type SubjectRow={id:string;name:string;description:string;icon:string|null;course_count:number|null};
export function AcademicWorkPage(){
 const [subjects,setSubjects]=useState<SubjectRow[]>([]),[query,setQuery]=useState(""),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 useEffect(()=>{let live=true;fetchSubjects().then(r=>{if(live){setError(!!r.error);setSubjects((r.data??[]) as SubjectRow[]);setLoading(false)}}).catch(()=>{if(live){setError(true);setLoading(false)}});return()=>{live=false}},[]);
 const q=query.trim().toLowerCase(),visible=subjects.filter(s=>(s.name+" "+s.description).toLowerCase().includes(q)),total=subjects.reduce((n,s)=>n+(s.course_count??0),0);
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Academic archive</span></nav>
 {loading?<Skeleton kind="archive" label="Loading academic catalog"/>:<><header className="ins-subject-head"><div><p className="ins-kicker">Field notes / Academic catalog</p><h1>All the work,<br/>in one index.</h1><p>Search coursework, technical demonstrations and creative work from Sacramento State and American River College.</p></div>{!error&&<div className="ins-head-count"><strong>{subjects.length}</strong><span>subjects</span><strong>{total}</strong><span>courses</span></div>}</header>
 {error?<p className="ins-error" role="alert">The academic catalog could not load. Refresh to try again.</p>:<><div className="ins-search"><label htmlFor="subject-search">Find a subject</label><input id="subject-search" type="search" value={query} placeholder="Subject or topic" onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" onClick={()=>setQuery("")}>Clear search</button>}<span role="status">{visible.length} of {subjects.length} subjects</span></div>{visible.length===0?<p>No matching subjects. Try another search.</p>:families.map(family=>{const list=visible.filter(s=>familyFor(s.id)===family);return list.length>0?<section className="ins-catalog-group" key={family}><h2>{family}<span>{list.length} subjects</span></h2>{list.map(s=><Link className="ins-catalog-row" key={s.id} to={"/subject/"+s.id}><span className="ins-mono">{String(subjects.indexOf(s)+1).padStart(2,"0")}</span><strong>{s.name}</strong><span className="ins-catalog-desc">{s.description}</span><span className="ins-catalog-count">{s.course_count??0} ↗</span></Link>)}</section>:null})}</>}
 </>}
 </div></div>
}
