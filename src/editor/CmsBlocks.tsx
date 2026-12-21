import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Project={id:string;title:string;slug:string;category:string;year:string;cover_image:string;project_url:string;image_alt?:string;is_featured?:boolean};
type Role={id:string;role:string;organisation:string;date_label:string};
export function CmsFeaturedProject({note=""}:{note?:string}){
 const [project,setProject]=useState<Project|null>(null);
 useEffect(()=>{if(!supabase)return;let alive=true;void supabase.from("projects").select("id,title,slug,category,year,cover_image,project_url,image_alt,is_featured").eq("is_published",true).eq("is_featured",true).maybeSingle().then(({data})=>{if(alive)setProject(data as Project|null);});return()=>{alive=false;};},[]);
 if(!project)return <section className="kirb-feature"><div className="editor-image-placeholder">SELECT A HOMEPAGE HERO PROJECT IN CMS / PROJECTS</div></section>;
 return <section className="kirb-feature cms-featured-project"><a className="kirb-image" href={project.project_url||`/works/${project.slug}`}><img src={project.cover_image} alt={project.image_alt||project.title}/><span className="kirb-shade"/><span className="kirb-project-title">{project.title}</span><span className="kirb-project-action"><span>VIEW PROJECT</span><span>↗</span></span></a><div className="feature-caption"><span>{note||project.category}</span><span>{project.year}</span></div></section>;
}
export function CmsProjectGrid({heading="/ SELECTED WORKS",subheading="2023 — 26",intro=""}:{heading?:string;subheading?:string;intro?:string}){
 const [items,setItems]=useState<Project[]>([]);
 useEffect(()=>{if(!supabase)return;let alive=true;void supabase.from("projects").select("id,title,slug,category,year,cover_image,project_url,image_alt,is_featured").eq("is_published",true).order("sort_order").then(({data})=>{if(alive&&data)setItems(data as Project[]);});return()=>{alive=false;};},[]);
 const featured=items.find(p=>p.is_featured);const regular=items.filter(p=>!p.is_featured);return <section className="selected-work section-pad editor-project-collection"><div className="section-heading"><span>{heading}</span><span>{subheading}</span></div>{intro&&<p className="editor-collection-intro">{intro}</p>}{featured&&<a className="project-card project-hero-card" href={featured.project_url||`/works/${featured.slug}`}><div className="project-image"><img src={featured.cover_image} alt={featured.image_alt||featured.title}/><span className="project-arrow">↗</span></div><div className="project-card-meta"><h2>{featured.title}</h2><span>{featured.category} / {featured.year}</span></div></a>}<div className="project-grid">{regular.map((p,i)=><a className="project-card" href={p.project_url||`/works/${p.slug}`} key={p.id}><div className="project-image"><img src={p.cover_image} alt={p.image_alt||p.title} loading="lazy"/><span className="project-number">{String(i+1).padStart(2,"0")}</span><span className="project-arrow">↗</span></div><div className="project-card-meta"><h2>{p.title}</h2><span>{p.category} / {p.year}</span></div></a>)}</div></section>;
}
export function CmsExperienceList({heading="/ EXPERIENCE",note="SELECTED ROLES",description=""}:{heading?:string;note?:string;description?:string}){
 const [items,setItems]=useState<Role[]>([]);
 useEffect(()=>{if(!supabase)return;let alive=true;void supabase.from("experience").select("id,role,organisation,date_label").eq("is_visible",true).order("sort_order").then(({data})=>{if(alive&&data)setItems(data as Role[]);});return()=>{alive=false;};},[]);
 return <section className="experience-section section-pad"><div className="section-heading"><span>{heading}</span><span>{note}</span></div>{description&&<p className="editor-collection-intro">{description}</p>}<div className="experience-list">{items.map(item=><div className="experience-row" key={item.id}><span>{item.role}</span><span>{item.organisation}</span><span>{item.date_label}</span></div>)}</div></section>;
}
