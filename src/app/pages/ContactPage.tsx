import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Github, Linkedin, Handshake, Download, ArrowUpRight } from "lucide-react";
import { safeHttpsUrl } from "../../lib/publicUrl.mjs";
import { fetchProfile, fetchSocialLinks } from "../../services/portfolioService";
import "./archive.css";

type Profile={full_name:string,email:string,resume_url:string|null};
type Social={id:string,label:string,url:string,icon:string|null};
function icon(s:Social){const k=(s.icon??s.label).toLowerCase();if(k.includes("linkedin"))return <Linkedin size={24} aria-hidden/>;if(k.includes("github"))return <Github size={24} aria-hidden/>;if(k.includes("handshake"))return <Handshake size={24} aria-hidden/>;return <ArrowUpRight size={24} aria-hidden/>;}
export function ContactPage(){
 const [profile,setProfile]=useState<Profile|null>(null);const [links,setLinks]=useState<Social[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState(false);
 useEffect(()=>{let active=true;Promise.allSettled([fetchProfile(),fetchSocialLinks()]).then(([p,s])=>{if(!active)return;const pr=p.status==="fulfilled"?p.value:null;const sl=s.status==="fulfilled"?s.value:null;if(pr&&!pr.error)setProfile(pr.data as Profile);if(sl&&!sl.error)setLinks((sl.data??[]) as Social[]);setError(!pr||!!pr.error||!sl||!!sl.error);setLoading(false)});return()=>{active=false}},[]);
 const email=profile?.email??"";const mailto=/^[^\s@?&#\r\n]+@[^\s@?&#\r\n]+\.[^\s@?&#\r\n]+$/.test(email)?"mailto:"+email:undefined;const resume=safeHttpsUrl(profile?.resume_url);
 return <div className="academic-archive"><div className="archive-wrap"><section className="archive-heading"><p className="archive-label">CONTACT / PROFESSIONAL LINKS</p><h1>Get in touch.</h1><p>Connect about software, systems, security, projects or photography. My résumé and professional profiles are available below.</p></section>
 {loading&&<p className="archive-empty" role="status">Loading contact links…</p>}{error&&<p className="archive-empty" role="status">Some contact links could not be loaded. Please refresh to try again.</p>}
 <div className="archive-grid" style={{marginTop:28}}>
 {mailto&&<a className="archive-card" href={mailto}><div className="archive-card-heading"><Mail size={24} aria-hidden/><ArrowUpRight size={20} aria-hidden style={{marginLeft:"auto"}}/></div><h2>Email</h2><p style={{overflowWrap:"anywhere"}}>{email}</p></a>}
 {resume&&<a className="archive-card" href={resume} target="_blank" rel="noopener noreferrer"><div className="archive-card-heading"><Download size={24} aria-hidden/><ArrowUpRight size={20} aria-hidden style={{marginLeft:"auto"}}/></div><h2>Résumé</h2><p>Open the current PDF résumé.</p></a>}
 {links.filter(l=>safeHttpsUrl(l.url)).map(l=><a className="archive-card" key={l.id} href={safeHttpsUrl(l.url)} target="_blank" rel="noopener noreferrer"><div className="archive-card-heading">{icon(l)}<ArrowUpRight size={20} aria-hidden style={{marginLeft:"auto"}}/></div><h2>{l.label}</h2><p>Open professional profile.</p></a>)}
 </div><Link to="/" style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:25,color:"var(--ar-accent)",fontWeight:700}}>Back to selected work <ArrowUpRight size={16} aria-hidden/></Link></div></div>;
}
