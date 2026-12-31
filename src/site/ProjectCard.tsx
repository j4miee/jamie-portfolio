import { Link } from "react-router-dom";
import { imageDimensions, projectPath, projectThumbnail } from "./content";
import type { Project } from "./content";
import { Arrow } from "./Icons";

export default function ProjectCard({project, featured = false, eager = false}: {project: Project; featured?: boolean; eager?: boolean}) {
  const source = featured ? project.cover_image : projectThumbnail(project);
  return <Link data-reveal="" className={"v2-project-card" + (featured ? " v2-featured-card" : "")} to={projectPath(project)} aria-label={"View " + project.title}>
    <div className="v2-card-artwork" data-parallax="crop">
      <img {...imageDimensions(source)} src={source} alt={project.image_alt || project.title} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async"/>
      <span className="v2-card-hover" aria-hidden="true">{project.title}<Arrow/></span>
    </div>
  </Link>;
}
