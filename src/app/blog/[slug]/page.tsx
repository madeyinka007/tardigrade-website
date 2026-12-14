import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard, PostNav } from "@/components/blog/BlogParts";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/layout/JsonLd";
import { CtaBand } from "@/components/shared/CtaBand";
import { Icon } from "@/components/shared/Icon";
import { Media } from "@/components/shared/Media";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { allArticleSlugs, getArticle } from "@/db/queries/articles";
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

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <>
      <article className="section container stack" aria-labelledby="article-title">
        <header className="article-header">
          <Breadcrumbs items={[{ name: "Blog", path: "/blog" }, { name: a.title, path: `/blog/${a.slug}` }]} />
          <span className="tg-eyebrow">{a.category.title}</span>
          <h1 id="article-title">{a.title}</h1>
          <p className="lead">{a.excerpt}</p>
          <div className="tg-meta">
            <span><Icon name="calendar" /><time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time></span>
            {a.authorName && <span><Icon name="user" />By {a.authorName}{a.authorRole ? `, ${a.authorRole}` : ""}</span>}
            <span><Icon name="clock" />{a.readingTime} min read</span>
          </div>
        </header>
        <Media image={a.image} sizes="(min-width: 1440px) 1440px, 100vw" priority light={!a.image} />
        <Prose source={a.body} />
        <PostNav prev={a.prev} next={a.next} />
      </article>
      <JsonLd data={articleLd({ ...a, image: a.image?.src })} />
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
        cta={a.service ? { label: "Discuss Your Project", href: `/contact?service=${a.service.slug}` } : { label: "Contact Our Team", href: "/contact" }}
        secondary={a.service ? { label: `Explore ${a.service.title}`, href: `/services/${a.service.slug}` } : { label: "Explore Our Services", href: "/services" }}
      />
    </>
  );
}
