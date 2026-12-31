import { useLayoutEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Arrow } from "./Icons";
import { contact, projects } from "./content";
import FitText from "./FitText";
import useReveal from "./useReveal";
import useParallax from "./useParallax";

export function SiteHeader(){
  const {pathname} = useLocation();
  const home = pathname === "/";
  const archive = pathname === "/works" || pathname === "/nav";
  const about = pathname === "/about";
  return <header className="v2-header">
    <div className="v2-header-edge">
      {archive
        ? <Link to="/" className="v2-edge-link" aria-label="Return home"><Arrow direction="left"/></Link>
        : <Link to="/works" className="v2-edge-link v2-work-menu-link" aria-label="Open works navigation"><Arrow direction="down"/></Link>}
    </div>
    <div className="v2-header-center">
      <Link className="v2-wordmark" to="/" aria-label="Jamie Gough, home">JAMIE GOUGH</Link>
      <nav className="v2-nav" aria-label="Primary navigation">
        {!archive && <Link to="/works">works</Link>}
        {!about && <Link to="/about">about</Link>}
      </nav>
    </div>
    <a className="v2-header-edge v2-edge-link v2-header-contact" href={home || about ? "#contact" : "mailto:" + contact.email} aria-label="Contact Jamie">@</a>
  </header>;
}

export function SiteFooter(){
  const {pathname} = useLocation();
  const showHire = pathname === "/" || pathname === "/about";
  return <footer className="v2-footer" id="contact">
    {showHire && <div className="v2-frame v2-footer-main" data-reveal="">
      <a className="v2-footer-title" href={"mailto:" + contact.email}><FitText>HIRE ME</FitText></a>
      <a className="v2-email" href={"mailto:" + contact.email}>{contact.email}</a>
      <div className="v2-footer-links">
        <nav aria-label="External links">
          <a className="v2-pill" href={contact.cv} target="_blank" rel="noreferrer">CV</a>
          <a className="v2-pill" href={contact.behance} target="_blank" rel="noreferrer">BEHANCE</a>
        </nav>
        <span>SITE DESIGNED &amp; BUILT BY ME</span>
      </div>
    </div>}
    <div className="v2-footer-line"><div className="v2-frame">(C) JAMIE GOUGH</div></div>
    <div className="v2-footer-privacy"><div className="v2-frame"><Link to="/privacy-policy">PRIVACY POLICY</Link></div></div>
  </footer>;
}

export default function SiteShell(){
  const location = useLocation();
  const prior = useRef(location.pathname);
  const main = useRef<HTMLElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const project = projects.find(p => location.pathname === "/works/" + p.slug);
    const page = project?.title || (location.pathname === "/about" ? "About" : location.pathname === "/works" || location.pathname === "/nav" ? "Works" : location.pathname === "/privacy-policy" ? "Privacy policy" : "");
    document.title = page ? page + " — Jamie Gough" : "Jamie Gough — Multimedia Designer";
    const previous = prior.current; prior.current = location.pathname;
    if (previous !== location.pathname) {
      window.scrollTo({top:0,behavior:"instant"});
      main.current?.focus({preventScroll:true});
    }
    if (location.hash) {
      const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
  }, [location.pathname,location.hash]);
  useReveal(shell, location.pathname);
  useParallax(shell, location.pathname);
  const archive = location.pathname === "/works" || location.pathname === "/nav";
  return <div ref={shell} className={"portfolio-v2" + (location.pathname === "/" ? " is-home" : " is-inner") + (archive ? " is-archive" : "")} id="top">
    <a href="#main-content" className="v2-skip">Skip to content</a>
    <div className="v2-grid-lines" aria-hidden="true"><i/><i/></div>
    <SiteHeader/>
    <main ref={main} id="main-content" tabIndex={-1}><div className="v2-route-content" key={location.pathname}><Outlet/></div></main>
    <SiteFooter/>
  </div>;
}
