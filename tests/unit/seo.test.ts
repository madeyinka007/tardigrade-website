import { beforeAll, describe, expect, it } from "vitest";
import { articleLd, breadcrumbLd, serviceLd } from "@/lib/seo/jsonld";
import { buildMetadata, truncate } from "@/lib/seo/metadata";

beforeAll(() => {
  process.env.SITE_URL = "https://www.example.com";
});

describe("buildMetadata (contracts/routes.md)", () => {
  it("builds title pattern, canonical and Open Graph", () => {
    const m = buildMetadata({ title: "Projects", description: "d", path: "/projects" });
    expect(m.title).toEqual({ absolute: "Projects | Tardigrade Integrated Technology" });
    expect(m.alternates?.canonical).toBe("https://www.example.com/projects");
    expect(m.openGraph).toMatchObject({ url: "https://www.example.com/projects", type: "website", locale: "en_GB" });
  });
  it("supports noindex and article type", () => {
    const m = buildMetadata({ title: "A", description: "d", path: "/blog/a", type: "article", noindex: true });
    expect(m.robots).toEqual({ index: false, follow: true });
    expect(m.openGraph).toMatchObject({ type: "article" });
  });
  it("truncates on a word boundary", () => {
    expect(truncate("alpha beta gamma", 12)).toBe("alpha beta…");
  });
});

describe("JSON-LD builders", () => {
  it("BreadcrumbList positions and absolute URLs", () => {
    const ld = breadcrumbLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]);
    expect(ld.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.example.com" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.example.com/services" },
    ]);
  });
  it("Service and Article reference the organisation", () => {
    expect(serviceLd({ title: "HVAC Solutions", shortDescription: "x", slug: "hvac-solutions" })).toMatchObject({ "@type": "Service", provider: { "@id": "https://www.example.com/#organization" } });
    const a = articleLd({ title: "T", excerpt: "E", slug: "t", publishedAt: new Date("2026-01-01"), updatedAt: new Date("2026-01-02") });
    expect(a).toMatchObject({ "@type": "Article", datePublished: "2026-01-01T00:00:00.000Z", author: { "@id": "https://www.example.com/#organization" } });
  });
});
