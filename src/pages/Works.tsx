import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const projectNames = ["Missguided","The Kirb","Campaign","TFS","Barbour Fragrances","Run Riot","Being","Web Design","Museum of Nostalgia","Pulp","myScript"];
export default function Works() {
  return <><section className="page-intro section-pad"><div className="section-heading"><span>SELECTED WORK</span><span>2023 — 2026</span></div><h1>Works<span className="hero-index">®</span></h1></section><section className="work-list section-pad">{projectNames.map((name,i)=><Link to={`/works/${name.toLowerCase().replaceAll(" ","-")}`} className="work-row" key={name}><span>{String(i+1).padStart(2,"0")}</span><span>{name}</span><span>↗</span></Link>)}</section><Footer /></>;
}
