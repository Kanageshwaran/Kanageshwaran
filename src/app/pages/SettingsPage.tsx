import {Link} from "react-router-dom";
import {useTheme} from "../contexts/ThemeContext";
import "../inspectable/inspectable.css";
export function SettingsPage(){
 const {theme,toggleTheme}=useTheme();
 return <div className="ins-page"><div className="ins-wrap"><nav className="ins-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span>Settings</span></nav><header className="ins-subject-head"><div><p className="ins-kicker">Settings / appearance</p><h1>Make it yours.</h1><p>Choose a light or dark theme. Homepage motion is on by default unless your device requests reduced motion. The homepage motion switch lets you opt in or out and remembers that choice.</p></div></header><div className="ins-longform"><article><h2>Appearance.</h2><p className="ins-mono">Current theme: {theme}</p><button type="button" className="ins-theme-switch" aria-pressed={theme==="dark"} onClick={toggleTheme}><span className="ins-switch-track" aria-hidden="true"/><span>Dark mode {theme==="dark"?"on":"off"}</span></button></article></div><Link className="ins-link" to="/">Back to home →</Link></div></div>
}
