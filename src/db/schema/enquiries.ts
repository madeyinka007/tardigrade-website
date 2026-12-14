import { sql } from "drizzle-orm";
import { bigserial, boolean, check, index, pgTable, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { enquiryStatus, serviceOfInterest, spamCheck } from "./enums";

// data-model.md enquiries (personal data; never read by the website)
export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formToken: uuid("form_token").notNull().unique(),
    fullName: text("full_name").notNull(),
    organisation: text("organisation"),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    serviceOfInterest: serviceOfInterest("service_of_interest").notNull(),
    projectLocation: text("project_location"),
    subject: text("subject"),
    message: text("message").notNull(),
    consentGiven: boolean("consent_given").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    status: enquiryStatus("status").notNull().default("new"),
    spamCheck: spamCheck("spam_check").notNull(),
    notificationSent: boolean("notification_sent").notNull().default(false),
    notificationAttempts: smallint("notification_attempts").notNull().default(0),
    internalNotes: text("internal_notes"),
  },
  (t) => [
    check("enquiries_consent", sql`${t.consentGiven} = true`),
    check("enquiries_full_name", sql`char_length(${t.fullName}) BETWEEN 2 AND 100`),
    check("enquiries_org", sql`${t.organisation} IS NULL OR char_length(${t.organisation}) <= 150`),
    check("enquiries_email", sql`char_length(${t.email}) <= 254`),
    check("enquiries_phone", sql`${t.phone} ~ '^[0-9 +()-]{7,20}$'`),
    check("enquiries_location", sql`${t.projectLocation} IS NULL OR char_length(${t.projectLocation}) <= 150`),
    check("enquiries_subject", sql`${t.subject} IS NULL OR char_length(${t.subject}) <= 150`),
    check("enquiries_message", sql`char_length(${t.message}) BETWEEN 10 AND 5000`),
    index("enquiries_status_idx").on(t.status, t.submittedAt),
  ],
);

// data-model.md submission_attempts (rate limiting)
export const submissionAttempts = pgTable(
  "submission_attempts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    ipHash: text("ip_hash").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("submission_attempts_ip_idx").on(t.ipHash, t.attemptedAt)],
);
