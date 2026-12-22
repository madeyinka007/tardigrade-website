// content:sync (contracts/content-release.md). Loads content/ into the database in ONE transaction
// as tg_migrator; a failure rolls everything back and marks the release failed.
import "../env";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { closeAll, connect, type Db } from "../../src/db/connect";
import * as t from "../../src/db/schema";
import { readingTime } from "../../src/lib/content/reading-time";
import { contentRoots, loadContent, type ContentBundle } from "./load";
import { prepareMedia, type PreparedMedia } from "./media";
import { checkRules } from "./rules";

type Counts = Record<string, { upserted: number; deleted: number }>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

function arg(name: string): string | undefined {
  const a = process.argv.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  if (!a) return undefined;
  return a.includes("=") ? a.split("=").slice(1).join("=") : "all";
}

export async function syncBundle(db: Db, b: ContentBundle, media: PreparedMedia[]): Promise<Counts> {
  const counts: Counts = {};
  const note = (table: string, upserted: number, deleted: number) => (counts[table] = { upserted, deleted });
  const now = new Date();

  await db.transaction(async (tx: Tx) => {
    // ---- media
    for (const m of media) {
      const v = { key: m.key, storageKey: m.storageKey, alt: m.alt, decorative: m.decorative, caption: m.caption ?? null, width: m.width, height: m.height, source: m.source, updatedAt: now };
      await tx.insert(t.media).values(v).onConflictDoUpdate({ target: t.media.key, set: v });
    }
    const mediaRows = await tx.select({ id: t.media.id, key: t.media.key }).from(t.media);
    const mediaId = (key?: string) => (key ? (mediaRows.find((r) => r.key === key)?.id ?? null) : null);

    // ---- categories
    for (const c of b.serviceCategories)
      await tx.insert(t.serviceCategories).values({ ...c, updatedAt: now }).onConflictDoUpdate({ target: t.serviceCategories.slug, set: { title: c.title, updatedAt: now } });
    for (const c of b.articleCategories)
      await tx.insert(t.articleCategories).values({ ...c, updatedAt: now }).onConflictDoUpdate({ target: t.articleCategories.slug, set: { title: c.title, updatedAt: now } });
    const sCats = await tx.select().from(t.serviceCategories);
    const aCats = await tx.select().from(t.articleCategories);
    const sCat = (slug: string) => sCats.find((c) => c.slug === slug)!.id;
    const aCat = (slug: string) => aCats.find((c) => c.slug === slug)!.id;

    // ---- singletons
    const c = b.company!;
    const company = {
      id: 1, name: c.name, shortDescription: c.shortDescription, description: c.description, establishedYear: c.establishedYear,
      industry: c.industry, coreExpertise: c.coreExpertise, operatingLocation: c.operatingLocation, serviceCoverage: c.serviceCoverage,
      addressStreet: c.address.street, addressArea: c.address.area, addressCity: c.address.city, addressCountry: c.address.country,
      phones: c.phones, email: c.email, enquiryNotifyEmail: c.enquiryNotifyEmail ?? c.email,
      technicalContactName: c.technicalContact?.name ?? null, technicalContactRole: c.technicalContact?.role ?? null,
      vision: c.vision, mission: c.mission, coreValues: c.coreValues, hseCommitments: c.hseCommitments, objectives: c.objectives ?? [], mapUrl: c.mapUrl ?? null, updatedAt: now,
    };
    await tx.insert(t.companyInfo).values(company).onConflictDoUpdate({ target: t.companyInfo.id, set: company });
    const homeContent = { ...b.home! };
    delete homeContent.commitmentsCopyStatus; // not stored (spec 006 research.md R5)
    const home = { id: 1, ...homeContent, updatedAt: now };
    await tx.insert(t.homeSettings).values(home).onConflictDoUpdate({ target: t.homeSettings.id, set: home });

    // ---- services
    for (const s of b.services) {
      const v = {
        slug: s.slug, categoryId: sCat(s.category), title: s.title, shortDescription: s.shortDescription, fullDescription: s.body,
        featuredMediaId: mediaId(s.featuredMedia), capabilityGroups: s.capabilityGroups, processSteps: s.processSteps ?? null,
        faqs: s.faqs ?? null, sortOrder: s.order, cardSummary: s.cardSummary, icon: s.icon, seoTitle: s.seoTitle ?? null, seoDescription: s.seoDescription ?? null, status: s.status, updatedAt: now,
      };
      await tx.insert(t.services).values(v).onConflictDoUpdate({ target: t.services.slug, set: v });
    }
    note("services", b.services.length, 0);

    // ---- clients
    for (const cl of b.clients) {
      const v = { slug: cl.slug, name: cl.name, logoMediaId: mediaId(cl.logo), nameApproved: cl.nameApproved, logoApproved: cl.logoApproved, approvalNote: cl.approvalNote ?? null, updatedAt: now };
      await tx.insert(t.clients).values(v).onConflictDoUpdate({ target: t.clients.slug, set: v });
    }
    const clientRows = await tx.select({ id: t.clients.id, slug: t.clients.slug }).from(t.clients);

    // ---- testimonials (spec 007; file order is display order)
    for (const [i, tm] of b.testimonials.entries()) {
      const v = {
        slug: tm.slug, quote: tm.quote, personName: tm.personName, personRole: tm.personRole,
        clientId: tm.client ? clientRows.find((r) => r.slug === tm.client)!.id : null, photoMediaId: mediaId(tm.photo),
        photoApproved: tm.photoApproved, rating: tm.rating, sample: tm.sample, approvedBy: tm.approvedBy ?? null,
        approvedAt: tm.approvedAt ?? null, sortOrder: i + 1, updatedAt: now,
      };
      await tx.insert(t.testimonials).values(v).onConflictDoUpdate({ target: t.testimonials.slug, set: v });
    }

    // ---- projects (+ categories, gallery)
    for (const p of b.projects) {
      const v = {
        slug: p.slug, title: p.title, clientId: p.client ? clientRows.find((r) => r.slug === p.client)!.id : null, facilityName: p.facilityName ?? null,
        location: p.location, projectType: p.projectType ?? null, summary: p.summary, overview: p.overview ?? null, scope: p.scope ?? null,
        execution: p.execution ?? null, featuredMediaId: mediaId(p.featuredMedia), completionDate: p.completionDate ?? null,
        completionDateVerified: p.completionDateVerified, featuredOnHome: p.featuredOnHome, sourceNote: p.sourceNote ?? null,
        seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null, status: p.status, updatedAt: now,
      };
      const [row] = await tx.insert(t.projects).values(v).onConflictDoUpdate({ target: t.projects.slug, set: v }).returning({ id: t.projects.id });
      await tx.delete(t.projectCategories).where(eq(t.projectCategories.projectId, row!.id));
      await tx.insert(t.projectCategories).values(p.categories.map((cat) => ({ projectId: row!.id, categoryId: sCat(cat) })));
      await tx.delete(t.projectGallery).where(eq(t.projectGallery.projectId, row!.id));
      if (p.gallery?.length)
        await tx.insert(t.projectGallery).values(p.gallery.map((g, i) => ({ projectId: row!.id, mediaId: mediaId(g.media)!, position: i + 1, caption: g.caption ?? null })));
    }

    // ---- articles (+ related)
    const serviceRows = await tx.select({ id: t.services.id, slug: t.services.slug }).from(t.services);
    for (const a of b.articles) {
      const v = {
        slug: a.slug, title: a.title, categoryId: aCat(a.category), authorName: a.author?.name ?? null, authorRole: a.author?.role ?? null,
        excerpt: a.excerpt, body: a.body, featuredMediaId: mediaId(a.featuredMedia), publishedAt: a.publishedAt ? new Date(a.publishedAt) : null,
        readingTimeMinutes: a.readingTimeMinutes ?? readingTime(a.body), featured: a.featured,
        relatedServiceId: a.relatedService ? serviceRows.find((r) => r.slug === a.relatedService)!.id : null, approvedBy: a.approvedBy ?? null,
        seoTitle: a.seoTitle ?? null, seoDescription: a.seoDescription ?? null, status: a.status, updatedAt: now,
      };
      await tx.insert(t.articles).values(v).onConflictDoUpdate({ target: t.articles.slug, set: v });
    }
    const articleRows = await tx.select({ id: t.articles.id, slug: t.articles.slug }).from(t.articles);
    const aId = (slug: string) => articleRows.find((r) => r.slug === slug)!.id;
    for (const a of b.articles) {
      await tx.delete(t.articleRelated).where(eq(t.articleRelated.articleId, aId(a.slug)));
      if (a.relatedArticles?.length)
        await tx.insert(t.articleRelated).values(a.relatedArticles.map((r, i) => ({ articleId: aId(a.slug), relatedId: aId(r), position: i + 1 })));
    }

    // ---- pages
    for (const p of b.pages) {
      const v = { slug: p.slug, title: p.title, body: p.body, lastUpdated: p.lastUpdated, status: p.status, updatedAt: now };
      await tx.insert(t.pages).values(v).onConflictDoUpdate({ target: t.pages.slug, set: v });
    }

    // ---- deletions: rows whose files were removed (children before parents)
    const del = async (table: string, run: () => Promise<{ rowCount?: number | null } | unknown[]>) => {
      const r = await run();
      const n = Array.isArray(r) ? r.length : (r.rowCount ?? 0);
      counts[table] = { upserted: counts[table]?.upserted ?? 0, deleted: n };
    };
    const keep = <T>(xs: T[]) => (xs.length ? xs : (["\u0000"] as unknown as T[]));
    // Testimonials first: they reference clients and media (spec 007 tasks.md T005).
    await del("testimonials", () => tx.delete(t.testimonials).where(notInArray(t.testimonials.slug, keep(b.testimonials.map((x) => x.slug)))).returning({ id: t.testimonials.id }));
    await del("articles", () => tx.delete(t.articles).where(notInArray(t.articles.slug, keep(b.articles.map((a) => a.slug)))).returning({ id: t.articles.id }));
    await del("projects", () => tx.delete(t.projects).where(notInArray(t.projects.slug, keep(b.projects.map((p) => p.slug)))).returning({ id: t.projects.id }));
    await del("pages", () => tx.delete(t.pages).where(notInArray(t.pages.slug, keep(b.pages.map((p) => p.slug)))).returning({ id: t.pages.id }));
    await del("clients", () => tx.delete(t.clients).where(notInArray(t.clients.slug, keep(b.clients.map((c) => c.slug)))).returning({ id: t.clients.id }));
    await del("article_categories", () => tx.delete(t.articleCategories).where(notInArray(t.articleCategories.slug, keep(b.articleCategories.map((x) => x.slug)))).returning({ id: t.articleCategories.id }));
    await del("media", () =>
      tx.delete(t.media).where(and(notInArray(t.media.key, keep(media.map((m) => m.key))),
        sql`NOT EXISTS (SELECT 1 FROM services s WHERE s.featured_media_id = ${t.media.id})`)).returning({ id: t.media.id }));
    note("projects", b.projects.length, counts.projects?.deleted ?? 0);
    note("articles", b.articles.length, counts.articles?.deleted ?? 0);
    note("pages", b.pages.length, counts.pages?.deleted ?? 0);
    note("clients", b.clients.length, counts.clients?.deleted ?? 0);
    note("testimonials", b.testimonials.length, counts.testimonials?.deleted ?? 0);
    note("media", media.length, counts.media?.deleted ?? 0);
    void inArray;
  });
  return counts;
}

async function main() {
  const { bundle, problems } = loadContent(contentRoots(arg("fixtures")));
  const { errors } = checkRules(bundle, { strict: process.argv.includes("--strict") });
  if (problems.length || errors.length) {
    [...problems, ...errors].forEach((e) => console.error(`error    ${e.file}: ${e.message}`));
    throw new Error("content is invalid; run pnpm content:validate");
  }
  const db = connect("migrator");
  const sha = arg("release");
  const release = sha
    ? (await db.insert(t.contentReleases).values({ gitSha: sha, author: process.env.RELEASE_AUTHOR ?? "unknown", prNumber: process.env.RELEASE_PR ? Number(process.env.RELEASE_PR) : null }).onConflictDoUpdate({ target: t.contentReleases.gitSha, set: { status: "syncing", startedAt: new Date() } }).returning())[0]
    : undefined;
  try {
    const media = await prepareMedia(bundle.media, bundle.mediaRoots);
    const counts = await syncBundle(db, bundle, media);
    if (release) await db.update(t.contentReleases).set({ status: "synced", finishedAt: new Date(), summary: counts }).where(eq(t.contentReleases.id, release.id));
    console.log("content:sync complete", JSON.stringify(counts));
  } catch (e) {
    if (release) await db.update(t.contentReleases).set({ status: "failed", finishedAt: new Date() }).where(eq(t.contentReleases.id, release.id));
    throw e;
  }
}

if (process.argv[1]?.endsWith("sync.ts")) {
  main()
    .catch((e) => {
      console.error("content:sync failed:", e.message ?? e);
      process.exitCode = 1;
    })
    .finally(closeAll);
}
