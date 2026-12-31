import { useLayoutEffect, useRef } from "react";
import type { HTMLAttributes } from "react";

// A live, accessible wordmark with a responsive optical fit, not a flattened screenshot.
export default function FitText({children, className = "", ...props}: HTMLAttributes<HTMLSpanElement> & {children: string}) {
  const outer = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    let disposed = false;
    const fit = () => {
      if (disposed || !outer.current || !text.current) return;
      const naturalWidth = text.current.offsetWidth;
      if (naturalWidth) text.current.style.setProperty("--text-fit", String(outer.current.clientWidth / naturalWidth));
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (outer.current) observer.observe(outer.current);
    if (text.current) observer.observe(text.current);
    void document.fonts.ready.then(fit);
    return () => {disposed = true; observer.disconnect();};
  }, [children]);
  return <span {...props} className={"v2-fit " + className} ref={outer}><span ref={text}>{children}</span></span>;
}
