import type { CapabilityGroup, Faq, TitledText } from "@/db/schema";

/** Company-wide engagement process from the brief (notes.md Page 03 Section 3); used when a service has none. */
export const DEFAULT_PROCESS: TitledText[] = [
  { title: "Consultation and Requirements Assessment", description: "We discuss your objectives, review the site and agree the technical requirements." },
  { title: "Technical Planning and Engineering Design", description: "We plan the works and prepare the engineering design and scope." },
  { title: "Project Preparation and Installation", description: "We prepare materials and the site, then install the systems." },
  { title: "Testing, Inspection and Commissioning", description: "We test, inspect and commission the installation before handover." },
  { title: "Handover and Ongoing Technical Support", description: "We hand over the completed works and provide continuing technical support." },
];

export function CapabilityGroups({ groups, headingLevel = 3 }: { groups: CapabilityGroup[]; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <div className="capabilities">
      {groups.map((g, i) => (
        <div className="tg-card" key={g.heading ?? i}>
          {g.heading && <H>{g.heading}</H>}
          <ul className="tg-checklist">
            {g.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ProcessSteps({ steps }: { steps: TitledText[] }) {
  return (
    <ol className="numbered grid grid--3">
      {steps.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.description}</p>
        </li>
      ))}
    </ol>
  );
}

/** Design-system FAQ on native details/summary (keyboard and no-JS friendly). */
export function FaqList({ faqs, title }: { faqs: Faq[]; title: string }) {
  return (
    <div className="tg-faq">
      <span className="tg-eyebrow tg-eyebrow--on-night">FAQ</span>
      <h2 className="h2 faq-title">
        {title}
      </h2>
      {faqs.map((f, i) => (
        <details key={f.question}>
          <summary className="tg-faq__q">
            {String(i + 1).padStart(2, "0")}. {f.question} <span className="tg-i tg-i--chevron-down" aria-hidden="true" />
          </summary>
          <p className="tg-faq__a">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
