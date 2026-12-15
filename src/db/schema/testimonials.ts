import { sql } from "drizzle-orm";
import { boolean, check, date, integer, pgTable, serial, smallint, text } from "drizzle-orm/pg-core";
import { media, timestamps } from "./media";
import { clients } from "./projects";

// Spec 007 data-model.md Testimonial. No status column: a row is shown when present (samples only
// before launch, research.md R5), so tg_reader reads the table directly, like clients.
export const testimonials = pgTable(
  "testimonials",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    quote: text("quote").notNull(),
    personName: text("person_name").notNull(),
    personRole: text("person_role").notNull(),
    clientId: integer("client_id").references(() => clients.id),
    photoMediaId: integer("photo_media_id").references(() => media.id),
    photoApproved: boolean("photo_approved").notNull().default(false),
    rating: smallint("rating").notNull(),
    sample: boolean("sample").notNull().default(false),
    approvedBy: text("approved_by"),
    approvedAt: date("approved_at"),
    sortOrder: integer("sort_order").notNull(),
    ...timestamps,
  },
  (t) => [
    check("testimonials_rating", sql`${t.rating} = 5`),
    check("testimonials_quote_len", sql`char_length(${t.quote}) <= 220`),
    check("testimonials_approved", sql`${t.sample} OR (${t.approvedBy} IS NOT NULL AND ${t.approvedAt} IS NOT NULL)`),
    check("testimonials_photo_approved", sql`NOT ${t.photoApproved} OR ${t.photoMediaId} IS NOT NULL`),
    check("testimonials_sample_refs", sql`NOT ${t.sample} OR (${t.clientId} IS NULL AND ${t.photoMediaId} IS NULL)`),
    check("testimonials_sample_unapproved", sql`NOT ${t.sample} OR (${t.approvedBy} IS NULL AND ${t.approvedAt} IS NULL)`),
  ],
);
