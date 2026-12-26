import {useEffect,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {safeHttpsUrl} from "../../lib/publicUrl.mjs";
import {fetchActivityById} from "../../services/portfolioService";
import {formatDateRange} from "../inspectable/dates";
import {Skeleton} from "../inspectable/Skeleton";
import "../inspectable/inspectable.css";
type Row={title:string;description:string|null;story:string|null;organization:string|null;location:string|null;cover_image_url:string|null;start_date:string|null;end_date:string|null};
export function ActivityPage(){
 const id=useParams<{activityId:string}>().activityId?.trim()??"";
 const [activity,setActivity]=useState<Row|null>(null),[loaded,setLoaded]=useState(""),[error,setError]=useState(false);
 useEffect(()=>{let active=true;setLoaded("");setError(false);setActivity(null);if(id)fetchActivityById(id).then(r=>{if(active){setError(!!r.error);setActivity(r.error?null:r.data as Row);setLoaded(id)}}).catch(()=>{if(active){setError(true);setLoaded(id)}});return()=>{active=false}},[id]);
 const image=safeHttpsUrl(activity?.cover_image_url);
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/activities">Activities</Link><span>/</span><span>Details</span></nav>
 {loaded!==id?<Skeleton kind="route" label="Loading activity"/>:error||!activity?<><h1 className="ins-title">Activity unavailable.</h1><Link to="/activities">Back to activities</Link></>:<>
 <header className="ins-subject-head"><div><p className="ins-kicker">Activity / field notes</p><h1>{activity.title}</h1>{activity.description&&<p>{activity.description}</p>}</div></header>
 {image&&<figure className="ins-activity-cover"><img src={image} alt={activity.title} loading="lazy" decoding="async"/></figure>}
 <div className="ins-activity-meta"><div><span>Organization</span><strong>{activity.organization??"—"}</strong></div><div><span>Location</span><strong>{activity.location??"—"}</strong></div><div><span>Dates</span><strong>{formatDateRange(activity.start_date,activity.end_date)??"—"}</strong></div></div>
 <div className="ins-longform"><article><h2>Story.</h2><div className="ins-prose">{activity.story??"Story not added yet."}</div></article></div></>}
 </div></div>
}
