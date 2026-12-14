import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="tg-card empty-state" role="status">
      <h2 className="h4">{title}</h2>
      <div className="body">{children}</div>
    </div>
  );
}
