import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const experience = [
  ["Junior Designer", "PerScent", "2026 —"],
  ["Junior Designer", "The Fragrance Shop", "2025 — 26"],
  ["Designer / Videographer", "Freelance", "2025 —"],
  ["Apprentice Web Developer", "LazenbyBrown", "2017 — 19"],
];

export default function Home() {
  return <>
    <section className="hero section-pad">
      <div className="eyebrow"><span>INDEPENDENT DESIGNER</span><span>MANCHESTER, UK</span></div>
      <h1>JAMIE<br className="mobile-break" /> GOUGH<span className="hero-index">®</span></h1>
      <div className="hero-bottom"><p>Multidisciplinary designer focused on brand systems, motion, web and experience design.</p><a href="/cv.pdf">CV ↗</a></div>
    </section>
    <section className="featured section-pad">
      <div className="section-heading"><span>01 / SELECTED WORK</span><span>2023 — 2026</span></div>
      <Link to="/works/the-kirb" className="featured-project"><div className="project-placeholder">PROJECT IMAGE / CMS</div><div className="project-meta"><div><h2>The Kirb</h2><span>Identity / Web</span></div><span>VIEW PROJECT ↗</span></div></Link>
    </section>
    <section className="experience section-pad">
      <div className="section-heading"><span>02 / EXPERIENCE</span><span>SELECTED ROLES</span></div>
      <div className="experience-list">{experience.map(([role, org, date]) => <div className="experience-row" key={role+org}><span>{role}</span><span>{org}</span><span>{date}</span></div>)}</div>
    </section>
    <section className="works-intro section-pad"><div className="section-heading"><span>03 / APPROACH</span><span>2023 — 2026</span></div><p>My work focuses primarily on brand identity and motion design, but also extends into campaign, 3D design and web development.</p><div className="discipline-list">{["MOTION","BRANDING","WEB / UX","ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN"].map((v,i)=><span key={v}>{String(i+1).padStart(2,"0")} / {v}</span>)}</div><Link to="/works" className="text-link">EXPLORE ALL WORKS ↗</Link></section>
    <section className="hire section-pad"><span>HAVE A PROJECT IN MIND?</span><a href="mailto:hello@jamiegough.com">LET’S TALK ↗</a></section>
    <Footer />
  </>;
}
