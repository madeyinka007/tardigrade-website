-- Spec 006 (research.md R6): the four home commitments. Empty only between this migration and the next
-- content:sync; content rules require exactly four.
ALTER TABLE "home_settings" ADD COLUMN "commitments" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "home_settings" ADD CONSTRAINT "home_settings_commitments" CHECK (jsonb_array_length("home_settings"."commitments") IN (0, 4));