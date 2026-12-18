import type { MediaInfo } from "@/db/queries/shared";
import { Breadcrumbs, type Crumb } from "../layout/Breadcrumbs";
import { Media } from "./Media";

type Props = { title: string; crumbs: Crumb[]; lead?: string; image?: MediaInfo; children?: React.ReactNode; eyebrow?: React.ReactNode; titleId?: string; variant?: "article" };

/** Inner-page hero (design system PageHero): optional eyebrow, h1, lead, extra content (e.g. article meta), breadcrumb. */
export function PageHero({ title, crumbs, lead, image, children, eyebrow, titleId, variant }: Props) {
  return (
    <div className="container hero-wrap">
      <header className={`tg-hero page-hero${variant ? ` page-hero--${variant}` : ""}`}>
        {image && <Media image={image} sizes="100vw" fill priority className="page-hero__img" />}
        <div className="tg-hero__inner">
          {eyebrow}
          <h1 className="tg-hero__title" id={titleId}>
            {title}
          </h1>
          {lead && <p className="page-hero__lead">{lead}</p>}
          {children}
          <Breadcrumbs items={crumbs} />
        </div>
      </header>
    </div>
  );
}
