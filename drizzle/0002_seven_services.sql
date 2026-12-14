-- Spec 004: seven-service catalogue (specs/004-home-services-carousel/data-model.md "Migration").
-- Hand-ordered: drizzle-kit generated a drop/recreate of the enum, which would fail on stored
-- 'solar-energy-systems' enquiries. Renaming keeps existing rows valid.
ALTER TYPE "public"."service_of_interest" RENAME VALUE 'solar-energy-systems' TO 'renewable-energy';--> statement-breakpoint
ALTER TYPE "public"."service_of_interest" ADD VALUE IF NOT EXISTS 'cctv-and-surveillance' BEFORE 'general';--> statement-breakpoint
ALTER TYPE "public"."service_of_interest" ADD VALUE IF NOT EXISTS 'smart-home-automations' BEFORE 'general';--> statement-breakpoint
ALTER TYPE "public"."service_of_interest" ADD VALUE IF NOT EXISTS 'maintenance-and-consultations' BEFORE 'general';--> statement-breakpoint
ALTER TABLE "services" DROP CONSTRAINT "services_slug";--> statement-breakpoint
-- Rename in place so content:sync (upsert by slug) reuses the rows and foreign keys
-- (project_categories, articles.related_service_id) follow.
UPDATE "services" SET "slug" = 'renewable-energy', "title" = 'Renewable Energy' WHERE "slug" = 'solar-energy-systems';--> statement-breakpoint
UPDATE "service_categories" SET "slug" = 'renewable', "title" = 'Renewable Energy' WHERE "slug" = 'solar';--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_slug" CHECK ("services"."slug" IN ('electrical-engineering','mechanical-engineering','hvac-solutions','cctv-and-surveillance','smart-home-automations','renewable-energy','maintenance-and-consultations'));--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "card_summary" text;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "icon" text;--> statement-breakpoint
-- SELECT * is expanded when a view is created; re-create it so the new columns are exposed.
-- Columns are appended, so CREATE OR REPLACE keeps the existing grant to tg_reader.
CREATE OR REPLACE VIEW v_published_services AS SELECT * FROM services WHERE status = 'published';--> statement-breakpoint
GRANT SELECT ON v_published_services TO tg_reader;
