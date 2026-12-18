import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard, ArticleSidebar, PostNav } from "@/components/blog/BlogParts";
import { JsonLd } from "@/components/layout/JsonLd";
import { CtaBand } from "@/components/shared/CtaBand";
import { HelpBox } from "@/components/shared/HelpBox";
import { Icon } from "@/components/shared/Icon";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { allArticleSlugs, getArticle, latestArticles, populatedArticleCategories } from "@/db/queries/articles";
import { getCompanyInfo } from "@/db/queries/shared";
import { articleLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await allArticleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return buildMetadata({ title: a.seoTitle ?? a.title, description: a.seoDescription ?? a.excerpt, path: `/blog/${a.slug}`, image: a.image?.src, type: "article" });
}

/**
 * Article page (redesigned 2026-12-18 to match the service pages): banner with the article photo,
 * category, title and meta; then the body beside a sidebar (categories, recent articles, help box);
 * then related articles and the CTA.
 */
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const [categories, latest, company] = await Promise.all([populatedArticleCategories(), latestArticles(4), getCompanyInfo()]);
  const recent = latest.filter((r) => r.slug !== a.slug).slice(0, 3);
  const enquiry = a.service ? `/contact?service=${a.service.slug}` : "/contact";
  return (
    <>
      <PageHero title={a.title} image={a.image} crumbs={[{ name: "Blog", path: "/blog" }, { name: a.title, path: `/blog/${a.slug}` }]} variant="article"
        titleId="article-title"
        eyebrow={<span className="tg-pretitle article-hero__category">{a.category.title}</span>}
      >
        <div className="tg-meta article-hero__meta">
          <span><Icon name="calendar" /><time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time></span>
          {a.authorName && <span><Icon name="user" />By {a.authorName}{a.authorRole ? `, ${a.authorRole}` : ""}</span>}
          <span><Icon name="clock" />{a.readingTime} min read</span>
        </div>
      </PageHero>
      <JsonLd data={articleLd({ ...a, image: a.image?.src })} />
      <div className="section container detail-layout service-layout article-layout">
        <article className="article-main" aria-labelledby="article-title">
          <p className="article-intro">{a.excerpt}</p>
          <Prose source={a.body} />
          <PostNav prev={a.prev} next={a.next} />
        </article>
        <aside className="service-aside">
          <ArticleSidebar categories={categories} current={a.category.slug} recent={recent} />
          <HelpBox
            text={a.service ? `Talk to our technical team about your ${a.service.title} requirements.` : "Talk to our technical team about your engineering requirements."}
            href={enquiry}
            company={company}
          />
        </aside>
      </div>
      {a.related.length > 0 && (
        <section className="section container" aria-labelledby="related-title">
          <SectionHeader eyebrow="Keep reading" title="Related Articles" id="related-title" />
          <div className="grid grid--3">
            {a.related.map((r) => (
              <ArticleCard key={r.slug} a={r} />
            ))}
          </div>
        </section>
      )}
      <CtaBand
        heading="Need Professional Engineering Support?"
        body={a.service ? `Learn how our ${a.service.title} team can help, or contact us about your project.` : "Contact our team to discuss your engineering requirements."}
        cta={a.service ? { label: "Discuss Your Project", href: enquiry } : { label: "Contact Our Team", href: "/contact" }}
        secondary={a.service ? { label: `Explore ${a.service.title}`, href: `/services/${a.service.slug}` } : { label: "Explore Our Services", href: "/services" }}
      />
    </>
  );
}
