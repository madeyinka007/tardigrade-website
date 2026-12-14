import { sql } from "drizzle-orm";
import { boolean, check, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { mediaSource } from "./enums";

export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

// data-model.md media
export const media = pgTable(
  "media",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull().unique(),
    storageKey: text("storage_key").notNull(),
    alt: text("alt").notNull(),
    decorative: boolean("decorative").notNull().default(false),
    caption: text("caption"),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    source: mediaSource("source").notNull(),
    ...timestamps,
  },
  (t) => [check("media_alt_required", sql`${t.alt} <> '' OR ${t.decorative}`)],
);
