"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Services disclosure + mobile nav behaviour: toggle, Esc closes and returns focus, outside click closes. */
export function MenuEnhancer() {
  const path = usePathname();
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>("[data-disclosure]").forEach((root) => {
      const btn = root.querySelector<HTMLButtonElement>(".nav-disclosure");
      const menu = root.querySelector<HTMLElement>(".nav-menu");
      if (!btn || !menu) return;
      btn.hidden = false;
      const set = (open: boolean) => {
        btn.setAttribute("aria-expanded", String(open));
        menu.hidden = !open;
      };
      set(false);
      const onClick = () => set(btn.getAttribute("aria-expanded") !== "true");
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
          set(false);
          btn.focus();
        }
      };
      const onDoc = (e: MouseEvent) => {
        if (!root.contains(e.target as Node)) set(false);
      };
      const onFocusOut = (e: FocusEvent) => {
        if (e.relatedTarget && !root.contains(e.relatedTarget as Node)) set(false);
      };
      btn.addEventListener("click", onClick);
      root.addEventListener("keydown", onKey);
      root.addEventListener("focusout", onFocusOut);
      document.addEventListener("click", onDoc);
      cleanups.push(() => {
        btn.removeEventListener("click", onClick);
        root.removeEventListener("keydown", onKey);
        root.removeEventListener("focusout", onFocusOut);
        document.removeEventListener("click", onDoc);
      });
    });
    document.querySelectorAll<HTMLDetailsElement>("[data-mobile-nav]").forEach((d) => {
      d.open = false; // close after navigation
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && d.open) {
          d.open = false;
          d.querySelector("summary")?.focus();
        }
      };
      d.addEventListener("keydown", onKey);
      cleanups.push(() => d.removeEventListener("keydown", onKey));
    });
    return () => cleanups.forEach((c) => c());
  }, [path]);
  return null;
}
