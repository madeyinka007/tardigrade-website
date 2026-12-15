CREATE TABLE "testimonials" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"quote" text NOT NULL,
	"person_name" text NOT NULL,
	"person_role" text NOT NULL,
	"client_id" integer,
	"photo_media_id" integer,
	"photo_approved" boolean DEFAULT false NOT NULL,
	"rating" smallint NOT NULL,
	"sample" boolean DEFAULT false NOT NULL,
	"approved_by" text,
	"approved_at" date,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "testimonials_slug_unique" UNIQUE("slug"),
	CONSTRAINT "testimonials_rating" CHECK ("testimonials"."rating" = 5),
	CONSTRAINT "testimonials_quote_len" CHECK (char_length("testimonials"."quote") <= 220),
	CONSTRAINT "testimonials_approved" CHECK ("testimonials"."sample" OR ("testimonials"."approved_by" IS NOT NULL AND "testimonials"."approved_at" IS NOT NULL)),
	CONSTRAINT "testimonials_photo_approved" CHECK (NOT "testimonials"."photo_approved" OR "testimonials"."photo_media_id" IS NOT NULL),
	CONSTRAINT "testimonials_sample_refs" CHECK (NOT "testimonials"."sample" OR ("testimonials"."client_id" IS NULL AND "testimonials"."photo_media_id" IS NULL)),
	CONSTRAINT "testimonials_sample_unapproved" CHECK (NOT "testimonials"."sample" OR ("testimonials"."approved_by" IS NULL AND "testimonials"."approved_at" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_media_id_media_id_fk" FOREIGN KEY ("photo_media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- Spec 007: reader sees testimonials directly (no status column; research.md R7).
GRANT SELECT ON testimonials TO tg_reader;
