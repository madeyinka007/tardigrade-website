import type { MetadataRoute } from "next";
import { isProductionSite, siteUrl } from "@/lib/site";

/** Allow all on the production domain; preview/staging hosts are not indexed. */
export default function robots(): MetadataRoute.Robots {
  return isProductionSite()
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl()}/sitemap.xml` }
    : { rules: { userAgent: "*", disallow: "/" } };
}
