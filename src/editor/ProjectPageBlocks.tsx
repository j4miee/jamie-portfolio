import { createContext, useContext } from "react";

export type ProjectPageData = {
  title:string; slug:string; year:string; year_label?:string|null; category:string;
  tags?:string[]; categories?:string[]|null; cover_image:string; image_alt:string;
  description:string; summary?:string|null; challenge?:string; deliverables?:string[];
  content:any;
};
export const ProjectPageContext = createContext<ProjectPageData|null>(null);
export const useProjectPage = () => useContext(ProjectPageContext);

const intro=(p:ProjectPageData)=>p.summary||p.description||p.category||"";
const tags=(p:ProjectPageData)=>(p.tags?.length?p.tags:(p.categories?.length?p.categories:p.category.split("/").map(x=>x.trim()))).filter(Boolean);
const media=(p:ProjectPageData)=>Array.isArray(p.content)?p.content.map((m:any,i:number)=>({id:String(i),type:"image",url:typeof m==="string"?m:m.url||m.src||m.image,alt:m.alt,caption:m.caption,width:m.size==="wide"?"wide":m.width})).filter(m=>m.url):Array.isArray(p.content?.media)?p.content.media:[];
const sections=(p:ProjectPageData)=>Array.isArray(p.content?.sections)?p.content.sections:[];

export function ProjectHeroBlock({showMeta=true,titleScale="display",imageFit="cover"}:{showMeta?:boolean;titleScale?:string;imageFit?:string}){
 const p=useProjectPage();if(!p)return <div className="project-template-placeholder">PROJECT HERO · SELECT A PROJECT TO PREVIEW</div>;
 const TitleTag = (["h1","h2","h3","h4"].includes(p.content?.titleTag)?p.content.titleTag:"h1") as "h1"|"h2"|"h3"|"h4";
 return <header className={`project-editorial-head project-template-hero title-${titleScale}`}>
  {showMeta&&<div className="project-meta-line"><span>/ SELECTED WORKS</span><span>{p.year_label||p.year}</span></div>}
  <TitleTag className={p.content?.titleStyle||""}>{p.title}</TitleTag><div className="project-deck-row"><p>{intro(p)}</p><div className="project-taxonomy"><span>{p.year_label||p.year}</span><span>{tags(p).join(" / ")}</span></div></div>
  {p.cover_image&&<figure className="project-editorial-hero project-template-cover"><img src={p.cover_image} alt={p.image_alt||p.title} style={{objectFit:imageFit as any}}/></figure>}
 </header>;
}
export function ProjectOverviewBlock({heading="PROJECT OVERVIEW",showFacts=true}:{heading?:string;showFacts?:boolean}){
 const p=useProjectPage();if(!p)return <div className="project-template-placeholder">PROJECT OVERVIEW</div>;
 return <section className="project-editorial-overview"><div className="project-overview-label"><span>/ {heading}</span><span>01</span></div><div className="project-overview-content"><h2>{p.title}</h2><p>{intro(p)}</p>{showFacts&&<dl className="project-facts"><div><dt>DISCIPLINE</dt><dd>{tags(p).join(" / ")}</dd></div><div><dt>YEAR</dt><dd>{p.year_label||p.year}</dd></div><div><dt>PROJECT</dt><dd>{p.title}</dd></div></dl>}</div></section>;
}
export function ProjectChallengeBlock({heading="THE CHALLENGE",showDeliverables=true}:{heading?:string;showDeliverables?:boolean}){
 const p=useProjectPage();if(!p)return <div className="project-template-placeholder">PROJECT CHALLENGE</div>;
 return p.challenge||p.deliverables?.length?<section className="project-content-section"><div className="project-overview-label">/ {heading}</div><div className="project-challenge"><h3>{heading}</h3><p>{p.challenge}</p>{showDeliverables&&!!p.deliverables?.length&&<><h3>Deliverables</h3><div className="project-deliverables">{p.deliverables!.map(d=><span key={d}>{d}</span>)}</div></>}</div></section>:null;
}
export function ProjectStoryBlock({showMedia=true}:{showMedia?:boolean}){
 const p=useProjectPage();if(!p)return <div className="project-template-placeholder">PROJECT STORY SECTIONS</div>;
 const items=sections(p);const assets=media(p);
 return <div className="project-content-sections">{items.map((s:any,i:number)=>{const asset=assets.find((m:any)=>m.id===s.mediaId);return <section className="project-content-section" key={s.id||i}><div className="project-overview-label">/ SECTION {String(i+1).padStart(2,"0")}</div><div>{s.heading&&<h2>{s.heading}</h2>}{s.body&&<p>{s.body}</p>}{showMedia&&asset&&(asset.type==="video"?<video className="project-story-media" src={asset.url} controls playsInline/>:<figure className="project-story-media"><img src={asset.url} alt={asset.alt||p.title}/>{asset.caption&&<figcaption>{asset.caption}</figcaption>}</figure>)}</div></section>})}</div>;
}
export function ProjectGalleryBlock({heading="PROJECT MEDIA",columns="two"}:{heading?:string;columns?:string}){
 const p=useProjectPage();if(!p)return <div className="project-template-placeholder">PROJECT GALLERY</div>;
 const items=media(p);return items.length?<section className={`project-gallery gallery-${columns}`}><div className="project-overview-label"><span>/ {heading}</span><span>{String(items.length).padStart(2,"0")}</span></div><div className="project-gallery-grid">{items.map((m:any,i:number)=><figure className={m.width==="wide"?"gallery-item wide":"gallery-item"} key={m.id||i}>{m.type==="video"?<video src={m.url} controls playsInline/>:<img src={m.url} alt={m.alt||p.title} loading="lazy"/>}{m.caption&&<figcaption>{m.caption}</figcaption>}</figure>)}</div></section>:null;
}
