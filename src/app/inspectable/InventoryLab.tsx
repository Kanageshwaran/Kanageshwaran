import {useEffect,useState,useRef} from "react";
import {Link} from "react-router-dom";
import {Skeleton} from "./Skeleton";
type Item={id:string;name:string;available:number};
type RequestRow={id:string;itemId:string;item:string;quantity:number;status:"PENDING"|"APPROVED"};
type Payload={items?:Item[]; request?:RequestRow|null; error?:string; trace?:{steps:string[];message:string}};
type Trace={path:string;method:string;operation?:string;status:number;elapsed:number;message:string;steps:string[];error?:string;response:Record<string,unknown>};
const api="/api/portfolio-lab";
const local=import.meta.env.DEV&&import.meta.env.VITE_PORTFOLIO_LAB==="1";
const publicLab=import.meta.env.VITE_PORTFOLIO_PUBLIC_LAB==="1";
const enabled=local||publicLab;
const service=publicLab?"public PostgreSQL sandbox":"local SQLite demo";
export function InventoryLab(){
 const [items,setItems]=useState<Item[]>([]),[request,setRequest]=useState<RequestRow|null>(null),[item,setItem]=useState("mic"),[qty,setQty]=useState("1");
 const [resetConfirm,setResetConfirm]=useState(false),[pendingAction,setPendingAction]=useState("");
 const [loading,setLoading]=useState(local),[error,setError]=useState(""),[trace,setTrace]=useState<Trace|null>(null),[ready,setReady]=useState(false);
 const working=useRef(false),active=useRef(true),abort=useRef<AbortController|null>(null);
 async function call(path:string,method="GET",body?:object){
  if(!enabled||working.current)return;
  working.current=true;setLoading(true);setError("");const controller=new AbortController();abort.current=controller;const start=performance.now();
  const timeout=window.setTimeout(()=>controller.abort(),12000);
  const action=path==="/state"?"state":path==="/requests"?"request":path==="/reset"?"reset":"approve";
  const payload=publicLab?{action,...(body??{}),...(action==="approve"?{requestId:decodeURIComponent(path.split("/")[2])}:{})}:body;
  setPendingAction(action);
  const requestPath=publicLab?api:api+path;
  const requestMethod=publicLab?"POST":method;
  try{
   const res=await fetch(requestPath,{method:requestMethod,credentials:"same-origin",headers:payload?{"Content-Type":"application/json"}:undefined,body:payload?JSON.stringify(payload):undefined,signal:controller.signal});
   const result:Payload=await res.json();
   if(!active.current||controller.signal.aborted||abort.current!==controller)return;
   if(!res.ok){setError(result.error??"The sandbox rejected the operation.");if(res.status===401)setReady(false)}
   else if(result.items){setItems(result.items);setRequest(result.request??null);setReady(true)}
   const sanitized:Record<string,unknown>=res.ok?{request:result.request,items:result.items}:{error:result.error};
   setTrace({path:publicLab?requestPath:api+path.replace(/\/requests\/[^/]+\/approve$/,"/requests/[session request]/approve"),method:requestMethod,operation:publicLab?action:undefined,status:res.status,elapsed:Math.round(performance.now()-start),message:result.trace?.message??"Response received.",steps:result.trace?.steps??[],error:res.ok?undefined:result.error,response:sanitized});
  }catch{if(active.current&&abort.current===controller){setError("The isolated demo service is unavailable. Please retry.");setReady(false);setTrace(null)}}
  finally{clearTimeout(timeout);if(abort.current===controller){working.current=false;if(active.current){setLoading(false);setPendingAction("")}}}
 }
 useEffect(()=>{active.current=true;if(local&&!publicLab)call("/state");return()=>{active.current=false;abort.current?.abort();working.current=false;abort.current=null}},[]);
 const quantity=Number(qty);
 const quantityValid=qty.trim()!==""&&Number.isInteger(quantity)&&quantity>=1&&quantity<=8;
 const available=items.find(x=>x.id===item)?.available;
 const waitingLabel=pendingAction==="request"?"Submitting request...":pendingAction==="approve"?"Approving request...":pendingAction==="reset"?"Resetting demo...":"Starting session...";
 function resetDemo(){setResetConfirm(false);setQty("1");call("/reset","POST",{})}
 return <section id="request-lab" className="ins-section" aria-labelledby="request-title">
 <div className="ins-rule">01 / Follow a request</div><h2 className="ins-title" id="request-title">One action. Four layers.</h2><p className="ins-intro-copy">An isolated equipment-request exhibit inspired by the capstone. Fictional equipment only. Never connected to the original church application or production portfolio database.</p>
 {!enabled?<div className="ins-note"><strong>Interactive backend currently unavailable.</strong><p>The isolated service is not enabled in this build. Read the existing <Link to="/course/csc193a/assignment/sol">capstone evidence and browser reconstruction</Link> instead.</p></div>:<div className="ins-request">
  <div className="ins-request-app"><div className="ins-kicker">Frontend / session-scoped fictional inventory</div><h3>Borrow equipment</h3><p className="ins-caption">{service} / 30-minute session</p>
  {loading&&!ready?<Skeleton kind="list" label="Loading demo inventory"/>:items.map(x=><div key={x.id} className="ins-stock"><span>{x.name}</span><span>{x.available} available</span></div>)}
  {ready?<form className="ins-request-form" noValidate onSubmit={e=>{e.preventDefault();if(quantityValid&&!resetConfirm)call("/requests","POST",{itemId:item,quantity})}}>
   <label htmlFor="lab-item">Item<select id="lab-item" aria-label="Item" value={item} onChange={e=>setItem(e.target.value)}>{items.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select></label><label htmlFor="lab-qty">Quantity<input id="lab-qty" aria-label="Quantity" aria-invalid={!quantityValid} aria-describedby="lab-qty-hint" type="number" min={1} max={8} value={qty} onChange={e=>setQty(e.target.value)}/></label>
   <p id="lab-qty-hint" className={"ins-form-hint"+(!quantityValid?" ins-field-error":"")} aria-live="polite">{!quantityValid?"Enter a whole number from 1 to 8.":available!==undefined&&quantity>available?"Requested quantity exceeds stock; the server will demonstrate rejection.":"Choose a whole quantity from 1 to 8."}</p>
   <div className="ins-actions"><button className="ins-primary" type="submit" disabled={loading||resetConfirm||!quantityValid||request?.status==="PENDING"}>{loading&&pendingAction==="request"?"Submitting...":"Submit request"}</button>{!resetConfirm?<button type="button" onClick={()=>setResetConfirm(true)} disabled={loading}>Reset demo</button>:<><button type="button" onClick={resetDemo} disabled={loading}>Confirm reset</button><button type="button" onClick={()=>setResetConfirm(false)}>Cancel</button></>}</div>
   {resetConfirm&&<p className="ins-form-hint" role="status">Reset clears your fictional request and restores the stock for this session only.</p>}
  </form>:!loading?<button type="button" className="ins-primary" onClick={()=>call("/state")}>Start or retry demo session</button>:null}
  {error&&<p role="alert" className="ins-error">{error}</p>}
  {request&&<div className="ins-request-result"><span>{request.item} × {request.quantity}</span><strong>{request.status}</strong></div>}
  {request?.status==="PENDING"&&<button type="button" disabled={loading||resetConfirm} onClick={()=>call("/requests/"+encodeURIComponent(request.id)+"/approve","PATCH",{})}>{loading&&pendingAction==="approve"?"Approving...":"Approve pending request"}</button>}
  <p className="ins-caption" role="status">{loading?"Waiting for the sandbox API…":ready?"Sandbox connected · session expires after 30 minutes":"No active demo session"}</p>
  </div><div className="ins-request-trace" aria-busy={loading}><div className="ins-kicker">Inspect / actual HTTP response</div><h3>Under the surface.</h3>
   <div className="ins-steps" aria-label="Server operation steps">{["interface","validate","store","respond"].map((name,i)=><div key={name} className={trace?.steps.includes(name)?(trace.error&&name===trace.steps.at(-1)?"failed":"done"):""}><small>{String(i+1).padStart(2,"0")}</small>{name}</div>)}</div>
   <div className="ins-caption">Observed request + response · browser round-trip time</div>
   <pre className="ins-response" aria-live="polite">{trace?trace.method+" "+trace.path+(trace.operation?" — "+trace.operation:"")+"\n"+trace.status+" · "+trace.elapsed+" ms\n"+JSON.stringify(trace.response,null,2):"Awaiting a response from the isolated service."}</pre>
   <p className="ins-muted">{trace?.message??"No production logs or credentials are shown."}</p>
  </div></div>}
 </section>
}
