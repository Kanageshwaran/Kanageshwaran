import { Link } from "react-router-dom";
import "../inspectable/inspectable.css";

export function PrivacyPage() {
  return (
    <div className="ins-page"><div className="ins-wrap">
      <nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Privacy</span></nav>
      <header className="ins-subject-head"><div><p className="ins-kicker">Site information / 26 December 2026</p><h1>Privacy &amp; responsible use.</h1><p>How this personal academic portfolio handles information, and how to raise a concern.</p></div></header>
      <div className="ins-longform">
        <article><h2>Purpose and scope.</h2><p>This website showcases academic projects, professional experience and photography. It is an informational portfolio, not an e-commerce site. The website does not require you to create an account or provide identifying information to explore the collection.</p></article>
        <article><h2>Contact and preferences.</h2><p>The contact page links to email and external professional profiles. If you choose to email me, your message and email address are handled by the email services involved. The portfolio does not contain a contact-form database. Your theme preference is saved in your browser's local storage until you change or clear it.</p></article>
        <article><h2>Interactive demonstration.</h2><p>The equipment-request lab uses fictional inventory in an isolated Neon PostgreSQL database. Do not submit real, confidential or personal information. Starting the lab creates a random session identifier in an essential secure browser cookie, scoped to this site, with a 30-minute lifetime. The service stores a hash of the session token and a daily keyed hash of the client network address for abuse prevention. Expired session records and old rate-limit records are removed when the service processes later requests. Reset clears the fictional request and inventory state for your session.</p></article>
        <article><h2>Hosting and external services.</h2><p>Vercel hosts this website, Supabase provides the public catalog and media storage, Neon runs the separate fictional demonstration, and GitHub hosts the public source. Infrastructure may process connection information such as IP address, user agent, request timestamps and technical logs for security and operations. Provider retention, processing locations and policies may differ from the application's own data handling. The site may load fonts from Google Fonts.</p><p>External links are governed by their own privacy policies. This portfolio does not offer advertising, sell visitor information, or intentionally track visitors for advertising. Browser privacy controls may affect external services.</p></article>
        <article><h2>Content, privacy and accessibility concerns.</h2><p>If you believe material includes your personal information, content requiring permission, or an accessibility barrier, please contact me using the <Link to="/contact">contact page</Link>. Include the relevant page or asset link and enough context to investigate. Do not send passwords, identity documents or other sensitive records. I will review requests to correct, restrict or remove information where appropriate.</p></article>
        <article><h2>Security reporting.</h2><p>If you discover a security issue, use the <Link to="/contact">contact page</Link> to report it privately. Please avoid accessing other users' data, resource-exhaustion tests, or disruption of live services. Use fictional data in the demonstration.</p></article>
        <article><h2>Updates.</h2><p>This notice describes the current portfolio and may change when its features or providers change. The date above identifies its latest revision.</p></article>
      </div><Link className="ins-link" to="/">Back to homepage</Link>
    </div></div>
  );
}
