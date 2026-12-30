import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { originalProfile, usePortfolioProjects } from "../content/portfolio";
import type { PortfolioProject } from "../content/portfolio";
import { supabase } from "../lib/supabase";

export function OriginalHero({firstLine,secondLine,role,location,description,texture,socialUrl,cvUrl}:any) {
  return <section className="original-hero migrated-section">
    <div className="original-name-top">
      <h1 aria-label={firstLine+" "+secondLine}><span>{firstLine}</span><span className={texture?"original-surname has-wordmark":"original-surname"}><span className="original-surname-text">{secondLine}</span>{texture&&<img className="original-surname-image" src={texture} alt="" aria-hidden="true"/>}</span></h1>
    </div>
    <div className="original-hero-detail">
      <div><strong>{role}</strong><span className="original-hero-location">{location}</span></div>
      <p>{description}</p>
      <div className="original-socials"><a href={socialUrl} target="_blank" rel="noreferrer">@jmegfx ↗</a><a href={cvUrl} target="_blank" rel="noreferrer">CV ↗</a><a className="original-scroll" href="#selected-work" aria-label="Scroll to works">↓</a></div>
    </div>
  </section>;
}
export function OriginalProfile({intro,bio,profileText,qualification,school,grade,portrait,portraitAlt,useCms}:any) {
  const [profile,setProfile]=useState(originalProfile);
  useEffect(()=>{
    if(!supabase||!useCms)return;let alive=true;
    void supabase.from("site_profile").select("intro,bio,profile_text").limit(1).maybeSingle().then(({data})=>{if(alive&&data)setProfile({intro:data.intro||originalProfile.intro,bio:data.bio||originalProfile.bio,profile_text:data.profile_text||originalProfile.profile_text});});
    return()=>{alive=false};
  },[useCms]);
  return <section className="original-about migrated-section">
    <div className="original-about-copy"><h1>{useCms?profile.intro:intro}</h1><p>{useCms?profile.bio:bio}</p></div>
    <div className="original-qualification"><p>{qualification}<br/>{school}<br/>{grade}</p><p>{useCms?profile.profile_text:profileText}</p></div>
    {portrait&&<figure className="original-portrait"><img src={portrait} alt={portraitAlt} loading="lazy"/></figure>}
  </section>;
}
export function OriginalWorkIndex({heading}: {heading:string}) {
  const {items,loading}=usePortfolioProjects();
  const [active,setActive]=useState<PortfolioProject|null>(null);
  const [cursor,setCursor]=useState({x:0,y:0});
  return <section className="original-work-index migrated-section">
    <div className="original-work-index-label"><h1>{heading}</h1></div>
    {loading&&<p role="status">Loading projects…</p>}
    {!loading&&!items.length&&<p>No published projects yet.</p>}
    <div className="original-work-list" onMouseLeave={()=>setActive(null)} onMouseMove={e=>setCursor({x:Math.min(e.clientX+22,window.innerWidth-330),y:Math.min(e.clientY+18,window.innerHeight-210)})}>
      {items.map(p=><a key={p.id} href={p.project_url||"/works/"+p.slug} onMouseEnter={()=>setActive(p)} onFocus={()=>setActive(p)} onBlur={()=>setActive(null)}><span>{p.title}</span><span aria-hidden="true">↗</span><img className="original-list-mobile" src={p.cover_image} alt="" loading="lazy"/></a>)}
    </div>
    {active?.cover_image&&<div className="original-hover-preview" style={{left:cursor.x,top:cursor.y}} aria-hidden="true"><img src={active.cover_image} alt=""/></div>}
  </section>;
}
export function OriginalBanner({heading,statement,note}:any){
  return <section className="original-banner migrated-section" id="selected-work"><h2>{heading}</h2>{statement&&<div><p>{statement}</p><span>{note}</span></div>}</section>;
}
export function OriginalWorkLink({label,url}:any){return <div className="original-work-link migrated-section"><Link to={url}>{label}<span aria-hidden="true">↗</span></Link></div>}
export function OriginalContact({heading,email,cvUrl,behanceUrl,slogan}:any){
 return <section className="original-contact migrated-section"><h2>{heading}</h2><a className="original-contact-email" href={"mailto:"+email}>{email}</a><div className="original-contact-links"><a href={cvUrl} target="_blank" rel="noreferrer">CV ↗</a><a href={behanceUrl} target="_blank" rel="noreferrer">BEHANCE ↗</a><span>{slogan}</span></div></section>
}

const text=(label:string)=>({type:"text" as const,label});
const textarea=(label:string)=>({type:"textarea" as const,label});
export const originalBlocks = {
 OriginalHero:{label:"Original site · Name & intro",fields:{firstLine:text("First name"),secondLine:text("Surname"),role:text("Role"),location:text("Location"),description:textarea("Introduction"),texture:text("Animated surname artwork URL"),socialUrl:text("Social URL"),cvUrl:text("CV URL")},defaultProps:{firstLine:"JAMIE",secondLine:"GOUGH",role:"MULTIMEDIA DESIGNER",location:"MANCHESTER",description:"Focussed on brand systems, motion, web and experience design.",texture:"/assets/portfolio/hero-texture.gif",socialUrl:"https://www.instagram.com/jmegfx",cvUrl:"https://jamie-gough.tiiny.site/"},render:(props:any)=><OriginalHero {...props}/>},
 OriginalProfile:{label:"Original site · About",fields:{useCms:{type:"radio" as const,label:"Use CMS profile text",options:[{label:"CMS",value:true},{label:"Custom",value:false}]},intro:textarea("Intro"),bio:textarea("Bio"),profileText:textarea("Profile text"),qualification:text("Qualification"),school:text("School"),grade:text("Grade"),portrait:text("Portrait URL"),portraitAlt:text("Portrait alt text")},defaultProps:{useCms:true,intro:originalProfile.intro,bio:originalProfile.bio,profileText:originalProfile.profile_text,qualification:"BA (Hons) Graphic Design",school:"Manchester School of Art",grade:"First Class",portrait:"/assets/portfolio/portrait.webp",portraitAlt:"Jamie Gough"},render:(props:any)=><OriginalProfile {...props}/>},
 OriginalWorksIndex:{label:"Original site · Works index",fields:{heading:text("Heading")},defaultProps:{heading:"/ WORKS"},render:(props:any)=><OriginalWorkIndex {...props}/>},
 OriginalBanner:{label:"Original site · Works banner",fields:{heading:text("Heading"),statement:textarea("Statement"),note:text("Note")},defaultProps:{heading:"/ WORKS",statement:"My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.",note:"2023–26"},render:(props:any)=><OriginalBanner {...props}/>},
 OriginalWorkLink:{label:"Original site · All works link",fields:{label:text("Label"),url:text("Internal URL")},defaultProps:{label:"All Works",url:"/works"},render:(props:any)=><OriginalWorkLink {...props}/>},
 OriginalContact:{label:"Original site · Contact",fields:{heading:text("Heading"),email:text("Email"),cvUrl:text("CV URL"),behanceUrl:text("Behance URL"),slogan:text("Footer note")},defaultProps:{heading:"HIRE ME",email:"hello@jamiegough.com",cvUrl:"https://jamie-gough.tiiny.site/",behanceUrl:"https://behance.net/jamie-goug0dda",slogan:"SITE DESIGNED & BUILT BY ME"},render:(props:any)=><OriginalContact {...props}/>},
};
