import { Link } from "react-router-dom";

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-top"><span>AVAILABLE FOR SELECT PROJECTS</span><a href="mailto:hello@jamiegough.com">HELLO@JAMIEGOUGH.COM ↗</a></div>
    <div className="footer-bottom"><span>© JAMIE GOUGH {new Date().getFullYear()}</span><span>SITE DESIGNED & BUILT BY ME</span><div><Link to="/about">ABOUT</Link><a href="https://www.behance.net/" target="_blank" rel="noreferrer">BEHANCE ↗</a></div></div>
  </footer>;
}
