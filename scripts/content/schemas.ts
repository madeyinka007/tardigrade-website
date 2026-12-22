// Zod schemas for files in content/ (data-model.md "Content files → tables"). Keys are camelCase
// and map 1:1 to the columns in src/db/schema. Unknown keys are rejected (.strict()).
import { z } from "zod";
import { COMMITMENT_ICONS } from "../../src/db/schema/company";
import { SERVICE_ICONS, SERVICE_SLUGS } from "../../src/db/schema/services";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lower-case words joined by hyphens");
const status = z.enum(["draft", "published"]).default("draft");
const seo = { seoTitle: text.max(60).optional(), seoDescription: text.max(160).optional() };
const titled = z.object({ title: text, description: text }).strict();
const cta = z.object({ label: text, href: z.string().startsWith("/") }).strict();
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** Text with a maximum word count (spec 003, data-model.md hero_slides). */
const maxWords = (field: string, n: number) => text.refine((s) => words(s) <= n, { message: `${field} must be at most ${n} words` });


/** Single sentence: no sentence end followed by more text. */
const oneSentence = (field: string, n: number) =>
  maxWords(field, n).refine((s) => !/[.!?]\s+\S/.test(s.trim()), { message: `${field} must be a single sentence` });

// Spec 004: the seven services and their icons (data-model.md services.slug, services.icon).
export { SERVICE_ICONS, SERVICE_SLUGS };

export const companySchema = z
  .object({
    name: text,
    shortDescription: text.max(300),
    description: text,
    establishedYear: z.number().int().min(1900).max(2100),
    industry: text,
    coreExpertise: text,
    operatingLocation: text,
    serviceCoverage: text,
    address: z.object({ street: text, area: text, city: text, country: text }).strict(),
    phones: z.array(z.string().regex(/^\+[0-9 ]{7,20}$/, "use international format, e.g. +234 802 268 8892")).min(1).max(5),
    email: z.email(),
    enquiryNotifyEmail: z.email().optional(),
    technicalContact: z.object({ name: text, role: text }).strict().optional(),
    vision: text,
    mission: text,
    coreValues: z.array(titled).min(1).max(8),
    hseCommitments: z.array(text).min(1),
    objectives: z.array(text).max(10).optional(),
    mapUrl: z.url().optional(),
  })
  .strict();

export const homeSchema = z
  .object({
    heroSlides: z
      .array(
        z
          .object({
            eyebrow: maxWords("eyebrow", 3),
            headline: maxWords("headline", 6),
            copy: oneSentence("copy", 15),
            mediaKey: text.optional(),
            primaryCta: cta,
            secondaryCta: cta.optional(), // not used by the slider (spec 003 FR-005)
          })
          .strict(),
      )
      .length(3),
    introHeading: text,
    introBody: text,
    whyChoose: z.array(titled).length(5),
    // Spec 006 (data-model.md Commitment.title, Commitment.description, Commitment.icon): exactly
    // four; a description fits two lines at 1280px (research.md R5).
    commitments: z
      .array(
        z
          .object({
            title: maxWords("title", 3),
            description: oneSentence("description", 12).refine((x) => x.length <= 72, { message: "description must be at most 72 characters" }),
            icon: z.enum(COMMITMENT_ICONS),
          })
          .strict(),
      )
      .length(4),
    // Drafted wording awaiting company confirmation (spec 006 research.md R5); not stored.
    commitmentsCopyStatus: z.literal("pending-signoff").optional(),
    qualityHeading: text,
    qualityBody: text,
    finalCtaHeading: text,
    finalCtaBody: text,
  })
  .strict();

export const categoryListSchema = z.array(z.object({ title: text, slug }).strict()).min(1);

export const serviceSchema = z
  .object({
    title: text,
    category: slug,
    shortDescription: text.max(220),
    // Home carousel card (spec 004 data-model.md services.card_summary): ≤ 12 words and ≤ 48
    // characters, so it fits two lines on the narrowest card (measured, research.md R5).
    cardSummary: oneSentence("cardSummary", 12).refine((x) => x.length <= 48, { message: "cardSummary must be at most 48 characters" }),
    icon: z.enum(SERVICE_ICONS),
    // Drafted wording awaiting company confirmation (spec 004 research.md R8); not stored.
    copyStatus: z.literal("pending-signoff").optional(),
    featuredMedia: text.optional(),
    capabilityGroups: z.array(z.object({ heading: text.optional(), items: z.array(text).min(1) }).strict()).min(1),
    processSteps: z.array(titled).optional(),
    faqs: z.array(z.object({ question: text, answer: text }).strict()).optional(),
    order: z.number().int(),
    status,
    ...seo,
  })
  .strict();

// Spec 007 data-model.md Testimonial.slug, Testimonial.quote, Testimonial.personName,
// Testimonial.personRole, Testimonial.rating, Testimonial.sample. Cross-file and sample/approval
// rules live in rules.ts. The quote fits five lines on a desktop card (research.md R3).
export const testimonialListSchema = z.array(
  z
    .object({
      slug,
      quote: maxWords("quote", 40).refine((q) => q.length <= 200, { message: "quote must be at most 200 characters" }),
      personName: text,
      personRole: maxWords("personRole", 6),
      client: slug.optional(),
      photo: text.optional(),
      photoApproved: z.boolean().default(false),
      rating: z.literal(5, { message: "rating must be 5 (spec 007 FR-005)" }),
      sample: z.boolean().default(false),
      approvedBy: text.optional(),
      approvedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "approvedAt must be a date (YYYY-MM-DD)").optional(),
    })
    .strict(),
);

export const clientListSchema = z.array(
  z
    .object({
      slug,
      name: text,
      logo: text.optional(),
      nameApproved: z.boolean().default(false),
      logoApproved: z.boolean().default(false),
      approvalNote: text.optional(),
    })
    .strict()
    .refine((c) => !c.logoApproved || c.nameApproved, { message: "logoApproved requires nameApproved", path: ["logoApproved"] }),
);

export const projectSchema = z
  .object({
    title: text,
    client: slug.optional(),
    facilityName: text.optional(),
    location: text,
    categories: z.array(slug).min(1),
    projectType: text.optional(),
    summary: text.max(240),
    featuredMedia: text.optional(),
    gallery: z.array(z.object({ media: text, caption: text.optional() }).strict()).optional(),
    completionDate: z.iso.date().optional(),
    completionDateVerified: z.boolean().default(false),
    featuredOnHome: z.boolean().default(false),
    sourceNote: text.optional(),
    status,
    ...seo,
  })
  .strict()
  .refine((p) => !p.completionDate || p.completionDateVerified, {
    message: "completionDate may only be set when completionDateVerified is true",
    path: ["completionDate"],
  });

export const articleSchema = z
  .object({
    title: text,
    category: slug,
    author: z.object({ name: text, role: text.optional() }).strict().optional(),
    excerpt: text.max(200),
    featuredMedia: text.optional(),
    publishedAt: z.iso.datetime({ offset: true }).or(z.iso.date()).optional(),
    readingTimeMinutes: z.number().int().positive().optional(),
    featured: z.boolean().default(false),
    relatedArticles: z.array(slug).max(3).optional(),
    relatedService: z.enum(SERVICE_SLUGS).optional(),
    approvedBy: text.optional(),
    status,
    ...seo,
  })
  .strict()
  .refine((a) => a.status !== "published" || (a.approvedBy && a.publishedAt), {
    message: "a published article requires approvedBy and publishedAt",
    path: ["approvedBy"],
  });

export const pageSchema = z.object({ title: text, lastUpdated: z.iso.date(), status }).strict();

export const mediaListSchema = z.array(
  z
    .object({
      key: text,
      alt: z.string().default(""),
      decorative: z.boolean().default(false),
      caption: text.optional(),
      source: z.enum(["company_profile", "licensed", "other_approved"]),
    })
    .strict()
    .refine((m) => m.decorative || m.alt.trim().length > 0, { message: "alt text is required unless decorative: true", path: ["alt"] }),
);

export type CompanyFile = z.infer<typeof companySchema>;
export type HomeFile = z.infer<typeof homeSchema>;
export type ServiceFile = z.infer<typeof serviceSchema>;
export type ProjectFile = z.infer<typeof projectSchema>;
export type ArticleFile = z.infer<typeof articleSchema>;
export type PageFile = z.infer<typeof pageSchema>;
export type MediaEntry = z.infer<typeof mediaListSchema>[number];
export type ClientEntry = z.infer<typeof clientListSchema>[number];
export type TestimonialEntry = z.infer<typeof testimonialListSchema>[number];
