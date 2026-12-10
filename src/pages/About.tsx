import Footer from "../components/Footer";

export default function About() {
  return <>
    <section className="about-hero section-pad">
      <div className="section-heading"><span>/ ABOUT</span><span>MANCHESTER, UK</span></div>
      <h1>Multidisciplinary<br />designer based in<br /><em>Manchester.</em></h1>
      <p className="about-lead">Focussed on brand systems, motion and web, but my practice also extends into product design, editorial and art direction.</p>
    </section>
    <section className="about-copy section-pad">
      <div className="about-column">
        <span className="mono-label">/ PROFILE</span>
        <p>In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided, IKON, BeautyScent and others.</p>
      </div>
      <div className="about-column">
        <span className="mono-label">/ EDUCATION</span>
        <h2>BA (Hons) Graphic Design</h2>
        <p>Manchester School of Art<br />First Class</p>
      </div>
    </section>
    <section className="about-disciplines section-pad">
      <div className="section-heading"><span>/ DISCIPLINES</span><span>SELECTED PRACTICE</span></div>
      <div className="discipline-list"><span>01 / MOTION</span><span>02 / WEB / UX</span><span>03 / BRAND IDENTITY</span><span>04 / ART DIRECTION</span><span>05 / EDITORIAL</span><span>06 / 3D DESIGN</span></div>
    </section>
    <section className="hire-section section-pad">
      <span className="hire-kicker">HAVE A PROJECT IN MIND?</span>
      <h2>HIRE ME<span>↗</span></h2>
      <div className="hire-links"><a href="mailto:hello@jamiegough.com">HELLO@JAMIEGOUGH.COM</a><a href="https://jamie-gough.tiiny.site/" target="_blank" rel="noreferrer">CV ↗</a><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE ↗</a></div>
    </section>
    <Footer />
  </>;
}
