import { Link } from "react-router-dom";
import Footer from "../components/Footer";
const image=(file:string)=>`https://framerusercontent.com/images/${file}`;
const projects=[
{name:"Barbour Fragrances",slug:"barbour",category:"Campaign / Art Direction",image:"fsNPXmWwELemsnqv90yi0zdlqs_1.png"},
{name:"Missguided",slug:"missguided",category:"Campaign / Activations",image:"jfw6i5EDbK7PBUI1fJzo2GQY4.png"},
{name:"The Kirb",slug:"thekirb",category:"Identity / Web",image:"pfLv3yNyqFDdctyuftSNS62Q90.png"},
{name:"Campaign | TFS",slug:"tfs",category:"Campaign",image:"DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg"},
{name:"Run Riot",slug:"runriot",category:"Identity / Editorial",image:"Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg"},
{name:"Being",slug:"being",category:"Brand Identity",image:"KEYEJOcJr9h6uSjbgIqE84iqFI.jpg"}
];
const experience=[["Junior Designer","PerScent","2026 —"],["Junior Designer","TFS","2025 — 26"],["Designer / Videographer","Freelance","2025 —"],["Apprentice Web Developer","LazenbyBrown","2017 — 19"]];
const skills=["ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN","MOTION","BRANDING","WEB / UX"];
export default function Home(){return <>
<section className="home-intro">
  <div className="home-hero-grid"><div className="hero-pattern"/><h1><span>JAMIE</span><span>GOUGH</span></h1></div>
  <div className="intro-bottom"><p>Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design.</p><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV ↗</a></div>
  <a className="scroll-cue" href="#selected-work" aria-label="Scroll to selected work">↓</a>
</section>
<section className="home-skills" aria-label="Design disciplines">{[...skills,...skills].map((s,i)=><span key={i}>{s}<i/></span>)}</section>
<section className="selected-work section-pad" id="selected-work">
  <div className="section-heading"><span>/ SELECTED WORKS</span><span>2023–26</span></div>
  <div className="project-grid">{projects.map((p,i)=><a className="project-card" href={`https://www.jamiegough.com/works/${p.slug}`} key={p.slug}>
    <div className="project-image"><img src={image(p.image)} alt={p.name} loading="lazy"/><span className="project-number">{String(i+1).padStart(2,"0")}</span></div>
    <div className="project-card-meta"><h2>{p.name}</h2><span>{p.category}</span></div>
  </a>)}</div>
  <Link className="all-works-link" to="/works">All Works <span>↗</span></Link>
</section>
<section className="experience-section section-pad">
 <div className="section-heading"><span>/ EXPERIENCE</span><span>SELECTED ROLES</span></div>
 <div className="experience-list">{experience.map(([role,org,date])=><div className="experience-row" key={role+org}><span>{role}</span><span>{org}</span><span>{date}</span></div>)}</div>
 <div className="experience-summary"><p>My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.</p><span>2023–26</span></div>
</section>
<section className="home-image-pair"><img src={image("fsNPXmWwELemsnqv90yi0zdlqs_1.png")} alt="Barbour Fragrances project"/><img src={image("jfw6i5EDbK7PBUI1fJzo2GQY4.png")} alt="Missguided project"/></section>
<section className="hire-section section-pad"><h2>HIRE ME</h2><a className="hire-email" href="mailto:hello@jamiegough.com">hello@jamiegough.com</a><div className="hire-links"><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV</a><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE</a><span>SITE DESIGNED & BUILT BY ME</span></div></section>
<Footer/>
</>}
