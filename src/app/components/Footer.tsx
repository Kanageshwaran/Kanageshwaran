import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer({onNotice}:{onNotice:(kind:"privacy"|"cookies")=>void}) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-footer-inner">
        <div><strong>Kanageshwaran Dhakshinamoorthy</strong><p>Academic and professional portfolio</p></div>
        <div className="portfolio-footer-links"><Link to="/contact">Contact <ArrowUpRight size={15} aria-hidden /></Link><Link to="/privacy">Privacy &amp; security <ArrowUpRight size={15} aria-hidden /></Link><button type="button" onClick={()=>onNotice("privacy")}>Privacy notice</button><button type="button" onClick={()=>onNotice("cookies")}>Cookie notice</button><Link to="/academic-work">Academic archive <ArrowUpRight size={15} aria-hidden /></Link><button onClick={scrollToTop} aria-label="Back to top">Back to top <ArrowUp size={16} aria-hidden /></button></div>
      </div>
    </footer>
  );
}
