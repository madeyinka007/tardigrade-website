import type { MediaInfo } from "@/db/queries/shared";
import { Breadcrumbs, type Crumb } from "../layout/Breadcrumbs";
import { Media } from "./Media";

type Props = { title: string; crumbs: Crumb[]; lead?: string; image?: MediaInfo; children?: React.ReactNode };

/** Inner-page hero (design system PageHero) with h1 and breadcrumb. */
export function PageHero({ title, crumbs, lead, image, children }: Props) {
  return (
    <div className="container hero-wrap">
      <header className="tg-hero page-hero">
        {image && <Media image={image} sizes="100vw" fill priority className="page-hero__img" />}
        <div className="tg-hero__inner">
          <h1 className="tg-hero__title">{title}</h1>
          {lead && <p className="page-hero__lead">{lead}</p>}
          <Breadcrumbs items={crumbs} />
          {children}
        </div>
      </header>
    </div>
  );
}
