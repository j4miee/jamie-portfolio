import Footer from "../components/Footer";

export default function About() {
  return <>
    <section className="page-intro section-pad"><div className="section-heading"><span>ABOUT</span><span>MANCHESTER, UK</span></div><h1>Multidisciplinary<br/>designer based in<br/>Manchester.</h1><p className="lead">Focused on brand systems, motion and web, but my practice extends into product design, editorial and art direction.</p></section>
    <section className="about-details section-pad"><div><span className="eyebrow">EDUCATION</span><h2>BA (Hons) Graphic Design</h2><p>Manchester School of Art<br/>First Class</p></div><div><span className="eyebrow">EXPERIENCE</span><p>In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided and others.</p></div></section>
    <section className="discipline-list section-pad">{["MOTION","BRANDING","WEB / UX","ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN"].map((v,i)=><span key={v}>{String(i+1).padStart(2,"0")} / {v}</span>)}</section>
    <section className="hire section-pad"><span>HAVE A PROJECT IN MIND?</span><a href="mailto:hello@jamiegough.com">LET’S TALK ↗</a></section><Footer />
  </>;
}
