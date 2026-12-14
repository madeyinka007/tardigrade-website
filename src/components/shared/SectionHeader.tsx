import type { ReactNode } from "react";

type Props = { eyebrow?: string; title: string; lead?: ReactNode; center?: boolean; as?: "h1" | "h2"; id?: string; onNight?: boolean };

export function SectionHeader({ eyebrow, title, lead, center, as: H = "h2", id, onNight }: Props) {
  return (
    <div className={`tg-head ${center ? "tg-head--center" : ""}`.trim()}>
      {eyebrow && <span className={`tg-eyebrow ${onNight ? "tg-eyebrow--on-night" : ""}`.trim()}>{eyebrow}</span>}
      <H className="tg-head__title" id={id}>
        {title}
      </H>
      {lead && <div className="tg-head__lead">{lead}</div>}
    </div>
  );
}
