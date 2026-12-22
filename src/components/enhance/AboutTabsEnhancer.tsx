"use client";
import { useEffect } from "react";

/**
 * Tabs for the About page "Who We Are" block (History / Vision / Mission). Without JavaScript the
 * tab buttons stay hidden and every panel shows in turn under its own heading. With it, this reveals
 * the design-system tg-tabs as an ARIA tablist (arrow keys, Home and End move between tabs), shows
 * one panel at a time and hides the per-panel headings visually (the selected tab names the panel).
 */
export function AboutTabsEnhancer({ id }: { id: string }) {
  useEffect(() => {
    const root = document.getElementById(id);
    const list = root?.querySelector<HTMLElement>("[data-tablist]");
    if (!root || !list) return;
    const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>("[data-tab]"));
    const panels = tabs.map((t) => document.getElementById(`${id}-panel-${t.dataset.tab}`));
    if (!tabs.length || panels.some((p) => !p)) return;

    list.setAttribute("role", "tablist");
    list.hidden = false;
    root.classList.add("is-tabbed");
    tabs.forEach((t, i) => {
      const panel = panels[i]!;
      t.setAttribute("role", "tab");
      t.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", t.id);
      panel.tabIndex = 0;
    });

    const select = (index: number, focus = false) => {
      tabs.forEach((t, i) => {
        const on = i === index;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i]!.hidden = !on;
      });
      if (focus) tabs[index]?.focus();
    };
    select(0);

    const onClick = (e: MouseEvent) => {
      const i = tabs.indexOf((e.target as HTMLElement).closest("[data-tab]") as HTMLButtonElement);
      if (i >= 0) select(i);
    };
    const onKey = (e: KeyboardEvent) => {
      const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (i < 0) return;
      const n = tabs.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, true);
    };
    list.addEventListener("click", onClick);
    list.addEventListener("keydown", onKey);
    return () => {
      list.removeEventListener("click", onClick);
      list.removeEventListener("keydown", onKey);
    };
  }, [id]);
  return null;
}
