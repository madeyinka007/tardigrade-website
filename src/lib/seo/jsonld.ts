import type { Company } from "@/db/queries/shared";
import { siteUrl } from "../site";

type Crumb = { name: string; path: string };

export function organizationLd(c: Company) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${siteUrl()}/#organization`,
    name: c.name,
    url: siteUrl(),
    description: c.shortDescription,
    foundingDate: String(c.establishedYear),
    email: c.email,
    telephone: c.phones,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.addressStreet,
      addressLocality: `${c.addressArea}, ${c.addressCity}`,
      addressCountry: c.addressCountry === "Nigeria" ? "NG" : c.addressCountry,
    },
    areaServed: c.serviceCoverage,
  };
}

export function breadcrumbLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${siteUrl()}${it.path === "/" ? "" : it.path}` })),
  };
}

export function serviceLd(s: { title: string; shortDescription: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.shortDescription,
    url: `${siteUrl()}/services/${s.slug}`,
    serviceType: s.title,
    provider: { "@id": `${siteUrl()}/#organization` },
    areaServed: { "@type": "Country", name: "Nigeria" },
  };
}

export function articleLd(a: { title: string; excerpt: string; slug: string; publishedAt: Date; updatedAt: Date; authorName?: string; image?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    url: `${siteUrl()}/blog/${a.slug}`,
    datePublished: a.publishedAt.toISOString(),
    dateModified: a.updatedAt.toISOString(),
    author: a.authorName ? { "@type": "Person", name: a.authorName } : { "@id": `${siteUrl()}/#organization` },
    publisher: { "@id": `${siteUrl()}/#organization` },
    ...(a.image ? { image: a.image } : {}),
  };
}
