-- Least-privilege roles and published-only views (research.md R3, data-model.md, FR-028).
-- Group roles are NOLOGIN; environment-specific login roles are granted membership
-- (docker/db-init.sql locally, Neon role setup in docs/operations.md).
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tg_reader') THEN CREATE ROLE tg_reader NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tg_enquiry_writer') THEN CREATE ROLE tg_enquiry_writer NOLOGIN; END IF;
END $$;
--> statement-breakpoint
CREATE OR REPLACE VIEW v_published_services AS SELECT * FROM services WHERE status = 'published';
--> statement-breakpoint
CREATE OR REPLACE VIEW v_published_projects AS SELECT * FROM projects WHERE status = 'published';
--> statement-breakpoint
CREATE OR REPLACE VIEW v_published_articles AS SELECT * FROM articles WHERE status = 'published' AND published_at <= now();
--> statement-breakpoint
CREATE OR REPLACE VIEW v_published_pages AS SELECT * FROM pages WHERE status = 'published';
--> statement-breakpoint
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, tg_reader, tg_enquiry_writer;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO tg_reader, tg_enquiry_writer;
--> statement-breakpoint
-- Reader: status-bearing content only through the published views; status-less tables directly.
GRANT SELECT ON v_published_services, v_published_projects, v_published_articles, v_published_pages TO tg_reader;
--> statement-breakpoint
GRANT SELECT ON company_info, home_settings, media, service_categories, article_categories, clients,
  project_categories, project_gallery, article_related TO tg_reader;
--> statement-breakpoint
-- Writer: insert enquiries, see only their ids (RETURNING / UPDATE ... WHERE id), flag notification.
GRANT INSERT ON enquiries TO tg_enquiry_writer;
--> statement-breakpoint
GRANT SELECT (id, form_token) ON enquiries TO tg_enquiry_writer;
--> statement-breakpoint
GRANT UPDATE (notification_sent, notification_attempts) ON enquiries TO tg_enquiry_writer;
--> statement-breakpoint
GRANT INSERT, SELECT, DELETE ON submission_attempts TO tg_enquiry_writer;
--> statement-breakpoint
GRANT USAGE ON SEQUENCE submission_attempts_id_seq TO tg_enquiry_writer;
--> statement-breakpoint
-- Login roles use the same names in every environment (local Compose, Neon branches).
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tg_reader_login') THEN GRANT tg_reader TO tg_reader_login; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tg_writer_login') THEN GRANT tg_enquiry_writer TO tg_writer_login; END IF;
END $$;
