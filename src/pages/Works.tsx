import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";

type Project={id?:string;title:string;slug:string;cover_image:string;category:string;year:string;project_url?:string};
const fallback:Project[]=[
{title:"Barbour Fragrances",slug:"barbour",cover_image:"https://framerusercontent.com/images/fsNPXmWwELemsnqv90yi0zdlqs_1.png",category:"Art Direction",year:"2026"},
{title:"Missguided",slug:"missguided",cover_image:"https://framerusercontent.com/images/jfw6i5EDbK7PBUI1fJzo2GQY4.png",category:"Campaign",year:"2026"},
{title:"The Kirb",slug:"thekirb",cover_image:"https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png",category:"Identity / Web",year:"2025"},
{title:"Campaign | TFS",slug:"tfs",cover_image:"https://framerusercontent.com/images/DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg",category:"Campaign",year:"2025"},
{title:"Run Riot",slug:"runriot",cover_image:"https://framerusercontent.com/images/Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg",category:"Identity / Editorial",year:"2024"},
{title:"Being",slug:"being",cover_image:"https://framerusercontent.com/images/KEYEJOcJr9h6uSjbgIqE84iqFI.jpg",category:"Brand Identity",year:"2024"},
{title:"Web Design",slug:"framer",cover_image:"https://framerusercontent.com/images/4xP8Ol1dcamUKOUyB3N66SEEyQ.png",category:"Digital",year:"2024"},
{title:"Museum of Nostalgia",slug:"mon",cover_image:"https://framerusercontent.com/images/QNPB4NaNHId5fnjaABE1i7brBx0.png",category:"Identity",year:"2024"},
{title:"Pulp",slug:"pulp",cover_image:"https://framerusercontent.com/images/LHN6Mqi8QFZXiJ3nRf87Lyzmas.jpg",category:"Packaging",year:"2023"},
{title:"myScript",slug:"myscript",cover_image:"https://framerusercontent.com/images/ZH4hCz8V63jR1jvrK4I6jdZuVM.png",category:"Web Design",year:"2023"},
{title:"Kitchen Sink",slug:"kitchen-sink",cover_image:"https://framerusercontent.com/images/am7TaAt2ZGoi2WaPNGbGbeYrBs0.jpeg",category:"Art Direction",year:"2023"}];

export default function Works(){
 const [projects,setProjects]=useState(fallback);
 const [active,setActive]=useState<Project|null>(null);
 const [cursor,setCursor]=useState({x:0,y:0});
 useEffect(()=>{
  if(!supabase)return;let alive=true;
  void supabase.from("projects").select("id,title,slug,cover_image,category,year,project_url").eq("is_published",true).order("sort_order").then(({data})=>{if(alive&&data?.length)setProjects(data as Project[]);});
  return()=>{alive=false;};
 },[]);
 const movePreview=(event:MouseEvent<HTMLDivElement>)=>setCursor({x:Math.max(12,Math.min(event.clientX+24,window.innerWidth-312)),y:Math.max(12,Math.min(event.clientY+18,window.innerHeight-220))});
 return <><section className="works-index">
  <div className="section-heading"><span>/ SELECTED WORKS</span></div>
  <div className="work-title-list" onMouseLeave={()=>setActive(null)} onMouseMove={movePreview}>
   {projects.map((project)=><a className={active?.slug===project.slug?"work-row active":"work-row"} href={project.project_url||`/works/${project.slug}`} key={project.id||project.slug} onMouseEnter={()=>setActive(project)} onFocus={()=>setActive(project)} onBlur={()=>setActive(null)}>
    <span className="work-row-arrow" aria-hidden="true">←</span>
    <span className="work-name">{project.title}</span>
   </a>)}
  </div>
  <div className={active?.cover_image?"work-cursor-preview is-visible":"work-cursor-preview"} style={{left:cursor.x,top:cursor.y}} aria-hidden="true">{active?.cover_image&&<img src={active.cover_image} alt="" />}</div>
 </section><Footer/></>;
}
