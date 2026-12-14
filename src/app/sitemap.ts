import type { MetadataRoute } from "next";
import { allArticleSlugs, listArticles, populatedArticleCategories } from "@/db/queries/articles";
import { getPage } from "@/db/queries/pages";
import { allProjectSlugs, populatedCategories } from "@/db/queries/projects";
import { listServices } from "@/db/queries/services";
import { siteUrl } from "@/lib/site";

/** Published routes only (FR-041); /contact/thank-you excluded (contracts/routes.md). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${siteUrl()}${p}`;
  const [services, projects, cats, articles, aCats, blog, privacy] = await Promise.all([
    listServices(), allProjectSlugs(), populatedCategories(), allArticleSlugs(), populatedArticleCategories(), listArticles(1), getPage("privacy-policy"),
  ]);
  const paths = [
    "/", "/about", "/services", "/projects", "/blog", "/contact",
    ...(privacy ? ["/privacy-policy"] : []),
    ...services.map((s) => `/services/${s.slug}`),
    ...cats.map((c) => `/projects/category/${c.slug}`),
    ...projects.map((s) => `/projects/${s}`),
    ...Array.from({ length: Math.max(0, blog.pages - 1) }, (_, i) => `/blog/page/${i + 2}`),
    ...aCats.map((c) => `/blog/category/${c.slug}`),
    ...articles.map((s) => `/blog/${s}`),
  ];
  return paths.map((p) => ({ url: u(p === "/" ? "" : p) || siteUrl() }));
}
