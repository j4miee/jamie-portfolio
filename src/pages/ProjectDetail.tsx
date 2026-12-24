import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import { Render } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { portfolioConfig } from "../editor/config";
import { ProjectPageContext } from "../editor/ProjectPageBlocks";
import { mergeProjectLayout } from "../editor/projectLayout";
import { supabase } from "../lib/supabase";

type Media={id:string;type:"image"|"video";url:string;alt?:string;caption?:string;width?:"normal"|"wide"};
type Section={id:string;heading:string;body:string;mediaId?:string};
type Project={id:string;title:string;slug:string;subtitle:string|null;summary:string|null;category:string;categories:string[]|null;tags?:string[];year:string;year_label:string|null;cover_image:string;image_alt:string;description:string;project_url:string;challenge?:string;deliverables?:string[];content:any};
const fallback:Project[]=[
{id:"barbour",title:"Barbour Fragrances",slug:"barbour",subtitle:null,summary:null,category:"Campaign / Art Direction",categories:["Campaign","Art Direction"],year:"2026",year_label:"2026",cover_image:"https://framerusercontent.com/images/fsNPXmWwELemsnqv90yi0zdlqs_1.png",image_alt:"Barbour Fragrances project",description:"",project_url:"",content:{media:[],sections:[]}},
{id:"missguided",title:"Missguided",slug:"missguided",subtitle:null,summary:null,category:"Campaign / Activations",categories:["Campaign","Activations"],year:"2026",year_label:"2026",cover_image:"https://framerusercontent.com/images/jfw6i5EDbK7PBUI1fJzo2GQY4.png",image_alt:"Missguided project",description:"",project_url:"",content:{media:[],sections:[]}},
{id:"thekirb",title:"The Kirb",slug:"thekirb",subtitle:null,summary:null,category:"Identity / Web",categories:["Identity","Web"],year:"2025",year_label:"2025",cover_image:"https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png",image_alt:"The Kirb project",description:"",project_url:"",content:{media:[],sections:[]}},
{id:"tfs",title:"Campaign | TFS",slug:"tfs",subtitle:null,summary:null,category:"Campaign",categories:["Campaign"],year:"2025",year_label:"2025",cover_image:"https://framerusercontent.com/images/DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg",image_alt:"The Fragrance Shop campaign",description:"",project_url:"",content:{media:[],sections:[]}},
{id:"runriot",title:"Run Riot",slug:"runriot",subtitle:null,summary:null,category:"Identity / Editorial",categories:["Identity","Editorial"],year:"2024",year_label:"2024",cover_image:"https://framerusercontent.com/images/Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg",image_alt:"Run Riot project",description:"",project_url:"",content:{media:[],sections:[]}},
{id:"being",title:"Being",slug:"being",subtitle:null,summary:null,category:"Brand Identity",categories:["Brand Identity"],year:"2024",year_label:"2024",cover_image:"https://framerusercontent.com/images/KEYEJOcJr9h6uSjbgIqE84iqFI.jpg",image_alt:"Being brand identity project",description:"",project_url:"",content:{media:[],sections:[]}}
];
const intro=(p:Project)=>p.summary||p.description||`${p.title} is a ${(p.category||"design").toLowerCase()} project from ${p.year_label||p.year}.`;
const mediaOf=(p:Project):Media[]=>Array.isArray(p.content)?p.content.map((m:any,i):Media=>({id:String(i),type:"image",url:typeof m==="string"?m:m.image||m.src||m.url,alt:m.alt,caption:m.caption,width:m.size==="wide"?"wide":m.width})).filter(m=>m.url):Array.isArray(p.content?.media)?p.content.media:[];
const sectionsOf=(p:Project):Section[]=>Array.isArray(p.content?.sections)?p.content.sections:[];
function MediaView({item,title}:{item:Media;title:string}){return <figure className={item.width==="wide"?"gallery-item wide":"gallery-item"}>{item.type==="video"?<video src={item.url} controls playsInline preload="metadata" aria-label={item.alt||title}/>:<img src={item.url} alt={item.alt||title} loading="lazy"/>}{item.caption&&<figcaption>{item.caption}</figcaption>}</figure>}
export default function ProjectDetail(){
 const {slug=""}=useParams();
 const [projects,setProjects]=useState<Project[]>(fallback);
 const [loading,setLoading]=useState(true);
 const [layout,setLayout]=useState<Data|null>(null);
 useEffect(()=>{let alive=true;setLayout(null);if(!supabase){setLoading(false);return;}const client=supabase;void Promise.all([client.from("projects").select("id,title,slug,subtitle,summary,category,categories,tags,year,year_label,cover_image,image_alt,description,project_url,challenge,deliverables,content").eq("is_published",true).order("sort_order"),client.from("page_layouts").select("published_data").eq("slug","project-master").maybeSingle()]).then(async([projectResult,masterResult])=>{if(!alive)return;const rows=(projectResult.data||[]) as Project[];if(rows.length)setProjects(rows);const selected=rows.find(p=>p.slug===slug)||fallback.find(p=>p.slug===slug);if(selected&&masterResult.data?.published_data){const overrideResult=await client.from("page_layouts").select("published_data").eq("slug","project:"+slug).maybeSingle();if(alive)setLayout(mergeProjectLayout(masterResult.data.published_data as Data,(overrideResult.data?.published_data||null) as Data|null));}setLoading(false);});return()=>{alive=false};},[]);
 const index=projects.findIndex(p=>p.slug===slug),project=projects[index]||fallback.find(p=>p.slug===slug);
 const previous=projects[(index-1+projects.length)%projects.length],next=projects[(index+1)%projects.length];
 const media=useMemo(()=>project?mediaOf(project):[],[project]),sections=useMemo(()=>project?sectionsOf(project):[],[project]);
 if(loading&&!project)return <main className="project-detail-state">LOADING PROJECT…</main>;
 if(!project)return <main className="project-detail-state"><span>PROJECT NOT FOUND</span><Link to="/works">BACK TO WORKS ↗</Link></main>;
 const TitleTag=((["h1","h2","h3","h4"].includes(project.content?.titleTag)?project.content.titleTag:"h1") as any);
 const titleStyle=project.content?.titleStyle||"type-h1";
 const tags=project.tags?.length?project.tags:(project.categories?.length?project.categories:project.category.split("/").map(x=>x.trim())).filter(Boolean);
 const mediaFor=(id?:string)=>media.find(m=>m.id===id);
 if(layout)return <ProjectPageContext.Provider value={project}><article className="project-editorial project-visual-layout"><Render config={portfolioConfig} data={layout}/></article><Footer/></ProjectPageContext.Provider>;
 return <><article className="project-editorial">
  <header className="project-editorial-head"><div className="project-meta-line"><span>/ SELECTED WORKS</span><span>{String(index+1).padStart(2,"0")} / {String(projects.length).padStart(2,"0")}</span></div><TitleTag className={titleStyle}>{project.title}</TitleTag><div className="project-deck-row"><p>{intro(project)}</p><div className="project-taxonomy"><span>{project.year_label||project.year}</span><span>{tags.join(" / ")}</span></div></div>{tags.length>0&&<div className="project-tags">{tags.map(t=><span key={t}>{t}</span>)}</div>}</header>
  {project.cover_image&&<figure className="project-editorial-hero"><img src={project.cover_image} alt={project.image_alt||project.title} fetchPriority="high"/><figcaption><span>{project.title}</span><span>{project.year_label||project.year}</span></figcaption></figure>}
  <section className="project-editorial-overview"><div className="project-overview-label"><span>/ PROJECT OVERVIEW</span><span>01</span></div><div className="project-overview-content"><h2>{project.title}</h2><p>{intro(project)}</p><dl className="project-facts"><div><dt>DISCIPLINE</dt><dd>{tags.join(" / ")}</dd></div><div><dt>YEAR</dt><dd>{project.year_label||project.year}</dd></div><div><dt>PROJECT</dt><dd>{project.title}</dd></div></dl></div></section>
  {project.challenge&&<section className="project-content-section"><div className="project-overview-label">/ THE CHALLENGE</div><div className="project-challenge"><h3>Challenge</h3><p>{project.challenge}</p>{(project.deliverables||[]).length>0&&<><h3>Deliverables</h3><div className="project-deliverables">{project.deliverables!.map(d=><span key={d}>{d}</span>)}</div></>}</div></section>}
  {sections.length>0&&<div className="project-content-sections">{sections.map((s,i)=>{const associated=mediaFor(s.mediaId);return <section className="project-content-section" key={s.id}><div className="project-overview-label"><span>/ SECTION {String(i+1).padStart(2,"0")}</span></div><div><h2>{s.heading}</h2>{s.body&&<p>{s.body}</p>}{associated&&<div className="section-media"><MediaView item={associated} title={project.title}/></div>}</div></section>})}</div>}
  {media.length>0&&<section className="project-gallery"><div className="project-overview-label"><span>/ PROJECT MEDIA</span><span>{String(sections.length+2).padStart(2,"0")}</span></div><div className="project-gallery-grid">{media.map(item=><MediaView item={item} title={project.title} key={item.id}/>)}</div></section>}
  <nav className="project-next-prev" aria-label="Project navigation"><Link to={`/works/${previous.slug}`} className="project-prev"><span>← PREVIOUS PROJECT</span><strong>{previous.title}</strong></Link><Link to={`/works/${next.slug}`} className="project-next"><span>NEXT PROJECT →</span><strong>{next.title}</strong></Link></nav>
  <div className="project-back-row"><Link to="/works">← ALL WORKS</Link><span>END OF PROJECT / {project.title.toUpperCase()}</span></div>
 </article><Footer/></>;
}
