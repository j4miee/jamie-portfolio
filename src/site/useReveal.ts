import { useLayoutEffect } from "react";
import type { RefObject } from "react";

// Only below-the-fold media gets a light, one-shot reveal. Visible and focused
// content always stays readable; there is no full-page scroll hijacking.
export default function useReveal(ref: RefObject<HTMLElement | null>, pathname: string) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.revealState = "visible";
        observer.unobserve(entry.target);
      }
    }, {rootMargin: "0px 0px 64px 0px", threshold: .01});
    for (const item of items) {
      if (item.getBoundingClientRect().top > window.innerHeight + 64) {
        item.dataset.revealState = "pending";
        observer.observe(item);
      }
    }
    return () => {
      observer.disconnect();
      for (const item of items) delete item.dataset.revealState;
    };
  }, [ref, pathname]);
}
