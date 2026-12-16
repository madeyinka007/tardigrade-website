import type { Route } from "next";
import Link from "next/link";
import type { Company } from "@/db/queries/shared";
import { telHref } from "@/lib/site";
import { Disc, Icon } from "../shared/Icon";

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
      <section className="tg-card service-help" aria-labelledby="help-title">
        <h2 className="tg-side__title" id="help-title">
          Need Help?
        </h2>
        <p>Talk to our technical team about your {current.title} requirements.</p>
        <ul className="service-help__contacts">
          {company.phones.map((p) => (
            <li key={p}>
              <a className="tg-phone" href={telHref(p)}>
                <Icon name="phone" />
                {p}
              </a>
            </li>
          ))}
          <li>
            <a className="tg-phone" href={`mailto:${company.email}`}>
              <Icon name="mail" />
              {company.email}
            </a>
          </li>
        </ul>
        <Link className="tg-btn tg-btn--solid" href={`/contact?service=${current.slug}` as Route}>
          Request a Consultation
        </Link>
      </section>
    </>
  );
}
