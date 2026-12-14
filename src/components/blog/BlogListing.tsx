import Link from "next/link";
import { listArticles, populatedArticleCategories } from "@/db/queries/articles";
import { CtaBand } from "../shared/CtaBand";
import { EmptyState } from "../shared/EmptyState";
import { PageHero } from "../shared/PageHero";
import { ArticleCard, CategoryNav, FeaturedArticle, Pagination } from "./BlogParts";

export async function BlogListing({ page, category }: { page: number; category?: { slug: string; title: string } }) {
  const [{ items, pages, featured }, categories] = await Promise.all([listArticles(page, category?.slug), populatedArticleCategories()]);
  const base = category ? `/blog/category/${category.slug}` : "/blog";
  const crumbs = [{ name: "Blog", path: "/blog" }, ...(category ? [{ name: category.title, path: base }] : []), ...(page > 1 ? [{ name: `Page ${page}`, path: `${base}/page/${page}` }] : [])];
  const empty = !items.length && !featured;
  return (
    <>
      <PageHero
        title={category ? category.title : "Engineering Insights and Perspectives"}
        lead="Explore practical insights, technical perspectives, industry developments, and company updates across HVAC, mechanical engineering, electrical infrastructure, and sustainable energy solutions."
        crumbs={crumbs}
      />
      <section className="section container" aria-label="Articles">
        {empty ? (
          <EmptyState title="Articles are on their way">
            <p>We are preparing our first engineering articles. In the meantime, explore our <Link href="/services">services</Link> or <Link href="/contact">contact our team</Link>.</p>
          </EmptyState>
        ) : (
          <div className="stack">
            {page === 1 && featured && <FeaturedArticle a={featured} />}
            <CategoryNav categories={categories} current={category?.slug} />
            <div className="grid grid--3">
              {items.map((a) => (
                <ArticleCard key={a.slug} a={a} headingLevel={2} />
              ))}
            </div>
            <Pagination page={page} pages={pages} base={base} />
          </div>
        )}
      </section>
      <CtaBand
        heading="Need Professional Engineering Support?"
        body="Explore our engineering services or speak to our team about your project."
        cta={{ label: "Contact Our Team", href: "/contact" }}
        secondary={{ label: "Explore Our Services", href: "/services" }}
      />
    </>
  );
}
