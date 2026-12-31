import type { SVGProps } from "react";

type ArrowProps = SVGProps<SVGSVGElement> & { direction?: "right" | "up-right" | "left" | "down" };
export function Arrow({direction="up-right", ...props}:ArrowProps) {
 const paths = {
  "up-right":"M5 19 19 5M5 5h14v14",
  "right":"M3 12h17m-7-7 7 7-7 7",
  "left":"M21 12H4m7-7-7 7 7 7",
  "down":"M12 3v17m-7-7 7 7 7-7"
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" {...props}><path d={paths[direction]}/></svg>;
}
