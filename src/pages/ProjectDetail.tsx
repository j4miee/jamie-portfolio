import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import { Render } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { portfolioConfig, hydratePortfolioLayout } from "../editor/config";
import { ProjectPageContext } from "../editor/ProjectPageBlocks";
import { mergeProjectLayout, starterProjectLayout } from "../editor/projectLayout";
import { usePortfolioProjects } from "../content/portfolio";
import { supabase } from "../lib/supabase";

export default function ProjectDetail(){
 const {slug=""}=useParams();
 const {items:projects,loading}=usePortfolioProjects();
 const [storedLayout,setStoredLayout]=useState<{slug:string;layout:Data}|null>(null);
 useEffect(()=>{
   if(!supabase)return;let alive=true;
   const client=supabase;
   void Promise.all([
    client.from("page_layouts").select("published_data").eq("slug","project-master").maybeSingle(),
    client.from("page_layouts").select("published_data").eq("slug","project:"+slug).maybeSingle()
   ]).then(([master,override])=>{
     if(alive)setStoredLayout({slug,layout:mergeProjectLayout((master.data?.published_data||starterProjectLayout) as Data,(override.data?.published_data||null) as Data|null)});
   });
   return()=>{alive=false};
 },[slug]);
 const index=projects.findIndex(p=>p.slug===slug),project=projects[index];
 if(loading&&!project)return <section className="project-detail-state" role="status">LOADING PROJECT…</section>;
 if(!project)return <section className="project-detail-state"><span>PROJECT NOT FOUND</span><Link to="/works">BACK TO WORKS ↗</Link></section>;
 const previous=projects[index-1],next=projects[index+1];
 const layout=hydratePortfolioLayout(storedLayout?.slug===slug?storedLayout.layout:starterProjectLayout);
 return <ProjectPageContext.Provider value={project}>
  <article className="project-editorial project-visual-layout"><Render config={portfolioConfig} data={layout}/>
   <nav className="project-next-prev" aria-label="Project navigation">
    {previous?<Link to={`/works/${previous.slug}`} className="project-prev"><span>← PREVIOUS PROJECT</span><strong>{previous.title}</strong></Link>:<Link to="/works">← ALL WORKS</Link>}
    {next?<Link to={`/works/${next.slug}`} className="project-next"><span>NEXT PROJECT →</span><strong>{next.title}</strong></Link>:<Link to="/works">ALL WORKS ↗</Link>}
   </nav>
  </article><Footer/>
 </ProjectPageContext.Provider>;
}
