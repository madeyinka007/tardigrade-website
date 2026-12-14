import type { Route } from "next";
import Link from "next/link";
import { Disc } from "./Icon";

type Props = { heading: string; body?: string; cta: { label: string; href: string }; secondary?: { label: string; href: string }; id?: string };

/** Night band holding the view's one solid (brand) call to action. */
export function CtaBand({ heading, body, cta, secondary, id = "cta" }: Props) {
  return (
    <section className="section container" aria-labelledby={`${id}-title`}>
      <div className="tg-band tg-on-night cta-band">
        <div className="tg-head">
          <h2 className="tg-head__title" id={`${id}-title`}>
            {heading}
          </h2>
          {body && <p className="tg-head__lead">{body}</p>}
        </div>
        <div className="cta-band__actions">
          <Link className="tg-btn tg-btn--solid" href={cta.href as Route}>
            {cta.label} <Disc />
          </Link>
          {secondary && (
            <Link className="tg-btn tg-btn--on-night" href={secondary.href as Route}>
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
