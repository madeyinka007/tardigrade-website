import "server-only";
import { eq } from "drizzle-orm";
import { readerDb } from "../client";
import { clients, homeSettings } from "../schema";
import { featuredProjects, populatedCategories } from "./projects";
import { listServices } from "./services";
import { getMedia, getMediaByKey } from "./shared";

export async function getHome() {
  const db = readerDb();
  const [settings] = await db.select().from(homeSettings).limit(1);
  if (!settings) throw new Error("home_settings is empty: run pnpm content:sync");
  const slides = await Promise.all(settings.heroSlides.map(async (sl) => ({ ...sl, image: await getMediaByKey(sl.mediaKey) })));
  const clientList = await listApprovedClients();
  const projects = await featuredProjects();
  return { settings, slides, services: await listServices(), projects, featuredFilters: await featuredFilters(projects), clients: clientList };
}

/** Clients the company has approved for display (data-model.md clients.name_approved / clients.logo_approved). */
export async function listApprovedClients() {
  const approved = await readerDb().select().from(clients).where(eq(clients.nameApproved, true)).orderBy(clients.name);
  return Promise.all(approved.map(async (c) => ({ name: c.name, logo: c.logoApproved ? await getMedia(c.logoMediaId) : undefined })));
}

export type ProjectFilter = { slug: string; label: string; href: string; count: number };

/**
 * Home showcase filters (spec 005 data-model.md "Project filter"): All, then each category used by a
 * featured project, in the services' display order (populatedCategories()).
 */
async function featuredFilters(projects: Awaited<ReturnType<typeof featuredProjects>>): Promise<ProjectFilter[]> {
  const counts = new Map<string, number>();
  for (const p of projects) for (const c of p.categories) counts.set(c.slug, (counts.get(c.slug) ?? 0) + 1);
  const cats = (await populatedCategories()).filter((c) => counts.has(c.slug));
  return [
    { slug: "all", label: "All", href: "/projects", count: projects.length },
    ...cats.map((c) => ({ slug: c.slug, label: c.title, href: `/projects/category/${c.slug}`, count: counts.get(c.slug)! })),
  ];
}
