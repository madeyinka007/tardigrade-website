// Build-time redirects (contracts/routes.md): a valid project category with no published projects
// sends /projects/category/{slug} to /projects (spec edge case "Empty filter result").
// Imported by next.config.ts, so it uses the shared connector (no 'server-only').
import { connect, closeAll } from "../../db/connect";
import { projectCategories, serviceCategories, vPublishedProjects } from "../../db/schema";
import { eq } from "drizzle-orm";

export async function categoryRedirects(): Promise<{ source: string; destination: string; permanent: false }[]> {
  if (!process.env.DATABASE_URL_READER) return [];
  try {
    const db = connect("reader");
    const cats = await db.select({ slug: serviceCategories.slug }).from(serviceCategories);
    const used = await db
      .selectDistinct({ slug: serviceCategories.slug })
      .from(projectCategories)
      .innerJoin(vPublishedProjects, eq(vPublishedProjects.id, projectCategories.projectId))
      .innerJoin(serviceCategories, eq(serviceCategories.id, projectCategories.categoryId));
    const populated = new Set(used.map((u) => u.slug));
    return cats
      .filter((c) => !populated.has(c.slug))
      .map((c) => ({ source: `/projects/category/${c.slug}`, destination: "/projects", permanent: false as const }));
  } catch (e) {
    console.warn("[category-redirects] skipped:", (e as Error).message);
    return [];
  } finally {
    await closeAll();
  }
}
