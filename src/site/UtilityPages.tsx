import { Link } from "react-router-dom";
import { privacyPolicy } from "./content";
import { Arrow } from "./Icons";

export function PrivacyPage(){
 return <article className="v2-frame v2-privacy"><h1>Privacy policy.</h1><div className="v2-privacy-copy">{privacyPolicy.map((line,i)=>/^\d+\. /.test(line)?<h2 key={i}>{line}</h2>:line.startsWith("https://")?<p key={i}><a href={line}>{line}</a></p>:<p key={i}>{line}</p>)}</div></article>;
}
export function NotFound(){
 return <section className="v2-frame v2-not-found"><h1>Page not found.</h1><p>That page isn't part of this portfolio.</p><Link className="v2-text-link" to="/works">Browse the work <Arrow/></Link></section>;
}
