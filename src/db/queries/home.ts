import "server-only";
import { eq } from "drizzle-orm";
import { readerDb } from "../client";
import { clients, homeSettings } from "../schema";
import { featuredProjects } from "./projects";
import { listServices } from "./services";
import { getMedia, getMediaByKey } from "./shared";

export async function getHome() {
  const db = readerDb();
  const [settings] = await db.select().from(homeSettings).limit(1);
  if (!settings) throw new Error("home_settings is empty: run pnpm content:sync");
  const slides = await Promise.all(settings.heroSlides.map(async (sl) => ({ ...sl, image: await getMediaByKey(sl.mediaKey) })));
  // Client display rules (data-model.md clients.name_approved / clients.logo_approved).
  const approved = await db.select().from(clients).where(eq(clients.nameApproved, true)).orderBy(clients.name);
  const clientList = await Promise.all(
    approved.map(async (c) => ({ name: c.name, logo: c.logoApproved ? await getMedia(c.logoMediaId) : undefined })),
  );
  return { settings, slides, services: await listServices(), projects: await featuredProjects(), clients: clientList };
}
