import Footer from "../components/Footer";
const skills=["ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN","MOTION","BRANDING","WEB / UX"];
export default function About(){return <>
<section className="about-intro section-pad">
 <div className="section-heading"><span>/ ABOUT</span><span>MANCHESTER, UK</span></div>
 <div className="about-intro-grid"><div><p>Multidisciplinary designer based in Manchester.</p><p>Focussed on brand systems, motion and web but my practice extends into product design, editorial and art direction.</p></div><div className="qualification">BA (Hons) Graphic Design<br/>Manchester School of Art<br/><span>First Class</span></div></div>
 <p className="about-profile">In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided and others.</p>
</section>
<section className="home-skills about-skills">{[...skills,...skills].map((s,i)=><span key={i}>{s}<i/></span>)}</section>
<section className="about-portrait section-pad"><div className="portrait-placeholder">JAMIE GOUGH / MANCHESTER</div><div className="about-experience"><div className="section-heading"><span>/ EXPERIENCE</span><span>2017 — 26</span></div>{[["Junior Designer","PerScent","2026 —"],["Junior Designer","TFS","2025 — 26"],["Designer / Videographer","Freelance","2025 —"],["Apprentice Web Developer","LazenbyBrown","2017 — 19"]].map(([a,b,c])=><div className="experience-row" key={a+b}><span>{a}</span><span>{b}</span><span>{c}</span></div>)}</div></section>
<section className="hire-section section-pad"><h2>HIRE ME</h2><a className="hire-email" href="mailto:hello@jamiegough.com">hello@jamiegough.com</a><div className="hire-links"><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV</a><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE</a><span>SITE DESIGNED & BUILT BY ME</span></div></section>
<Footer/>
</>}
