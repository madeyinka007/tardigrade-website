import type { ProjectCard as Card } from "@/db/queries/projects";
import { CtaBand } from "../shared/CtaBand";
import { PageHero } from "../shared/PageHero";
import { CategoryFilter } from "./CategoryFilter";
import { ProjectCard } from "./ProjectCard";

type Props = { projects: Card[]; categories: { slug: string; title: string }[]; current?: { slug: string; title: string } };

export function ProjectListing({ projects, categories, current }: Props) {
  const crumbs = [{ name: "Projects", path: "/projects" }, ...(current ? [{ name: current.title, path: `/projects/category/${current.slug}` }] : [])];
  return (
    <>
      <PageHero title={current ? `${current.title} Projects` : "Our Projects"} crumbs={crumbs} />
      <section className="section container" aria-labelledby="list-title">
        <div className="tg-head listing-intro">
          <h2 className="visually-hidden" id="list-title">Project list</h2>
          <p className="lead">
            Every project represents an opportunity to apply engineering expertise, technical precision, and a commitment to dependable execution.
            Explore selected projects that demonstrate our capabilities across HVAC, mechanical, electrical, and solar engineering.
          </p>
        </div>
        <CategoryFilter categories={categories} current={current?.slug} />
        <div className="grid grid--3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>
      <CtaBand heading="Have a Similar Engineering Requirement?" body="Discuss your project with our technical team." cta={{ label: "Discuss Your Project", href: "/contact" }} />
    </>
  );
}
