"use client";
import { useEffect } from "react";
import { whenDsReady } from "./DsScript";

/**
 * Wraps the design system's Tardigrade.slider() (research.md G4): pause/play control, arrow keys,
 * swipe, `inert` on hidden slides, autoplay ≥ 6 s that pauses on hover/focus and never runs under
 * prefers-reduced-motion (constitution III, FR-007).
 */
export function HeroSliderEnhancer({ id, interval = 7000 }: { id: string; interval?: number }) {
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el || el.dataset.enhanced) return;
    el.dataset.enhanced = "true";
    let cleanup = () => {};
    const stopWaiting = whenDsReady(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const api = window.Tardigrade!.slider(el, { interval: Math.max(6000, interval) });
      el.classList.add("is-enhanced");
      const slides = Array.from(el.querySelectorAll<HTMLElement>(".tg-slide"));
      const dots = () => Array.from(el.querySelectorAll<HTMLElement>(".tg-dot"));
      const current = () => Math.max(0, dots().findIndex((d) => d.getAttribute("aria-current") === "true"));
      const status = el.querySelector<HTMLElement>("[data-slide-status]");

      // inert + live status follow the design system's aria-hidden updates
      const syncInert = () => {
        slides.forEach((s) => (s.inert = s.getAttribute("aria-hidden") === "true"));
        if (status) status.textContent = `Slide ${current() + 1} of ${slides.length}`;
      };
      const mo = new MutationObserver(syncInert);
      slides.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["aria-hidden"] }));
      syncInert();

      // pause / play
      const pauseBtn = el.querySelector<HTMLButtonElement>("[data-pause]");
      let paused = reduce;
      const render = () => {
        if (!pauseBtn) return;
        pauseBtn.hidden = false;
        pauseBtn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.querySelector(".tg-i")!.className = `tg-i tg-i--${paused ? "play" : "pause"}`;
      };
      const onPause = () => {
        paused = !paused;
        if (paused) api.stop();
        else if (!reduce) api.play();
        render();
      };
      if (paused) api.stop();
      render();
      pauseBtn?.addEventListener("click", onPause);
      // the design system restarts autoplay on mouseleave; keep it stopped while paused
      const keepPaused = () => paused && api.stop();
      el.addEventListener("mouseleave", keepPaused);
      el.addEventListener("focusout", () => !paused && !el.contains(document.activeElement) && api.play());

      // keyboard
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") api.go(current() + 1);
        else if (e.key === "ArrowLeft") api.go(current() - 1);
        else return;
        e.preventDefault();
        if (paused) api.stop();
      };
      el.addEventListener("keydown", onKey);

      // swipe
      let x0: number | null = null;
      const down = (e: PointerEvent) => (x0 = e.pointerType === "mouse" ? null : e.clientX);
      const up = (e: PointerEvent) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) {
          api.go(current() + (dx < 0 ? 1 : -1));
          if (paused) api.stop();
        }
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);

      cleanup = () => {
        mo.disconnect();
        api.stop();
        pauseBtn?.removeEventListener("click", onPause);
        el.removeEventListener("mouseleave", keepPaused);
        el.removeEventListener("keydown", onKey);
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointerup", up);
      };
    });
    return () => {
      stopWaiting();
      cleanup();
      delete el.dataset.enhanced;
    };
  }, [id, interval]);
  return null;
}
