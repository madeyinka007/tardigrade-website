import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { releaseStatus } from "./enums";

// data-model.md content_releases (FR-029a traceability)
export const contentReleases = pgTable("content_releases", {
  id: serial("id").primaryKey(),
  gitSha: text("git_sha").notNull().unique(),
  author: text("author").notNull(),
  prNumber: integer("pr_number"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: releaseStatus("status").notNull().default("syncing"),
  summary: jsonb("summary").$type<Record<string, { upserted: number; deleted: number }>>(),
});
