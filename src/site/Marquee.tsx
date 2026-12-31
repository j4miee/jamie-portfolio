import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { disciplines } from "./content";

export default function Marquee() {
  const track = useRef<HTMLSpanElement>(null);
  const firstGroup = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Keep the apparent scrolling speed consistent across mobile and desktop,
  // even after the web font finishes loading or the viewport is resized.
  useLayoutEffect(() => {
    let disposed = false;
    const measure = () => {
      if (disposed || !track.current || !firstGroup.current) return;
      const distance = firstGroup.current.getBoundingClientRect().width;
      const speed = Math.max(48, Math.min(86, window.innerWidth * .045));
      if (distance) track.current.style.setProperty("--marquee-duration", (distance / speed) + "s");
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (firstGroup.current) observer.observe(firstGroup.current);
    void document.fonts.ready.then(measure);
    return () => { disposed = true; observer.disconnect(); };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  return <button type="button" className="v2-marquee" aria-label={(reduced ? "Disciplines: " : "Pause scrolling disciplines: ") + disciplines.join(", ")} aria-pressed={paused} disabled={reduced} data-paused={paused} title={reduced ? undefined : "Click or tap to pause / resume"} onClick={() => setPaused(value => !value)}>
    <span className="v2-marquee-track" ref={track} aria-hidden="true">
      {[0,1].map(copy => <span key={copy} ref={copy === 0 ? firstGroup : undefined} className="v2-marquee-group">{disciplines.map(d => <span key={d}>{d}<i/></span>)}</span>)}
    </span>
  </button>;
}
