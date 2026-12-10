import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const projects = [
  { name: "Missguided", slug: "missguided", type: "Campaign", image: "jfw6i5EDbK7PBUI1fJzo2GQY4.png", alt: "Missguided campaign artwork" },
  { name: "Campaign | TFS", slug: "tfs", type: "Campaign", image: "DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg", alt: "TFS campaign artwork" },
  { name: "Barbour Fragrances", slug: "barbour", type: "Art direction", image: "fsNPXmWwELemsnqv90yi0zdlqs_1.png", alt: "Barbour Fragrances campaign" },
  { name: "Run Riot", slug: "runriot", type: "Identity / Editorial", image: "Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg", alt: "Run Riot design work" },
  { name: "Being", slug: "being", type: "Brand identity", image: "KEYEJOcJr9h6uSjbgIqE84iqFI.jpg", alt: "Being brand identity" },
  { name: "Web Design", slug: "framer", type: "Web / Digital", image: "4xP8Ol1dcamUKOUyB3N66SEEyQ.png", alt: "Web design project" },
];

const experience = [
  ["Junior Designer", "PerScent", "2026 —"],
  ["Junior Designer", "TFS", "2025 — 26"],
  ["Designer / Videographer", "Freelance", "2025 —"],
  ["Apprentice Web Developer", "LazenbyBrown", "2017 — 19"],
];

const imageUrl = (file: string) => `https://framerusercontent.com/images/${file}`;

export default function Home() {
  return <>
    <section className="home-intro">
      <div className="intro-kicker"><span>INDEPENDENT DESIGNER</span><span>MANCHESTER, UK</span></div>
      <div className="name-lockup" aria-label="Jamie Gough">
        <h1 className="name-jamie">JAMIE</h1>
        <h1 className="name-gough">GOUGH<span>®</span></h1>
      </div>
      <div className="intro-bottom">
        <p>Focussed on brand systems, motion, web and experience design.</p>
        <a className="mono-link" href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV ↗</a>
      </div>
    </section>

    <section className="kirb-feature" aria-label="Featured project The Kirb">
      <Link to="/works" className="kirb-image">
        <img src={imageUrl("pfLv3yNyqFDdctyuftSNS62Q90.png")} alt="The Kirb bar and bistro brand identity" />
        <span className="kirb-shade" />
        <span className="kirb-project-title">The Kirb</span>
        <span className="kirb-project-action"><span>VIEW PROJECT</span><span>↗</span></span>
      </Link>
      <div className="feature-caption"><span>01 / FEATURED PROJECT</span><span>IDENTITY · WEB · 2026</span></div>
    </section>

    <section className="selected-work section-pad">
      <div className="section-heading"><span>/ SELECTED WORKS</span><span>2023 — 26</span></div>
      <div className="project-grid">
        {projects.map((project, index) => <a className="project-card" href={`https://www.jamiegough.com/works/${project.slug}`} key={project.slug}>
          <div className="project-image"><img src={imageUrl(project.image)} alt={project.alt} loading="lazy" /><span className="project-number">{String(index + 1).padStart(2, "0")}</span><span className="project-arrow">↗</span></div>
          <div className="project-card-meta"><h2>{project.name}</h2><span>{project.type}</span></div>
        </a>)}
      </div>
      <Link className="all-works-link" to="/works"><span>ALL WORKS</span><span>↗</span></Link>
    </section>

    <section className="experience-section section-pad">
      <div className="section-heading"><span>/ EXPERIENCE</span><span>SELECTED ROLES</span></div>
      <div className="experience-list">{experience.map(([role, org, date]) => <div className="experience-row" key={role + org}><span>{role}</span><span>{org}</span><span>{date}</span></div>)}</div>
    </section>

    <section className="approach-section section-pad">
      <div className="section-heading"><span>/ ABOUT MY PRACTICE</span><span>DESIGNING GRAPHICALLY</span></div>
      <p>My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.</p>
      <div className="discipline-list"><span>MOTION</span><span>WEB / UX</span><span>BRAND IDENTITY</span><span>ART DIRECTION</span><span>EDITORIAL</span><span>3D DESIGN</span></div>
      <Link className="all-works-link" to="/about"><span>MORE ABOUT ME</span><span>↗</span></Link>
    </section>

    <section className="hire-section section-pad">
      <span className="hire-kicker">HAVE A PROJECT IN MIND?</span>
      <h2>HIRE ME<span>↗</span></h2>
      <div className="hire-links"><a href="mailto:hello@jamiegough.com">HELLO@JAMIEGOUGH.COM</a><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV ↗</a><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE ↗</a></div>
    </section>
    <Footer />
  </>;
}
