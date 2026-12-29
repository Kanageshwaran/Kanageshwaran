import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { portfolioTone } from "./portfolioTheme.mjs";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { PrivacyNotices, initialNotice, type NoticeKind } from "./components/PrivacyNotices";

import { Homepage } from "./pages/Homepage";
import { AboutPage } from "./pages/AboutPage";
import { AcademicWorkPage } from "./pages/AcademicWorkPage";
import { SubjectPage } from "./pages/SubjectPage";
import { CoursePage } from "./pages/CoursePage";
import { SettingsPage } from "./pages/SettingsPage";
import { ActivitiesPage } from "./pages/ActivitiesPage";
import { ActivityPage } from "./pages/ActivityPage";
import { ContactPage } from "./pages/ContactPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { ExhibitPage } from "./inspectable/ExhibitPage";
import { Skeleton } from "./inspectable/Skeleton";


const Cisp300 = lazy(() => import("./courses/cisp300/Cisp300").then(module => ({ default: module.Cisp300 })));
const Cisp310 = lazy(() => import("./courses/cisp310/Cisp310").then(module => ({ default: module.Cisp310 })));
const Cisp360 = lazy(() => import("./courses/cisp360/Cisp360").then(module => ({ default: module.Cisp360 })));
const Cisp401 = lazy(() => import("./courses/cisp401/Cisp401").then(module => ({ default: module.Cisp401 })));

const Cisp430 = lazy(() => import("./courses/cisp430/Cisp430").then(module => ({ default: module.Cisp430 })));

const Cisp440 = lazy(() => import("./courses/cisp440/Cisp440").then(module => ({ default: module.Cisp440 })));

const Csc60 = lazy(() => import("./courses/csc60/Csc60").then(module => ({ default: module.Csc60 })));

const Csc130 = lazy(() => import("./courses/csc130/Csc130").then(module => ({ default: module.Csc130 })));

const Csc131 = lazy(() => import("./courses/csc131/Csc131").then(module => ({ default: module.Csc131 })));

const Csc133 = lazy(() => import("./courses/csc133/Csc133").then(module => ({ default: module.Csc133 })));

const Csc134 = lazy(() => import("./courses/csc134/Csc134").then(module => ({ default: module.Csc134 })));

const Csc135 = lazy(() => import("./courses/csc135/Csc135").then(module => ({ default: module.Csc135 })));

const Csc137 = lazy(() => import("./courses/csc137/Csc137").then(module => ({ default: module.Csc137 })));

const Csc138 = lazy(() => import("./courses/csc138/Csc138").then(module => ({ default: module.Csc138 })));

const Csc139 = lazy(() => import("./courses/csc139/Csc139").then(module => ({ default: module.Csc139 })));

const Csc148 = lazy(() => import("./courses/csc148/Csc148").then(module => ({ default: module.Csc148 })));

const Csc154 = lazy(() => import("./courses/csc154/Csc154").then(module => ({ default: module.Csc154 })));

const Csc163 = lazy(() => import("./courses/csc163/Csc163").then(module => ({ default: module.Csc163 })));

const Csc192 = lazy(() => import("./courses/csc192/Csc192").then(module => ({ default: module.Csc192 })));

const Csc193a = lazy(() => import("./courses/csc193a/Csc193a").then(module => ({ default: module.Csc193a })));
const CapstoneCourse = lazy(() => import("./courses/capstone/CapstoneRoutes").then(module => ({ default: module.CapstoneCourse })));
const SolCapstone = lazy(() => import("./courses/capstone/CapstoneRoutes").then(module => ({ default: module.SolCapstone })));

const Stat300 = lazy(() => import("./courses/stat300/Stat300").then(module => ({ default: module.Stat300 })));

const Stat50 = lazy(() => import("./courses/stat50/Stat50").then(module => ({ default: module.Stat50 })));

const Math372 = lazy(() => import("./courses/math372/Math372").then(module => ({ default: module.Math372 })));

const Math400 = lazy(() => import("./courses/math400/Math400").then(module => ({ default: module.Math400 })));

const Math401 = lazy(() => import("./courses/math401/Math401").then(module => ({ default: module.Math401 })));

const Math402 = lazy(() => import("./courses/math402/Math402").then(module => ({ default: module.Math402 })));

const Math410 = lazy(() => import("./courses/math410/Math410").then(module => ({ default: module.Math410 })));

const Math420 = lazy(() => import("./courses/math420/Math420").then(module => ({ default: module.Math420 })));

const Esl315 = lazy(() => import("./courses/esl315/Esl315").then(module => ({ default: module.Esl315 })));

const Esl55 = lazy(() => import("./courses/esl55/Esl55").then(module => ({ default: module.Esl55 })));

const Esl325 = lazy(() => import("./courses/esl325/Esl325").then(module => ({ default: module.Esl325 })));

const Esl350 = lazy(() => import("./courses/esl350/Esl350").then(module => ({ default: module.Esl350 })));

const Eslw340 = lazy(() => import("./courses/eslw340/Eslw340").then(module => ({ default: module.Eslw340 })));

const Phys310 = lazy(() => import("./courses/phys310/Phys310").then(module => ({ default: module.Phys310 })));

const Phys350 = lazy(() => import("./courses/phys350/Phys350").then(module => ({ default: module.Phys350 })));

const Phys410 = lazy(() => import("./courses/phys410/Phys410").then(module => ({ default: module.Phys410 })));

const Chem310 = lazy(() => import("./courses/chem310/Chem310").then(module => ({ default: module.Chem310 })));

const Chem400 = lazy(() => import("./courses/chem400/Chem400").then(module => ({ default: module.Chem400 })));

const Comm301 = lazy(() => import("./courses/comm301/Comm301").then(module => ({ default: module.Comm301 })));

const Comm311 = lazy(() => import("./courses/comm311/Comm311").then(module => ({ default: module.Comm311 })));

const Comm321 = lazy(() => import("./courses/comm321/Comm321").then(module => ({ default: module.Comm321 })));

const Comm325 = lazy(() => import("./courses/comm325/Comm325").then(module => ({ default: module.Comm325 })));

const Artph300 = lazy(() => import("./courses/artph300/Artph300").then(module => ({ default: module.Artph300 })));

const Artnm328 = lazy(() => import("./courses/artnm328/Artnm328").then(module => ({ default: module.Artnm328 })));

const Artph360 = lazy(() => import("./courses/artph360/Artph360").then(module => ({ default: module.Artph360 })));

function NotFound() {
  return <section className="portfolio-not-found"><p>404 / PAGE NOT FOUND</p><h1>This page isn't in the collection.</h1><p>Return to the homepage or browse the academic archive.</p><Link to="/">Back to homepage</Link> <Link to="/academic-work">Academic archive</Link></section>;
}

function AppShell() {
  const location = useLocation();
  const [notice, setNotice] = useState<NoticeKind|null>(initialNotice);
  const previousPath=useRef(location.pathname);
  const progress=useRef<HTMLDivElement>(null);
  useEffect(()=>{let frame=0;const update=()=>{frame=0;const total=document.documentElement.scrollHeight-window.innerHeight;const ratio=total>0?Math.max(0,Math.min(1,window.scrollY/total)):0;if(progress.current)progress.current.style.transform="scaleX("+ratio+")"};const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};window.addEventListener("scroll",queue,{passive:true});window.addEventListener("resize",queue);const resize=typeof ResizeObserver==="function"?new ResizeObserver(queue):null;resize?.observe(document.body);queue();return()=>{window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);resize?.disconnect();if(frame)cancelAnimationFrame(frame)}},[]);
  useEffect(()=>{
    const pageNames: Record<string,string> = {"/about":"About","/academic-work":"Academic archive","/activities":"Activities","/contact":"Contact","/privacy":"Privacy","/settings":"Settings","/project/sol":"SOL capstone"};
    const part=location.pathname.split("/").filter(Boolean);
    const section=pageNames[location.pathname] ?? (part[0]==="course" ? part[1]?.toUpperCase() : part[0]==="subject" ? part[1]?.replace(/_/g," ") : part[0]==="activities" ? "Activity" : "");
    document.title=(section?section+" | ":"")+"Kanageshwaran Dhakshinamoorthy | Portfolio";
    const canonical=document.querySelector('link[rel="canonical"]');
    canonical?.setAttribute("href","https://kanageshwaran.vercel.app"+location.pathname);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content","https://kanageshwaran.vercel.app"+location.pathname);
    if(location.hash){
      const id=location.hash.slice(1);
      if(id==="featured-work"||id==="request-lab") requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));
    } else if(previousPath.current!==location.pathname){
      window.scrollTo({top:0,behavior:"auto"});
      document.getElementById("main-content")?.focus({preventScroll:true});
    }
    previousPath.current=location.pathname;
  },[location.pathname,location.hash]);

  const pathParts=location.pathname.split("/").filter(Boolean);
  const section=pathParts[0]??"home";
  const course=section==="course"&&/^[a-z0-9]+$/i.test(pathParts[1]??"")?pathParts[1]:"";
  const courseLabel=course.replace(/([a-z]+)([0-9])/i,"$1 $2").toUpperCase();
  const chapter:Record<string,{number:string;label:string}>={
    exhibit:{number:"01",label:"Selected systems"}, "academic-work":{number:"02",label:"Academic archive"},
    subject:{number:"02",label:"Academic archive"}, course:{number:"02",label:"Academic archive"},
    about:{number:"03",label:"Professional profile"},activities:{number:"04",label:"Activities"},
    contact:{number:"05",label:"Contact"},privacy:{number:"06",label:"Privacy & responsible use"},
    settings:{number:"07",label:"Appearance"}
  };
  const currentChapter=chapter[section];

  return (
    <div
      className="min-h-screen flex flex-col app-background portfolio-shell"
      data-portfolio-tone={portfolioTone(location.pathname)}
    >
      <a href="#main-content" className="portfolio-skip">Skip to content</a>
      {import.meta.env.DEV&&import.meta.env.VITE_PORTFOLIO_LAB==="1"&&<div className="portfolio-local-lab">LOCAL REVIEW / ISOLATED FICTIONAL INVENTORY · NOT A PRODUCTION DEPLOYMENT</div>}
      <Navbar />
      <div className="portfolio-scroll-progress" aria-hidden="true"><div ref={progress}/></div>
      <main id="main-content" tabIndex={-1} className="flex-1 portfolio-content" data-portfolio-section={section}>
        {currentChapter&&<div className="portfolio-chapter-rail"><div className="portfolio-chapter-inner">
          <div className="portfolio-chapter-ident"><span className="portfolio-chapter-number">{currentChapter.number}</span><span>{currentChapter.label}</span>{courseLabel&&<span className="portfolio-chapter-course">{courseLabel} / {pathParts[2]==="assignment"?"Assignment exhibit":"Course exhibit"}</span>}</div>
          {course?<Link className="portfolio-chapter-link" to={pathParts[2]==="assignment"?"/course/"+course:"/academic-work"}>{pathParts[2]==="assignment"?"Course overview":"Academic archive"} <span aria-hidden="true">{"\u2197"}</span></Link>:<span className="portfolio-chapter-tag">PORTFOLIO / FIELD GUIDE</span>}
        </div></div>}
        <Suspense fallback={<div className="ins-loading-shell"><div className="ins-wrap"><Skeleton kind="route" label="Loading selected page"/></div></div>}>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/exhibit/:id" element={<ExhibitPage />} />
          <Route path="/academic-work" element={<AcademicWorkPage />} />
          <Route path="/subject/:subjectId" element={<SubjectPage />} />
          <Route path="/course/cisp300" element={<Cisp300 />} />
          <Route path="/course/cisp300/assignment/:assignmentSlug" element={<Cisp300 />} />
          <Route path="/course/cisp310" element={<Cisp310 />} />
          <Route path="/course/cisp310/assignment/:assignmentSlug" element={<Cisp310 />} />
          <Route path="/course/cisp360" element={<Cisp360 />} />
          <Route path="/course/cisp360/assignment/:assignmentSlug" element={<Cisp360 />} />
          <Route path="/course/cisp401" element={<Cisp401 />} />
          <Route path="/course/cisp401/assignment/:assignmentSlug" element={<Cisp401 />} />
          <Route path="/course/cisp430" element={<Cisp430 />} />
          <Route path="/course/cisp430/assignment/:assignmentSlug" element={<Cisp430 />} />
          <Route path="/course/cisp440" element={<Cisp440 />} />
          <Route path="/course/cisp440/assignment/:assignmentSlug" element={<Cisp440 />} />
          <Route path="/course/csc60" element={<Csc60 />} />
          <Route path="/course/csc60/assignment/:assignmentSlug" element={<Csc60 />} />
          <Route path="/course/csc130" element={<Csc130 />} />
          <Route path="/course/csc130/assignment/:assignmentSlug" element={<Csc130 />} />
          <Route path="/course/csc131" element={<Csc131 />} />
          <Route path="/course/csc131/assignment/:assignmentSlug" element={<Csc131 />} />
          <Route path="/course/csc133" element={<Csc133 />} />
          <Route path="/course/csc133/assignment/:assignmentSlug" element={<Csc133 />} />
          <Route path="/course/csc134" element={<Csc134 />} />
          <Route path="/course/csc134/assignment/:assignmentSlug" element={<Csc134 />} />
          <Route path="/course/csc135" element={<Csc135 />} />
          <Route path="/course/csc135/assignment/:assignmentSlug" element={<Csc135 />} />
          <Route path="/course/csc137" element={<Csc137 />} />
          <Route path="/course/csc137/assignment/:assignmentSlug" element={<Csc137 />} />
          <Route path="/course/csc138" element={<Csc138 />} />
          <Route path="/course/csc138/assignment/:assignmentSlug" element={<Csc138 />} />
          <Route path="/course/csc139" element={<Csc139 />} />
          <Route path="/course/csc139/assignment/:assignmentSlug" element={<Csc139 />} />
          <Route path="/course/csc148" element={<Csc148 />} />
          <Route path="/course/csc148/assignment/:assignmentSlug" element={<Csc148 />} />
          <Route path="/course/csc154" element={<Csc154 />} />
          <Route path="/course/csc154/assignment/:assignmentSlug" element={<Csc154 />} />
          <Route path="/course/csc163" element={<Csc163 />} />
          <Route path="/course/csc163/assignment/:assignmentSlug" element={<Csc163 />} />
          <Route path="/course/csc192" element={<Csc192 />} />
          <Route path="/course/csc192/assignment/:assignmentSlug" element={<Csc192 />} />
          <Route path="/course/csc193a" element={<Csc193a />} />
          <Route path="/course/csc193a/assignment/:assignmentSlug" element={<Csc193a />} />
          <Route path="/course/stat300" element={<Stat300 />} />
          <Route path="/course/stat300/assignment/:assignmentSlug" element={<Stat300 />} />
          <Route path="/course/stat50" element={<Stat50 />} />
          <Route path="/course/stat50/assignment/:assignmentSlug" element={<Stat50 />} />
          <Route path="/course/math372" element={<Math372 />} />
          <Route path="/course/math372/assignment/:assignmentSlug" element={<Math372 />} />
          <Route path="/course/math400" element={<Math400 />} />
          <Route path="/course/math400/assignment/:assignmentSlug" element={<Math400 />} />
          <Route path="/course/math401" element={<Math401 />} />
          <Route path="/course/math401/assignment/:assignmentSlug" element={<Math401 />} />
          <Route path="/course/math402" element={<Math402 />} />
          <Route path="/course/math402/assignment/:assignmentSlug" element={<Math402 />} />
          <Route path="/course/math410" element={<Math410 />} />
          <Route path="/course/math410/assignment/:assignmentSlug" element={<Math410 />} />
          <Route path="/course/math420" element={<Math420 />} />
          <Route path="/course/math420/assignment/:assignmentSlug" element={<Math420 />} />
          <Route path="/course/esl315" element={<Esl315 />} />
          <Route path="/course/esl315/assignment/:assignmentSlug" element={<Esl315 />} />
          <Route path="/course/esl55" element={<Esl55 />} />
          <Route path="/course/esl55/assignment/:assignmentSlug" element={<Esl55 />} />
          <Route path="/course/esl325" element={<Esl325 />} />
          <Route path="/course/esl325/assignment/:assignmentSlug" element={<Esl325 />} />
          <Route path="/course/esl350" element={<Esl350 />} />
          <Route path="/course/esl350/assignment/:assignmentSlug" element={<Esl350 />} />
          <Route path="/course/eslw340" element={<Eslw340 />} />
          <Route path="/course/eslw340/assignment/:assignmentSlug" element={<Eslw340 />} />
          <Route path="/course/phys310" element={<Phys310 />} />
          <Route path="/course/phys310/assignment/:assignmentSlug" element={<Phys310 />} />
          <Route path="/course/phys350" element={<Phys350 />} />
          <Route path="/course/phys350/assignment/:assignmentSlug" element={<Phys350 />} />
          <Route path="/course/phys410" element={<Phys410 />} />
          <Route path="/course/phys410/assignment/:assignmentSlug" element={<Phys410 />} />
          <Route path="/course/chem310" element={<Chem310 />} />
          <Route path="/course/chem310/assignment/:assignmentSlug" element={<Chem310 />} />
          <Route path="/course/chem400" element={<Chem400 />} />
          <Route path="/course/chem400/assignment/:assignmentSlug" element={<Chem400 />} />
          <Route path="/course/comm301" element={<Comm301 />} />
          <Route path="/course/comm301/assignment/:assignmentSlug" element={<Comm301 />} />
          <Route path="/course/comm311" element={<Comm311 />} />
          <Route path="/course/comm311/assignment/:assignmentSlug" element={<Comm311 />} />
          <Route path="/course/comm321" element={<Comm321 />} />
          <Route path="/course/comm321/assignment/:assignmentSlug" element={<Comm321 />} />
          <Route path="/course/comm325" element={<Comm325 />} />
          <Route path="/course/comm325/assignment/:assignmentSlug" element={<Comm325 />} />
          <Route path="/course/artph300" element={<Artph300 />} />
          <Route path="/course/artph300/assignment/:assignmentSlug" element={<Artph300 />} />
          <Route path="/course/artnm328" element={<Artnm328 />} />
          <Route path="/course/artnm328/assignment/:assignmentSlug" element={<Artnm328 />} />
          <Route path="/course/artph360" element={<Artph360 />} />
          <Route path="/course/artph360/assignment/:assignmentSlug" element={<Artph360 />} />
          <Route path="/course/csc190" element={<CapstoneCourse key="csc190" phase="csc190" />} />
          <Route path="/course/csc191" element={<CapstoneCourse key="csc191" phase="csc191" />} />
          <Route path="/project/sol" element={<SolCapstone />} />
          <Route path="/course/:courseId" element={<CoursePage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/activities/:activityId" element={<ActivityPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer onNotice={setNotice} />
      <PrivacyNotices kind={notice} onClose={()=>setNotice(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
        <AppShell />
    </ThemeProvider>
  );
}
