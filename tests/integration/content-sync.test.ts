import { eq } from "drizzle-orm";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadContent } from "../../scripts/content/load";
import { prepareMedia } from "../../scripts/content/media";
import { syncBundle } from "../../scripts/content/sync";
import { projects, services } from "../../src/db/schema";
import { freshTestDb } from "./helpers";

let t: Awaited<ReturnType<typeof freshTestDb>>;
let pool: Pool;
const load = (roots = ["content", "content/fixtures/base"]) => loadContent(roots).bundle;
const sync = async (b = load()) => syncBundle(t.db as never, b, await prepareMedia(b.media, b.mediaRoots));
const snapshot = async () => (await pool.query("SELECT slug, title, summary, status, updated_at IS NOT NULL AS u FROM projects ORDER BY slug")).rows;

beforeAll(async () => {
  t = await freshTestDb("sync");
  pool = t.pool;
});
afterAll(async () => pool?.end());

describe("content:sync (contracts/content-release.md)", () => {
  it("loads content, and a second run changes nothing", async () => {
    await sync();
    const first = await snapshot();
    await sync();
    expect(await snapshot()).toEqual(first);
    expect((await t.db.select().from(services)).map((s) => s.slug).sort()).toEqual(["electrical-engineering", "hvac-solutions", "mechanical-engineering", "solar-energy-systems"]);
  });

  it("deletes the row of a removed file and rebuilds join tables", async () => {
    const b = load();
    b.projects = b.projects.filter((p) => p.slug !== "fixture-complete-project");
    await sync(b);
    expect(await t.db.select().from(projects).where(eq(projects.slug, "fixture-complete-project"))).toHaveLength(0);
    const orphans = await pool.query("SELECT count(*)::int AS n FROM project_gallery g LEFT JOIN projects p ON p.id = g.project_id WHERE p.id IS NULL");
    expect(orphans.rows[0].n).toBe(0);
  });

  it("rolls back everything when a write fails (database unchanged)", async () => {
    await sync();
    const before = await snapshot();
    const b = load();
    b.projects[0] = { ...b.projects[0]!, summary: "CHANGED" };
    b.projects.push({ ...b.projects[1]!, slug: "bad", categories: ["no-such-category"] }); // fails mid-transaction
    await expect(sync(b)).rejects.toThrow();
    expect(await snapshot()).toEqual(before);
  });
});
