import type { Config } from "@puckeditor/core";
import { CmsProjectGrid, CmsExperienceList, CmsFeaturedProject } from "./CmsBlocks";

const basePortfolioConfig = {
  categories: {
    layout: { title: "Structure", components: ["Hero", "Statement", "TextBlock", "ImageBlock", "ProjectFeature", "ProjectGrid", "ExperienceList", "Spacer", "Divider", "CustomEmbed", "Button", "Contact"] },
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
      defaultProps: { eyebrow: "INDEPENDENT DESIGNER", firstLine: "JAMIE", secondLine: "GOUGH", description: "Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design.", location: "MANCHESTER, UK" },
      render: ({ eyebrow = "INDEPENDENT DESIGNER", firstLine = "JAMIE", secondLine = "GOUGH", description = "Focussed on brand systems, motion, web and experience design.", location = "MANCHESTER, UK" }) => (
        <section className="home-intro editor-hero">
          <div className="intro-kicker"><span>{eyebrow}</span><span>{location}</span></div>
          <div className="home-hero-grid">
            <div className="hero-pattern" aria-hidden="true" />
            <h1><span>{firstLine}</span><span>{secondLine}</span></h1>
          </div>
          <div className="intro-bottom">
            <p>{description}</p>
            <span className="mono-link">SCROLL TO EXPLORE ↓</span>
          </div>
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
      defaultProps: { eyebrow: "/ ABOUT MY PRACTICE", note: "DESIGNING GRAPHICALLY", text: "My work focusses primarily on brand identity and motion design, but also extends into campaign, 3D design and web development.", columns: "wide" },
      render: ({ eyebrow, note, text, columns }) => (
        <section className="approach-section section-pad">
          <div className="section-heading"><span>{eyebrow}</span><span>{note}</span></div>
          <p className={columns === "narrow" ? "editor-statement narrow" : "editor-statement"}>{text}</p>
        </section>
      ),
    },
    ProjectFeature: {
      label: "Homepage hero project",
      fields: {
        note: { type: "text", label: "Optional eyebrow" },
      },
      defaultProps: { note: "" },
      render: ({ note }) => <CmsFeaturedProject note={note} />,
    },
    ProjectGrid: {
      label: "Project collection",
      fields: {
        heading: { type: "text", label: "Section heading" },
        subheading: { type: "text", label: "Date range" },
        intro: { type: "textarea", label: "Optional introduction" },
      },
      defaultProps: { heading: "/ SELECTED WORKS", subheading: "2023 — 26", intro: "A selection of recent projects." },
      render: ({ heading, subheading, intro }) => <CmsProjectGrid heading={heading} subheading={subheading} intro={intro} />,
    },
    ExperienceList: {
      label: "Experience timeline",
      fields: {
        heading: { type: "text", label: "Section heading" },
        note: { type: "text", label: "Right label" },
        description: { type: "textarea", label: "Supporting text" },
      },
      defaultProps: { heading: "/ EXPERIENCE", note: "SELECTED ROLES", description: "Your roles and dates will be managed from the Experience collection." },
      render: ({ heading, note, description }) => <CmsExperienceList heading={heading} note={note} description={description} />,
    },
    TextBlock: {
      label: "Editable text",
      fields: {
        eyebrow: { type: "text", label: "Small label" },
        heading: { type: "text", label: "Heading" },
        body: { type: "textarea", label: "Body copy" },
        width: { type: "select", label: "Text width", options: [{label:"Wide",value:"wide"},{label:"Narrow",value:"narrow"}] },
        size: { type: "select", label: "Text size", options: [{label:"Large",value:"large"},{label:"Medium",value:"medium"},{label:"Small",value:"small"}] },
        motion: { type: "select", label: "Entrance animation", options: [{label:"None",value:"none"},{label:"Fade up",value:"fade-up"},{label:"Fade in",value:"fade-in"},{label:"Slide left",value:"slide-left"}] },
        customClass: { type: "text", label: "Additional CSS class" },
      },
      defaultProps: { eyebrow: "/ SECTION", heading: "A considered approach.", body: "Add your own copy here. Every line can be edited in the page builder.", width: "wide", size: "large", motion: "fade-up", customClass: "" },
      render: ({ eyebrow, heading, body, width, size, motion, customClass }) => (
        <section className={"editable-text-block section-pad text-" + size + " text-" + width + (motion && motion !== "none" ? " reveal motion-" + motion : "") + (customClass ? " " + customClass : "")}>
          {eyebrow && <div className="section-heading"><span>{eyebrow}</span></div>}
          {heading && <h2>{heading}</h2>}
          <p>{body}</p>
        </section>
      ),
    },
    ImageBlock: {
      label: "Image / media",
      fields: {
        image: { type: "text", label: "Image URL" },
        alt: { type: "text", label: "Alt text" },
        caption: { type: "text", label: "Caption" },
        motion: { type: "select", label: "Entrance animation", options: [{label:"None",value:"none"},{label:"Fade up",value:"fade-up"},{label:"Fade in",value:"fade-in"},{label:"Slide left",value:"slide-left"}] },
        ratio: { type: "select", label: "Aspect ratio", options: [{label:"Landscape",value:"landscape"},{label:"Wide",value:"wide"},{label:"Portrait",value:"portrait"},{label:"Square",value:"square"}] },
      },
      defaultProps: { image: "", alt: "", caption: "", ratio: "wide", motion: "fade-up" },
      render: ({ image, alt, caption, ratio, motion }) => (
        <figure className={"editable-image-block section-pad ratio-" + ratio + (motion && motion !== "none" ? " reveal motion-" + motion : "")}>
          {image ? <img src={image} alt={alt || caption || ""} loading="lazy" /> : <div className="editor-image-placeholder">ADD AN IMAGE URL IN THE INSPECTOR</div>}
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      ),
    },
    Spacer: {
      label: "Spacing",
      fields: { height: { type: "number", label: "Height in pixels" } },
      defaultProps: { height: 80 },
      render: ({ height }) => <div aria-hidden="true" style={{height: (Math.max(0,Math.min(500,Number(height)||0))) + "px"}} />
    },
    Divider: {
      label: "Rule / divider",
      fields: { label: { type: "text", label: "Optional label" }, inset: { type: "select", label: "Width", options: [{label:"Content width",value:"inset"},{label:"Full bleed",value:"full"}] } },
      defaultProps: { label: "", inset: "inset" },
      render: ({ label, inset }) => <div className={"editable-divider " + inset}>{label && <span>{label}</span>}<i /></div>
    },
    CustomEmbed: {
      label: "Custom HTML / CSS / JS",
      fields: { html: { type: "textarea", label: "HTML" }, css: { type: "textarea", label: "CSS" }, javascript: { type: "textarea", label: "JavaScript" }, height: { type: "number", label: "Frame height (px)" } },
      defaultProps: { html: "<div class='custom-canvas'>Your custom section</div>", css: "body{margin:0;font-family:Arial,sans-serif;color:#101df5}.custom-canvas{padding:32px;font-size:32px}", javascript: "", height: 240 },
      render: ({ html, css, javascript, height }) => {
        const srcDoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;background:transparent}' + (css || "") + '</style></head><body>' + (html || "") + '<script>' + (javascript || "") + '</scr' + 'ipt></body></html>';
        return <iframe title="Custom embedded section" sandbox="allow-scripts" srcDoc={srcDoc} style={{width:"100%",height:Math.max(80,Math.min(1200,Number(height)||240)) + "px",border:0,display:"block"}} />;
      },
    },
    Button: {
      label: "Button / text link",
      fields: {
        label: { type: "text", label: "Button label" },
        href: { type: "text", label: "Destination URL" },
        style: { type: "select", label: "Appearance", options: [{ label: "Solid", value: "solid" }, { label: "Outline", value: "outline" }, { label: "Text link", value: "text" }] },
        alignment: { type: "select", label: "Alignment", options: [{ label: "Left", value: "left" }, { label: "Centre", value: "center" }, { label: "Right", value: "right" }] },
        newTab: { type: "select", label: "Open in new tab", options: [{ label: "No", value: "no" }, { label: "Yes", value: "yes" }] },
      },
      defaultProps: { label: "Explore more", href: "/works", style: "outline", alignment: "left", newTab: "no" },
      render: ({ label, href, style, alignment, newTab }) => (
        <div className={`editor-button-wrap align-${alignment || "left"}`}>
          <a className={`editor-button editor-button-${style || "outline"}`} href={href || "#"} target={newTab === "yes" ? "_blank" : undefined} rel={newTab === "yes" ? "noreferrer" : undefined}>{label || "Button"} <span>↗</span></a>
        </div>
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
} satisfies Config;

const responsiveFields = {
  desktopVisibility: { type: "select", label: "Desktop visibility", options: [{label:"Show",value:"show"},{label:"Hide",value:"hide"}] },
  tabletVisibility: { type: "select", label: "Tablet visibility", options: [{label:"Show",value:"show"},{label:"Hide",value:"hide"}] },
  mobileVisibility: { type: "select", label: "Mobile visibility", options: [{label:"Show",value:"show"},{label:"Hide",value:"hide"}] },
  desktopWidth: { type: "select", label: "Desktop width", options: [{label:"Full",value:"full"},{label:"Inset",value:"inset"},{label:"Narrow",value:"narrow"}] },
  tabletWidth: { type: "select", label: "Tablet width", options: [{label:"Full",value:"full"},{label:"Inset",value:"inset"},{label:"Narrow",value:"narrow"}] },
  mobileWidth: { type: "select", label: "Mobile width", options: [{label:"Full",value:"full"},{label:"Inset",value:"inset"},{label:"Narrow",value:"narrow"}] },
};
const responsiveDefaults = {
  desktopVisibility: "show", tabletVisibility: "show", mobileVisibility: "show",
  desktopWidth: "full", tabletWidth: "full", mobileWidth: "full",
};
export const portfolioConfig = {
  ...basePortfolioConfig,
  components: Object.fromEntries(Object.entries(basePortfolioConfig.components).map(([name, component]: [string, any]) => {
    const originalRender = component.render;
    return [name, {
      ...component,
      fields: { ...component.fields, ...responsiveFields },
      defaultProps: { ...component.defaultProps, ...responsiveDefaults },
      render: (props: any) => {
        const { desktopVisibility, tabletVisibility, mobileVisibility, desktopWidth, tabletWidth, mobileWidth, ...contentProps } = props;
        const classes = [
          "responsive-editor-block",
          `visibility-desktop-${desktopVisibility || "show"}`,
          `visibility-tablet-${tabletVisibility || "show"}`,
          `visibility-mobile-${mobileVisibility || "show"}`,
          `width-desktop-${desktopWidth || "full"}`,
          `width-tablet-${tabletWidth || "full"}`,
          `width-mobile-${mobileWidth || "full"}`,
        ].join(" ");
        return <div className={classes}>{originalRender(contentProps)}</div>;
      },
    }];
  })),
} as Config;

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
