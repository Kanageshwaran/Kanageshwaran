import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Settings, Sun, X } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export function Navbar() {
  const location = useLocation();
  const {theme,toggleTheme}=useTheme();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [location.key]);
  const links = [
    { href: "/#featured-work", label: "Selected work", active: location.pathname.startsWith("/exhibit/") || location.pathname === "/" && location.hash === "#featured-work" },
    { href: "/academic-work", label: "Academic Work", active: ["/academic-work", "/subject/", "/course/"].some(path => location.pathname === path || location.pathname.startsWith(path) && path.endsWith("/")) },
    { href: "/about", label: "About", active: location.pathname === "/about" },
    { href: "/activities", label: "Activities", active: location.pathname === "/activities" || location.pathname.startsWith("/activities/") },
    { href: "/contact", label: "Contact", active: location.pathname === "/contact" },
  ];
  return (
    <nav className="portfolio-nav" aria-label="Main navigation" onKeyDown={e => {
      if (e.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); }
    }}>
      <div className="portfolio-nav-inner">
        <Link to="/" className="portfolio-brand" aria-label="Kanageshwaran Dhakshinamoorthy, home" aria-current={location.pathname === "/" && !location.hash ? "page" : undefined}>
          <span className="portfolio-monogram" aria-hidden>DK</span><span className="portfolio-brand-text">Kanageshwaran <span>Dhakshinamoorthy</span></span>
        </Link>
        <button type="button" className="portfolio-menu" ref={trigger} aria-controls="portfolio-menu-links" aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(v=>!v)}>{open ? <X size={23} aria-hidden/> : <Menu size={23} aria-hidden/>}<span>{open ? "Close" : "Menu"}</span></button>
        <div id="portfolio-menu-links" className={"portfolio-nav-links" + (open ? " portfolio-nav-open" : "")}>
          {links.map(link => <Link key={link.href} to={link.href} aria-current={link.active ? "page" : undefined} className={link.label === "Contact" ? "portfolio-contact" : undefined} onClick={() => setOpen(false)}>{link.label}</Link>)}
          <button type="button" className="portfolio-theme-toggle" aria-label="Dark theme" aria-pressed={theme==="dark"} title={theme==="dark"?"Switch to light theme":"Switch to dark theme"} onClick={toggleTheme}>{theme==="dark"?<Sun size={19} aria-hidden/>:<Moon size={19} aria-hidden/>}<span>Dark theme {theme==="dark"?"on":"off"}</span></button>
          <Link to="/settings" aria-label="Settings" aria-current={location.pathname === "/settings" ? "page" : undefined} className="portfolio-settings" onClick={()=>setOpen(false)}><Settings size={20} aria-hidden/><span>Settings</span></Link>
        </div>
      </div>
    </nav>
  );
}
