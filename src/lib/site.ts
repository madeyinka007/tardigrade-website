export const SITE_NAME = "Tardigrade Integrated Technology";
export const POSITIONING = "Engineering Solutions Built on Experience, Precision and Reliability";

export function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function isProductionSite(): boolean {
  return !!process.env.PRODUCTION_SITE_URL && siteUrl() === process.env.PRODUCTION_SITE_URL.replace(/\/$/, "");
}

export function formatDate(d: Date | string): string {
  // "15 March, 2025" per the design system's date style, Africa/Lagos time.
  const date = typeof d === "string" ? new Date(d) : d;
  const parts = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${get("day")} ${get("month")}, ${get("year")}`;
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^+0-9]/g, "")}`;
