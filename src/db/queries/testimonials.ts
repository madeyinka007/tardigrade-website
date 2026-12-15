import "server-only";
import { asc, eq } from "drizzle-orm";
import { readerDb } from "../client";
import { clients, testimonials } from "../schema";
import { getMedia, type MediaInfo } from "./shared";

export type Testimonial = {
  slug: string;
  quote: string;
  personName: string;
  personRole: string;
  organisation?: string;
  photo?: MediaInfo;
  initials: string;
  sample: boolean;
};

/** First letters of the first two words of a name ("Sample Client" → "SC"). */
export const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/**
 * Home testimonials (spec 007 data-model.md "Read model"). The organisation is shown only when the
 * client's name is approved; the photo only when photo_approved. Samples are dropped once the site
 * is launched (LAUNCHED=true), a runtime backstop to the strict content check (research.md R5).
 */
export async function listTestimonials(): Promise<Testimonial[]> {
  const rows = await readerDb()
    .select({ t: testimonials, clientName: clients.name, clientApproved: clients.nameApproved })
    .from(testimonials)
    .leftJoin(clients, eq(testimonials.clientId, clients.id))
    .orderBy(asc(testimonials.sortOrder));
  const launched = process.env.LAUNCHED === "true";
  return Promise.all(
    rows
      .filter((r) => !(launched && r.t.sample))
      .map(async ({ t, clientName, clientApproved }) => ({
        slug: t.slug,
        quote: t.quote,
        personName: t.personName,
        personRole: t.personRole,
        organisation: clientApproved && clientName ? clientName : undefined,
        photo: t.photoApproved ? await getMedia(t.photoMediaId) : undefined,
        initials: initialsOf(t.personName),
        sample: t.sample,
      })),
  );
}
