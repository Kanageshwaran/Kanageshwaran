import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Download, Github, Linkedin, Mail, Handshake } from "lucide-react";
import { safeHttpsUrl } from "../../lib/publicUrl.mjs";
import { fetchProfile, fetchSocialLinks, fetchSubjects, fetchActivitiesPreview } from "../../services/portfolioService";
import { featuredProjects } from "./featuredProjects";
import "./homepage.css";

type Profile = { full_name: string; resume_url: string | null; profile_image?: { public_url: string; alt_text: string | null } | null };
type Social = { id: string; label: string; url: string; icon: string | null };
type Subject = { id: string; name: string; course_count: number | null; description: string };
type Activity = { id: string; title: string; description: string | null; start_date: string | null };

const firstSubjects = ["computer_science", "mathematics", "art_photography", "electrical_engineering", "physics", "communication"];
const furtherWork = [
  { no: "01", title: "Database design", detail: "SQL, relational modeling and queries", href: "/course/csc134" },
  { no: "02", title: "Computer architecture", detail: "Assembly, memory and systems fundamentals", href: "/course/cisp310" },
  { no: "03", title: "Security studies", detail: "Systems security and defensive concepts", href: "/course/csc154" },
];

function socialIcon(link: Social) {
  const text = (link.icon ?? link.label).toLowerCase();
  if (text.includes("github")) return <Github size={17} aria-hidden />;
  if (text.includes("linkedin")) return <Linkedin size={17} aria-hidden />;
  if (text.includes("handshake")) return <Handshake size={17} aria-hidden />;
  return <ArrowUpRight size={17} aria-hidden />;
}

function ProjectSlider() {
  const [index, setIndex] = useState(0);
  const item = featuredProjects[index];
  const go = (direction: number) => setIndex(i => (i + direction + featuredProjects.length) % featuredProjects.length);
  return (
    <section id="featured-work" className="home-feature" aria-label="Selected work" aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="home-feature-top">
        <div className="home-feature-kicker"><span className="home-status-dot" /> SELECTED WORK</div>
        <div className="home-feature-controls">
          <span aria-hidden className="home-feature-count">{String(index + 1).padStart(2,"0")} / {String(featuredProjects.length).padStart(2,"0")}</span>
          <button type="button" onClick={() => go(-1)} aria-label="Previous featured project"><ArrowLeft size={19} aria-hidden /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next featured project"><ArrowRight size={19} aria-hidden /></button>
        </div>
      </div>
      <div className="home-feature-heading" aria-live="polite" aria-atomic="true">
        <div><div className="home-feature-cat">{item.category}</div><h2>{item.title}</h2></div>
        <Link to={item.href} className="home-project-link">Explore project <ArrowUpRight size={19} aria-hidden /></Link>
      </div>
      <div className="home-feature-image" key={item.id}>
        <img src={item.image} srcSet={item.smallImage ? item.smallImage + " 480w, " + item.image + " 960w" : undefined} sizes={item.smallImage ? "(max-width: 850px) 92vw, 56vw" : undefined} alt={item.alt} width={960} height={560} decoding="async" />
        <span className="home-feature-caption">{item.caption}</span>
      </div>
      <div className="home-feature-copy">
        <p>{item.summary}</p>
        <p className="home-contribution">{item.contribution}</p>
      </div>
      <div className="home-feature-bottom">
        <div className="home-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      </div>
      <div className="home-feature-tabs" aria-label="Choose a featured project">
        {featuredProjects.map((project, i) => (
          <button key={project.id} type="button" aria-pressed={i === index} aria-label={"Show " + project.title} onClick={() => setIndex(i)}>
            <span className="home-slide-indicator">{String(i + 1).padStart(2, "0")}</span>{project.id === "sol" ? "Capstone" : project.id === "gpu" ? "GPU computing" : "Photography"}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Homepage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [socials, setSocials] = useState<Social[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [subjectState, setSubjectState] = useState<"loading"|"ready"|"error">("loading");
  useEffect(() => {
    let active = true;
    fetchProfile().then(r => { if (active && !r.error) setProfile(r.data as Profile); }).catch(() => {});
    fetchSocialLinks().then(r => { if (active && !r.error) setSocials((r.data ?? []) as Social[]); }).catch(() => {});
    fetchSubjects().then(r => { if (active) { setSubjects((r.data ?? []) as Subject[]); setSubjectState(r.error ? "error" : "ready"); } }).catch(() => { if (active) setSubjectState("error"); });
    fetchActivitiesPreview(3).then(r => { if (active && !r.error) setActivities((r.data ?? []) as Activity[]); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const photo = safeHttpsUrl(profile?.profile_image?.public_url);
  const resume = safeHttpsUrl(profile?.resume_url);
  const total = subjects.reduce((sum, s) => sum + (s.course_count ?? 0), 0);
  const previewSubjects = firstSubjects.map(id => subjects.find(s => s.id === id)).filter((s): s is Subject => !!s);
  return (
    <div className="home-portfolio">
      <div className="home-wrap">
        <section className="home-hero" aria-label="Introduction">
          <div className="home-intro">
            <div className="home-overline"><span/> PORTFOLIO <span className="home-overline-slash">/</span> SACRAMENTO, CA</div>
            <div className="home-person">
              {photo ? <img src={photo} alt={profile?.profile_image?.alt_text ?? "Profile photograph"} width={64} height={64} decoding="async" /> : <span className="home-person-initial" aria-hidden>DK</span>}
              <div><strong>{profile?.full_name ?? "Kanageshwaran Dhakshinamoorthy"}</strong><span>Computer Science graduate</span></div>
            </div>
            <h1>Building software.<br/><span>Thinking in systems.</span></h1>
            <p className="home-lede">I focus on practical software, databases and cybersecurity. Explore the projects and coursework behind my skills.</p>
            <div className="home-main-actions">
              <a href="#featured-work" className="home-button home-button-primary">See selected work <ArrowDown size={18} aria-hidden /></a>
              {resume ? <a href={resume} target="_blank" rel="noopener noreferrer" className="home-button home-button-outline"><Download size={18} aria-hidden /> Résumé</a> : <Link to="/contact" className="home-button home-button-outline">Résumé &amp; contact <ArrowUpRight size={18} aria-hidden /></Link>}
            </div>
            <div className="home-socials">
              {socials.filter(link => safeHttpsUrl(link.url)).map(link => <a key={link.id} href={safeHttpsUrl(link.url)} target="_blank" rel="noopener noreferrer">{socialIcon(link)} {link.label}</a>)}
              <Link to="/contact"><Mail size={17} aria-hidden /> Contact</Link>
            </div>
            <div className="home-skills"><span>React / TypeScript</span><span>PostgreSQL / Supabase</span><span>Linux / Networking</span></div>
          </div>
          <ProjectSlider />
        </section>

        <section className="home-more" aria-labelledby="more-title">
          <div className="home-section-head"><div><p className="home-overline">01 / EXPLORE</p><h2 id="more-title">More technical work</h2></div><Link to="/academic-work">View academic archive <ArrowUpRight size={17} aria-hidden /></Link></div>
          <div className="home-more-grid">{furtherWork.map(item => <Link to={item.href} key={item.no} className="home-more-card"><span className="home-more-number">{item.no}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><ArrowUpRight size={22} aria-hidden /></Link>)}</div>
        </section>

        <section className="home-archive" aria-labelledby="archive-title">
          <div className="home-section-head"><div><p className="home-overline">02 / THE ARCHIVE</p><h2 id="archive-title">A broader education.</h2></div><Link to="/academic-work" className="home-button home-button-outline">Browse all coursework <ArrowUpRight size={18} aria-hidden /></Link></div>
          <div className="home-archive-detail">
            <div><p>Coursework from Sacramento State and American River College, organized by subject. The full collection stays available without overwhelming the selected projects.</p>
              {subjectState === "ready" && <div className="home-stats"><div><strong>{subjects.length}</strong><span>subjects</span></div><div><strong>{total}</strong><span>courses</span></div></div>}
              {subjectState === "loading" && <p role="status" className="home-subtle">Loading archive counts…</p>}
              {subjectState === "error" && <p role="status" className="home-subtle">Archive counts unavailable. Browse the full catalog instead.</p>}
            </div>
            <div className="home-subject-grid">{previewSubjects.map(s => <Link key={s.id} to={"/subject/"+s.id}><span>{s.name}</span><span>{s.course_count ?? 0}<ArrowUpRight size={15} aria-hidden /></span></Link>)}</div>
          </div>
        </section>

        <section className="home-activities" aria-labelledby="activity-title">
          <div className="home-section-head"><div><p className="home-overline">03 / BEYOND CODE</p><h2 id="activity-title">Photography &amp; ongoing learning</h2></div><Link to="/activities">All activities <ArrowUpRight size={17} aria-hidden /></Link></div>
          <div className="home-activity-grid">
            <Link className="home-photo-card" to="/subject/art_photography"><div><span>Photography portfolio</span><h3>Three collections.<br/>Three ways to see.</h3><p>Film, digital imagery and studio lighting.</p></div><ArrowUpRight size={25} aria-hidden /></Link>
            <div className="home-activity-list">{activities.map(a => <Link key={a.id} to={"/activities/"+a.id}><div><h3>{a.title}</h3>{a.description && <p>{a.description}</p>}</div><ArrowUpRight size={17} aria-hidden /></Link>)}</div>
          </div>
        </section>
        <section className="home-cta"><div><p className="home-overline">LET’S CONNECT</p><h2>See what I can bring to your team.</h2></div><Link to="/contact" className="home-button home-button-primary">Get in touch <ArrowUpRight size={19} aria-hidden /></Link></section>
      </div>
    </div>
  );
}
