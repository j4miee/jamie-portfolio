import { Link, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Works from "./pages/Works";
import Admin from "./pages/Admin";

function SiteShell() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  if (location.pathname.startsWith("/admin")) return <Admin />;

  return <>
    <header className="site-header">
      <Link className="wordmark" to="/" aria-label="Jamie Gough home">JAMIE GOUGH<span>®</span></Link>
      <span className="header-centre">MULTIMEDIA DESIGNER</span>
      <nav aria-label="Main navigation">
        <Link to="/works">WORKS</Link>
        <Link to="/about">ABOUT</Link>
      </nav>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/works/*" element={<Works />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </main>
  </>;
}

export default function App() { return <SiteShell />; }
