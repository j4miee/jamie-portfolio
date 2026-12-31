import { contact, disciplines, experience } from "./content";
import { Arrow } from "./Icons";

export default function AboutPage(){
 return <article className="v2-frame v2-about">
   <div className="v2-page-heading"><h1>About<span>.</span></h1><a className="v2-text-link" href={contact.cv} target="_blank" rel="noreferrer">View CV <Arrow/></a></div>
   <section className="v2-about-intro">
      <div className="v2-about-copy">
        <h2>I'm Jamie, a multidisciplinary designer based in Manchester.</h2>
        <p>My practice focuses on brand systems, motion and web design, and extends into product, editorial and art direction.</p>
        <p>I've worked in-house across a range of brands including Barbour, Belstaff and Missguided, alongside independent projects.</p>
        <a href={"mailto:"+contact.email} className="v2-text-link">Get in touch <Arrow/></a>
      </div>
      <figure className="v2-portrait"><img src="/assets/portfolio/portrait.webp" alt="Portrait of Jamie Gough" width="596" height="596"/></figure>
   </section>
   <section className="v2-about-section"><h2>Experience</h2><div className="v2-experience">{experience.map(e=><div key={e.organisation}><div><h3>{e.role}</h3><p>{e.organisation}</p></div><span>{e.year}</span></div>)}</div></section>
   <section className="v2-about-section"><h2>Education</h2><div className="v2-experience"><div><div><h3>BA (Hons) Graphic Design</h3><p>Manchester School of Art · First Class Honours</p></div><span>2024</span></div></div></section>
   <section className="v2-about-section"><h2>Disciplines</h2><div className="v2-about-disciplines">{disciplines.map(d=><span key={d}>{d}</span>)}</div></section>
 </article>
}
