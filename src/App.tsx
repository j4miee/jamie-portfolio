import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Works from "./pages/Works";
import Admin from "./pages/Admin";

function SiteShell() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  if (location.pathname.startsWith("/admin")) return <Admin />;
  const home = location.pathname === "/";
  return <>
    <header className="site-header">
      <button className="header-back" onClick={() => home ? document.getElementById("selected-work")?.scrollIntoView({behavior:"smooth"}) : navigate(-1)} aria-label={home ? "Scroll to selected work" : "Go back"}>{home ? "↓" : "←"}</button>
      <div className="header-main">
        <Link className="wordmark" to="/">JAMIE GOUGH</Link>
        <nav aria-label="Main navigation"><Link to="/works">works</Link><Link to="/about">about</Link></nav>
      </div>
      <a className="header-email" href="mailto:hello@jamiegough.com" aria-label="Email Jamie">@</a>
    </header>
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/works/*" element={<Works/>}/><Route path="*" element={<Home/>}/></Routes></main>
  </>;
}
export default function App(){return <SiteShell/>;}
