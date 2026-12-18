import type { Route } from "next";
import Link from "next/link";
import type { Company } from "@/db/queries/shared";
import { HelpBox } from "../shared/HelpBox";
import { Disc } from "../shared/Icon";

type Item = { slug: string; title: string };

/**
 * Service page sidebar (spec 010, contracts/service-detail-page.md): the design system's sidebar list
 * of every published service with the current one marked, then a "Need Help?" contact box.
 */
export function ServiceSidebar({ services, current, company }: { services: Item[]; current: Item; company: Pick<Company, "phones" | "email"> }) {
  return (
    <>
      <nav className="tg-side" aria-labelledby="side-services-title">
        <h2 className="tg-side__title" id="side-services-title">
          All Services
        </h2>
        <ul className="service-side__list">
          {services.map((s) => (
            <li key={s.slug}>
              <Link className="tg-side-item" href={`/services/${s.slug}` as Route} aria-current={s.slug === current.slug ? "page" : undefined}>
                <span>{s.title}</span>
                <Disc icon="arrow-right" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <HelpBox text={`Talk to our technical team about your ${current.title} requirements.`} href={`/contact?service=${current.slug}`} company={company} />
    </>
  );
}
