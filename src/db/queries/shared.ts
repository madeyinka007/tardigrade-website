import "server-only";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { readerDb } from "../client";
import { companyInfo, media, vPublishedServices } from "../schema";
import { mediaUrl } from "@/lib/media-url";

export type MediaInfo = { id: number; key: string; src: string; alt: string; width: number; height: number; caption: string | null };

/** Removes null/undefined/empty values so templates can omit sections (FR-031). */
export function compact<T extends Record<string, unknown>>(o: T): { [K in keyof T]?: NonNullable<T[K]> } {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)),
  ) as never;
}

export const getCompanyInfo = cache(async () => {
  const [row] = await readerDb().select().from(companyInfo).limit(1);
  if (!row) throw new Error("company_info is empty: run pnpm content:sync");
  return row;
});

export type Company = Awaited<ReturnType<typeof getCompanyInfo>>;

export function formatAddress(c: Pick<Company, "addressStreet" | "addressArea" | "addressCity" | "addressCountry">): string {
  return [c.addressStreet, c.addressArea, c.addressCity, c.addressCountry].join(", ");
}

export const getServiceMenu = cache(async () =>
  readerDb()
    .select({ slug: vPublishedServices.slug, title: vPublishedServices.title })
    .from(vPublishedServices)
    .orderBy(asc(vPublishedServices.sortOrder)),
);

const getAllMedia = cache(async (): Promise<Map<number, MediaInfo>> => {
  const rows = await readerDb().select().from(media);
  return new Map(
    rows.map((m) => [m.id, { id: m.id, key: m.key, src: mediaUrl(m.storageKey), alt: m.decorative ? "" : m.alt, width: m.width, height: m.height, caption: m.caption }]),
  );
});

export async function getMedia(id: number | null | undefined): Promise<MediaInfo | undefined> {
  if (!id) return undefined;
  return (await getAllMedia()).get(id);
}

export async function getMediaByKey(key: string | null | undefined): Promise<MediaInfo | undefined> {
  if (!key) return undefined;
  for (const m of (await getAllMedia()).values()) if (m.key === key) return m;
  return undefined;
}

/** Lookup for the Markdown renderer's media: references. */
export async function mediaLookup() {
  const all = await getAllMedia();
  const byKey = new Map([...all.values()].map((m) => [m.key, m]));
  return (key: string) => byKey.get(key);
}

