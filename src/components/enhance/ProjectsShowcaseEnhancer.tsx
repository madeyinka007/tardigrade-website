"use client";
import { useEffect } from "react";

/**
 * In-place filtering for the home projects showcase (spec 005 research.md R4). Without JavaScript the
 * pills are links to the Projects page; with it, a click hides non-matching tiles, renumbers the
 * visible tiles' data-slot (1…n) and the grid's data-count so the mosaic re-forms without holes,
 * moves aria-current to the chosen pill and announces the result.
 */
export function ProjectsShowcaseEnhancer({ id }: { id: string }) {
  useEffect(() => {
    const root = document.getElementById(id);
    const grid = root?.querySelector<HTMLElement>("ul.mosaic");
    const status = root?.querySelector<HTMLElement>("[data-showcase-status]");
    if (!root || !grid || !status) return;
    const pills = Array.from(root.querySelectorAll<HTMLAnchorElement>("a[data-filter]"));
    const items = Array.from(grid.children) as HTMLElement[];

    const apply = (slug: string, label: string) => {
      let n = 0;
      for (const li of items) {
        const show = slug === "all" || (li.dataset.categories ?? "").split(" ").includes(slug);
        li.hidden = !show;
        if (show) li.dataset.slot = String(++n);
        else delete li.dataset.slot;
      }
      grid.dataset.count = String(n);
      for (const p of pills) {
        if (p.dataset.filter === slug) p.setAttribute("aria-current", "true");
        else p.removeAttribute("aria-current");
      }
      status.textContent = `Showing ${n} ${n === 1 ? "project" : "projects"}: ${label}`;
    };
    const onClick = (e: MouseEvent) => {
      const pill = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-filter]");
      if (!pill || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      apply(pill.dataset.filter!, pill.textContent?.trim() ?? "");
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [id]);
  return null;
}
