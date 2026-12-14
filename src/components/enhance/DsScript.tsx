"use client";
import Script from "next/script";

declare global {
  interface Window {
    Tardigrade?: {
      slider: (el: Element, opts?: { interval?: number }) => { go: (n: number) => void; play: () => void; stop: () => void };
      init: (root?: Element) => void;
    };
  }
}

/** Loads the vendored design-system behaviours (public/ds/bundle.js) after hydration. */
export function DsScript() {
  return <Script src="/ds/bundle.js" strategy="afterInteractive" onReady={() => {
        window.dispatchEvent(new Event("tg:ready"));
      }} />;
}

/** Resolves once window.Tardigrade exists. */
export function whenDsReady(cb: () => void): () => void {
  if (window.Tardigrade) {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener("tg:ready", h, { once: true });
  return () => window.removeEventListener("tg:ready", h);
}
