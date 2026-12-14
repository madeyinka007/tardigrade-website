import { sql } from "drizzle-orm";
import { boolean, check, date, integer, pgTable, primaryKey, serial, smallint, text, timestamp, pgView } from "drizzle-orm/pg-core";
import { publicationStatus } from "./enums";
import { media, timestamps } from "./media";
import { services } from "./services";

// data-model.md article_categories
export const articleCategories = pgTable("article_categories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull().unique(),
  slug: text("slug").notNull().unique(),
  ...timestamps,
});

// data-model.md articles
const articlesColumns = () => ({
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: integer("category_id").notNull().references(() => articleCategories.id),
    authorName: text("author_name"),
    authorRole: text("author_role"),
    excerpt: text("excerpt").notNull(),
    body: text("body").notNull(),
    featuredMediaId: integer("featured_media_id").references(() => media.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    readingTimeMinutes: smallint("reading_time_minutes").notNull(),
    featured: boolean("featured").notNull().default(false),
    relatedServiceId: integer("related_service_id").references(() => services.id),
    approvedBy: text("approved_by"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: publicationStatus("status").notNull().default("draft"),
    ...timestamps,
  });

export const articles = pgTable(
  "articles",
  articlesColumns(),
  (t) => [
    check("articles_approved", sql`${t.status} <> 'published' OR ${t.approvedBy} IS NOT NULL`),
    check("articles_published_at", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
    check("articles_excerpt", sql`char_length(${t.excerpt}) <= 200`),
  ],
);

// data-model.md article_related
export const articleRelated = pgTable(
  "article_related",
  {
    articleId: integer("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
    relatedId: integer("related_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.relatedId] }), check("article_related_max", sql`${t.position} BETWEEN 1 AND 3`)],
);

// data-model.md pages
const pagesColumns = () => ({
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  lastUpdated: date("last_updated").notNull(),
  status: publicationStatus("status").notNull().default("draft"),
  ...timestamps,
});

export const pages = pgTable("pages", pagesColumns());

// Published-only view (drizzle/0001_roles_views.sql); tg_reader reads status-bearing content only here.
export const vPublishedArticles = pgView("v_published_articles", articlesColumns()).existing();

// Published-only view (drizzle/0001_roles_views.sql); tg_reader reads status-bearing content only here.
export const vPublishedPages = pgView("v_published_pages", pagesColumns()).existing();
