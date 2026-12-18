import type { Route } from "next";
import Link from "next/link";
import type { Company } from "@/db/queries/shared";
import { telHref } from "@/lib/site";
import { Icon } from "./Icon";

/**
 * "Need Help?" contact box for detail-page sidebars (spec 010, proposal P27): the company's phones and
 * email as tel:/mailto: links and a "Request a Consultation" button.
 */
export function HelpBox({ text, href, company }: { text: string; href: string; company: Pick<Company, "phones" | "email"> }) {
  return (
    <section className="tg-card service-help" aria-labelledby="help-title">
      <h2 className="tg-side__title" id="help-title">
        Need Help?
      </h2>
      <p>{text}</p>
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
      <Link className="tg-btn tg-btn--solid" href={href as Route}>
        Request a Consultation
      </Link>
    </section>
  );
}
