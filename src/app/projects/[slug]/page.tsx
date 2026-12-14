import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { allProjectSlugs, getProject, relatedProjects } from "@/db/queries/projects";
import { buildMetadata, truncate } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await allProjectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return buildMetadata({
    title: p.seoTitle ?? `${p.title}, ${p.location}`,
    description: p.seoDescription ?? truncate(`${p.summary} ${p.categories.map((c) => c.title).join(", ")} project by Tardigrade Integrated Technology.`),
    path: `/projects/${p.slug}`,
    image: p.image?.src,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const related = await relatedProjects(p.id);
  // Sections without verified information are omitted entirely (FR-031).
  const info: [string, React.ReactNode][] = [
    ...(p.clientName ? [["Client", p.clientName] as [string, string]] : []),
    ["Location", p.location],
    ["Service category", p.categories.map((c) => c.title).join(", ")],
    ...(p.projectType ? [["Project type", p.projectType] as [string, string]] : []),
    ...(p.completionDate ? [["Completion date", formatDate(p.completionDate)] as [string, string]] : []),
  ];
  return (
    <>
      <PageHero
        title={p.title}
        lead={[p.clientName, p.location].filter(Boolean).join(" · ")}
        image={p.image}
        crumbs={[{ name: "Projects", path: "/projects" }, { name: p.title, path: `/projects/${p.slug}` }]}
      />
      <section className="section container detail-layout">
        <div className="stack">
          <p className="lead">{p.summary}</p>
          {p.overview && (
            <section aria-labelledby="overview-title" className="stack">
              <h2 className="h2" id="overview-title">Project Overview</h2>
              <Prose source={p.overview} />
            </section>
          )}
          {p.scope && (
            <section aria-labelledby="scope-title" className="stack">
              <h2 className="h2" id="scope-title">Project Scope</h2>
              <Prose source={p.scope} />
            </section>
          )}
          {p.execution && (
            <section aria-labelledby="execution-title" className="stack">
              <h2 className="h2" id="execution-title">Engineering Execution</h2>
              <Prose source={p.execution} />
            </section>
          )}
        </div>
        <aside className="tg-card" aria-labelledby="info-title">
          <h2 className="h4" id="info-title">Project Information</h2>
          <dl className="info-list">
            {info.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {p.services.length > 0 && (
            <p className="small">
              Related service{p.services.length > 1 ? "s" : ""}:{" "}
              {p.services.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && ", "}
                  <Link href={`/services/${s.slug}`}>{s.title}</Link>
                </span>
              ))}
            </p>
          )}
        </aside>
      </section>
      {p.gallery.length > 0 && (
        <section className="section container" aria-labelledby="gallery-title">
          <SectionHeader eyebrow="Gallery" title="Project Gallery" id="gallery-title" />
          <ul className="gallery">
            {p.gallery.map((g, i) => (
              <li key={i}>
                <figure>
                  <Image src={g.image.src} alt={g.image.alt} width={g.image.width} height={g.image.height} sizes="(min-width: 768px) 50vw, 100vw" className="gallery__img" />
                  {(g.caption ?? g.image.caption) && <figcaption>{g.caption ?? g.image.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
      {related.length > 0 && (
        <section className="section container" aria-labelledby="related-title">
          <SectionHeader eyebrow="More work" title="Related Projects" id="related-title" />
          <div className="grid grid--3">
            {related.map((r) => (
              <ProjectCard key={r.slug} project={r} />
            ))}
          </div>
        </section>
      )}
      <CtaBand
        heading="Have a Similar Engineering Requirement?"
        body="Discuss a similar project with our technical team."
        cta={{ label: "Discuss Your Project", href: p.services[0] ? `/contact?service=${p.services[0].slug}` : "/contact" }}
      />
    </>
  );
}
