import Link from "next/link";
import type { MediaInfo } from "@/db/queries/shared";
import type { TitledText } from "@/db/schema";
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
