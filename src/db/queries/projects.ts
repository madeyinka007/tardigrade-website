import "server-only";
import { and, desc, eq, getViewSelectedFields, inArray, ne, sql } from "drizzle-orm";
import { cache } from "react";
import { readerDb } from "../client";
import { clients, projectCategories, projectGallery, serviceCategories, vPublishedProjects, vPublishedServices } from "../schema";
import { getMedia, type MediaInfo } from "./shared";

export type ProjectCard = {
  slug: string;
  title: string;
  clientName?: string;
  location: string;
  categories: { slug: string; title: string }[];
  summary: string;
  image?: MediaInfo;
};

const p = vPublishedProjects;

async function categoriesFor(ids: number[]) {
  if (!ids.length) return new Map<number, { slug: string; title: string }[]>();
  const rows = await readerDb()
    .select({ projectId: projectCategories.projectId, slug: serviceCategories.slug, title: serviceCategories.title, id: serviceCategories.id })
    .from(projectCategories)
    .innerJoin(serviceCategories, eq(serviceCategories.id, projectCategories.categoryId))
    .leftJoin(vPublishedServices, eq(vPublishedServices.categoryId, serviceCategories.id))
    .where(inArray(projectCategories.projectId, ids))
    .orderBy(vPublishedServices.sortOrder, serviceCategories.id);
  const map = new Map<number, { slug: string; title: string }[]>();
  for (const r of rows) map.set(r.projectId, [...(map.get(r.projectId) ?? []), { slug: r.slug, title: r.title }]);
  return map;
}

/** Client name only when approved (data-model.md clients.name_approved, FR-032). */
async function approvedClientNames(): Promise<Map<number, string>> {
  const rows = await readerDb().select({ id: clients.id, name: clients.name }).from(clients).where(eq(clients.nameApproved, true));
  return new Map(rows.map((r) => [r.id, r.name]));
}

type Row = typeof p.$inferSelect;

async function toCards(rows: Row[]): Promise<ProjectCard[]> {
  const [cats, names] = await Promise.all([categoriesFor(rows.map((r) => r.id)), approvedClientNames()]);
  return Promise.all(
    rows.map(async (r) => ({
      slug: r.slug,
      title: r.title,
      clientName: (r.clientId ? names.get(r.clientId) : undefined) ?? r.facilityName ?? undefined,
      location: r.location,
      categories: cats.get(r.id) ?? [],
      summary: r.summary,
      image: await getMedia(r.featuredMediaId),
    })),
  );
}

const newest = [desc(sql`coalesce(${p.completionDate}::timestamptz, ${p.createdAt})`), desc(p.id)];

export const listProjects = cache(async (categorySlug?: string): Promise<ProjectCard[]> => {
  const db = readerDb();
  if (!categorySlug) return toCards(await db.select().from(p).orderBy(desc(p.featuredOnHome), ...newest));
  const rows = await db
    .select({ project: getViewSelectedFields(p) })
    .from(p)
    .innerJoin(projectCategories, eq(projectCategories.projectId, p.id))
    .innerJoin(serviceCategories, eq(serviceCategories.id, projectCategories.categoryId))
    .where(eq(serviceCategories.slug, categorySlug))
    .orderBy(desc(p.featuredOnHome), ...newest);
  return toCards(rows.map((r) => r.project));
});

export const featuredProjects = cache(async () =>
  toCards(await readerDb().select().from(p).where(eq(p.featuredOnHome, true)).orderBy(...newest).limit(6)),
);

/** Categories with ≥ 1 published project, in the services' display order (FR-012; spec 004 FR-012). */
export const populatedCategories = cache(async () =>
  readerDb()
    .selectDistinct({ id: serviceCategories.id, slug: serviceCategories.slug, title: serviceCategories.title, order: vPublishedServices.sortOrder })
    .from(projectCategories)
    .innerJoin(p, eq(p.id, projectCategories.projectId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, projectCategories.categoryId))
    .leftJoin(vPublishedServices, eq(vPublishedServices.categoryId, serviceCategories.id))
    .orderBy(vPublishedServices.sortOrder, serviceCategories.id),
);

export const getProject = cache(async (slug: string) => {
  const db = readerDb();
  const [row] = await db.select().from(p).where(eq(p.slug, slug)).limit(1);
  if (!row) return undefined;
  const [card] = await toCards([row]);
  const gallery = await db.select().from(projectGallery).where(eq(projectGallery.projectId, row.id)).orderBy(projectGallery.position);
  const services = await db
    .select({ slug: vPublishedServices.slug, title: vPublishedServices.title })
    .from(vPublishedServices)
    .innerJoin(projectCategories, eq(projectCategories.categoryId, vPublishedServices.categoryId))
    .where(eq(projectCategories.projectId, row.id))
    .orderBy(vPublishedServices.sortOrder);
  return {
    ...card!,
    id: row.id,
    projectType: row.projectType ?? undefined,
    overview: row.overview ?? undefined,
    scope: row.scope ?? undefined,
    execution: row.execution ?? undefined,
    completionDate: row.completionDateVerified && row.completionDate ? row.completionDate : undefined,
    seoTitle: row.seoTitle ?? undefined,
    seoDescription: row.seoDescription ?? undefined,
    gallery: (await Promise.all(gallery.map(async (g) => ({ image: await getMedia(g.mediaId), caption: g.caption ?? undefined })))).filter((g) => g.image) as { image: MediaInfo; caption?: string }[],
    services,
  };
});

/** Up to 3 published projects sharing a category, featured first then newest (FR-014). */
export async function relatedProjects(projectId: number): Promise<ProjectCard[]> {
  const db = readerDb();
  const cats = db.select({ id: projectCategories.categoryId }).from(projectCategories).where(eq(projectCategories.projectId, projectId));
  const rows = await db
    .selectDistinct({ project: getViewSelectedFields(p), featured: p.featuredOnHome, sortKey: sql`coalesce(${p.completionDate}::timestamptz, ${p.createdAt})` })
    .from(p)
    .innerJoin(projectCategories, eq(projectCategories.projectId, p.id))
    .where(and(ne(p.id, projectId), inArray(projectCategories.categoryId, cats)))
    .orderBy(desc(p.featuredOnHome), desc(sql`coalesce(${p.completionDate}::timestamptz, ${p.createdAt})`))
    .limit(3);
  return toCards(rows.map((r) => r.project));
}

export const allProjectSlugs = cache(async () => (await readerDb().select({ slug: p.slug }).from(p)).map((r) => r.slug));
