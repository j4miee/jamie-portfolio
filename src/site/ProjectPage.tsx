import { Link, useParams } from "react-router-dom";
import { mediaFor, projects, projectPath, projectThumbnail, projectYear, storiesFor } from "./content";
import type { Media, Project } from "./content";
import { Arrow } from "./Icons";
import { NotFound } from "./UtilityPages";

function ProjectImage({item,index,title}:{item:Media;index:number;title:string}){
 return <figure className={`v2-gallery-item${item.width==="wide"?" is-wide":""}`}>
   {item.type==="video"?<video controls playsInline preload="metadata" src={item.url}><track kind="captions"/></video>:<img src={item.url} alt={item.alt||title+" — artwork "+(index+1)} loading="lazy" decoding="async"/>}
   {item.caption&&<figcaption>{item.caption}</figcaption>}
 </figure>
}
function RelatedProject({project}:{project:Project}){
 return <Link to={projectPath(project)} className="v2-next-project"><div><span className="v2-eyebrow">Next project</span><strong>{project.title}</strong><span>{project.category}</span></div><img src={projectThumbnail(project)} alt="" loading="lazy"/><Arrow/></Link>
}
export default function ProjectPage(){
 const {slug}=useParams();
 const index=projects.findIndex(p=>p.slug===slug);
 if(index<0)return <NotFound/>;
 const project=projects[index];
 const next=projects[(index+1)%projects.length];
 const media=mediaFor(project), stories=storiesFor(project);
 const overview=project.summary||project.description;
 return <article className="v2-frame v2-project-detail">
    <div className="v2-project-top"><Link className="v2-text-link" to="/works"><Arrow direction="left"/> All work</Link></div>
    <header className="v2-detail-header"><h1>{project.title}</h1><div className="v2-detail-meta"><p>{overview}</p><dl><div><dt>Discipline</dt><dd>{project.category}</dd></div>{projectYear(project)&&<div><dt>Year</dt><dd>{projectYear(project)}</dd></div>}</dl></div></header>
    <figure className="v2-detail-cover"><img src={project.cover_image} alt={project.image_alt||project.title} fetchPriority="high" decoding="async"/></figure>
    {(project.challenge||Boolean(project.deliverables?.length)||stories.length>0)&&<div className="v2-project-story">
       {(project.challenge||Boolean(project.deliverables?.length))&&<div className="v2-story-section"><h2>Project</h2><div>{project.challenge&&<p className="v2-story-lead">{project.challenge}</p>}{Boolean(project.deliverables?.length)&&<ul className="v2-deliverables" aria-label="Deliverables">{project.deliverables?.map(d=><li key={d}>{d}</li>)}</ul>}</div></div>}
       {stories.map(s=><section className="v2-story-section" key={s.id}><h2>{s.heading||"Overview"}</h2><p>{s.body}</p></section>)}
    </div>}
    {media.length>0&&<section aria-label="Project gallery" className="v2-gallery">{media.map((m,i)=><ProjectImage item={m} index={i} title={project.title} key={m.id}/>)}</section>}
    <RelatedProject project={next}/>
 </article>
}
