"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/shared/Icon";

/** Pages shorter than this many viewports never show the button. */
const MIN_PAGE_VIEWPORTS = 1.5;
/** Share of the scrollable distance the reader must pass before the button appears. */
const SHOW_AFTER = 0.25;

/**
 * Fixed "back to top" disc. It appears only on long pages, once the reader has scrolled past a
 * quarter of the page; it fades out again near the top. Activating it scrolls to the top (smoothly
 * unless reduced motion is set, via the html scroll-behavior rule) and moves focus to <main>.
 * Without JavaScript it never shows.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const scrollable = document.documentElement.scrollHeight - vh;
      const longPage = scrollable + vh >= vh * MIN_PAGE_VIEWPORTS;
      setVisible(longPage && window.scrollY > scrollable * SHOW_AFTER);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <a
      href="#main"
      className={`tg-disc tg-disc--lg tg-disc--ink back-to-top${visible ? " is-visible" : ""}`}
      aria-label="Back to top"
      onClick={(e) => {
        e.preventDefault();
        window.scrollTo({ top: 0 });
        // Images loading mid-scroll can make the browser's scroll anchoring stop the smooth scroll
        // short of the top; finish the job once it settles.
        const settle = () => {
          window.removeEventListener("scrollend", settle);
          if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
        };
        if ("onscrollend" in window) {
          window.addEventListener("scrollend", settle);
          setTimeout(() => window.removeEventListener("scrollend", settle), 2000);
        } else setTimeout(settle, 1000);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      <Icon name="arrow-right" className="back-to-top__icon" />
    </a>
  );
}
