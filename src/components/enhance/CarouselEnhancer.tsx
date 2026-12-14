"use client";
import { useEffect } from "react";

/**
 * Previous/next buttons for a native scroll-snap row (spec 004 research.md R2; shared with the
 * home clients section, spec 006 research.md R2). `id` is an element containing both the
 * `.tg-carousel__viewport` and the `[data-prev]`/`[data-next]` buttons; `item` selects the items.
 * Shows the buttons only when the row overflows, scrolls by one item, and disables the buttons at
 * the ends. No autoplay, no loop; instant under reduced motion.
 */
export function CarouselEnhancer({ id, item = ".tg-shot" }: { id: string; item?: string }) {
  useEffect(() => {
    const root = document.getElementById(id);
    const vp = root?.querySelector<HTMLElement>(".tg-carousel__viewport");
    const prev = root?.querySelector<HTMLButtonElement>("[data-prev]");
    const next = root?.querySelector<HTMLButtonElement>("[data-next]");
    if (!root || !vp || !prev || !next) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = () => Array.from(vp.querySelectorAll<HTMLElement>(item));
    const step = () => {
      const [a, b] = cards();
      return a && b ? b.offsetLeft - a.offsetLeft : vp.clientWidth;
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = vp.scrollWidth - vp.clientWidth;
      const overflows = max > 1;
      prev.hidden = next.hidden = !overflows;
      root.classList.toggle("is-scrollable", overflows);
      prev.disabled = vp.scrollLeft <= 1;
      next.disabled = vp.scrollLeft >= max - 1;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const go = (dir: 1 | -1) => {
      // Snap to the next card boundary so repeated presses land on whole cards.
      const s = step();
      const target = (Math.round(vp.scrollLeft / s) + dir) * s;
      vp.scrollTo({ left: target, behavior: reduce.matches ? "auto" : "smooth" });
    };
    const onPrev = () => go(-1);
    const onNext = () => go(1);

    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    vp.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(vp);
    update();
    return () => {
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      vp.removeEventListener("scroll", schedule);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [id, item]);
  return null;
}
