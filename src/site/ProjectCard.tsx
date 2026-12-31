import { Link } from "react-router-dom";
import { projectPath, projectThumbnail, projectYear } from "./content";
import type { Project } from "./content";
import { Arrow } from "./Icons";

export default function ProjectCard({project,featured=false, eager=false}:{project:Project;featured?:boolean;eager?:boolean}){
 return <Link className={`v2-project-card${featured?" v2-featured-card":""}`} to={projectPath(project)}>
   <div className="v2-card-artwork">
     <img src={featured?project.cover_image:projectThumbnail(project)} alt={project.image_alt||project.title} loading={eager?"eager":"lazy"} fetchPriority={eager?"high":"auto"} decoding="async"/>
     <span className="v2-image-arrow"><Arrow/></span>
   </div>
   <div className="v2-card-caption">
      <div className="v2-card-description"><h3>{project.title}</h3><p>{project.category}</p></div>
      {projectYear(project)&&<span className="v2-project-year">{projectYear(project)}</span>}
      <Arrow className="v2-card-arrow"/>
   </div>
 </Link>
}
