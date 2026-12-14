import { sql } from "drizzle-orm";
import { boolean, check, date, integer, pgTable, primaryKey, serial, smallint, text, pgView } from "drizzle-orm/pg-core";
import { publicationStatus } from "./enums";
import { media, timestamps } from "./media";
import { serviceCategories } from "./services";

// data-model.md clients
export const clients = pgTable(
  "clients",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    logoMediaId: integer("logo_media_id").references(() => media.id),
    nameApproved: boolean("name_approved").notNull().default(false),
    logoApproved: boolean("logo_approved").notNull().default(false),
    approvalNote: text("approval_note"),
    ...timestamps,
  },
  (t) => [check("clients_logo_needs_name", sql`NOT ${t.logoApproved} OR ${t.nameApproved}`)],
);

// data-model.md projects
const projectsColumns = () => ({
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    clientId: integer("client_id").references(() => clients.id),
    facilityName: text("facility_name"),
    location: text("location").notNull(),
    projectType: text("project_type"),
    summary: text("summary").notNull(),
    overview: text("overview"),
    scope: text("scope"),
    execution: text("execution"),
    featuredMediaId: integer("featured_media_id").references(() => media.id),
    completionDate: date("completion_date"),
    completionDateVerified: boolean("completion_date_verified").notNull().default(false),
    featuredOnHome: boolean("featured_on_home").notNull().default(false),
    sourceNote: text("source_note"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: publicationStatus("status").notNull().default("draft"),
    ...timestamps,
  });

export const projects = pgTable(
  "projects",
  projectsColumns(),
  (t) => [
    check("projects_completion_verified", sql`${t.completionDate} IS NULL OR ${t.completionDateVerified}`),
    check("projects_summary", sql`char_length(${t.summary}) <= 240`),
  ],
);

// data-model.md project_categories (m:n)
export const projectCategories = pgTable(
  "project_categories",
  {
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    categoryId: integer("category_id").notNull().references(() => serviceCategories.id),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.categoryId] })],
);

// data-model.md project_gallery
export const projectGallery = pgTable(
  "project_gallery",
  {
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    mediaId: integer("media_id").notNull().references(() => media.id),
    position: smallint("position").notNull(),
    caption: text("caption"),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.position] })],
);

// Published-only view (drizzle/0001_roles_views.sql); tg_reader reads status-bearing content only here.
export const vPublishedProjects = pgView("v_published_projects", projectsColumns()).existing();
