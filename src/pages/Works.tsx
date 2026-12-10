import Footer from "../components/Footer";

const projects = [
  { name: "Missguided", slug: "missguided", image: "jfw6i5EDbK7PBUI1fJzo2GQY4.png", category: "Campaign" },
  { name: "The Kirb", slug: "thekirb", image: "pfLv3yNyqFDdctyuftSNS62Q90.png", category: "Identity / Web" },
  { name: "Campaign | TFS", slug: "tfs", image: "DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg", category: "Campaign" },
  { name: "Barbour Fragrances", slug: "barbour", image: "fsNPXmWwELemsnqv90yi0zdlqs_1.png", category: "Art Direction" },
  { name: "Run Riot", slug: "runriot", image: "Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg", category: "Identity / Editorial" },
  { name: "Being", slug: "being", image: "KEYEJOcJr9h6uSjbgIqE84iqFI.jpg", category: "Brand Identity" },
  { name: "Web Design", slug: "framer", image: "4xP8Ol1dcamUKOUyB3N66SEEyQ.png", category: "Digital" },
  { name: "Museum of Nostalgia", slug: "mon", image: "QNPB4NaNHId5fnjaABE1i7brBx0.png", category: "Identity" },
  { name: "Pulp", slug: "pulp", image: "LHN6Mqi8QFZXiJ3nRf87Lyzmas.jpg", category: "Packaging" },
  { name: "myScript", slug: "myscript", image: "ZH4hCz8V63jR1jvrK4I6jdZuVM.png", category: "Web Design" },
  { name: "Kitchen Sink", slug: "kitchen-sink", image: "am7TaAt2ZGoi2WaPNGbGbeYrBs0.jpeg", category: "Art Direction" },
];

export default function Works() {
  return <>
    <section className="works-hero section-pad">
      <div className="section-heading"><span>/ SELECTED WORKS</span><span>2023 — 26</span></div>
      <h1>Works<span>®</span></h1>
      <p>A selection of projects across identity, campaigns, digital and art direction.</p>
    </section>
    <section className="works-gallery section-pad">
      <div className="works-grid">{projects.map((project, index) => <a className="project-card" href={`https://www.jamiegough.com/works/${project.slug}`} key={project.slug}>
        <div className="project-image"><img src={`https://framerusercontent.com/images/${project.image}`} alt={project.name} loading="lazy" /><span className="project-number">{String(index + 1).padStart(2, "0")}</span><span className="project-arrow">↗</span></div>
        <div className="project-card-meta"><h2>{project.name}</h2><span>{project.category}</span></div>
      </a>)}</div>
    </section>
    <Footer />
  </>;
}
