import {useState} from "react";
const publicLab=import.meta.env.VITE_PORTFOLIO_PUBLIC_LAB==="1";
const layers=[
 {name:"Interface",description:"The React interface renders the portfolio and collects controlled input."},
 {name:"API",description:"The isolated backend validates a request and returns a bounded JSON response."},
 {name:"Data",description:(publicLab?"PostgreSQL":"SQLite")+" stores only fictional, session-scoped records. Approval and inventory updates occur in one transaction."},
 {name:"Response",description:"The UI renders the returned state and status, rather than assuming an operation succeeded."},
];
export function Architecture(){
 const [active,setActive]=useState(0);
 return <div className="ins-layer-panel"><div className="ins-caption">PLATE 001 / ANATOMY OF THE DEMO</div>
 <div className="ins-plate"><svg viewBox="0 0 560 340" role="img" aria-label="Exploded diagram of frontend, API, database and response. Select a layer below to explore.">
 <g className="ins-planes">
 <path className={active===3?"active":""} d="M44 247 339 207 495 272 202 313Z"/>
 <path className={active===2?"active":""} d="M44 186 339 146 495 211 202 252Z"/>
 <path className={active===1?"active":""} d="M44 125 339 85 495 150 202 191Z"/>
 <path className={active===0?"active":""} d="M44 64 339 24 495 89 202 130Z"/>
 </g><g className="ins-guides"><path d="M44 64v183M339 24v183M495 89v183M202 130v183"/></g>
 <g className="ins-plate-text"><text x="115" y="69" transform="rotate(-8 115 69)" fontSize="18" fontFamily="Georgia">Interface / View of the page</text><text x="95" y="126" transform="rotate(-8 95 126)">{publicLab?"POST /api/portfolio-lab":"POST /api/portfolio-lab/requests"}</text><text x="110" y="191" transform="rotate(-8 110 191)">{publicLab?"PostgreSQL":"SQLite"} · requests / items</text><text x="111" y="251" transform="rotate(-8 111 251)">HTTP status + JSON state</text><text x="12" y="28">01 — FRONTEND</text><text x="398" y="125">02 — API</text><text x="402" y="188">03 — DATA</text><text x="390" y="250">04 — RESPONSE</text></g>
 <g className="ins-cylinder"><ellipse cx="318" cy="176" rx="25" ry="10"/><path d="M293 176v17c0 6 11 10 25 10s25-4 25-10v-17"/></g></svg></div>
 <div className="ins-layer-buttons" aria-label="Choose an architecture layer">{layers.map((l,i)=><button key={l.name} type="button" onClick={()=>setActive(i)} aria-pressed={active===i}>{l.name}</button>)}</div>
 <p className="ins-layer-detail" aria-live="polite"><strong>{String(active+1).padStart(2,"0")} / {layers[active].name}.</strong> {layers[active].description}</p>
 <p className="ins-caption">Architecture illustration · view the real response in the isolated lab.</p></div>
}
