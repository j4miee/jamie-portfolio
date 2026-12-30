import type { Config } from "@puckeditor/core";
import React, { createContext, useContext } from "react";
export const EditorViewportContext = createContext(1440);
import { originalBlocks } from "./OriginalBlocks";
import { disciplines } from "../content/portfolio";
import { nestedComponents } from "./NestedComponents";
import SiteNavigation from "../components/SiteNavigation";
import { CmsProjectGrid, CmsExperienceList, CmsFeaturedProject } from "./CmsBlocks";
import { ProjectHeroBlock, ProjectOverviewBlock, ProjectChallengeBlock, ProjectStoryBlock, ProjectGalleryBlock } from "./ProjectPageBlocks";

const basePortfolioConfig = {
  categories: {
    original: { title: "Original site", components: ["OriginalHero","OriginalProfile","OriginalWorksIndex","OriginalBanner","OriginalWorkLink","OriginalContact"] },
    project: { title: "Project page", components: ["ProjectHero","ProjectOverview","ProjectChallenge","ProjectStory","ProjectGallery"] },
    layout: { title: "Structure", components: ["Navigation", "Container", "Stack", "Columns", "GridLayout", "Heading", "Paragraph", "Link", "Media", "Hero", "Statement", "TextBlock", "ImageBlock", "ProjectFeature", "ProjectGrid", "ExperienceList", "Spacer", "Divider", "CustomEmbed", "Button", "Contact", "SkillsMarquee"] },

  },
  components: {
    Navigation: {
      label: "Site navigation",
      fields: {},
      defaultProps: { editorPreview: true },
      render: (props: any) => <SiteNavigation onBack={() => {}} previewPath={props.previewPath || "/"} />,
    },
    ...nestedComponents,
    ...originalBlocks,
    HeroMeta: {
      label: "Text · Metadata",
      fields: { text:{type:"text",label:"Text",contentEditable:true}, align:{type:"select",label:"Alignment",options:[{label:"Left",value:"left"},{label:"Right",value:"right"}]} },
      defaultProps: { text:"INDEPENDENT DESIGNER",align:"left" },
      render: ({text,align}:any) => <span className={"intro-meta-item "+(align==="right"?"intro-meta-right":"")}>{text}</span>,
    },
    HeroText: {
      label: "Text · Display line",
      fields: { text:{type:"text",label:"Text",contentEditable:true}, weight:{type:"select",label:"Weight / style",options:[{label:"Light",value:"light"},{label:"Bold",value:"bold"}]}, align:{type:"select",label:"Alignment",options:[{label:"Left",value:"left"},{label:"Centre",value:"center"},{label:"Right",value:"right"}]} },
      defaultProps: { text:"JAMIE",weight:"light",align:"left" },
      render: ({text,weight,align}:any) => <div className={"hero-text-item "+(weight==="bold"?"hero-text-surname":"hero-text-name")+" hero-text-align-"+(align||"left")}>{text}</div>,
    },
    // Backwards-compatible renderers for hero layers saved by earlier editor versions.
    HeroKicker: {
      label: "Hero · Metadata row (legacy)",
      fields: {
        eyebrow: { type: "text", label: "Left label", contentEditable: true },
        location: { type: "text", label: "Right label", contentEditable: true },
      },
      defaultProps: { eyebrow: "INDEPENDENT DESIGNER", location: "MANCHESTER, UK" },
      render: ({ eyebrow, location }: any) => (
        <div className="legacy-hero-kicker" style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 16 }}>
          <span className="intro-meta-item">{eyebrow}</span>
          <span className="intro-meta-item intro-meta-right">{location}</span>
        </div>
      ),
    },
    HeroDisplay: {
      label: "Hero · Display typography (legacy)",
      fields: {
        firstLine: { type: "text", label: "First line", contentEditable: true },
        secondLine: { type: "text", label: "Second line", contentEditable: true },
      },
      defaultProps: { firstLine: "JAMIE", secondLine: "GOUGH" },
      render: ({ firstLine, secondLine }: any) => (
        <div className="legacy-hero-display" style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <div className="hero-text-item hero-text-name">{firstLine}</div>
          <div className="hero-text-item hero-text-surname">{secondLine}</div>
        </div>
      ),
    },
    HeroDescription: {
      label: "Hero · Introduction",
      fields: { text: { type: "textarea", label: "Introduction" } },
      defaultProps: { text: "Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design." },
      render: ({ text }) => <p className="hero-description">{text}</p>,
    },
    HeroScrollCue: {
      label: "Hero · Scroll cue",
      fields: { label: { type: "text", label: "Label" } },
      defaultProps: { label: "SCROLL TO EXPLORE ↓" },
      render: ({ label }) => <span className="mono-link">{label}</span>,
    },
    MarqueeTag: {
      label: "Marquee · Tag",
      fields: {
        text: { type: "text", label: "Tag text", contentEditable: true },
        separator: { type: "select", label: "Separator", options: [{ label: "Circle", value: "circle" }, { label: "Star", value: "star" }, { label: "Slash", value: "slash" }, { label: "None", value: "none" }] },
      },
      defaultProps: { text: "BRAND", separator: "circle" },
      render: ({ text, separator }: any) => <span className="skills-marquee-item">{text}<i className={`skills-marquee-separator separator-${separator || "circle"}`} aria-hidden="true" /></span>,
    },
    SkillsMarquee: {
      label: "Scrolling skills marquee",
      fields: {
        content: { type: "slot", label: "Marquee tags" },
        speed: { type: "number", label: "Loop duration (seconds)" },
        gap: { type: "number", label: "Space between tags (px)" },
        pauseOnHover: { type: "radio", label: "Pause on hover", options: [{ label: "Yes", value: true }, { label: "No", value: false }] },
        direction: { type: "select", label: "Direction", options: [{ label: "Left", value: "left" }, { label: "Right", value: "right" }] },
      },
      defaultProps: {
        content: [
          { type: "MarqueeTag", props: { id: "marquee-brand", text: "BRAND", separator: "circle" } },
          { type: "MarqueeTag", props: { id: "marquee-motion", text: "MOTION", separator: "circle" } },
          { type: "MarqueeTag", props: { id: "marquee-web", text: "WEB", separator: "circle" } },
          { type: "MarqueeTag", props: { id: "marquee-3d", text: "3D", separator: "circle" } },
        ],
        speed: 32, gap: 46, pauseOnHover: true, direction: "left",
      },
      render: ({ content: Content, speed, gap, pauseOnHover, direction }: any) => (
        <section className={`skills-marquee ${pauseOnHover ? "pause-on-hover" : ""} direction-${direction || "left"}`} aria-label="Design disciplines">
          <div className="skills-marquee-track" style={{ "--marquee-duration": `${Math.max(5, Math.min(180, Number(speed) || 32))}s`, "--marquee-gap": `${Math.max(8, Math.min(160, Number(gap) || 46))}px` } as React.CSSProperties}>
            <div className="skills-marquee-group"><Content /></div>
            <div className="skills-marquee-group" aria-hidden="true"><Content /></div>
          </div>
        </section>
      ),
    },
    ProjectHero: {
      label: "Project · Hero",
      fields: {
        showMeta: { type: "radio", label: "Show project metadata", options: [{label:"Yes",value:true},{label:"No",value:false}] },
        titleScale: { type: "select", label: "Title scale", options: [{label:"Display",value:"display"},{label:"Large",value:"large"},{label:"Medium",value:"medium"}] },
        imageFit: { type: "select", label: "Cover image fit", options: [{label:"Cover",value:"cover"},{label:"Contain",value:"contain"}] },
      },
      defaultProps: { showMeta:true, titleScale:"display", imageFit:"cover" },
      render: (props:any) => <ProjectHeroBlock {...props}/>,
    },
    ProjectOverview: {
      label: "Project · Overview",
      fields: { heading:{type:"text",label:"Section label"}, showFacts:{type:"radio",label:"Show project facts",options:[{label:"Yes",value:true},{label:"No",value:false}]} },
      defaultProps: { heading:"PROJECT OVERVIEW", showFacts:true },
      render: (props:any) => <ProjectOverviewBlock {...props}/>,
    },
    ProjectChallenge: {
      label: "Project · Challenge",
      fields: { heading:{type:"text",label:"Section label"}, showDeliverables:{type:"radio",label:"Show deliverables",options:[{label:"Yes",value:true},{label:"No",value:false}]} },
      defaultProps: { heading:"THE CHALLENGE", showDeliverables:true },
      render: (props:any) => <ProjectChallengeBlock {...props}/>,
    },
    ProjectStory: {
      label: "Project · Story sections",
      fields: { showMedia:{type:"radio",label:"Show associated media",options:[{label:"Yes",value:true},{label:"No",value:false}]} },
      defaultProps: { showMedia:true },
      render: (props:any) => <ProjectStoryBlock {...props}/>,
    },
    ProjectGallery: {
      label: "Project · Gallery",
      fields: { heading:{type:"text",label:"Section label"}, columns:{type:"select",label:"Gallery layout",options:[{label:"Two columns",value:"two"},{label:"Three columns",value:"three"}]} },
      defaultProps: { heading:"PROJECT MEDIA", columns:"two" },
      render: (props:any) => <ProjectGalleryBlock {...props}/>,
    },
    Hero: {
      label: "Portfolio hero",
      fields: {
        kicker: { type:"slot" },
        display: { type:"slot" },
        introduction: { type:"slot" },
        heroTitleAlignment: { type:"select",label:"Title vertical alignment",options:[{label:"Top",value:"flex-start"},{label:"Centre",value:"center"},{label:"Bottom",value:"flex-end"}] },
      },
      defaultProps: {
        kicker:[{type:"HeroMeta",props:{id:"hero-meta-left",text:"INDEPENDENT DESIGNER",align:"left"}},{type:"HeroMeta",props:{id:"hero-meta-right",text:"MANCHESTER, UK",align:"right"}}],
        display:[{type:"HeroText",props:{id:"hero-name",text:"JAMIE",weight:"light",align:"left"}},{type:"HeroText",props:{id:"hero-surname",text:"GOUGH",weight:"bold",align:"right"}}],
        introduction:[{type:"HeroDescription",props:{id:"hero-description",text:"Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design."}},{type:"HeroScrollCue",props:{id:"hero-scroll-cue",label:"SCROLL TO EXPLORE ↓"}}],
        heroTitleAlignment:"center",
      },
      render: ({kicker:Kicker,display:Display,introduction:Introduction}:any) => <section className="home-intro editor-hero"><div className="intro-kicker"><Kicker /></div><div className="home-hero-grid"><div className="hero-pattern" aria-hidden="true"/><div className="hero-display-lines"><Display /></div></div><div className="intro-bottom"><Introduction /></div></section>,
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
        titleSize: { type: "select", label: "Project title scale", options: [{label:"Display",value:"display"},{label:"Large",value:"large"},{label:"Medium",value:"medium"},{label:"Small",value:"small"}] },
        actionLabel: { type: "text", label: "Action label" },
        actionUrl: { type: "text", label: "Action URL override" },
        actionSize: { type: "select", label: "Action size", options: [{label:"Compact",value:"compact"},{label:"Regular",value:"regular"},{label:"Large",value:"large"}] },
        buttonStyle: { type: "select", label: "Action style", options: [{label:"Text",value:"text"},{label:"Outline",value:"outline"},{label:"Solid",value:"solid"}] },
        buttonShape: { type: "select", label: "Action shape", options: [{label:"Square",value:"square"},{label:"Rounded",value:"rounded"},{label:"Pill",value:"pill"}] },
        arrow: { type: "select", label: "Arrow icon", options: [{label:"North east",value:"↗"},{label:"Right",value:"→"},{label:"Long right",value:"⟶"},{label:"Plus",value:"+"},{label:"External link",value:"⤴"},{label:"None",value:""}] },
      },
      defaultProps: { note: "", titleSize: "large", actionLabel: "VIEW PROJECT", actionUrl: "", actionSize: "large", buttonStyle: "outline", buttonShape: "square", arrow: "↗" },
      render: ({ note, titleSize, actionSize, actionLabel, actionUrl, arrow, buttonShape, buttonStyle }) => <CmsFeaturedProject note={note} titleSize={titleSize} actionSize={actionSize} actionLabel={actionLabel} actionUrl={actionUrl} arrow={arrow} buttonShape={buttonShape} buttonStyle={buttonStyle} />,
    },
    ProjectGrid: {
      label: "Project collection",
      fields: {
        heading: { type: "text", label: "Section heading" },
        subheading: { type: "text", label: "Date range" },
        intro: { type: "textarea", label: "Optional introduction" },
        excludeSlugs: { type: "text", label: "Exclude project slugs (comma separated)" },
        includeFeatured: { type: "radio", label: "Include featured project", options: [{label:"Yes",value:true},{label:"No",value:false}] },
      },
      defaultProps: { heading: "/ SELECTED WORKS", subheading: "2023 — 26", intro: "", excludeSlugs:"", includeFeatured:false },
      render: (props:any) => <CmsProjectGrid {...props} />,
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
        headingTag: { type: "select", label: "Heading level", options: [{label:"H1",value:"h1"},{label:"H2",value:"h2"},{label:"H3",value:"h3"},{label:"H4",value:"h4"},{label:"Paragraph",value:"p"}] },
        headingStyle: { type: "select", label: "Global text style", options: [{label:"Display",value:"type-display"},{label:"Heading 1",value:"type-h1"},{label:"Heading 2",value:"type-h2"},{label:"Heading 3",value:"type-h3"},{label:"Heading 4",value:"type-h4"},{label:"Body large",value:"type-body-large"},{label:"Body",value:"type-body"},{label:"Mono label",value:"type-label"}] },
        body: { type: "textarea", label: "Body copy" },
        bodyStyle: { type: "select", label: "Body text style", options: [{label:"Body",value:"type-body"},{label:"Body large",value:"type-body-large"},{label:"Mono label",value:"type-label"}] },
        width: { type: "select", label: "Text width", options: [{label:"Wide",value:"wide"},{label:"Narrow",value:"narrow"}] },
        size: { type: "select", label: "Text size", options: [{label:"Large",value:"large"},{label:"Medium",value:"medium"},{label:"Small",value:"small"}] },
        motion: { type: "select", label: "Entrance animation", options: [{label:"None",value:"none"},{label:"Fade up",value:"fade-up"},{label:"Fade in",value:"fade-in"},{label:"Slide left",value:"slide-left"}] },
        customClass: { type: "text", label: "Additional CSS class" },
      },
      defaultProps: { eyebrow: "/ SECTION", heading: "A considered approach.", body: "Add your own copy here. Every line can be edited in the page builder.", width: "wide", size: "large", motion: "fade-up", customClass: "", headingTag: "h2", headingStyle: "type-h2", bodyStyle: "type-body" },
      render: ({ eyebrow, heading, body, width, size, motion, customClass, headingTag, headingStyle, bodyStyle }) => (
        <section className={"editable-text-block section-pad text-" + size + " text-" + width + (motion && motion !== "none" ? " reveal motion-" + motion : "") + (customClass ? " " + customClass : "")}>
          {eyebrow && <div className="section-heading"><span>{eyebrow}</span></div>}
          {heading && (() => { const Tag = (["h1","h2","h3","h4","p"].includes(headingTag) ? headingTag : "h2") as any; return <Tag className={headingStyle || "type-h2"}>{heading}</Tag>; })()}
          <p className={bodyStyle || "type-body"}>{body}</p>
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
        shape: { type: "select", label: "Button shape", options: [{label:"Square",value:"square"},{label:"Rounded",value:"rounded"},{label:"Pill",value:"pill"}] },
        icon: { type: "select", label: "Icon", options: [{label:"North east",value:"↗"},{label:"Right",value:"→"},{label:"Long right",value:"⟶"},{label:"Plus",value:"+"},{label:"External",value:"⤴"},{label:"None",value:""}] },
      },
      defaultProps: { label: "Explore more", href: "/works", style: "outline", alignment: "left", newTab: "no", shape: "square", icon: "↗" },
      render: ({ label, href, style, alignment, newTab, shape, icon }) => (
        <div className={`editor-button-wrap align-${alignment || "left"}`}>
          <a className={`editor-button editor-button-${style || "outline"} editor-button-shape-${shape || "square"}`} href={href || "#"} target={newTab === "yes" ? "_blank" : undefined} rel={newTab === "yes" ? "noreferrer" : undefined}>{label || "Button"} {icon&&<span>{icon}</span>}</a>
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

function SpacingDiagram({value,onChange,mobile=false}:{value?:any;onChange:(value:any)=>void;mobile?:boolean}){
 const viewportWidth=useContext(EditorViewportContext);
 if(mobile&&viewportWidth>700)return null;
 const current=value||{padding:{top:0,right:0,bottom:0,left:0},margin:{top:0,right:0,bottom:0,left:0},gap:0};
 const update=(group:string,side:string,next:number)=>onChange({...current,[group]:{...(current[group]||{}),[side]:Number.isFinite(next)?next:0}});
 const number=(group:string,side:string)=>Number(current[group]?.[side]??0);
 const control=(group:string,side:string,label:string)=><label className="spacing-diagram-control"><span>{label}</span><input type="number" min={group==="padding"?0:undefined} step="1" value={number(group,side)} onChange={event=>update(group,side,Number(event.currentTarget.value))}/></label>;
 return <div className="spacing-diagram">
  <div className="spacing-diagram-mode-label">{mobile?"MOBILE SPACING · UP TO 700PX":"DESKTOP / TABLET SPACING · ABOVE 700PX"}</div>
  <details className="spacing-diagram-section" open><summary><span>MARGIN</span><small>OUTER SPACE · PX</small></summary><div className="spacing-diagram-margin">{control("margin","top","Top")}<div className="spacing-diagram-middle">{control("margin","left","Left")}<div className="spacing-diagram-content">CONTENT</div>{control("margin","right","Right")}</div>{control("margin","bottom","Bottom")}</div></details>
  <details className="spacing-diagram-section" open><summary><span>PADDING</span><small>INNER SPACE · PX</small></summary><div className="spacing-diagram-padding">{control("padding","top","Top")}<div className="spacing-diagram-inner">{control("padding","left","Left")}<div className="spacing-diagram-content">CONTENT</div>{control("padding","right","Right")}</div>{control("padding","bottom","Bottom")}</div></details>
  <label className="spacing-diagram-gap"><span>CHILD GAP · PX</span><input type="number" min="0" step="1" value={Number(current.gap??0)} onChange={event=>onChange({...current,gap:Math.max(0,Number(event.currentTarget.value)||0)})}/></label>
 </div>;
}
const spacingField = {
 spacing:{type:"custom",label:"Desktop / tablet spacing",render:({value,onChange}:{value?:any;onChange:(value:any)=>void})=><SpacingDiagram value={value} onChange={onChange}/>},
};
const spacingDefaults:Record<string,any> = {
  Container: { padding:{top:24,right:24,bottom:24,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  Hero: { padding:{top:22,right:24,bottom:26,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  Statement: { padding:{top:28,right:24,bottom:90,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  ProjectGrid: { padding:{top:45,right:24,bottom:100,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:48 },
  ExperienceList: { padding:{top:28,right:24,bottom:90,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  Contact: { padding:{top:30,right:24,bottom:32,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  TextBlock: { padding:{top:0,right:24,bottom:0,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
  ImageBlock: { padding:{top:0,right:24,bottom:0,left:24}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
};
const defaultSpacing = { padding:{top:0,right:0,bottom:0,left:0}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 };
const allSpacingFields = { ...spacingField, spacingMobile: { type:"custom", label:"Mobile spacing", render:({value,onChange}:{value?:any;onChange:(value:any)=>void})=><SpacingDiagram value={value} onChange={onChange} mobile/> } };
const mobileSpacingDefaults:Record<string,any> = {
  Hero: { padding:{top:18,right:14,bottom:22,left:14}, margin:{top:0,right:0,bottom:0,left:0}, gap:0 },
};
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
      fields: { ...component.fields, ...allSpacingFields, ...responsiveFields },
      defaultProps: { ...component.defaultProps, spacing: spacingDefaults[name] || defaultSpacing, spacingMobile: mobileSpacingDefaults[name] || spacingDefaults[name] || defaultSpacing, ...responsiveDefaults },
      render: (props: any) => {
        const { desktopVisibility, tabletVisibility, mobileVisibility, desktopWidth, tabletWidth, mobileWidth, spacing = defaultSpacing, spacingMobile = spacing, heroMinHeight, heroMinHeightMobile, heroTitleAlignment, ...contentProps } = props;
        const classes = [
          "responsive-editor-block",
          `visibility-desktop-${desktopVisibility || "show"}`,
          `visibility-tablet-${tabletVisibility || "show"}`,
          `visibility-mobile-${mobileVisibility || "show"}`,
          `width-desktop-${desktopWidth || "full"}`,
          `width-tablet-${tabletWidth || "full"}`,
          `width-mobile-${mobileWidth || "full"}`,
        ].join(" ");
        const cmsStyle = {
          "--cms-pad-top": `${Math.max(0,Number(spacing?.padding?.top)||0)}px`,
          "--cms-pad-right": `${Math.max(0,Number(spacing?.padding?.right)||0)}px`,
          "--cms-pad-bottom": `${Math.max(0,Number(spacing?.padding?.bottom)||0)}px`,
          "--cms-pad-left": `${Math.max(0,Number(spacing?.padding?.left)||0)}px`,
          "--cms-margin-top": `${Number(spacing?.margin?.top)||0}px`,
          "--cms-margin-right": `${Number(spacing?.margin?.right)||0}px`,
          "--cms-margin-bottom": `${Number(spacing?.margin?.bottom)||0}px`,
          "--cms-margin-left": `${Number(spacing?.margin?.left)||0}px`,
          "--cms-gap": `${Math.max(0,Number(spacing?.gap)||0)}px`,
          "--cms-mobile-pad-top": `${Math.max(0,Number(spacingMobile?.padding?.top)||0)}px`,
          "--cms-mobile-pad-right": `${Math.max(0,Number(spacingMobile?.padding?.right)||0)}px`,
          "--cms-mobile-pad-bottom": `${Math.max(0,Number(spacingMobile?.padding?.bottom)||0)}px`,
          "--cms-mobile-pad-left": `${Math.max(0,Number(spacingMobile?.padding?.left)||0)}px`,
          "--cms-mobile-margin-top": `${Number(spacingMobile?.margin?.top)||0}px`,
          "--cms-mobile-margin-right": `${Number(spacingMobile?.margin?.right)||0}px`,
          "--cms-mobile-margin-bottom": `${Number(spacingMobile?.margin?.bottom)||0}px`,
          "--cms-mobile-margin-left": `${Number(spacingMobile?.margin?.left)||0}px`,
          "--cms-mobile-gap": `${Math.max(0,Number(spacingMobile?.gap)||0)}px`,
          "--cms-hero-min-height": `${Math.max(0,Number(heroMinHeight)||92)}vh`,
          "--cms-hero-min-height-mobile": `${Math.max(0,Number(heroMinHeightMobile)||82)}vh`,
          "--cms-hero-title-align": heroTitleAlignment || "center",
        } as React.CSSProperties;
        return <div className={classes} style={cmsStyle}>{originalRender(contentProps)}</div>;
      },
    }];
  })),
} as Config;

// Complete default props are shared by the public renderer and the visual editor.
export function hydratePortfolioLayout(layout: import("@puckeditor/core").Data): import("@puckeditor/core").Data {
 const components=portfolioConfig.components as Record<string,{defaultProps?:Record<string,unknown>}>;
 const hydrate=(item:any):any=>{
   const props={...(components[item.type]?.defaultProps||{}),...(item.props||{})};
   for(const [key,value] of Object.entries(props))if(Array.isArray(value)&&value.every(v=>v&&typeof v.type==="string"&&v.props))props[key]=value.map(hydrate);
   return {...item,props};
 };
 return {...layout,content:(layout.content||[]).map(hydrate)};
}
const layout=(content: {type:string;props:Record<string,any>}[])=>hydratePortfolioLayout({content,root:{props:{}}} as import("@puckeditor/core").Data);
const marquee=(id:string)=>({type:"SkillsMarquee",props:{id,content:disciplines.map((text,i)=>({type:"MarqueeTag",props:{id:id+"-"+i,text,separator:"circle"}}))}});
export const starterLayouts = {
 home:layout([
  {type:"OriginalHero",props:{id:"home-original-hero"}},
  {type:"ProjectFeature",props:{id:"home-feature",actionLabel:"View Project",arrow:"→",titleSize:"large"}},
  {type:"ExperienceList",props:{id:"home-experience",heading:"",note:"",description:""}},
  {type:"OriginalBanner",props:{id:"home-original-banner"}},
  {type:"ProjectGrid",props:{id:"home-projects",heading:"",subheading:"",intro:"",excludeSlugs:"barkandbloom"}},
  marquee("home-skills-marquee"),
  {type:"OriginalWorkLink",props:{id:"home-all-works"}},
  {type:"OriginalContact",props:{id:"home-original-contact"}},
 ]),
 about:layout([
  {type:"OriginalProfile",props:{id:"about-original-profile"}},
  marquee("about-skills-marquee"),
  {type:"OriginalContact",props:{id:"about-original-contact"}},
 ]),
 works:layout([{type:"OriginalWorksIndex",props:{id:"works-original-index"}}]),
};
