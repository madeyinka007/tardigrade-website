import { breadcrumbLd } from "@/lib/seo/jsonld";
import { JsonLd } from "./JsonLd";

export type Crumb = { name: string; path: string };

/** "Home - Page" breadcrumb (tg-crumbs) with matching BreadcrumbList JSON-LD (FR-004). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav className="tg-crumbs" aria-label="Breadcrumb" data-testid="breadcrumbs">
        <ol className="crumbs-list">
          {all.map((c, i) => (
            <li key={c.path}>{i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <a href={c.path}>{c.name}</a>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(all)} />
    </>
  );
}
