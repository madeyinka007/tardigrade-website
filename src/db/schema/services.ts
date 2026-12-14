import { sql } from "drizzle-orm";
import { check, integer, jsonb, pgTable, serial, smallint, text, pgView } from "drizzle-orm/pg-core";
import { publicationStatus } from "./enums";
import { media, timestamps } from "./media";
import type { CapabilityGroup, Faq, TitledText } from "./types";

// Spec 004: the seven services in the owner's order (data-model.md services.slug).
export const SERVICE_SLUGS = [
  "electrical-engineering",
  "mechanical-engineering",
  "hvac-solutions",
  "cctv-and-surveillance",
  "smart-home-automations",
  "renewable-energy",
  "maintenance-and-consultations",
] as const;

// data-model.md services.icon
export const SERVICE_ICONS = ["electrical", "mechanical", "hvac", "cctv", "smart-home", "renewable", "maintenance"] as const;

// data-model.md service_categories
export const serviceCategories = pgTable("service_categories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull().unique(),
  slug: text("slug").notNull().unique(),
  ...timestamps,
});

// data-model.md services
const servicesColumns = () => ({
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    categoryId: integer("category_id").notNull().unique().references(() => serviceCategories.id),
    title: text("title").notNull().unique(),
    shortDescription: text("short_description").notNull(),
    fullDescription: text("full_description").notNull(),
    // R in data-model.md; enforced by `content:validate --strict` (launch) rather than NOT NULL so
    // development can proceed before company photographs are supplied.
    featuredMediaId: integer("featured_media_id").references(() => media.id),
    capabilityGroups: jsonb("capability_groups").$type<CapabilityGroup[]>().notNull(),
    processSteps: jsonb("process_steps").$type<TitledText[]>(),
    faqs: jsonb("faqs").$type<Faq[]>(),
    sortOrder: smallint("sort_order").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: publicationStatus("status").notNull().default("draft"),
    ...timestamps,
    // Spec 004 (appended so the SELECT * view keeps its column order); required by content:validate.
    cardSummary: text("card_summary"),
    icon: text("icon"),
  });

export const services = pgTable(
  "services",
  servicesColumns(),
  (t) => [
    check("services_slug", sql`${t.slug} IN ('electrical-engineering','mechanical-engineering','hvac-solutions','cctv-and-surveillance','smart-home-automations','renewable-energy','maintenance-and-consultations')`),
    check("services_short_desc", sql`char_length(${t.shortDescription}) <= 220`),
    check("services_seo_title", sql`${t.seoTitle} IS NULL OR char_length(${t.seoTitle}) <= 60`),
    check("services_seo_desc", sql`${t.seoDescription} IS NULL OR char_length(${t.seoDescription}) <= 160`),
  ],
);

// Published-only view (drizzle/0001_roles_views.sql); tg_reader reads status-bearing content only here.
export const vPublishedServices = pgView("v_published_services", servicesColumns()).existing();
