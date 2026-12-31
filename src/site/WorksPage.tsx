import { useState } from "react";
import { Link } from "react-router-dom";
import { projects, projectPath, projectThumbnail, projectYear } from "./content";
import { Arrow } from "./Icons";

export default function WorksPage(){
 const [active,setActive]=useState(projects[0]);
 const [query,setQuery]=useState("");
 const results=projects.filter(p=>[p.title,p.category,projectYear(p)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const preview=results.some(p=>p.slug===active?.slug)?active:results[0];
 return <section className="v2-frame v2-works-page">
    <div className="v2-page-heading"><h1>Work<span>.</span></h1><p>A collection of selected projects across branding, campaigns, motion and digital design.</p></div>
    <div className="v2-index-header"><span className="v2-eyebrow">{results.length} {results.length===1?"project":"projects"}</span><label className="v2-index-search"><span className="v2-sr-only">Search projects</span><input type="search" placeholder="Search work" value={query} onChange={e=>setQuery(e.target.value)}/><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></label></div>
    <div className="v2-index-layout">
      <div className="v2-index-list">
        {results.map(p=><Link key={p.slug} to={projectPath(p)} className={`v2-index-row${preview?.slug===p.slug?" is-previewed":""}`} onMouseEnter={()=>setActive(p)} onFocus={()=>setActive(p)}>
           <div><h2>{p.title}</h2><p>{p.category}</p></div><span className="v2-index-year">{projectYear(p)}</span><Arrow/>
        </Link>)}
        {!results.length&&<p className="v2-empty">No matching projects. <button type="button" onClick={()=>setQuery("")}>Clear search</button></p>}
      </div>
      {preview&&<aside className="v2-index-preview" aria-hidden="true"><div className="v2-index-preview-image"><img key={preview.slug} src={projectThumbnail(preview)} alt=""/></div><div><span>{preview.title}</span><span>{projectYear(preview)}</span></div></aside>}
    </div>
 </section>
}
