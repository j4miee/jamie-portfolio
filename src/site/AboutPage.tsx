import Marquee from "./Marquee";

export default function AboutPage() {
  return <article className="v2-about">
    <h1 className="v2-sr-only">About</h1>
    <section className="v2-frame v2-about-intro">
      <div className="v2-about-copy">
        <p>Multidisciplinary designer based in Manchester.</p>
        <p>Focussed on brand systems, motion and web<br className="v2-desktop-break"/> but my practice extends into product design,<br className="v2-desktop-break"/> editorial and art direction.</p>
      </div>
      <div className="v2-qualification">
        <p>BA (Hons) Graphic Design</p>
        <p>Manchester School of Art</p>
        <p>First Class</p>
      </div>
      <p className="v2-about-brands">In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided and others.</p>
    </section>
    <Marquee/>
    <div className="v2-about-portrait-row"><div className="v2-frame"><figure className="v2-portrait" data-reveal="" data-parallax="crop"><img src="/assets/portfolio/portrait.webp" alt="Portrait of Jamie Gough" width="596" height="596"/></figure></div></div>
  </article>;
}
