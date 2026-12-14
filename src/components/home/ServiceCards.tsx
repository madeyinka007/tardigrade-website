import Link from "next/link";
import type { MediaInfo } from "@/db/queries/shared";
import { Disc } from "../shared/Icon";
import { Media } from "../shared/Media";

type Service = { slug: string; title: string; shortDescription: string; image?: MediaInfo };

/** Services page cards, one per published service (seven since spec 004): description, image, "Learn More". */
export function ServiceCards({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="grid grid--3 plain-list">
      {services.map((s, i) => (
        <li key={s.slug} className="tg-service">
          <Media image={s.image} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" light={!s.image} />
          <div className="tg-service__head">
            <span className="tg-service__icon" aria-hidden="true">
              <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
            </span>
            <H className="tg-service__title">
              <Link className="card-link" href={`/services/${s.slug}`}>
                {s.title}
              </Link>
            </H>
          </div>
          <p className="tg-service__text">{s.shortDescription}</p>
          <span className="tg-more service-more" aria-hidden="true">
            Learn More <Disc variant="tg-disc--sm" />
          </span>
        </li>
      ))}
    </ul>
  );
}
