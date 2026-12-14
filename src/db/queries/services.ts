import "server-only";
import { asc, eq, getViewSelectedFields } from "drizzle-orm";
import { cache } from "react";
import { readerDb } from "../client";
import { serviceCategories, vPublishedServices } from "../schema";
import { listProjects } from "./projects";
import { getMedia } from "./shared";

const s = vPublishedServices;

export const listServices = cache(async () => {
  const rows = await readerDb()
    .select({ service: getViewSelectedFields(s), categorySlug: serviceCategories.slug })
    .from(s)
    .innerJoin(serviceCategories, eq(serviceCategories.id, s.categoryId))
    .orderBy(asc(s.sortOrder));
  return Promise.all(rows.map(async ({ service, categorySlug }) => ({ ...service, categorySlug, image: await getMedia(service.featuredMediaId) })));
});

export const getService = cache(async (slug: string) => {
  const all = await listServices();
  const service = all.find((x) => x.slug === slug);
  if (!service) return undefined;
  return { ...service, projects: await listProjects(service.categorySlug) };
});
