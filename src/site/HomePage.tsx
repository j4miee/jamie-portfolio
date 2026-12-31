import { Link } from "react-router-dom";
import { disciplines, featured, selectedProjects } from "./content";
import ProjectCard from "./ProjectCard";
import { Arrow } from "./Icons";

export default function HomePage(){
 return <>
   <section className="v2-frame v2-hero">
     <div className="v2-hero-top"><span className="v2-eyebrow">Independent design portfolio</span><span className="v2-eyebrow">Manchester, UK</span></div>
     <h1 className="v2-hero-name"><span>Jamie</span><span>Gough</span></h1>
     <div className="v2-hero-bottom">
       <p>Multidisciplinary designer working across brand identity, motion and digital experiences.</p>
       <div className="v2-hero-links"><Link className="v2-text-link" to="/about">More about me <Arrow/></Link><a className="v2-circle-link" href="#work" aria-label="Explore selected projects"><Arrow direction="down"/></a></div>
     </div>
   </section>
   <section className="v2-frame v2-work-section" id="work">
     <header className="v2-section-head"><h2>Selected work</h2><Link className="v2-text-link" to="/works">All projects <Arrow/></Link></header>
     {featured&&<ProjectCard project={featured} featured eager/>}
     <div className="v2-project-grid">{selectedProjects.map((p)=><ProjectCard key={p.slug} project={p}/>)}</div>
     <Link className="v2-all-work" to="/works">View all projects <Arrow/></Link>
   </section>
   <section className="v2-practice">
     <div className="v2-frame v2-practice-inner">
       <div className="v2-practice-meta"><span className="v2-eyebrow">My practice</span><div className="v2-disciplines">{disciplines.map(d=><span key={d}>{d}</span>)}</div></div>
       <div className="v2-practice-copy"><h2>Design with a focus on identity, expression and experience.</h2><p>I work across different disciplines, bringing ideas to life through design systems, moving image and digital experiences.</p><Link className="v2-text-link" to="/about">About me <Arrow/></Link></div>
     </div>
   </section>
 </>;
}
