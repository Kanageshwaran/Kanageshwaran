import {useState} from 'react';
import {Link} from 'react-router-dom';
import {initialInventory,transitionInventory,type DemoAction,type DemoRole} from './inventory-model.mjs';
import './capstone.css';

const repo='https://github.com/Senior-Project-Team-Buildabyte/SOL-Church-App';
const pr=(number:number)=>repo+'/pull/'+number;
const evidence=[
  {label:'Development tooling',headline:'A reproducible local environment',text:'I containerized the development setup with Docker and helped teammates adopt the updated Expo runtime, individual environment configuration and Git workflow. Changes to Expo dependencies introduced integration issues; I worked through the documentation and team debugging to restore development access.',prs:[[21,'Docker migration']] as const},
  {label:'Inventory workflows',headline:'Availability and admin validation',text:'I worked on making unavailable items distinct from quantity, and on the admin borrow page. The inventory workflow required different member and administrator interactions, and changes needed to preserve correct item state.',prs:[[61,'Unavailable items'],[85,'Maestro admin borrow tests']] as const},
  {label:'Media integration',headline:'Content backed by application data',text:'I worked on the featured-events slider, click-through behavior, and database-connected media page, giving the interface data-driven destinations rather than static navigation alone.',prs:[[12,'Featured events slider'],[72,'Slider click-through'],[74,'Media database integration']] as const},
  {label:'Quality and maintenance',headline:'Tests that help the next developer',text:'I worked on notification-setting fixes and notification-service tests, organized the test folders, and contributed event and media unit tests. I also took part in weekly reporting and client handover documentation.',prs:[[87,'Notification setting fix and test'],[88,'Notification service tests'],[43,'Event unit tests'],[62,'Test organization'],[83,'Media unit tests']] as const},
];
const paths={
  hosted:{label:'Hosted development database',nodes:['Developer branch','Docker / Expo and React Native','Individual Supabase project'],description:'Each developer could configure a separate hosted Supabase project for individual debugging. Later the team connected demo data to a shared database. Environment values stayed in each developer’s own configuration file.'},
  local:{label:'Local Compose option',nodes:['Developer branch','Docker / Expo and React Native','Local PostgreSQL, auth, REST API and Studio'],description:'The development Compose file also provided a local database, authentication, REST API and Studio option. This was a development arrangement, not a reproduction of every hosted service or proof of production deployment.'},
} as const;
const milestones=[
  ['01','Set the foundation','Created a Node 20 development Dockerfile and Compose setup. Installed dependencies reproducibly with npm ci and mounted the application source for development.'],
  ['02','Resolve integration','The Expo dependency upgrade caused version mismatches and authentication/role integration problems. I worked through documentation and compatible API changes. The precise failing authentication function is not verified.'],
  ['03','Coordinate team handoff','Helped teammates back up active work, clone the updated project, install dependencies, configure their own development databases, reapply changes and resolve merge conflicts together.'],
  ['04','Verify locally','Started the containerized application, checked it loaded on localhost, and later used Expo tunneling to view the app on an iPhone. This establishes development verification, not a live app-store release.'],
];
const testApproach=[
  ['Manual exploratory','The team compared common navigation and link behavior with the existing application, testing feature work during development.'],
  ['Unit tests','Jest and React Native Testing Library isolated component and service behavior with mocks.'],
  ['Integration','The final presentation describes UI/service/database integration, including event media and authentication.'],
  ['End-to-end','Maestro exercised full flows such as taps, swipes and input. Public merged PR #85 shows my contribution to admin borrowing tests.'],
];

function WorkflowModel(){
  const [role,setRole]=useState<DemoRole>('member');
  const [model,setModel]=useState(initialInventory);
  const [message,setMessage]=useState('Start by requesting one fictional item.');
  const act=(action:DemoAction)=>{const result=transitionInventory(model,action,role);setModel(result.state);setMessage(result.message);};
  return <section className="sol-model" aria-labelledby="sol-model-title">
    <div className="sol-model-heading"><p className="sol-eyebrow">Portfolio-only reconstruction</p><h3 id="sol-model-title">Walk through a request.</h3><p>Switch between fictional member and administrator roles. This local teaching model illustrates the workflow, not the original app, authorization or database.</p></div>
    <div role="group" aria-label="Choose fictional role" className="sol-choice"><button type="button" aria-pressed={role==='member'} onClick={()=>setRole('member')}>Member</button><button type="button" aria-pressed={role==='admin'} onClick={()=>setRole('admin')}>Administrator</button></div>
    <div className="sol-model-stats"><span><small>Fictional item</small><strong>{model.item.label}</strong></span><span><small>Stock</small><strong>{model.item.stock}</strong></span><span><small>Availability</small><strong>{model.item.available?'Available':'Unavailable'}</strong></span><span><small>Request</small><strong>{model.request==='none'?'Not started':model.request}</strong></span></div>
    <div className="sol-model-actions">
      {role==='member'?<button type="button" onClick={()=>act('request')} disabled={!model.item.available||model.item.stock<1||model.request==='pending'||model.request==='approved'}>Request one item</button>:<><button type="button" onClick={()=>act('approve')} disabled={model.request!=='pending'||!model.item.available||model.item.stock<1}>Approve</button><button type="button" onClick={()=>act('decline')} disabled={model.request!=='pending'}>Decline</button><button type="button" onClick={()=>act('return')} disabled={model.request!=='approved'}>Return item</button><button type="button" onClick={()=>act('toggle')} disabled={model.request==='pending'||model.request==='approved'}>{model.item.available?'Make unavailable':'Make available'}</button></>}
      <button type="button" className="sol-reset" onClick={()=>act('reset')}>Reset example</button>
    </div><p role="status" className="sol-model-status">{message}</p><p className="sol-model-note">No account, actual church records, API calls or backend writes. The existing portfolio request lab is separately available <Link to="/#request-lab">here</Link>.</p>
  </section>
}
function DevelopmentArchitecture(){
  const [path,setPath]=useState<keyof typeof paths>('hosted');const p=paths[path];
  return <div className="sol-architecture"><div className="sol-choice" role="group" aria-label="Development architecture"><button type="button" aria-pressed={path==='hosted'} onClick={()=>setPath('hosted')}>Hosted development database</button><button type="button" aria-pressed={path==='local'} onClick={()=>setPath('local')}>Local Compose option</button></div><div aria-live="polite"><ol className="sol-flow">{p.nodes.map((x,i)=><li key={x}><small>0{i+1}</small><strong>{x}</strong></li>)}</ol><p>{p.description}</p></div><p className="sol-caption">Conceptual diagram based on my account and development configuration. No credentials, project addresses, configurations or original team code are reproduced.</p></div>
}

export function SolCaseStudyContent(){
 return <article className="sol-case">
  <header className="sol-hero">
    <div className="sol-hero-text"><p className="sol-eyebrow">Senior capstone / Sacramento State / 2025</p><h1>Spring of Life<br/>Church App<span>.</span></h1><p className="sol-lead">From client requirements to a team-built mobile application for community communication and resource management.</p><p>CSC 190 and CSC 191 formed one two-semester capstone. The six-student Buildabyte team designed and developed the project for a real client. My work centered on developer tooling, app integration, inventory availability and testing.</p><div className="sol-hero-links"><a href={repo} target="_blank" rel="noreferrer">Public team repository ↗</a><Link to="/course/csc190">CSC 190 / Planning</Link><Link to="/course/csc191">CSC 191 / Delivery</Link></div></div>
    <aside className="sol-hero-evidence"><span className="sol-eyebrow">Engineering record</span><div><strong>02</strong><span>Semesters / one project</span></div><div><strong>11</strong><span>Merged public pull requests authored by me, verified in the December 2026 repository review</span></div><div><strong>06</strong><span>Student team members</span></div><p>Shared project outcomes are attributed to the team. Personal claims are supported with my public contribution records and project account.</p></aside>
  </header>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">01 / Product problem</p><h2>Give the organization more control over its mobile platform.</h2><p>The existing app relied on external services and lacked a built-in resource-tracking workflow. The project charter and final presentation defined three priorities: communication, administrative control and inventory management.</p></div>
    <div className="sol-priority"><article><span>01</span><h3>Community access</h3><p>Announcements, events, media, links and notifications.</p></article><article><span>02</span><h3>Administration</h3><p>Authorized role-based workflows for content and inventory management.</p></article><article><span>03</span><h3>Resource tracking</h3><p>Browse available items, request or check them out, track loans and return items.</p></article></div>
    <p className="sol-caption">The original Figma mockup layer list confirms planned member/admin views, item search and detail, checkout and return confirmation and QR steps. It also includes calendar, events, account management, media and donation. Design scope does not prove that every planned feature shipped.</p>
  </section>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">02 / Two-semester process</p><h2>Plan first. Build, test and prepare handover second.</h2></div>
    <div className="sol-phases"><article><p className="sol-eyebrow">CSC 190 / Spring 2025</p><h3>Discovery, planning and design</h3><p>Client needs, charter, scope, requirements and design prototypes established the basis for development. Agile planning and feedback shaped the backlog.</p><Link to="/course/csc190">Explore Part I ↗</Link></article><article><p className="sol-eyebrow">CSC 191 / Fall 2025</p><h3>Implementation and verification</h3><p>React Native and Expo connected to Supabase; the team integrated features, ran manual and automated testing, documented the product and planned deployment.</p><Link to="/course/csc191">Explore Part II ↗</Link></article></div>
  </section>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">03 / System architecture</p><h2>Application state, relational data and role-based workflows.</h2><p>React Native, Expo and TypeScript formed the cross-platform client. Supabase supplied PostgreSQL, authentication and backend integration. The final presentation described database-backed event/media data, configurable navigation and inventory notifications.</p></div>
    <div className="sol-schema"><div><h3>Inventory model</h3><p>Conceptual relationship overview from the final presentation. Not an exported schema or live data.</p><div className="sol-schema-rows"><span>inventory_items</span><b aria-hidden="true">→</b><span>loans</span><span>inventory_requests</span><b aria-hidden="true">→</b><span>inventory_request_items</span></div><p>Request line items form a bridge between the request and inventory records. Loan records track checked-out resources. Availability and quantity are distinct concepts.</p></div><div><h3>Application layer</h3><p>Member views and admin views share backend services while exposing different workflows. Events, images, navigation configuration and notifications also use data-backed interactions.</p><p className="sol-stack">React Native / Expo / TypeScript / Supabase / PostgreSQL / Docker</p></div></div>
    <WorkflowModel />
  </section>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">04 / My contributions</p><h2>The work I can point to.</h2><p>These merged pull requests in the public team repository substantiate my contribution areas. They do not imply sole authorship of the whole app.</p></div>
    <div className="sol-evidence">{evidence.map((x,i)=><article key={x.label}><span className="sol-index">{String(i+1).padStart(2,'0')}</span><div><p className="sol-eyebrow">{x.label}</p><h3>{x.headline}</h3><p>{x.text}</p><div className="sol-prs">{x.prs.map(([num,title])=><a key={num} href={pr(num)} target="_blank" rel="noreferrer" aria-label={'Public pull request '+num+': '+title}>#{num} · {title} ↗</a>)}</div></div></article>)}</div>
  </section>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">05 / Technical deep dive</p><h2>Making the environment easier for the team to reproduce.</h2><p>The client requested a Docker-based development setup. This migration required much more than creating a container: it meant making dependencies, configuration and team branches work together.</p></div>
    <DevelopmentArchitecture />
    <ol className="sol-milestones">{milestones.map(([n,title,detail])=><li key={n}><span>{n}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
  </section>
  <section className="sol-section">
    <div className="sol-section-head"><p className="sol-eyebrow">06 / Testing & validation</p><h2>Layered verification, with clear limits.</h2><p>The team used manual exploratory testing, unit tests, integration checks and end-to-end testing. My public merged contributions include notification, event, media and administrator-borrow tests.</p></div>
    <div className="sol-test-approach">{testApproach.map(([title,detail])=><article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div>
    <div className="sol-test-results"><p className="sol-eyebrow">Historical testing evidence / privacy boundary</p><h3>Functional and navigational testing</h3><p>Archived team documentation establishes that test procedures and historical results were recorded. The private case records, outcomes and counts are deliberately not included. Public merged pull requests substantiate my test contributions without reproducing the client’s documentation.</p></div>
    <div className="sol-verified"><h3>Limits of the evidence</h3><p>The original presentation described Apple and Google store deployment as a goal and the EAS build/submission approach. I do not claim a verified app-store release, a production security audit, a complete passing test suite, individual ownership percentage or performance improvement.</p></div>
  </section>
  <section className="sol-section sol-close"><p className="sol-eyebrow">07 / Lessons</p><h2>Reliable software starts with reliable collaboration.</h2><p>Keeping setup instructions consistent, confirming requirements with the client, coordinating merges, testing earlier and defining acceptance criteria are the lessons I take forward from this project.</p><div className="sol-source-note"><strong>Evidence and privacy</strong><p>Original project charter, Figma layer titles, final team presentation (November 2025), summarized testing approach, my account and public merged PR metadata inform this case study. Confidential records, client/user data, credentials, private slides, raw documents, APKs and team source files are not published or embedded. The demonstrations are new fictional models.</p></div><div className="sol-hero-links"><Link to="/course/csc190">CSC 190 / Part I</Link><Link to="/course/csc191">CSC 191 / Part II</Link><Link to="/subject/computer_science">Computer Science archive</Link></div></section>
 </article>
}
