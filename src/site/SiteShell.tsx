import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { contact, projects } from "./content";
import FitText from "./FitText";
import useReveal from "./useReveal";
import useParallax from "./useParallax";
import { DocumentStyles, LayerTree, NavigationTree } from "../studio/render";
import type { StoredDocument } from "../studio/storage";
import { keyFor, seedWorkspace } from "../studio/seed";

export function SiteHeader(){
  const {pathname}=useLocation();
  return <NavigationTree layers={seedWorkspace.documents["shared-nav"]} path={pathname}/>;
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
  const [published,setPublished]=useState<StoredDocument|null>(null);
  useEffect(()=>{
    let active=true;
    if(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)void import("../studio/storage").then(({readLayout})=>readLayout("published")).then(doc=>{if(active)setPublished(doc);}).catch(()=>{/* Keep the bundled, approved portfolio available. */});
    return()=>{active=false;};
  },[]);
  const key=keyFor(location.pathname);
  const layout=key&&published?published.workspace:null;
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
  useReveal(shell, location.pathname+":"+(published?.revision||0));
  useParallax(shell, location.pathname+":"+(published?.revision||0));
  const archive = location.pathname === "/works" || location.pathname === "/nav";
  return <div ref={shell} className={"portfolio-v2" + (location.pathname === "/" ? " is-home" : " is-inner") + (archive ? " is-archive" : "")} id="top">
    <a href="#main-content" className="v2-skip">Skip to content</a>
    <div className="v2-grid-lines" aria-hidden="true"><i/><i/></div>
    {layout&&key?<DocumentStyles workspace={layout} pageKey={key}/>:null}
    {layout?<NavigationTree layers={layout.documents["shared-nav"]} path={location.pathname}/>:<SiteHeader/>}
    <main ref={main} id="main-content" tabIndex={-1}><div className="v2-route-content" key={location.pathname}>{layout&&key?<LayerTree layers={layout.documents[key]} path={location.pathname}/>:<Outlet/>}</div></main>
    {layout?<LayerTree layers={layout.documents["shared-footer"]} path={location.pathname}/>:<SiteFooter/>}
  </div>;
}
