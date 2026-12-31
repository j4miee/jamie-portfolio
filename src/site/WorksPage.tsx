import { Link } from "react-router-dom";
import { projects, projectPath, projectThumbnail } from "./content";
import { Arrow } from "./Icons";

export default function WorksPage() {
  return <section className="v2-works-page">
    <h1 className="v2-sr-only">Works</h1>
    <div className="v2-index-list">
      {projects.map(project => <Link key={project.slug} to={projectPath(project)} className="v2-index-row">
        <div className="v2-frame v2-index-title"><Arrow direction="right"/><h2>{project.title}</h2></div>
        <span className="v2-index-preview" aria-hidden="true"><img src={projectThumbnail(project)} alt="" loading="lazy"/></span>
      </Link>)}
    </div>
  </section>;
}
