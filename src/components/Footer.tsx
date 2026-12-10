import { Link } from "react-router-dom";

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-top"><span>SITE DESIGNED & BUILT BY ME</span><a href="mailto:hello@jamiegough.com">HELLO@JAMIEGOUGH.COM ↗</a></div>
    <div className="footer-bottom">
      <span>© JAMIE GOUGH {new Date().getFullYear()}</span>
      <span>INDEPENDENT DESIGNER · MANCHESTER, UK</span>
      <div><Link to="/works">WORKS</Link><Link to="/about">ABOUT</Link><a href="https://behance.net/jamie-goug0dda" target="_blank" rel="noreferrer">BEHANCE ↗</a><Link to="/privacy-policy">PRIVACY POLICY</Link></div>
    </div>
  </footer>;
}
