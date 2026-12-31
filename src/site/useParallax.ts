import { useEffect } from "react";
import type { RefObject } from "react";

type Tile = { element: HTMLElement; offset: number; };

// One scroll listener and one animation frame loop for visible artwork only.
// Cropped tiles shift their images within a small overscan; uncropped artwork
// moves as a whole so text, logos, and the edges of the artwork stay intact.
export default function useParallax(ref: RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 700px)");
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-parallax]"))
      .map(element => ({element, offset: 0}));
    if (!tiles.length) return;
    const byElement = new Map(tiles.map(tile => [tile.element, tile]));
    const visible = new Set<Tile>();
    let frame = 0;
    let lastTime = 0;
    let observer: IntersectionObserver | undefined;

    function schedule() {
      if (!frame && !reduce.matches && visible.size) {
        lastTime = 0;
        frame = requestAnimationFrame(update);
      }
    }

    function update(time: number) {
      frame = 0;
      if (reduce.matches) return;
      const vh = window.innerHeight;
      const dt = lastTime ? Math.min(48, time - lastTime) : 16.7;
      lastTime = time;
      const ease = 1 - Math.exp(-dt / 95);
      let moving = false;
      // Measure all visible tiles before writing styles to avoid layout thrashing.
      const targets = Array.from(visible, tile => {
        const {element, offset} = tile;
        const rect = element.getBoundingClientRect();
        const float = element.dataset.parallax === "float" ||
          (element.dataset.parallax === "gallery" && (mobile.matches || element.classList.contains("is-wide")));
        const center = rect.top + rect.height / 2 - (float ? offset : 0);
        const progress = Math.max(-1, Math.min(1, (vh / 2 - center) / ((vh + rect.height) / 2)));
        const amplitude = float ? (mobile.matches ? 4 : 10) : Math.min(mobile.matches ? 10 : 24, rect.height * .027);
        const target = progress * amplitude;
        return {tile, target};
      });
      for (const {tile, target} of targets) {
        const difference = target - tile.offset;
        tile.offset = Math.abs(difference) > .1 ? tile.offset + difference * ease : target;
        tile.element.style.setProperty("--parallax-y", tile.offset.toFixed(2) + "px");
        moving ||= Math.abs(target - tile.offset) > .1;
      }
      if (moving) frame = requestAnimationFrame(update);
    }

    function stop() {
      observer?.disconnect();
      observer = undefined;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      visible.clear();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      for (const tile of tiles) {
        tile.offset = 0;
        tile.element.style.removeProperty("--parallax-y");
        delete tile.element.dataset.parallaxActive;
      }
    }

    function start() {
      stop();
      if (reduce.matches) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const tile = byElement.get(entry.target as HTMLElement);
          if (!tile) continue;
          if (entry.isIntersecting) {
            tile.element.dataset.parallaxActive = "";
            visible.add(tile);
          } else {
            visible.delete(tile);
            tile.offset = 0;
            tile.element.style.removeProperty("--parallax-y");
            delete tile.element.dataset.parallaxActive;
          }
        }
        schedule();
      }, {rootMargin: "140px 0px"});
      for (const tile of tiles) observer.observe(tile.element);
      window.addEventListener("scroll", schedule, {passive:true});
      window.addEventListener("resize", schedule, {passive:true});
    }
    start();
    reduce.addEventListener("change", start);
    return () => {
      stop();
      reduce.removeEventListener("change", start);
    };
  }, [ref, pathname]);
}
