import { formatAddress, type Company } from "@/db/queries/shared";
import { telHref } from "@/lib/site";
import { Icon } from "../shared/Icon";

/** Verified contact details (FR-018) with tel:/mailto: links. */
export function ContactDetails({ c }: { c: Company }) {
  return (
    <div className="tg-card stack" aria-labelledby="details-title">
      <h2 className="h3" id="details-title">Contact Information</h2>
      <ul className="contact-list">
        <li><Icon name="user" /><span><strong>{c.name}</strong></span></li>
        <li><Icon name="map-pin" /><address className="plain-address">{formatAddress(c)}</address></li>
        <li>
          <Icon name="phone" />
          <span className="stack-tight">
            {c.phones.map((p) => (
              <a key={p} href={telHref(p)}>{p}</a>
            ))}
          </span>
        </li>
        <li><Icon name="mail" /><a href={`mailto:${c.email}`}>{c.email}</a></li>
        {c.technicalContactName && (
          <li><Icon name="check-circle" /><span>Technical contact: {c.technicalContactName}{c.technicalContactRole ? `, ${c.technicalContactRole}` : ""}</span></li>
        )}
      </ul>
    </div>
  );
}
