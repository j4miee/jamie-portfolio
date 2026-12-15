import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";
type Project={title:string;category:string;year:string;cover_image:string;image_alt:string;description:string;project_url:string};
export default function ProjectDetail(){
 const {slug=""}=useParams();const [project,setProject]=useState<Project|null>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;if(!supabase){setLoading(false);return;}void supabase.from("projects").select("title,category,year,cover_image,image_alt,description,project_url").eq("slug",slug).eq("is_published",true).maybeSingle().then(({data})=>{if(alive){setProject(data as Project|null);setLoading(false);}});return()=>{alive=false;};},[slug]);
 if(loading)return <main className="project-detail-state">LOADING PROJECT…</main>;
 if(!project)return <main className="project-detail-state"><span>PROJECT NOT FOUND</span><Link to="/works">BACK TO WORKS ↗</Link></main>;
 return <><article className="project-detail section-pad"><div className="section-heading"><span>/ PROJECT / {project.category}</span><span>{project.year}</span></div><h1>{project.title}</h1>{project.description&&<p className="project-detail-description">{project.description}</p>}{project.cover_image&&<div className="project-detail-cover"><img src={project.cover_image} alt={project.image_alt||project.title}/></div>}{project.project_url&&/^https?:\/\//.test(project.project_url)&&<a className="project-detail-link" href={project.project_url} target="_blank" rel="noreferrer">VIEW PROJECT ↗</a>}<Link className="project-detail-back" to="/works">← ALL WORKS</Link></article><Footer/></>;
}
