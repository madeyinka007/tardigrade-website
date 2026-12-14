import type { Route } from "next";
import Link from "next/link";
import type { ProjectFilter } from "@/db/queries/home";
import type { ProjectCard } from "@/db/queries/projects";
import { ProjectsShowcaseEnhancer } from "../enhance/ProjectsShowcaseEnhancer";
import { Disc } from "../shared/Icon";
import { Media } from "../shared/Media";

const ID = "projects-showcase";

/** `sizes` per slot of the six-tile pattern at ≥ 1024px (research.md R2); one/two columns below. */
const SIZES: Record<number, string> = {
  3: "(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw",
  4: "(min-width: 1024px) 45vw, (min-width: 768px) 50vw, 100vw",
};
const DEFAULT_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw";

/**
 * Home "Our Projects" showcase (spec 005, contracts/projects-showcase.md): design-system tg-tile
 * mosaic with one layout per visible tile count (data-count / data-slot), photo-only tiles whose
 * caption shows on hover, focus and touch, and service-category filter pills that are plain links
 * without JavaScript and filter in place with it (ProjectsShowcaseEnhancer).
 */
export function ProjectsShowcase({ projects, filters, lead }: { projects: ProjectCard[]; filters: ProjectFilter[]; lead: string }) {
  if (!projects.length) return null;
  const showFilters = filters.length > 2; // "All" plus at least two categories
  return (
    <section className="section container projects-showcase" id={ID} aria-labelledby="featured-title">
      <div className="tg-head tg-head--center">
        <span className="tg-pretitle tg-pretitle--light">Our Projects</span>
        <h2 className="tg-head__title" id="featured-title">
          Engineering Experience in Action
        </h2>
        <p className="tg-head__lead">{lead}</p>
      </div>
      {showFilters && (
        <nav className="filter-tabs" aria-label="Filter featured projects by service">
          <ul className="tg-tabs plain-list">
            {filters.map((f) => (
              <li key={f.slug}>
                <Link className="tg-tab" href={f.href as Route} data-filter={f.slug} aria-current={f.slug === "all" ? "true" : undefined}>
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p className="visually-hidden" aria-live="polite" data-showcase-status />
      <ul className="mosaic plain-list" data-count={projects.length}>
        {projects.map((p, i) => (
          <li key={p.slug} data-slot={i + 1} data-categories={p.categories.map((c) => c.slug).join(" ")}>
            <Link className="tg-tile" href={`/projects/${p.slug}`}>
              <Media image={p.image} sizes={SIZES[i + 1] ?? DEFAULT_SIZES} light={!p.image} />
              <span className="tile-caption">
                <span className="tile-caption__title">{p.title}</span> <span className="tile-caption__meta">{p.location}</span>
              </span>
              <span className="tg-disc" aria-hidden="true">
                <span className="tg-i tg-i--arrow-up-right" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="section-action section-action--center">
        <Link className="tg-btn" href="/projects">
          Explore Our Projects <Disc />
        </Link>
      </p>
      {showFilters && <ProjectsShowcaseEnhancer id={ID} />}
    </section>
  );
}
