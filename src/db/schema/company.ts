import { sql } from "drizzle-orm";
import { check, integer, jsonb, pgTable, smallint, text } from "drizzle-orm/pg-core";
import { timestamps } from "./media";
import type { Commitment, HeroSlide, TitledText } from "./types";

// Spec 006: icons for the four home commitments (data-model.md Commitment.icon).
export const COMMITMENT_ICONS = ["quality", "compliance", "delivery", "cost-saving"] as const;

// data-model.md company_info (singleton)
export const companyInfo = pgTable(
  "company_info",
  {
    id: integer("id").primaryKey().default(1),
    name: text("name").notNull(),
    shortDescription: text("short_description").notNull(),
    description: text("description").notNull(),
    establishedYear: smallint("established_year").notNull(),
    industry: text("industry").notNull(),
    coreExpertise: text("core_expertise").notNull(),
    operatingLocation: text("operating_location").notNull(),
    serviceCoverage: text("service_coverage").notNull(),
    addressStreet: text("address_street").notNull(),
    addressArea: text("address_area").notNull(),
    addressCity: text("address_city").notNull(),
    addressCountry: text("address_country").notNull(),
    phones: text("phones").array().notNull(),
    email: text("email").notNull(),
    enquiryNotifyEmail: text("enquiry_notify_email").notNull(),
    technicalContactName: text("technical_contact_name"),
    technicalContactRole: text("technical_contact_role"),
    vision: text("vision").notNull(),
    mission: text("mission").notNull(),
    coreValues: jsonb("core_values").$type<TitledText[]>().notNull(),
    hseCommitments: jsonb("hse_commitments").$type<string[]>().notNull(),
    objectives: jsonb("objectives").$type<string[]>().notNull().default([]),
    mapUrl: text("map_url"),
    ...timestamps,
  },
  (t) => [
    check("company_info_singleton", sql`${t.id} = 1`),
    check("company_info_year", sql`${t.establishedYear} BETWEEN 1900 AND 2100`),
    check("company_info_short_desc", sql`char_length(${t.shortDescription}) <= 300`),
    check("company_info_phones", sql`cardinality(${t.phones}) BETWEEN 1 AND 5`),
  ],
);

// data-model.md home_settings (singleton)
export const homeSettings = pgTable(
  "home_settings",
  {
    id: integer("id").primaryKey().default(1),
    heroSlides: jsonb("hero_slides").$type<HeroSlide[]>().notNull(),
    introHeading: text("intro_heading").notNull(),
    introBody: text("intro_body").notNull(),
    whyChoose: jsonb("why_choose").$type<TitledText[]>().notNull(),
    // Spec 006 (data-model.md "Home settings".commitments): 4 items; 0 only between migration and sync.
    commitments: jsonb("commitments").$type<Commitment[]>().notNull().default(sql`'[]'::jsonb`),
    qualityHeading: text("quality_heading").notNull(),
    qualityBody: text("quality_body").notNull(),
    finalCtaHeading: text("final_cta_heading").notNull(),
    finalCtaBody: text("final_cta_body").notNull(),
    ...timestamps,
  },
  (t) => [
    check("home_settings_singleton", sql`${t.id} = 1`),
    check("home_settings_slides", sql`jsonb_array_length(${t.heroSlides}) = 3`),
    check("home_settings_why", sql`jsonb_array_length(${t.whyChoose}) = 5`),
    check("home_settings_commitments", sql`jsonb_array_length(${t.commitments}) IN (0, 4)`),
  ],
);
