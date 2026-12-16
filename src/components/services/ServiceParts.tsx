import type { CapabilityGroup } from "@/db/schema";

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
