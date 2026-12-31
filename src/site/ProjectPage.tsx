import { Link, useParams } from "react-router-dom";
import { caseStudies, imageDimensions, mediaFor, projectPath, projectYear, storiesFor } from "./content";
import type { Media, Project } from "./content";
import { NotFound } from "./UtilityPages";

function ProjectImage({item,index,title,wide}: {item: Media; index: number; title: string; wide: boolean}) {
  return <figure data-reveal="" data-parallax={item.type === "video" ? undefined : "gallery"} className={"v2-gallery-item" + (wide ? " is-wide" : "")}>
    <div className="v2-gallery-art">
      {item.type === "video" ? <video controls playsInline preload="metadata" src={item.url}/> : <img {...imageDimensions(item.url)} src={item.url} alt={item.alt || title + " — artwork " + (index + 1)} loading="lazy" decoding="async"/>}
    </div>
    {item.caption && <figcaption>{item.caption}</figcaption>}
  </figure>;
}
function Neighbours({previous,next}: {previous: Project; next: Project}) {
  return <nav className="v2-frame v2-neighbours" aria-label="Other projects">
    <Link to={projectPath(previous)}>&lt; {previous.title}</Link>
    <Link to={projectPath(next)}>{next.title} &gt;</Link>
  </nav>;
}
export default function ProjectPage() {
  const {slug} = useParams();
  const index = caseStudies.findIndex(p => p.slug === slug);
  if (index < 0) return <NotFound/>;
  const project = caseStudies[index];
  const previous = caseStudies[(index + caseStudies.length - 1) % caseStudies.length];
  const next = caseStudies[(index + 1) % caseStudies.length];
  const media = mediaFor(project), stories = storiesFor(project);
  return <article className="v2-project-detail">
    <header className="v2-detail-header">
      <div className="v2-detail-title-row"><div className="v2-frame"><h1>{project.title}</h1></div></div>
      <div className="v2-detail-description"><div className="v2-frame"><p>{project.summary || project.description}</p></div></div>
      <div className="v2-detail-meta"><div className="v2-frame"><span>{project.category.replaceAll(" / ", " | ")}</span>{projectYear(project) && <span>{projectYear(project)}</span>}</div></div>
      <Neighbours previous={previous} next={next}/>
    </header>
    <figure className="v2-bleed v2-detail-cover" id="project-artwork" data-parallax="float"><img {...imageDimensions(project.cover_image)} src={project.cover_image} alt={project.image_alt || project.title} fetchPriority="high" decoding="async"/></figure>
    {(project.challenge || Boolean(project.deliverables?.length) || stories.length > 0) && <div className="v2-project-story">
      {(project.challenge || Boolean(project.deliverables?.length)) && <section className="v2-story-section"><div className="v2-frame"><h2>Project</h2><div>{project.challenge && <p>{project.challenge}</p>}{Boolean(project.deliverables?.length) && <ul className="v2-deliverables" aria-label="Deliverables">{project.deliverables?.map(d => <li key={d}>{d}</li>)}</ul>}</div></div></section>}
      {stories.map(s => <section className="v2-story-section" key={s.id}><div className="v2-frame"><h2>{s.heading || "Overview"}</h2><p>{s.body}</p></div></section>)}
    </div>}
    {media.length > 0 && <section aria-label="Project gallery" className="v2-frame v2-gallery">{media.map((m,i) => <ProjectImage key={m.id} item={m} index={i} title={project.title} wide={project.slug !== "missguided" && m.width === "wide"}/>)}</section>}
  </article>;
}
