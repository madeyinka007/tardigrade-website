import { eq } from "drizzle-orm";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadContent } from "../../scripts/content/load";
import { prepareMedia } from "../../scripts/content/media";
import { syncBundle } from "../../scripts/content/sync";
import { projects, services } from "../../src/db/schema";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as schema from "../../src/db/schema";
import { freshTestDb, roleClient, testUrl } from "./helpers";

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
    expect((await t.db.select().from(services).orderBy(services.sortOrder)).map((s) => s.slug)).toEqual([
      "electrical-engineering",
      "mechanical-engineering",
      "hvac-solutions",
      "cctv-and-surveillance",
      "smart-home-automations",
      "renewable-energy",
      "maintenance-and-consultations",
    ]);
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

/** Migrations folder truncated to the first `n` entries (to start from an older schema). */
function migrationsUpTo(n: number) {
  const dir = mkdtempSync(path.join(tmpdir(), "tg-mig-"));
  cpSync("drizzle", dir, { recursive: true });
  const j = JSON.parse(readFileSync(path.join(dir, "meta/_journal.json"), "utf8"));
  j.entries = j.entries.slice(0, n);
  writeFileSync(path.join(dir, "meta/_journal.json"), JSON.stringify(j));
  return dir;
}

describe("migration 0002 seven services (spec 004 data-model.md \"Migration\")", () => {
  let p: Pool;
  afterAll(async () => p?.end());

  it("renames solar in place, keeps project links and enquiries, then syncs seven services", async () => {
    // freshTestDb applies all migrations; rebuild the same database at 0001 instead.
    const fresh = await freshTestDb("mig7");
    await fresh.pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;");
    await fresh.pool.query("GRANT USAGE ON SCHEMA public TO tg_reader, tg_enquiry_writer");
    p = fresh.pool;
    const db = drizzle(p, { schema });
    await migrate(db, { migrationsFolder: migrationsUpTo(2) });

    await p.query(`INSERT INTO service_categories (title, slug) VALUES ('HVAC','hvac'),('Mechanical','mechanical'),('Electrical','electrical'),('Solar','solar')`);
    await p.query(`INSERT INTO services (slug, category_id, title, short_description, full_description, capability_groups, sort_order, status)
      SELECT s.slug, c.id, s.title, 'x', 'x', '[]'::jsonb, s.o, 'published' FROM (VALUES
        ('hvac-solutions','hvac','HVAC Solutions',1),('mechanical-engineering','mechanical','Mechanical Engineering',2),
        ('electrical-engineering','electrical','Electrical Engineering',3),('solar-energy-systems','solar','Solar Energy Systems',4)) AS s(slug, cat, title, o)
      JOIN service_categories c ON c.slug = s.cat`);
    await p.query(`INSERT INTO projects (slug, title, location, summary, status) VALUES ('fixture-draft-project','P','Lagos','S','draft')`);
    await p.query(`INSERT INTO project_categories (project_id, category_id) SELECT p.id, c.id FROM projects p, service_categories c WHERE c.slug = 'solar'`);
    await p.query(`INSERT INTO enquiries (form_token, full_name, email, phone, service_of_interest, message, consent_given, consent_at, spam_check)
      VALUES (gen_random_uuid(), 'Ada Obi', 'ada@example.com', '+234 800 000 0000', 'solar-energy-systems', 'A message long enough for the checks.', true, now(), 'passed')`);
    const solarId = (await p.query("SELECT id FROM service_categories WHERE slug='solar'")).rows[0].id;

    await migrate(db, { migrationsFolder: "drizzle" });
    const cat = await p.query("SELECT id, title FROM service_categories WHERE slug = 'renewable'");
    expect(cat.rows[0]).toEqual({ id: solarId, title: "Renewable Energy" });
    expect((await p.query("SELECT count(*)::int AS n FROM service_categories WHERE slug = 'solar'")).rows[0].n).toBe(0);
    const link = await p.query(`SELECT c.slug FROM project_categories pc JOIN projects pr ON pr.id = pc.project_id
      JOIN service_categories c ON c.id = pc.category_id WHERE pr.slug = 'fixture-draft-project'`);
    expect(link.rows.map((r) => r.slug)).toEqual(["renewable"]);
    expect((await p.query("SELECT service_of_interest FROM enquiries")).rows[0].service_of_interest).toBe("renewable-energy");

    const b = loadContent(["content", "content/fixtures/base"]).bundle;
    await syncBundle(db as never, b, await prepareMedia(b.media, b.mediaRoots));

    const svc = await p.query("SELECT slug FROM services ORDER BY sort_order");
    expect(svc.rows.map((r) => r.slug)).toEqual([
      "electrical-engineering", "mechanical-engineering", "hvac-solutions", "cctv-and-surveillance",
      "smart-home-automations", "renewable-energy", "maintenance-and-consultations",
    ]);
    const reader = roleClient("READER", "mig7");
    await reader.connect();
    try {
      const r = await reader.query("SELECT card_summary, icon FROM v_published_services WHERE slug = 'cctv-and-surveillance'");
      expect(r.rows[0].icon).toBe("cctv");
      expect(r.rows[0].card_summary).toBeTruthy();
    } finally {
      await reader.end();
    }
  });
});

// Spec 006 (data-model.md Client.nameApproved, Client.logoApproved): getHome() against the test DB.
describe("home clients section data (spec 006)", () => {
  let getHome: typeof import("../../src/db/queries/home").getHome;
  let approved: string[] = [];
  beforeAll(async () => {
    await sync();
    process.env.DATABASE_URL_READER = testUrl("READER", "sync"); // readerDb() connects lazily, so this points it at the test DB
    ({ getHome } = await import("../../src/db/queries/home"));
    approved = (await pool.query("SELECT slug FROM clients WHERE name_approved")).rows.map((r) => r.slug);
  });
  afterAll(async () => {
    await pool.query("UPDATE clients SET name_approved = true WHERE slug = ANY($1)", [approved]);
    await pool.query("UPDATE clients SET logo_approved = true WHERE slug = ANY($1) AND logo_media_id IS NOT NULL", [approved]);
  });

  it("returns the four commitments in order", async () => {
    const { settings } = await getHome();
    expect(settings.commitments.map((c) => c.title)).toEqual(["Quality", "Compliance", "Delivery", "Cost Saving"]);
  });

  it("a name-approved client without logo approval has no logo", async () => {
    await pool.query("UPDATE clients SET logo_approved = false WHERE slug = 'fixture-client-alpha'");
    const { clients } = await getHome();
    expect(clients.find((c) => c.name === "Fixture Client Alpha")).toEqual({ name: "Fixture Client Alpha", logo: undefined });
  });

  it("with no name-approved client the list is empty and the commitments remain", async () => {
    await pool.query("UPDATE clients SET logo_approved = false, name_approved = false");
    const { clients, settings } = await getHome();
    expect(clients).toEqual([]);
    expect(settings.commitments).toHaveLength(4);
  });
});
