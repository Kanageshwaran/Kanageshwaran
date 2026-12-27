import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {fetchAboutSections} from "../../services/portfolioService";
import {Skeleton} from "../inspectable/Skeleton";
import "../inspectable/inspectable.css";
type Section={id:string;title:string;content:string;sort_order:number|null};
export function AboutPage(){
 const [sections,setSections]=useState<Section[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 useEffect(()=>{let active=true;fetchAboutSections().then(r=>{if(active){setError(!!r.error);setSections((r.data??[]) as Section[]);setLoading(false)}}).catch(()=>{if(active){setError(true);setLoading(false)}});return()=>{active=false}},[]);
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>About</span></nav><header className="ins-subject-head"><div><p className="ins-kicker">About / professional direction</p><h1>About me</h1><p>My academic background, technical interests, and approach to software development.</p></div></header>
 {loading?<Skeleton kind="list" label="Loading about content"/>:error?<p role="alert" className="ins-error">About content is temporarily unavailable.</p>:sections.length?<div className="ins-longform">{sections.map((s,i)=><article key={s.id}><p className="ins-kicker">{String(i+1).padStart(2,"0")} / Profile</p><h2>{s.title}</h2><div className="ins-prose">{s.content}</div></article>)}</div>:<p className="ins-muted">No about sections published yet.</p>}
 <div className="ins-actions"><Link className="ins-primary" to="/#featured-work">Explore selected work →</Link><Link className="ins-link" to="/contact">Résumé &amp; contact →</Link></div></div></div>
}
