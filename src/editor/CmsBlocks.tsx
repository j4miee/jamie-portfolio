import { usePortfolioProjects, usePortfolioExperience } from "../content/portfolio";
export function CmsFeaturedProject({note="",titleSize="display",actionSize="regular",actionLabel="VIEW PROJECT",actionUrl="",arrow="↗",buttonShape="square",buttonStyle="outline"}:{note?:string;titleSize?:string;actionSize?:string;actionLabel?:string;actionUrl?:string;arrow?:string;buttonShape?:string;buttonStyle?:string}){
 const {items,loading}=usePortfolioProjects();
 const project=items.find(p=>p.is_featured);
 if(loading)return <section className="kirb-feature" aria-busy="true"/>;
 if(!project)return <section className="kirb-feature"><div className="editor-image-placeholder">SELECT A HOMEPAGE HERO PROJECT IN CMS / PROJECTS</div></section>;
 return <section className="kirb-feature cms-featured-project"><div className={`kirb-image hero-feature-${buttonShape}`}><img src={project.cover_image} alt={project.image_alt||project.title}/><span className="kirb-shade"/><span className={`kirb-project-title hero-title-${titleSize}`}>{project.title}</span><a className={`kirb-project-action hero-action-${actionSize} hero-button-${buttonStyle}`} href={actionUrl||project.project_url||`/works/${project.slug}`}><span>{actionLabel}</span><span>{arrow}</span></a></div><div className="feature-caption"><span>{note||project.category}</span><span>{project.year}</span></div></section>;
}
export function CmsProjectGrid({heading="/ SELECTED WORKS",subheading="2023 — 26",intro="",excludeSlugs="",includeFeatured=false}:{heading?:string;subheading?:string;intro?:string;excludeSlugs?:string;includeFeatured?:boolean}){
 const {items,loading}=usePortfolioProjects();
 const excluded=excludeSlugs.split(",").map(s=>s.trim()).filter(Boolean);
 const regular=items.filter(p=>(includeFeatured||!p.is_featured)&&!excluded.includes(p.slug));
 return <section className="original-project-grid migrated-section" aria-busy={loading}>
  {(heading||subheading)&&<div className="section-heading"><span>{heading}</span><span>{subheading}</span></div>}
  {intro&&<p className="editor-collection-intro">{intro}</p>}
  <div className="original-project-tiles">{regular.map(p=><a className="original-project-tile" href={p.project_url||`/works/${p.slug}`} key={p.id}><div><img src={p.cover_image} alt={p.image_alt||p.title} loading="lazy"/></div><h2>{p.title}<span aria-hidden="true">↗</span></h2></a>)}</div>
 </section>;
}
export function CmsExperienceList({heading="/ EXPERIENCE",note="SELECTED ROLES",description=""}:{heading?:string;note?:string;description?:string}){
 const items=usePortfolioExperience();
 return <section className="experience-section section-pad"><div className="section-heading"><span>{heading}</span><span>{note}</span></div>{description&&<p className="editor-collection-intro">{description}</p>}<div className="experience-list">{items.map(item=><div className="experience-row" key={item.id}><span>{item.role}</span><span>{item.organisation}</span><span>{item.date_label}</span></div>)}</div></section>;
}
