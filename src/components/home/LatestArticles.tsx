import type { ArticleCard as Card } from "@/db/queries/articles";
import { ArticleCard } from "../blog/BlogParts";

/**
 * Home "Latest Articles" (spec 008, contracts/latest-articles-section.md): the three newest
 * published articles as the blog's tg-post cards in their "home" form. Hidden when none are
 * published (only approved, published articles reach this list).
 */
export function LatestArticles({ articles }: { articles: Card[] }) {
  if (!articles.length) return null;
  return (
    <section className="section container latest-articles" id="latest-articles" aria-labelledby="latest-articles-title">
      <div className="tg-head tg-head--center">
        <span className="tg-pretitle tg-pretitle--light">Latest Articles</span>
        <h2 className="tg-head__title" id="latest-articles-title">
          Read Our Latest News
        </h2>
      </div>
      <ul className="latest-articles__list plain-list" data-count={articles.length}>
        {articles.map((a) => (
          <li key={a.slug}>
            <ArticleCard a={a} variant="home" />
          </li>
        ))}
      </ul>
    </section>
  );
}
