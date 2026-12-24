import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { fetchSubjects } from "../../services/portfolioService";
import "./archive.css";

type SubjectRow = { id: string; name: string; description: string; icon: string | null; course_count: number | null; };

export function AcademicWorkPage() {
  const [subjects, setSubjects] = useState<SubjectRow[]>([]);
  const [query,setQuery]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let active=true;
    fetchSubjects().then(res=>{if(active){setError(!!res.error);setSubjects((res.data??[]) as SubjectRow[]);setLoading(false)}}).catch(()=>{if(active){setError(true);setLoading(false)}});
    return ()=>{active=false};
  },[]);
  const normalized=query.trim().toLowerCase();
  const visible=subjects.filter(s=>!normalized || (s.name+" "+s.description).toLowerCase().includes(normalized));
  const total=subjects.reduce((sum,s)=>sum+(s.course_count??0),0);
  return <div className="academic-archive">
    <div className="archive-wrap">
      <section className="archive-heading"><p className="archive-label">ACADEMIC WORK / CATALOG</p><h1>Academic archive.</h1><p>Browse by subject to see coursework, technical demonstrations and creative work from Sacramento State and American River College.</p>
        {!loading&&!error&&<div className="archive-stats"><span><strong>{subjects.length}</strong> subjects</span><span><strong>{total}</strong> courses</span></div>}
      </section>
      <div className="archive-search-row"><label htmlFor="subject-search">Find a subject</label><div className="archive-search"><Search size={20} aria-hidden/><input id="subject-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search subjects or topics" /></div><span role="status">{loading?"Loading subjects…":error?"Catalog unavailable":visible.length+" of "+subjects.length+" subjects"}</span></div>
      {error?<p role="alert" className="archive-empty">The subject catalog couldn't load. Refresh to try again.</p>:loading?<p className="archive-empty" role="status">Loading academic archive…</p>:visible.length===0?<p className="archive-empty">No matching subjects. Try a different search.</p>:<div className="archive-grid">{visible.map(s=><Link key={s.id} to={"/subject/"+s.id} className="archive-card"><div className="archive-card-heading"><span className="archive-icon" aria-hidden>{s.icon||"📘"}</span><span className="archive-count">{s.course_count??0} {(s.course_count??0)===1?"course":"courses"}</span><ArrowUpRight size={20} aria-hidden/></div><h2>{s.name}</h2><p>{s.description}</p></Link>)}</div>}
    </div></div>;
}
