import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Cookie, ShieldCheck, X } from "lucide-react";
import { hasAcknowledgedNotice, acknowledgeNotice } from "../privacyNotice.mjs";
import "./privacy-notices.css";

export type NoticeKind = "both" | "privacy" | "cookies";
function browserStorage() { try { return window.localStorage; } catch { return undefined; } }
export function initialNotice(): NoticeKind | null {
  return hasAcknowledgedNotice(browserStorage()) ? null : "both";
}

export function PrivacyNotices({kind,onClose}:{kind:NoticeKind|null;onClose:()=>void}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement|null>(null);
  useEffect(() => {
    if (kind && kind !== "both") {
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      heading.current?.focus({preventScroll:true});
    }
  },[kind]);
  if (!kind) return null;
  const close = () => {
    if (kind === "both") acknowledgeNotice(browserStorage());
    onClose();
    if (previousFocus.current?.isConnected) previousFocus.current.focus({preventScroll:true});
  };
  const showPrivacy = kind !== "cookies";
  const showCookies = kind !== "privacy";
  return (
    <aside className="portfolio-notice" role="dialog" aria-labelledby="portfolio-notice-title" aria-modal="false" onKeyDown={event => { if(event.key === "Escape"){event.preventDefault();close();} }}>
      <div className="portfolio-notice-top">
        <p>PORTFOLIO / VISITOR INFORMATION</p>
        {kind !== "both" && <button type="button" aria-label="Dismiss notice" className="portfolio-notice-close" onClick={close}><X size={18} aria-hidden="true"/></button>}
      </div>
      <h2 id="portfolio-notice-title" ref={heading} tabIndex={-1}>{kind === "both" ? "Your privacy matters." : kind === "privacy" ? "Privacy notice." : "Cookie notice."}</h2>
      {showPrivacy && <section aria-labelledby="portfolio-privacy-summary"><h3 id="portfolio-privacy-summary"><ShieldCheck size={19} aria-hidden="true"/> Privacy notice</h3><p>Browse without an account. Hosting and database providers may process connection data and technical logs for operations and security. Email and external links have their own privacy practices.</p></section>}
      {showCookies && <section aria-labelledby="portfolio-cookie-summary"><h3 id="portfolio-cookie-summary"><Cookie size={19} aria-hidden="true"/> Cookie &amp; browser storage notice</h3><p>No advertising or analytics trackers are intentionally used by this portfolio. The fictional inventory lab uses an essential 30-minute session cookie only if you start it. Local storage remembers appearance, motion choices, this notice and any demo preferences you explicitly save.</p><span className="portfolio-notice-badge">Essential / functional storage only</span></section>}
      <div className="portfolio-notice-actions">
        <Link to="/privacy" onClick={onClose}>Read full privacy policy</Link>
        <button type="button" className="portfolio-notice-action" onClick={close}>{kind === "both" ? "Got it" : "Close notice"}</button>
      </div>
      {kind === "both" && <p className="portfolio-notice-fine">Acknowledging the notice does not grant tracking consent. You can revisit either notice in the footer.</p>}
    </aside>
  );
}
