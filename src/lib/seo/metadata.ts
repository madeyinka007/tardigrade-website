import type { Metadata } from "next";
import { SITE_NAME, siteUrl } from "../site";

type Input = { title: string; description: string; path: string; image?: string; type?: "website" | "article"; absoluteTitle?: boolean; noindex?: boolean };

/** Unique title, description, canonical, Open Graph and Twitter tags (contracts/routes.md). */
export function buildMetadata({ title, description, path, image, type = "website", absoluteTitle, noindex }: Input): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const url = `${siteUrl()}${path === "/" ? "" : path}` || siteUrl();
  const images = [{ url: image ?? "/og-default.png", width: 1200, height: 630 }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: { title: fullTitle, description, url, siteName: SITE_NAME, type, locale: "en_GB", images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: images.map((i) => i.url) },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export function truncate(s: string, n = 160): string {
  return s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`;
}
