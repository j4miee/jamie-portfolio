import { Link } from "react-router-dom";
import { contact, experience, featured, selectedProjects } from "./content";
import ProjectCard from "./ProjectCard";
import Marquee from "./Marquee";
import FitText from "./FitText";
import { Arrow } from "./Icons";

export default function HomePage() {
  return <>
    <section className="v2-hero">
      <div className="v2-hero-wordmark">
        <h1 className="v2-hero-name">
          <FitText className="v2-name-first">JAMIE</FitText>
          <span className="v2-name-last">
            <span className="v2-sr-only v2-animated-name-label">GOUGH</span>
            <img src="/assets/portfolio/hero-texture.gif" width="1162" height="313" alt="" decoding="async" className="v2-name-animation" fetchPriority="high"/>
            <FitText className="v2-still-name">GOUGH</FitText>
          </span>
        </h1>
      </div>
      <a className="v2-scroll-circle" href="#intro" aria-label="Scroll to introduction"><span className="v2-scroll-badge"><Arrow direction="down"/></span></a>
    </section>
    <section className="v2-frame v2-intro" id="intro" data-reveal="">
      <h2>MULTIMEDIA DESIGNER</h2>
      <p>Focussed on brand systems, motion, web<br className="v2-desktop-break"/> and experience design.</p>
      <a href={contact.cv} className="v2-pill v2-cv-link" target="_blank" rel="noreferrer">CV</a>
    </section>
    {featured && <section className="v2-bleed v2-featured" aria-label="Featured project"><ProjectCard project={featured} featured eager/></section>}
    <section className="v2-experience" aria-label="Experience">
      {experience.map(item => <div className="v2-experience-row" key={item.organisation}><div className="v2-frame" data-reveal=""><span>{item.role}</span><span>{item.organisation}</span><span>{item.year}</span></div></div>)}
    </section>
    <section id="work" className="v2-work-section">
      <header className="v2-work-title"><div className="v2-frame"><h2>/ WORKS</h2></div></header>
      <div className="v2-work-intro"><div className="v2-frame" data-reveal=""><p>My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.</p><span>2023-26</span></div></div>
      <div className="v2-bleed v2-project-grid">{selectedProjects.map(p => <ProjectCard key={p.slug} project={p}/>)}</div>
    </section>
    <Marquee/>
    <section className="v2-frame v2-all-work" data-reveal="">
      <Link to="/works" className="v2-all-work-panel" aria-label="View all works"><span>All Works</span></Link>
    </section>
  </>;
}
