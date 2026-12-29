import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {safeHttpsUrl} from "../../lib/publicUrl.mjs";
import {fetchContactProfile,fetchSocialLinks} from "../../services/portfolioService";
import {Skeleton} from "../inspectable/Skeleton";
import "../inspectable/inspectable.css";
type Profile={full_name:string;email:string;resume_url:string|null};
type Social={id:string;label:string;url:string;icon:string|null};
export function ContactPage(){
 const [profile,setProfile]=useState<Profile|null>(null),[links,setLinks]=useState<Social[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 useEffect(()=>{let active=true;Promise.allSettled([fetchContactProfile(),fetchSocialLinks()]).then(([p,s])=>{if(!active)return;const pr=p.status==="fulfilled"?p.value:null,sl=s.status==="fulfilled"?s.value:null;if(pr&&!pr.error)setProfile(pr.data as Profile);if(sl&&!sl.error)setLinks((sl.data??[]) as Social[]);setError(!pr||!!pr.error||!sl||!!sl.error);setLoading(false)});return()=>{active=false}},[]);
 const email=profile?.email??"",mailto=/^[^\s@?&#\r\n]+@[^\s@?&#\r\n]+\.[^\s@?&#\r\n]+$/.test(email)?"mailto:"+email:undefined,resume=safeHttpsUrl(profile?.resume_url);
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Contact</span></nav><header className="ins-subject-head"><div><p className="ins-kicker">Contact / professional links</p><h1>Let’s connect.</h1><p>Connect about software, databases, systems, technical projects or photography. My résumé and professional profiles are available below.</p></div></header>
 {loading?<Skeleton kind="list" label="Loading contact links"/>:null}{error&&<p className="ins-error" role="status">Some contact links could not be loaded. Refresh to try again.</p>}
 <div className="ins-contact-list">{mailto&&<a href={mailto}><h2>Email</h2><span>{email}</span><span>↗</span></a>}{resume&&<a href={resume} target="_blank" rel="noopener noreferrer"><h2>Résumé</h2><span>Open the current PDF résumé.</span><span>↗</span></a>}{links.filter(l=>safeHttpsUrl(l.url)).map(l=><a key={l.id} href={safeHttpsUrl(l.url)} target="_blank" rel="noopener noreferrer"><h2>{l.label}</h2><span>Open professional profile.</span><span>↗</span></a>)}</div><Link className="ins-link" to="/#featured-work">Back to selected work →</Link></div></div>
}
