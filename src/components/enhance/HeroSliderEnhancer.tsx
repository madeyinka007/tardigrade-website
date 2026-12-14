"use client";
import { useEffect } from "react";
import { whenDsReady } from "./DsScript";

/**
 * Enhances the design system's Tardigrade.slider() (research.md 001 G4, 003 R4). The design-system
 * autoplay is switched off (data-interval="0") and this component owns the timer, so autoplay, the
 * progress fill, the counter and every pause reason stay in step:
 * - autoplay ≥ 6 s; pauses on hover, focus within, or the pause button; never under reduced motion
 * - data-state="playing|paused" drives the progress animation; counter "0n / 0N"; live region
 * - arrow keys, swipe, `inert` on hidden slides (constitution III, 001 FR-007)
 */
export function HeroSliderEnhancer({ id, interval = 7000 }: { id: string; interval?: number }) {
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el || el.dataset.enhanced) return;
    el.dataset.enhanced = "true";
    let cleanup = () => {};
    const stopWaiting = whenDsReady(() => {
      const ms = Math.max(6000, interval);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const api = window.Tardigrade!.slider(el, { interval: 0 });
      el.classList.add("is-enhanced");
      el.style.setProperty("--slide-interval", `${ms}ms`);

      const slides = Array.from(el.querySelectorAll<HTMLElement>(".tg-slide"));
      const n = slides.length;
      const pad = (x: number) => String(x).padStart(2, "0");
      const dots = () => Array.from(el.querySelectorAll<HTMLElement>(".tg-dot"));
      const current = () => Math.max(0, dots().findIndex((d) => d.getAttribute("aria-current") === "true"));
      const status = el.querySelector<HTMLElement>("[data-slide-status]");
      const counter = el.querySelector<HTMLElement>("[data-slide-counter]");
      const pauseBtn = el.querySelector<HTMLButtonElement>("[data-pause]");

      let userPaused = reduce;
      let hovering = false;
      let focused = false;
      let timer: number | undefined;
      const running = () => !userPaused && !reduce && !hovering && !focused;

      /** Restart the active dot's progress fill from zero. */
      const restartProgress = () => {
        el.classList.add("is-restarting");
        void el.offsetWidth; // force reflow so the animation restarts
        el.classList.remove("is-restarting");
      };
      const schedule = () => {
        window.clearTimeout(timer);
        timer = undefined;
        el.dataset.state = running() ? "playing" : "paused";
        if (!running()) return;
        restartProgress();
        timer = window.setTimeout(() => api.go(current() + 1), ms);
      };

      // Runs after every slide change (dots, prev/next, keys, swipe, autoplay): the design system
      // updates aria-hidden, which we observe.
      const afterChange = () => {
        slides.forEach((s) => (s.inert = s.getAttribute("aria-hidden") === "true"));
        const i = current();
        if (counter) counter.textContent = `${pad(i + 1)} / ${pad(n)}`;
        if (status) status.textContent = `Slide ${i + 1} of ${n}`;
        schedule();
      };
      let pending = false;
      const mo = new MutationObserver(() => {
        if (pending) return;
        pending = true;
        queueMicrotask(() => {
          pending = false;
          afterChange();
        });
      });
      slides.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["aria-hidden"] }));

      const renderPause = () => {
        if (!pauseBtn) return;
        pauseBtn.hidden = false;
        pauseBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
        pauseBtn.setAttribute("aria-pressed", String(userPaused));
        pauseBtn.querySelector(".tg-i")!.className = `tg-i tg-i--${userPaused ? "play" : "pause"}`;
      };
      const onPause = () => {
        userPaused = !userPaused;
        renderPause();
        schedule();
      };
      const onEnter = () => { hovering = true; schedule(); };
      const onLeave = () => { hovering = false; schedule(); };
      const onFocusIn = () => { focused = true; schedule(); };
      const onFocusOut = (e: FocusEvent) => {
        if (e.relatedTarget && el.contains(e.relatedTarget as Node)) return;
        focused = false;
        schedule();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") api.go(current() + 1);
        else if (e.key === "ArrowLeft") api.go(current() - 1);
        else return;
        e.preventDefault();
      };
      let x0: number | null = null;
      const down = (e: PointerEvent) => (x0 = e.pointerType === "mouse" ? null : e.clientX);
      const up = (e: PointerEvent) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) api.go(current() + (dx < 0 ? 1 : -1));
      };

      pauseBtn?.addEventListener("click", onPause);
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
      el.addEventListener("focusin", onFocusIn);
      el.addEventListener("focusout", onFocusOut);
      el.addEventListener("keydown", onKey);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      renderPause();
      afterChange();

      cleanup = () => {
        mo.disconnect();
        window.clearTimeout(timer);
        pauseBtn?.removeEventListener("click", onPause);
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        el.removeEventListener("focusin", onFocusIn);
        el.removeEventListener("focusout", onFocusOut);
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
