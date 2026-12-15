import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";

type Project={
 id:string;title:string;slug:string;subtitle:string|null;summary:string|null;
 category:string;categories:string[]|null;year:string;year_label:string|null;
 cover_image:string;image_alt:string;description:string;project_url:string;
 content:unknown;
};
type GalleryItem={type?:string;image?:string;src?:string;url?:string;alt?:string;caption?:string;size?:string};
const order=["barbour","missguided","thekirb","tfs","runriot","being"];
const fallback:Project[]=[
 {id:"barbour",title:"Barbour Fragrances",slug:"barbour",subtitle:null,summary:null,category:"Campaign / Art Direction",categories:["Campaign","Art Direction"],year:"2026",year_label:"2026",cover_image:"https://framerusercontent.com/images/fsNPXmWwELemsnqv90yi0zdlqs_1.png",image_alt:"Barbour Fragrances project",description:"",project_url:"",content:[]},
 {id:"missguided",title:"Missguided",slug:"missguided",subtitle:null,summary:null,category:"Campaign / Activations",categories:["Campaign","Activations"],year:"2026",year_label:"2026",cover_image:"https://framerusercontent.com/images/jfw6i5EDbK7PBUI1fJzo2GQY4.png",image_alt:"Missguided project",description:"",project_url:"",content:[]},
 {id:"thekirb",title:"The Kirb",slug:"thekirb",subtitle:null,summary:null,category:"Identity / Web",categories:["Identity","Web"],year:"2025",year_label:"2025",cover_image:"https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png",image_alt:"The Kirb project",description:"",project_url:"",content:[]},
 {id:"tfs",title:"Campaign | TFS",slug:"tfs",subtitle:null,summary:null,category:"Campaign",categories:["Campaign"],year:"2025",year_label:"2025",cover_image:"https://framerusercontent.com/images/DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg",image_alt:"The Fragrance Shop campaign",description:"",project_url:"",content:[]},
 {id:"runriot",title:"Run Riot",slug:"runriot",subtitle:null,summary:null,category:"Identity / Editorial",categories:["Identity","Editorial"],year:"2024",year_label:"2024",cover_image:"https://framerusercontent.com/images/Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg",image_alt:"Run Riot project",description:"",project_url:"",content:[]},
 {id:"being",title:"Being",slug:"being",subtitle:null,summary:null,category:"Brand Identity",categories:["Brand Identity"],year:"2024",year_label:"2024",cover_image:"https://framerusercontent.com/images/KEYEJOcJr9h6uSjbgIqE84iqFI.jpg",image_alt:"Being brand identity project",description:"",project_url:"",content:[]}
];
const projectIntro=(p:Project)=>p.summary||p.description||`${p.title} is a ${(p.category||"design").toLowerCase()} project from ${p.year_label||p.year}.`;
const galleryFrom=(content:unknown):GalleryItem[]=>{
 if(!Array.isArray(content))return [];
 return content.flatMap((item:any)=>{
  if(typeof item==="string")return [{src:item}];
  if(!item||typeof item!=="object")return [];
  const src=item.image||item.src||item.url;
  return src?[{...item,src}]:[];
 });
};
export default function ProjectDetail(){
 const {slug=""}=useParams();
 const [projects,setProjects]=useState<Project[]>(fallback);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  let alive=true;
  if(!supabase){setLoading(false);return;}
  void supabase.from("projects").select("id,title,slug,subtitle,summary,category,categories,year,year_label,cover_image,image_alt,description,project_url,content").eq("is_published",true).order("sort_order")
   .then(({data})=>{if(alive&&data?.length)setProjects(data as Project[]);setLoading(false);});
  return()=>{alive=false;};
 },[]);
 const index=projects.findIndex(p=>p.slug===slug);
 const project=projects[index]||fallback.find(p=>p.slug===slug);
 const previous=projects[(index-1+projects.length)%projects.length];
 const next=projects[(index+1)%projects.length];
 const gallery=useMemo(()=>project?galleryFrom(project.content):[],[project]);
 if(loading&&!project)return <main className="project-detail-state">LOADING PROJECT…</main>;
 if(!project)return <main className="project-detail-state"><span>PROJECT NOT FOUND</span><Link to="/works">BACK TO WORKS ↗</Link></main>;
 const disciplines=(project.categories?.length?project.categories:project.category.split("/").map(x=>x.trim())).filter(Boolean);
 return <>
  <article className="project-editorial">
   <header className="project-editorial-head">
    <div className="project-meta-line"><span>/ SELECTED WORKS</span><span>{String(index+1).padStart(2,"0")} / {String(projects.length).padStart(2,"0")}</span></div>
    <h1>{project.title}</h1>
    <div className="project-deck-row"><p>{projectIntro(project)}</p><div className="project-taxonomy"><span>{project.year_label||project.year}</span><span>{disciplines.join(" / ")}</span></div></div>
   </header>
   {project.cover_image&&<figure className="project-editorial-hero"><img src={project.cover_image} alt={project.image_alt||project.title} fetchPriority="high"/><figcaption><span>{project.title}</span><span>{project.year_label||project.year}</span></figcaption></figure>}
   <section className="project-editorial-overview">
    <div className="project-overview-label"><span>/ PROJECT OVERVIEW</span><span>01</span></div>
    <div className="project-overview-content">
     <h2>{project.title}</h2>
     <p>{projectIntro(project)}</p>
     <dl className="project-facts"><div><dt>DISCIPLINE</dt><dd>{disciplines.join(" / ")}</dd></div><div><dt>YEAR</dt><dd>{project.year_label||project.year}</dd></div><div><dt>PROJECT</dt><dd>{project.title}</dd></div></dl>
    </div>
   </section>
   {gallery.length>0&&<section className="project-gallery">
    <div className="project-overview-label"><span>/ SELECTED IMAGERY</span><span>02</span></div>
    <div className="project-gallery-grid">{gallery.map((item,i)=><figure className={item.size==="wide"?"gallery-item wide":"gallery-item"} key={item.src||i}><img src={item.src} alt={item.alt||item.caption||project.title} loading="lazy"/>{item.caption&&<figcaption>{item.caption}</figcaption>}</figure>)}</div>
   </section>}
   <nav className="project-next-prev" aria-label="Project navigation">
    <Link to={`/works/${previous.slug}`} className="project-prev"><span>← PREVIOUS PROJECT</span><strong>{previous.title}</strong></Link>
    <Link to={`/works/${next.slug}`} className="project-next"><span>NEXT PROJECT →</span><strong>{next.title}</strong></Link>
   </nav>
   <div className="project-back-row"><Link to="/works">← ALL WORKS</Link><span>END OF PROJECT / {project.title.toUpperCase()}</span></div>
  </article>
  <Footer/>
 </>;
}
