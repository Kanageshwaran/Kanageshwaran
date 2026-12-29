import "./inspectable.css";
export function Skeleton({kind="subject",label="Loading content"}:{kind?:"home"|"subject"|"archive"|"route"|"list";label?:string}){
 return <section className={"ins-skeleton ins-skeleton-"+kind} role="status" aria-label={label} aria-busy="true">
  <span className="ins-sr">{label}</span>
  <div aria-hidden="true">
   {kind==="home"?<div className="ins-skel-hero"><div><i className="ins-skel ins-width30"/><i className="ins-skel ins-skel-title ins-width85"/><i className="ins-skel ins-skel-title ins-width65"/><i className="ins-skel ins-width65"/><i className="ins-skel ins-width85"/><div className="ins-skel-buttons"><i className="ins-skel"/><i className="ins-skel"/></div></div><div><i className="ins-skel ins-skel-figure"/><i className="ins-skel ins-width85"/><i className="ins-skel ins-width65"/></div></div>:kind==="list"?<div className="ins-skel-rows">{Array.from({length:3},(_,i)=><div className="ins-skel-row" key={i}><i className="ins-skel"/><i className="ins-skel"/><i className="ins-skel"/></div>)}</div>:<>
    <div className="ins-skel-cover"><i className="ins-skel ins-width30"/><i className="ins-skel ins-skel-title ins-width65"/><i className="ins-skel ins-width85"/></div>
    <div className={kind==="subject"?"ins-skel-subject":"ins-skel-rows"}>{kind==="subject"&&<div className="ins-skel-index">{Array.from({length:7},(_,i)=><i className="ins-skel" key={i}/>)}</div>}<div><div className="ins-skel-buttons"><i className="ins-skel"/><i className="ins-skel"/><i className="ins-skel"/></div>{Array.from({length:6},(_,i)=><div key={i} className="ins-skel-row"><i className="ins-skel"/><i className="ins-skel"/><i className="ins-skel"/></div>)}</div></div>
   </>}
  </div>
 </section>;
}
