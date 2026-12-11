import type { Config } from "@puckeditor/core";

const mono = { fontFamily: '"Space Mono", monospace' };

export const portfolioConfig: Config = {
  categories: {
    layout: { title: "Structure", components: ["Hero", "Statement", "ProjectFeature", "ProjectGrid", "ExperienceList", "Contact"] },
  },
  components: {
    Hero: {
      label: "Portfolio hero",
      fields: {
        eyebrow: { type: "text", label: "Eyebrow" },
        firstLine: { type: "text", label: "First line" },
        secondLine: { type: "text", label: "Second line" },
        description: { type: "textarea", label: "Introduction" },
        location: { type: "text", label: "Location" },
      },
      defaultProps: { eyebrow: "INDEPENDENT DESIGNER", firstLine: "JAMIE", secondLine: "GOUGH", description: "Focussed on brand systems, motion, web and experience design.", location: "MANCHESTER, UK" },
      render: ({ eyebrow, firstLine, secondLine, description, location }) => (
        <section className="home-intro editor-hero">
          <div className="intro-kicker"><span>{eyebrow}</span><span>{location}</span></div>
          <div className="name-lockup"><h1 className="name-jamie">{firstLine}</h1><h1 className="name-gough">{secondLine}<span>®</span></h1></div>
          <div className="intro-bottom"><p>{description}</p><span className="mono-link">SCROLL TO EXPLORE ↓</span></div>
        </section>
      ),
    },
    Statement: {
      label: "Editorial statement",
      fields: {
        eyebrow: { type: "text", label: "Section label" },
        note: { type: "text", label: "Right label" },
        text: { type: "textarea", label: "Statement" },
        columns: { type: "select", label: "Text width", options: [{ label: "Wide", value: "wide" }, { label: "Narrow", value: "narrow" }] },
      },
      defaultProps: { eyebrow: "/ ABOUT MY PRACTICE", note: "DESIGNING GRAPHICALLY", text: "My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.", columns: "wide" },
      render: ({ eyebrow, note, text, columns }) => (
        <section className="approach-section section-pad">
          <div className="section-heading"><span>{eyebrow}</span><span>{note}</span></div>
          <p className={columns === "narrow" ? "editor-statement narrow" : "editor-statement"}>{text}</p>
        </section>
      ),
    },
    ProjectFeature: {
      label: "Featured project",
      fields: {
        title: { type: "text", label: "Project title" },
        category: { type: "text", label: "Category" },
        year: { type: "text", label: "Year" },
        image: { type: "text", label: "Image URL" },
        alt: { type: "text", label: "Image description" },
        href: { type: "text", label: "Project link" },
      },
      defaultProps: { title: "The Kirb", category: "IDENTITY · WEB", year: "2026", image: "https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png", alt: "The Kirb brand identity", href: "/works/thekirb" },
      render: ({ title, category, year, image, alt, href }) => (
        <section className="kirb-feature">
          <a href={href} className="kirb-image">
            {image ? <img src={image} alt={alt || title} /> : <div className="editor-image-placeholder">ADD AN IMAGE URL IN THE INSPECTOR</div>}
            <span className="kirb-shade" /><span className="kirb-project-title">{title}</span>
            <span className="kirb-project-action"><span>VIEW PROJECT</span><span>↗</span></span>
          </a>
          <div className="feature-caption"><span>{category}</span><span>{year}</span></div>
        </section>
      ),
    },
    ProjectGrid: {
      label: "Project collection",
      fields: {
        heading: { type: "text", label: "Section heading" },
        subheading: { type: "text", label: "Date range" },
        intro: { type: "textarea", label: "Optional introduction" },
      },
      defaultProps: { heading: "/ SELECTED WORKS", subheading: "2023 — 26", intro: "A selection of recent projects." },
      render: ({ heading, subheading, intro }) => (
        <section className="selected-work section-pad">
          <div className="section-heading"><span>{heading}</span><span>{subheading}</span></div>
          <p className="editor-cms-note">{intro} Project cards will be connected to your Projects collection in the next stage.</p>
          <div className="editor-grid-sample"><span>PROJECT COLLECTION</span><span>MANAGED IN CMS ↗</span></div>
        </section>
      ),
    },
    ExperienceList: {
      label: "Experience timeline",
      fields: {
        heading: { type: "text", label: "Section heading" },
        note: { type: "text", label: "Right label" },
        description: { type: "textarea", label: "Supporting text" },
      },
      defaultProps: { heading: "/ EXPERIENCE", note: "SELECTED ROLES", description: "Your roles and dates will be managed from the Experience collection." },
      render: ({ heading, note, description }) => (
        <section className="experience-section section-pad">
          <div className="section-heading"><span>{heading}</span><span>{note}</span></div>
          <p className="editor-cms-note">{description}</p>
          <div className="experience-list"><div className="experience-row"><span>Role title</span><span>Organisation</span><span>2026 —</span></div></div>
        </section>
      ),
    },
    Contact: {
      label: "Contact / hire me",
      fields: {
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        email: { type: "text", label: "Email address" },
        cvUrl: { type: "text", label: "CV URL" },
      },
      defaultProps: { eyebrow: "HAVE A PROJECT IN MIND?", heading: "HIRE ME", email: "hello@jamiegough.com", cvUrl: "https://jamie-gough.tiiny.site/" },
      render: ({ eyebrow, heading, email, cvUrl }) => (
        <section className="hire-section section-pad">
          <span className="hire-kicker">{eyebrow}</span><h2>{heading}<span>↗</span></h2>
          <div className="hire-links"><a href={`mailto:${email}`}>{email}</a><a href={cvUrl}>CV ↗</a></div>
        </section>
      ),
    },
  },
};

export const starterLayouts = {
  home: {
    content: [
      { type: "Hero", props: { id: "home-hero" } },
      { type: "ProjectFeature", props: { id: "home-feature" } },
      { type: "ProjectGrid", props: { id: "home-projects" } },
      { type: "ExperienceList", props: { id: "home-experience" } },
      { type: "Statement", props: { id: "home-statement" } },
      { type: "Contact", props: { id: "home-contact" } },
    ],
    root: { props: {} },
  },
  about: {
    content: [
      { type: "Hero", props: { id: "about-hero", eyebrow: "/ ABOUT", firstLine: "MULTI", secondLine: "DISCIPLINARY", description: "Multidisciplinary designer based in Manchester, working across brand identity, motion and digital." } },
      { type: "Statement", props: { id: "about-statement", eyebrow: "/ PROFILE", note: "MANCHESTER, UK", text: "My practice spans brand identity, motion, digital design, editorial and art direction.", columns: "narrow" } },
      { type: "Contact", props: { id: "about-contact" } },
    ],
    root: { props: {} },
  },
  works: {
    content: [
      { type: "Statement", props: { id: "works-intro", eyebrow: "/ SELECTED WORKS", note: "2023 — 26", text: "A selection of projects across identity, campaigns, digital and art direction.", columns: "wide" } },
      { type: "ProjectGrid", props: { id: "works-grid", heading: "/ ALL PROJECTS", subheading: "PROJECT ARCHIVE" } },
    ],
    root: { props: {} },
  },
};
