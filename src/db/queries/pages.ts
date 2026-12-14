import "server-only";
import { eq } from "drizzle-orm";
import { readerDb } from "../client";
import { vPublishedPages } from "../schema";

export async function getPage(slug: string) {
  const [row] = await readerDb().select().from(vPublishedPages).where(eq(vPublishedPages.slug, slug)).limit(1);
  return row;
}
