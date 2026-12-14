import { pgEnum } from "drizzle-orm/pg-core";

// data-model.md "Publication status"
export const publicationStatus = pgEnum("publication_status", ["draft", "published"]);
// data-model.md enquiries.status / enquiries.service_of_interest / enquiries.spam_check
export const enquiryStatus = pgEnum("enquiry_status", ["new", "in_progress", "closed"]);
// Order matches the Postgres enum (drizzle/0002_seven_services.sql); display order is in
// src/lib/enquiry/schema.ts SERVICE_OPTIONS.
export const SERVICE_OF_INTEREST = [
  "hvac-solutions",
  "mechanical-engineering",
  "electrical-engineering",
  "renewable-energy",
  "cctv-and-surveillance",
  "smart-home-automations",
  "maintenance-and-consultations",
  "general",
  "other",
] as const;
export const serviceOfInterest = pgEnum("service_of_interest", SERVICE_OF_INTEREST);
export const spamCheck = pgEnum("spam_check", ["passed", "unverified"]);
// data-model.md media.source
export const mediaSource = pgEnum("media_source", ["company_profile", "licensed", "other_approved"]);
// data-model.md content_releases.status
export const releaseStatus = pgEnum("release_status", ["syncing", "synced", "live", "failed", "rolled_back"]);
