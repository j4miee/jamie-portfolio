import Footer from "../components/Footer";
import policy from "../content/privacy.json";
export default function Privacy(){
 return <><article className="migrated-section original-privacy"><h1>Privacy Policy</h1><p className="privacy-date">Original policy: 7 December 2026 · migration update: 30 December 2026</p>{policy.map((line,i)=>/^\d+\. /.test(line)?<h2 key={i}>{line}</h2>:line.startsWith("https://")?<p key={i}><a href={line}>{line}</a></p>:<p key={i}>{line}</p>)}</article><Footer/></>
}
