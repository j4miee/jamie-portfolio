import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Arrow } from "./Icons";
import { contact, projects } from "./content";

export function SiteHeader(){
 const location=useLocation();
 const workActive=location.pathname.startsWith("/works")||location.pathname==="/nav";
 const home=location.pathname==="/";
 return <header className="v2-header">
   <div className="v2-header-edge">
     {home?<a className="v2-edge-link" href="#work" aria-label="Jump to selected work"><Arrow direction="down"/></a>:<Link to={location.pathname.startsWith("/works/")?"/works":"/"} className="v2-edge-link" aria-label={location.pathname.startsWith("/works/")?"Return to work index":"Return home"}><Arrow direction="left"/></Link>}
   </div>
   <div className="v2-header-center">
     <Link className="v2-wordmark" to="/" aria-label="Jamie Gough, home">Jamie Gough<span>.</span></Link>
     <nav className="v2-nav" aria-label="Primary navigation">
       <Link className={workActive?"is-active":undefined} aria-current={workActive?"page":undefined} to="/works">Work</Link>
       <NavLink to="/about" className={({isActive})=>isActive?"is-active":undefined}>About</NavLink>
     </nav>
     <a className="v2-header-contact" href={"mailto:"+contact.email}>Get in touch <Arrow/></a>
   </div>
   <a className="v2-header-edge v2-edge-link" href="#contact" aria-label="Jump to contact"><Arrow direction="down"/></a>
 </header>
}

export function SiteFooter(){
 return <footer className="v2-footer" id="contact">
   <div className="v2-frame v2-footer-main">
     <div className="v2-footer-heading">
       <p className="v2-eyebrow">Get in touch</p>
       <a className="v2-footer-title" href={"mailto:"+contact.email}>Let's talk<Arrow/></a>
       <a className="v2-email" href={"mailto:"+contact.email}>{contact.email}</a>
     </div>
     <nav className="v2-socials" aria-label="External links">
       <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram <Arrow/></a>
       <a href={contact.behance} target="_blank" rel="noreferrer">Behance <Arrow/></a>
       <a href={contact.cv} target="_blank" rel="noreferrer">CV <Arrow/></a>
     </nav>
   </div>
   <div className="v2-frame v2-footer-bottom">
     <span>© Jamie Gough</span><Link to="/privacy-policy">Privacy policy</Link><a href="#top">Back to top <Arrow direction="up-right"/></a>
   </div>
 </footer>;
}

export default function SiteShell(){
 const location=useLocation();
 const prior=useRef(location.pathname);
 useEffect(()=>{
   const project=projects.find(p=>location.pathname==="/works/"+p.slug);
   const page=project?.title||(location.pathname==="/about"?"About":location.pathname==="/works"||location.pathname==="/nav"?"Work":location.pathname==="/privacy-policy"?"Privacy policy":"");
   document.title=page?page+" — Jamie Gough":"Jamie Gough — Multidisciplinary Designer";
   const previous=prior.current; prior.current=location.pathname;
   if(previous!==location.pathname){
      window.scrollTo({top:0,behavior:"instant"});
      document.getElementById("main-content")?.focus({preventScroll:true});
   }
   if(location.hash){
      requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
   }
 },[location.pathname,location.hash]);
 return <div className="portfolio-v2" id="top">
   <a href="#main-content" className="v2-skip">Skip to content</a>
   <div className="v2-grid-lines" aria-hidden="true"><i/><i/></div>
   <SiteHeader/>
   <main id="main-content" tabIndex={-1}><Outlet/></main>
   <SiteFooter/>
 </div>
}
