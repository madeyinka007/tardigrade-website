CREATE TYPE "public"."enquiry_status" AS ENUM('new', 'in_progress', 'closed');--> statement-breakpoint
CREATE TYPE "public"."media_source" AS ENUM('company_profile', 'licensed', 'other_approved');--> statement-breakpoint
CREATE TYPE "public"."publication_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."release_status" AS ENUM('syncing', 'synced', 'live', 'failed', 'rolled_back');--> statement-breakpoint
CREATE TYPE "public"."service_of_interest" AS ENUM('hvac-solutions', 'mechanical-engineering', 'electrical-engineering', 'solar-energy-systems', 'general', 'other');--> statement-breakpoint
CREATE TYPE "public"."spam_check" AS ENUM('passed', 'unverified');--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"storage_key" text NOT NULL,
	"alt" text NOT NULL,
	"decorative" boolean DEFAULT false NOT NULL,
	"caption" text,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"source" "media_source" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_key_unique" UNIQUE("key"),
	CONSTRAINT "media_alt_required" CHECK ("media"."alt" <> '' OR "media"."decorative")
);
--> statement-breakpoint
CREATE TABLE "company_info" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"short_description" text NOT NULL,
	"description" text NOT NULL,
	"established_year" smallint NOT NULL,
	"industry" text NOT NULL,
	"core_expertise" text NOT NULL,
	"operating_location" text NOT NULL,
	"service_coverage" text NOT NULL,
	"address_street" text NOT NULL,
	"address_area" text NOT NULL,
	"address_city" text NOT NULL,
	"address_country" text NOT NULL,
	"phones" text[] NOT NULL,
	"email" text NOT NULL,
	"enquiry_notify_email" text NOT NULL,
	"technical_contact_name" text,
	"technical_contact_role" text,
	"vision" text NOT NULL,
	"mission" text NOT NULL,
	"core_values" jsonb NOT NULL,
	"hse_commitments" jsonb NOT NULL,
	"map_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "company_info_singleton" CHECK ("company_info"."id" = 1),
	CONSTRAINT "company_info_year" CHECK ("company_info"."established_year" BETWEEN 1900 AND 2100),
	CONSTRAINT "company_info_short_desc" CHECK (char_length("company_info"."short_description") <= 300),
	CONSTRAINT "company_info_phones" CHECK (cardinality("company_info"."phones") BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE TABLE "home_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"hero_slides" jsonb NOT NULL,
	"intro_heading" text NOT NULL,
	"intro_body" text NOT NULL,
	"why_choose" jsonb NOT NULL,
	"quality_heading" text NOT NULL,
	"quality_body" text NOT NULL,
	"final_cta_heading" text NOT NULL,
	"final_cta_body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "home_settings_singleton" CHECK ("home_settings"."id" = 1),
	CONSTRAINT "home_settings_slides" CHECK (jsonb_array_length("home_settings"."hero_slides") = 3),
	CONSTRAINT "home_settings_why" CHECK (jsonb_array_length("home_settings"."why_choose") = 5)
);
--> statement-breakpoint
CREATE TABLE "service_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_categories_title_unique" UNIQUE("title"),
	CONSTRAINT "service_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category_id" integer NOT NULL,
	"title" text NOT NULL,
	"short_description" text NOT NULL,
	"full_description" text NOT NULL,
	"featured_media_id" integer,
	"capability_groups" jsonb NOT NULL,
	"process_steps" jsonb,
	"faqs" jsonb,
	"sort_order" smallint NOT NULL,
	"seo_title" text,
	"seo_description" text,
	"status" "publication_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_slug_unique" UNIQUE("slug"),
	CONSTRAINT "services_category_id_unique" UNIQUE("category_id"),
	CONSTRAINT "services_title_unique" UNIQUE("title"),
	CONSTRAINT "services_slug" CHECK ("services"."slug" IN ('hvac-solutions','mechanical-engineering','electrical-engineering','solar-energy-systems')),
	CONSTRAINT "services_short_desc" CHECK (char_length("services"."short_description") <= 220),
	CONSTRAINT "services_seo_title" CHECK ("services"."seo_title" IS NULL OR char_length("services"."seo_title") <= 60),
	CONSTRAINT "services_seo_desc" CHECK ("services"."seo_description" IS NULL OR char_length("services"."seo_description") <= 160)
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"logo_media_id" integer,
	"name_approved" boolean DEFAULT false NOT NULL,
	"logo_approved" boolean DEFAULT false NOT NULL,
	"approval_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clients_slug_unique" UNIQUE("slug"),
	CONSTRAINT "clients_logo_needs_name" CHECK (NOT "clients"."logo_approved" OR "clients"."name_approved")
);
--> statement-breakpoint
CREATE TABLE "project_categories" (
	"project_id" integer NOT NULL,
	"category_id" integer NOT NULL,
	CONSTRAINT "project_categories_project_id_category_id_pk" PRIMARY KEY("project_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "project_gallery" (
	"project_id" integer NOT NULL,
	"media_id" integer NOT NULL,
	"position" smallint NOT NULL,
	"caption" text,
	CONSTRAINT "project_gallery_project_id_position_pk" PRIMARY KEY("project_id","position")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"client_id" integer,
	"facility_name" text,
	"location" text NOT NULL,
	"project_type" text,
	"summary" text NOT NULL,
	"overview" text,
	"scope" text,
	"execution" text,
	"featured_media_id" integer,
	"completion_date" date,
	"completion_date_verified" boolean DEFAULT false NOT NULL,
	"featured_on_home" boolean DEFAULT false NOT NULL,
	"source_note" text,
	"seo_title" text,
	"seo_description" text,
	"status" "publication_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug"),
	CONSTRAINT "projects_completion_verified" CHECK ("projects"."completion_date" IS NULL OR "projects"."completion_date_verified"),
	CONSTRAINT "projects_summary" CHECK (char_length("projects"."summary") <= 240)
);
--> statement-breakpoint
CREATE TABLE "article_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "article_categories_title_unique" UNIQUE("title"),
	CONSTRAINT "article_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "article_related" (
	"article_id" integer NOT NULL,
	"related_id" integer NOT NULL,
	"position" smallint NOT NULL,
	CONSTRAINT "article_related_article_id_related_id_pk" PRIMARY KEY("article_id","related_id"),
	CONSTRAINT "article_related_max" CHECK ("article_related"."position" BETWEEN 1 AND 3)
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category_id" integer NOT NULL,
	"author_name" text,
	"author_role" text,
	"excerpt" text NOT NULL,
	"body" text NOT NULL,
	"featured_media_id" integer,
	"published_at" timestamp with time zone,
	"reading_time_minutes" smallint NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"related_service_id" integer,
	"approved_by" text,
	"seo_title" text,
	"seo_description" text,
	"status" "publication_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_slug_unique" UNIQUE("slug"),
	CONSTRAINT "articles_approved" CHECK ("articles"."status" <> 'published' OR "articles"."approved_by" IS NOT NULL),
	CONSTRAINT "articles_published_at" CHECK ("articles"."status" <> 'published' OR "articles"."published_at" IS NOT NULL),
	CONSTRAINT "articles_excerpt" CHECK (char_length("articles"."excerpt") <= 200)
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"last_updated" date NOT NULL,
	"status" "publication_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pages_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_token" uuid NOT NULL,
	"full_name" text NOT NULL,
	"organisation" text,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"service_of_interest" "service_of_interest" NOT NULL,
	"project_location" text,
	"subject" text,
	"message" text NOT NULL,
	"consent_given" boolean NOT NULL,
	"consent_at" timestamp with time zone NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "enquiry_status" DEFAULT 'new' NOT NULL,
	"spam_check" "spam_check" NOT NULL,
	"notification_sent" boolean DEFAULT false NOT NULL,
	"notification_attempts" smallint DEFAULT 0 NOT NULL,
	"internal_notes" text,
	CONSTRAINT "enquiries_form_token_unique" UNIQUE("form_token"),
	CONSTRAINT "enquiries_consent" CHECK ("enquiries"."consent_given" = true),
	CONSTRAINT "enquiries_full_name" CHECK (char_length("enquiries"."full_name") BETWEEN 2 AND 100),
	CONSTRAINT "enquiries_org" CHECK ("enquiries"."organisation" IS NULL OR char_length("enquiries"."organisation") <= 150),
	CONSTRAINT "enquiries_email" CHECK (char_length("enquiries"."email") <= 254),
	CONSTRAINT "enquiries_phone" CHECK ("enquiries"."phone" ~ '^[0-9 +()-]{7,20}$'),
	CONSTRAINT "enquiries_location" CHECK ("enquiries"."project_location" IS NULL OR char_length("enquiries"."project_location") <= 150),
	CONSTRAINT "enquiries_subject" CHECK ("enquiries"."subject" IS NULL OR char_length("enquiries"."subject") <= 150),
	CONSTRAINT "enquiries_message" CHECK (char_length("enquiries"."message") BETWEEN 10 AND 5000)
);
--> statement-breakpoint
CREATE TABLE "submission_attempts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"ip_hash" text NOT NULL,
	"attempted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_releases" (
	"id" serial PRIMARY KEY NOT NULL,
	"git_sha" text NOT NULL,
	"author" text NOT NULL,
	"pr_number" integer,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"status" "release_status" DEFAULT 'syncing' NOT NULL,
	"summary" jsonb,
	CONSTRAINT "content_releases_git_sha_unique" UNIQUE("git_sha")
);
--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_featured_media_id_media_id_fk" FOREIGN KEY ("featured_media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_logo_media_id_media_id_fk" FOREIGN KEY ("logo_media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_categories" ADD CONSTRAINT "project_categories_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_categories" ADD CONSTRAINT "project_categories_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_gallery" ADD CONSTRAINT "project_gallery_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_gallery" ADD CONSTRAINT "project_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_featured_media_id_media_id_fk" FOREIGN KEY ("featured_media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_related" ADD CONSTRAINT "article_related_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_related" ADD CONSTRAINT "article_related_related_id_articles_id_fk" FOREIGN KEY ("related_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_article_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."article_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_featured_media_id_media_id_fk" FOREIGN KEY ("featured_media_id") REFERENCES "public"."media"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_related_service_id_services_id_fk" FOREIGN KEY ("related_service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status","submitted_at");--> statement-breakpoint
CREATE INDEX "submission_attempts_ip_idx" ON "submission_attempts" USING btree ("ip_hash","attempted_at");