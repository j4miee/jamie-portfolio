import { useState } from "react";
import Footer from "../components/Footer";
const projects=[
{name:"Barbour Fragrances",slug:"barbour",image:"fsNPXmWwELemsnqv90yi0zdlqs_1.png",category:"Art Direction",year:"2026"},
{name:"Missguided",slug:"missguided",image:"jfw6i5EDbK7PBUI1fJzo2GQY4.png",category:"Campaign",year:"2026"},
{name:"The Kirb",slug:"thekirb",image:"pfLv3yNyqFDdctyuftSNS62Q90.png",category:"Identity / Web",year:"2025"},
{name:"Campaign | TFS",slug:"tfs",image:"DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg",category:"Campaign",year:"2025"},
{name:"Run Riot",slug:"runriot",image:"Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg",category:"Identity / Editorial",year:"2024"},
{name:"Being",slug:"being",image:"KEYEJOcJr9h6uSjbgIqE84iqFI.jpg",category:"Brand Identity",year:"2024"},
{name:"Web Design",slug:"framer",image:"4xP8Ol1dcamUKOUyB3N66SEEyQ.png",category:"Digital",year:"2024"},
{name:"Museum of Nostalgia",slug:"mon",image:"QNPB4NaNHId5fnjaABE1i7brBx0.png",category:"Identity",year:"2024"},
{name:"Pulp",slug:"pulp",image:"LHN6Mqi8QFZXiJ3nRf87Lyzmas.jpg",category:"Packaging",year:"2023"},
{name:"myScript",slug:"myscript",image:"ZH4hCz8V63jR1jvrK4I6jdZuVM.png",category:"Web Design",year:"2023"},
{name:"Kitchen Sink",slug:"kitchen-sink",image:"am7TaAt2ZGoi2WaPNGbGbeYrBs0.jpeg",category:"Art Direction",year:"2023"}];
const image=(file:string)=>`https://framerusercontent.com/images/${file}`;
export default function Works(){const [active,setActive]=useState(-1);return <><section className="works-index"><div className="section-heading"><span>/ SELECTED WORKS</span><span>2023–26 / 11 PROJECTS</span></div><div className="works-intro-copy">A selection of identity, campaign, digital and art direction projects.</div><div className="work-title-list" onMouseLeave={()=>setActive(-1)}>{projects.map((p,i)=><a className={active===i?"work-row active":"work-row"} href={`https://www.jamiegough.com/works/${p.slug}`} key={p.slug} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)}><span className="work-index-number">{String(i+1).padStart(2,"0")}</span><span className="work-name">{p.name}</span><span className="work-category">{p.category}</span><span className="work-year">{p.year}</span><span className="work-row-arrow">↗</span><span className="work-hover-image"><img src={image(p.image)} alt="" loading="lazy"/></span></a>)}</div></section><Footer/></>}