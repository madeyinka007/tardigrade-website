import type { Route } from "next";
import Link from "next/link";
import type { ArticleCard as Card } from "@/db/queries/articles";
import { formatDate } from "@/lib/site";
import { Disc, Icon } from "../shared/Icon";
import { Media } from "../shared/Media";

type Variant = "listing" | "home";

/** Listing: date and reading time. Home (spec 008): date and, when recorded, "By {author}". */
function Meta({ a, variant = "listing" }: { a: Card; variant?: Variant }) {
  return (
    <div className="tg-meta">
      <span>
        <Icon name="calendar" />
        <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time>
      </span>
      {variant === "home" ? (
        a.authorName && (
          <span>
            <Icon name="user" />
            By {a.authorName}
          </span>
        )
      ) : (
        <span>
          <Icon name="clock" />
          {a.readingTime} min read
        </span>
      )}
    </div>
  );
}

export function ArticleCard({ a, headingLevel = 3, variant = "listing" }: { a: Card; headingLevel?: 2 | 3; variant?: Variant }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className={`tg-post article-card${variant === "home" ? " article-card--home" : ""}`}>
      <div className="tg-media-wrap">
        <Media image={a.image} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" light={!a.image} />
        <span className="tg-notch tg-notch--label">{a.category.title}</span>
      </div>
      <div className="tg-post__body">
        <Meta a={a} variant={variant} />
        <H className="tg-post__title">
          <Link className="card-link" href={`/blog/${a.slug}` as Route}>
            {a.title}
          </Link>
        </H>
        {variant === "listing" && <p className="small muted">{a.excerpt}</p>}
        <span className="tg-more" aria-hidden="true">
          Read More <Disc variant="tg-disc--sm" />
        </span>
      </div>
    </article>
  );
}

export function CategoryNav({ categories, current }: { categories: { slug: string; title: string }[]; current?: string }) {
  if (!categories.length) return null;
  return (
    <nav aria-label="Article categories" className="category-nav">
      <ul className="tg-tabs plain-list">
        <li>
          <Link className="tg-tab" href="/blog" aria-current={!current ? "page" : undefined}>
            All Articles
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link className="tg-tab" href={`/blog/category/${c.slug}` as Route} aria-current={current === c.slug ? "page" : undefined}>
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (n: number) => (n === 1 ? base : `${base}/page/${n}`) as Route;
  return (
    <nav aria-label="Pagination">
      <ul className="pagination">
        {page > 1 && (
          <li><Link href={href(page - 1)} rel="prev">Previous<span className="visually-hidden"> page</span></Link></li>
        )}
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            {n === page ? <span aria-current="page">{n}</span> : <Link href={href(n)}><span className="visually-hidden">Page </span>{n}</Link>}
          </li>
        ))}
        {page < pages && (
          <li><Link href={href(page + 1)} rel="next">Next<span className="visually-hidden"> page</span></Link></li>
        )}
      </ul>
    </nav>
  );
}

export function PostNav({ prev, next }: { prev?: { slug: string; title: string }; next?: { slug: string; title: string } }) {
  if (!prev && !next) return null;
  return (
    <nav className="tg-postnav" aria-label="More articles">
      {prev ? (
        <Link className="tg-postnav__item" href={`/blog/${prev.slug}` as Route} rel="prev">
          <span className="tg-disc tg-disc--outline tg-disc--lg"><Icon name="arrow-left" /></span>
          <span><small>Previous</small><strong>{prev.title}</strong></span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link className="tg-postnav__item" href={`/blog/${next.slug}` as Route} rel="next">
          <span><small>Next</small><strong>{next.title}</strong></span>
          <span className="tg-disc tg-disc--outline tg-disc--lg"><Icon name="arrow-right" /></span>
        </Link>
      )}
    </nav>
  );
}

/**
 * Article page sidebar: the design system's sidebar list of article categories (the article's own
 * category marked) and up to three recent articles with a thumbnail and date.
 */
export function ArticleSidebar({ categories, current, recent }: { categories: { slug: string; title: string }[]; current: string; recent: Card[] }) {
  return (
    <>
      {categories.length > 0 && (
        <nav className="tg-side" aria-labelledby="side-categories-title">
          <h2 className="tg-side__title" id="side-categories-title">
            Categories
          </h2>
          <ul className="service-side__list">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link className={`tg-side-item${c.slug === current ? " is-current" : ""}`} href={`/blog/category/${c.slug}` as Route}>
                  <span>{c.title}</span>
                  <Disc icon="arrow-right" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {recent.length > 0 && (
        <section className="tg-side recent-posts" aria-labelledby="recent-title">
          <h2 className="tg-side__title" id="recent-title">
            Recent Articles
          </h2>
          <ul className="recent-posts__list">
            {recent.map((r) => (
              <li key={r.slug} className="recent-post">
                <Media image={r.image} sizes="88px" light={!r.image} className="recent-post__img" />
                <div>
                  <time className="recent-post__date" dateTime={r.publishedAt.toISOString()}>
                    {formatDate(r.publishedAt)}
                  </time>
                  <h3 className="recent-post__title">
                    <Link className="card-link" href={`/blog/${r.slug}` as Route}>
                      {r.title}
                    </Link>
                  </h3>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
