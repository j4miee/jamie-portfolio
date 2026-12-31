import { disciplines } from "./content";

export default function Marquee() {
  return <div className="v2-marquee" aria-label={disciplines.join(", ")}>
    <div className="v2-marquee-track" aria-hidden="true">
      {[0,1].map(copy => <div key={copy} className="v2-marquee-group">{disciplines.map(d => <span key={d}>{d}<i/></span>)}</div>)}
    </div>
  </div>;
}
