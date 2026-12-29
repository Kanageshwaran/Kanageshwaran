import {Link,useParams} from "react-router-dom";
import {exhibits} from "./exhibits";
import "./inspectable.css";
export function ExhibitPage(){
 const {id}=useParams();const index=exhibits.findIndex(x=>x.id===id);if(index<0)return <div className="ins-page"><div className="ins-wrap"><h1>Exhibit not found.</h1><Link to="/#featured-work">Selected work</Link></div></div>;
 const p=exhibits[index],prev=exhibits[(index+exhibits.length-1)%exhibits.length],next=exhibits[(index+1)%exhibits.length];
 return <div className="ins-page"><div className="ins-wrap">
  <nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/#featured-work">Selected work</Link><span>/</span><span>Exhibit {index+1}</span></nav>
  <div className="ins-exhibit-nav"><Link to={"/exhibit/"+prev.id}>← Previous exhibit</Link><span>EXHIBIT {String(index+1).padStart(2,"0")} / 04</span><Link to={"/exhibit/"+next.id}>Next exhibit →</Link></div>
  <header className="ins-subject-head"><div><p className="ins-kicker">{p.category}</p><h1>{p.title}</h1><p>{p.summary}</p><div className="ins-actions"><Link className="ins-primary" to={p.href}>View existing evidence ↗</Link>{p.id==="sol"&&<Link to="/#request-lab">Explore the isolated request exhibit →</Link>}</div></div><span className="ins-count">{String(index+1).padStart(2,"0")}</span></header>
  <section className="ins-project-detail"><figure><img src={p.image} alt={p.alt} decoding="async" width="960" height="560"/><figcaption className="ins-caption">{p.caption}</figcaption></figure><div><p className="ins-kicker">What I can substantiate</p><h2 className="ins-title">Contribution & evidence.</h2><p>{p.contribution}</p><p className="ins-mono">{p.tags.join(" · ")}</p><p>{p.id==="sol"?"The dedicated capstone links public contribution records and clearly distinguishes team work, summarized historical evidence and fictional reconstructions.":"The linked showcase retains the original evidence and distinguishes reconstructions from archived work."}</p></div></section>
 </div></div>
}
