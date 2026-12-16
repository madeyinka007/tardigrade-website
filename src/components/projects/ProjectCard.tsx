import Link from "next/link";
import type { ProjectCard as Card } from "@/db/queries/projects";
import { Disc } from "../shared/Icon";
import { Media } from "../shared/Media";

/** Project card: cover, name, client/facility only when approved, location, category, summary (FR-032). */
const DEFAULT_SIZES = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

export function ProjectCard({ project, headingLevel = 3, sizes = DEFAULT_SIZES }: { project: Card; headingLevel?: 2 | 3; sizes?: string }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="project-card">
      <Media image={project.image} sizes={sizes} light={!project.image} />
      <div className="project-card__body">
        <ul className="project-tags" aria-label="Service category">
          {project.categories.map((c) => (
            <li key={c.slug} className="tg-btn tg-btn--chip">{c.title}</li>
          ))}
        </ul>
        <H className="project-card__title">
          <Link className="card-link" href={`/projects/${project.slug}`}>
            {project.title}
          </Link>
        </H>
        <div className="tg-meta">
          {project.clientName && <span>{project.clientName}</span>}
          <span>
            <span className="tg-i tg-i--map-pin" aria-hidden="true" />
            {project.location}
          </span>
        </div>
        <p className="project-card__summary">{project.summary}</p>
        <span className="tg-more" aria-hidden="true">
          View Project <Disc variant="tg-disc--sm" />
        </span>
      </div>
    </article>
  );
}
