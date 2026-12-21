import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";
type Project={id?:string;title:string;slug:string;category:string;year:string;cover_image:string;image_alt?:string;project_url?:string;is_featured?:boolean};
type Experience={id?:string;role:string;organisation:string;date_label:string};
const fallbackProjects:Project[]=[
{title:"Barbour Fragrances",slug:"barbour",category:"Campaign / Art Direction",year:"2026",cover_image:"https://framerusercontent.com/images/fsNPXmWwELemsnqv90yi0zdlqs_1.png"},
{title:"Missguided",slug:"missguided",category:"Campaign / Activations",year:"2026",cover_image:"https://framerusercontent.com/images/jfw6i5EDbK7PBUI1fJzo2GQY4.png"},
{title:"The Kirb",slug:"thekirb",category:"Identity / Web",year:"2025",cover_image:"https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png"},
{title:"Campaign | TFS",slug:"tfs",category:"Campaign",year:"2025",cover_image:"https://framerusercontent.com/images/DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg"},
{title:"Run Riot",slug:"runriot",category:"Identity / Editorial",year:"2024",cover_image:"https://framerusercontent.com/images/Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg"},
{title:"Being",slug:"being",category:"Brand Identity",year:"2024",cover_image:"https://framerusercontent.com/images/KEYEJOcJr9h6uSjbgIqE84iqFI.jpg"}];
const fallbackExperience:Experience[]=[
{role:"Junior Designer",organisation:"PerScent",date_label:"2026 —"},
{role:"Junior Designer",organisation:"TFS",date_label:"2025 — 26"},
{role:"Designer / Videographer",organisation:"Freelance",date_label:"2025 —"},
{role:"Apprentice Web Developer",organisation:"LazenbyBrown",date_label:"2017 — 19"}];
const skills=["ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN","MOTION","BRANDING","WEB / UX"];
export default function Home(){
 const [projects,setProjects]=useState(fallbackProjects);
 const [experience,setExperience]=useState(fallbackExperience);
 useEffect(()=>{
  if(!supabase)return;let alive=true;
  void Promise.all([
   supabase.from("projects").select("id,title,slug,category,year,cover_image,image_alt,project_url,is_featured").eq("is_published",true).order("sort_order"),
   supabase.from("experience").select("id,role,organisation,date_label").eq("is_visible",true).order("sort_order")
  ]).then(([p,e])=>{if(!alive)return;if(p.data?.length)setProjects(p.data as Project[]);if(e.data?.length)setExperience(e.data as Experience[]);});
  return()=>{alive=false;};
 },[]);
 return <>
 <section className="home-intro"><div className="home-hero-grid"><div className="hero-pattern"/><h1><span>JAMIE</span><span>GOUGH</span></h1></div><div className="intro-bottom"><p>Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design.</p><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV ↗</a></div><a className="scroll-cue" href="#selected-work" aria-label="Scroll to selected work">↓</a></section>
 <section className="home-skills" aria-label="Design disciplines"><div className="home-skills-track">{[...skills,...skills].map((s,i)=><span key={i}>{s}<i/></span>)}</div></section>
 <section className="selected-work section-pad" id="selected-work"><div className="section-heading"><span>/ SELECTED WORKS</span><span>2023–26</span></div>{projects.filter(p=>p.is_featured).slice(0,1).map(p=><a className="project-card project-hero-card reveal" href={p.project_url||`/works/${p.slug}`} key={`hero-${p.id||p.slug}`}><div className="project-image" data-parallax="0.025"><img src={p.cover_image} alt={p.image_alt||p.title}/><span className="project-arrow">↗</span></div><div className="project-card-meta"><h2>{p.title}</h2><span>{p.category}</span></div></a>)}<div className="project-grid">{projects.filter(p=>!p.is_featured).map((p,i)=><a className="project-card reveal" href={p.project_url||`/works/${p.slug}`} key={p.id||p.slug}><div className="project-image" data-parallax="0.025"><img src={p.cover_image} alt={p.image_alt||p.title} loading="lazy"/><span className="project-number">{String(i+1).padStart(2,"0")}</span><span className="project-arrow">↗</span></div><div className="project-card-meta"><h2>{p.title}</h2><span>{p.category}</span></div></a>)}</div><Link className="all-works-link" to="/works">Explore all projects <span>↗</span></Link></section>
 <section className="experience-section section-pad reveal"><div className="section-heading"><span>/ EXPERIENCE</span><span>SELECTED ROLES</span></div><div className="experience-list">{experience.map((item)=><div className="experience-row" key={item.id||item.role+item.organisation}><span>{item.role}</span><span>{item.organisation}</span><span>{item.date_label}</span></div>)}</div><div className="experience-summary"><p>My work focusses primarily on brand identity and motion design, but also extends into campaign, 3D design and web development.</p><span>2023–26</span></div></section>
 <section className="hire-section section-pad reveal"><h2 data-parallax="0.02">HIRE ME</h2><a className="hire-email" href="mailto:hello@jamiegough.com">hello@jamiegough.com</a><div className="hire-links"><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV</a><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE</a><span>SITE DESIGNED & BUILT BY ME</span></div></section><Footer/>
 </>;
}
