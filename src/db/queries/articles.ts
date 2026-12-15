import "server-only";
import { and, asc, count, desc, eq, getViewSelectedFields, gt, lt, ne } from "drizzle-orm";
import { cache } from "react";
import { readerDb } from "../client";
import { articleCategories, articleRelated, vPublishedArticles, vPublishedServices } from "../schema";
import { getMedia, type MediaInfo } from "./shared";

export const PAGE_SIZE = 9;
const a = vPublishedArticles;

export type ArticleCard = {
  slug: string;
  title: string;
  excerpt: string;
  category: { slug: string; title: string };
  publishedAt: Date;
  readingTime: number;
  image?: MediaInfo;
  authorName?: string;
};

type Row = { article: typeof a.$inferSelect; catSlug: string; catTitle: string };

const base = () =>
  readerDb()
    .select({ article: getViewSelectedFields(a), catSlug: articleCategories.slug, catTitle: articleCategories.title })
    .from(a)
    .innerJoin(articleCategories, eq(articleCategories.id, a.categoryId));

async function toCard(r: Row): Promise<ArticleCard> {
  return {
    slug: r.article.slug,
    title: r.article.title,
    excerpt: r.article.excerpt,
    category: { slug: r.catSlug, title: r.catTitle },
    publishedAt: r.article.publishedAt!,
    readingTime: r.article.readingTimeMinutes,
    image: await getMedia(r.article.featuredMediaId),
    authorName: r.article.authorName ?? undefined,
  };
}

/** Newest featured article (data-model.md articles.featured), else undefined. */
export const featuredArticle = cache(async () => {
  const [row] = await base().where(eq(a.featured, true)).orderBy(desc(a.publishedAt)).limit(1);
  return row ? toCard(row) : undefined;
});

/**
 * The newest published articles for the home page (spec 008 research.md R2): ordered by
 * data-model.md Article.publishedAt desc, then id; the featured article is not excluded.
 */
export const latestArticles = cache(async (limit = 3) => {
  const rows = await base().orderBy(desc(a.publishedAt), desc(a.id)).limit(limit);
  return Promise.all(rows.map(toCard));
});

export const listArticles = cache(async (page: number, categorySlug?: string) => {
  const featured = categorySlug ? undefined : await featuredArticle();
  const conds = [
    categorySlug ? eq(articleCategories.slug, categorySlug) : undefined,
    featured ? ne(a.slug, featured.slug) : undefined,
  ].filter(Boolean);
  const where = conds.length ? and(...conds) : undefined;
  const rows = await base().where(where).orderBy(desc(a.publishedAt), desc(a.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);
  const [{ total } = { total: 0 }] = await readerDb()
    .select({ total: count() })
    .from(a)
    .innerJoin(articleCategories, eq(articleCategories.id, a.categoryId))
    .where(where);
  return { items: await Promise.all(rows.map(toCard)), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), featured };
});

export const populatedArticleCategories = cache(async () =>
  readerDb()
    .selectDistinct({ id: articleCategories.id, slug: articleCategories.slug, title: articleCategories.title })
    .from(a)
    .innerJoin(articleCategories, eq(articleCategories.id, a.categoryId))
    .orderBy(articleCategories.id),
);

export const getArticle = cache(async (slug: string) => {
  const [row] = await base().where(eq(a.slug, slug)).limit(1);
  if (!row) return undefined;
  const r = row.article;
  const card = await toCard(row);
  const [prev] = await readerDb().select({ slug: a.slug, title: a.title }).from(a).where(lt(a.publishedAt, r.publishedAt!)).orderBy(desc(a.publishedAt)).limit(1);
  const [next] = await readerDb().select({ slug: a.slug, title: a.title }).from(a).where(gt(a.publishedAt, r.publishedAt!)).orderBy(asc(a.publishedAt)).limit(1);
  // Related: explicit (article_related) first, then same category, newest; max 3.
  const explicit = await readerDb()
    .select({ slug: a.slug })
    .from(articleRelated)
    .innerJoin(a, eq(a.id, articleRelated.relatedId))
    .where(eq(articleRelated.articleId, r.id))
    .orderBy(articleRelated.position);
  const sameCat = await base().where(and(eq(a.categoryId, r.categoryId), ne(a.id, r.id))).orderBy(desc(a.publishedAt)).limit(3);
  const relatedSlugs = [...new Set([...explicit.map((e) => e.slug), ...sameCat.map((s) => s.article.slug)])].slice(0, 3);
  const related = (await Promise.all(relatedSlugs.map(async (s2) => {
    const [x] = await base().where(eq(a.slug, s2)).limit(1);
    return x ? toCard(x) : undefined;
  }))).filter(Boolean) as ArticleCard[];
  const [service] = r.relatedServiceId
    ? await readerDb().select({ slug: vPublishedServices.slug, title: vPublishedServices.title }).from(vPublishedServices).where(eq(vPublishedServices.id, r.relatedServiceId))
    : [];
  return {
    ...card,
    body: r.body,
    authorRole: r.authorRole ?? undefined,
    seoTitle: r.seoTitle ?? undefined,
    seoDescription: r.seoDescription ?? undefined,
    updatedAt: r.updatedAt,
    prev,
    next,
    related,
    service,
  };
});

export const allArticleSlugs = cache(async () => (await readerDb().select({ slug: a.slug }).from(a)).map((r) => r.slug));
