import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {fetchActivities} from "../../services/portfolioService";
import {formatDateRange} from "../inspectable/dates";
import {Skeleton} from "../inspectable/Skeleton";
import "../inspectable/inspectable.css";
type Row={id:string;title:string;description:string|null;organization:string|null;location:string|null;start_date:string|null;end_date:string|null};
export function ActivitiesPage(){
 const [rows,setRows]=useState<Row[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 useEffect(()=>{let active=true;fetchActivities().then(r=>{if(active){setError(!!r.error);setRows((r.data??[]) as Row[]);setLoading(false)}}).catch(()=>{if(active){setError(true);setLoading(false)}});return()=>{active=false}},[]);
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Activities</span></nav><header className="ins-subject-head"><div><p className="ins-kicker">Field notes / beyond coursework</p><h1>Activities.</h1><p>Photography, ongoing learning and other work outside coursework.</p></div><div className="ins-actions"><Link className="ins-primary" to="/subject/art_photography">Photography collection ↗</Link></div></header>
 {loading?<Skeleton kind="list" label="Loading activities"/>:error?<p role="alert" className="ins-error">Activities are temporarily unavailable.</p>:rows.length?<div className="ins-longform">{rows.map((a,i)=><article key={a.id}><p className="ins-kicker">{String(i+1).padStart(2,"0")} / Activity</p><h2>{a.title}</h2><p>{a.description??"View details"}</p><p className="ins-mono">{[a.organization,a.location,formatDateRange(a.start_date,a.end_date)].filter(Boolean).join(" · ")}</p><Link className="ins-link" to={"/activities/"+a.id} aria-label={"Read more about "+a.title}>Read more →</Link></article>)}</div>:<p role="status">No activities published yet.</p>}
 </div></div>
}
