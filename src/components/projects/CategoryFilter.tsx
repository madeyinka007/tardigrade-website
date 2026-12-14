import type { Route } from "next";
import Link from "next/link";

/** Filter pills as links (research.md G6): only populated categories (FR-012). */
export function CategoryFilter({ categories, current }: { categories: { slug: string; title: string }[]; current?: string }) {
  return (
    <nav aria-label="Filter projects by service category" className="filter-tabs">
      <ul className="tg-tabs plain-list">
        <li>
          <Link className="tg-tab" href="/projects" aria-current={!current ? "page" : undefined}>
            All Projects
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link className="tg-tab" href={`/projects/category/${c.slug}` as Route} aria-current={current === c.slug ? "page" : undefined}>
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
