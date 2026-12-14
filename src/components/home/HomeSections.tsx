import Image from "next/image";
import Link from "next/link";
import type { ProjectCard as Card } from "@/db/queries/projects";
import type { MediaInfo } from "@/db/queries/shared";
import type { TitledText } from "@/db/schema";
import { ProjectCard } from "../projects/ProjectCard";
import { Disc } from "../shared/Icon";
import { Media } from "../shared/Media";
import { Prose } from "../shared/Prose";
import { SectionHeader } from "../shared/SectionHeader";

export function IntroSplit({ heading, body, image }: { heading: string; body: string; image?: MediaInfo }) {
  return (
    <section className="section container split" aria-labelledby="intro-title">
      <Media image={image} sizes="(min-width: 1024px) 50vw, 100vw" />
      <div className="stack">
        <SectionHeader eyebrow="About us" title={heading} id="intro-title" />
        <Prose source={body} className="muted" />
        <Link className="tg-btn" href="/about">
          Discover Our Company <Disc />
        </Link>
      </div>
    </section>
  );
}

export function WhyChoose({ items, title = "A Dependable Engineering Partner" }: { items: TitledText[]; title?: string }) {
  return (
    <section className="section container" aria-labelledby="why-title">
      <SectionHeader eyebrow="Why choose Tardigrade" title={title} id="why-title" />
      <ol className="numbered grid grid--3">
        {items.map((w) => (
          <li key={w.title}>
            <h3>{w.title}</h3>
            <p>{w.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FeaturedProjects({ projects }: { projects: Card[] }) {
  if (!projects.length) return null;
  return (
    <section className="section container" aria-labelledby="featured-title">
      <SectionHeader
        eyebrow="Our projects"
        title="Engineering Experience in Action"
        id="featured-title"
        lead="Our project experience spans commercial facilities, hospitality establishments, corporate offices, and industrial environments. Explore selected projects that demonstrate our technical capabilities and commitment to quality execution."
      />
      <div className="grid grid--3">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
      <p className="section-action">
        <Link className="tg-btn" href="/projects">
          Explore Our Projects <Disc />
        </Link>
      </p>
    </section>
  );
}

/** Hidden entirely when no client name is approved (FR-032). */
export function Clients({ clients }: { clients: { name: string; logo?: MediaInfo }[] }) {
  if (!clients.length) return null;
  return (
    <section className="section container" aria-labelledby="clients-title">
      <SectionHeader
        eyebrow="Our clients"
        title="Trusted Across Different Industries"
        id="clients-title"
        lead="We have provided engineering services to organisations across hospitality, manufacturing, commercial, and institutional sectors."
      />
      <ul className="client-list">
        {clients.map((c) => (
          <li key={c.name}>{c.logo ? <Image src={c.logo.src} alt={c.name} width={c.logo.width} height={c.logo.height} sizes="200px" /> : c.name}</li>
        ))}
      </ul>
    </section>
  );
}

export function QualitySafety({ heading, body }: { heading: string; body: string }) {
  return (
    <section className="section container" aria-labelledby="quality-title">
      <div className="tg-card split">
        <SectionHeader eyebrow="Quality, health and safety" title={heading} id="quality-title" />
        <div className="stack">
          <p className="lead">{body}</p>
          <Link className="tg-btn" href="/about#standards">
            Learn About Our Standards <Disc />
          </Link>
        </div>
      </div>
    </section>
  );
}
