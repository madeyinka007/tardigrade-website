import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadContent } from "../../scripts/content/load";
import { prepareMedia } from "../../scripts/content/media";
import { syncBundle } from "../../scripts/content/sync";
import { freshTestDb, roleClient } from "./helpers";

let pool: Pool;

beforeAll(async () => {
  const t = await freshTestDb("roles");
  pool = t.pool;
  const { bundle } = loadContent(["content", "content/fixtures/base"]);
  await syncBundle(t.db as never, bundle, await prepareMedia(bundle.media, bundle.mediaRoots));
  await pool.query(
    `INSERT INTO enquiries (form_token, full_name, email, phone, service_of_interest, message, consent_given, consent_at, spam_check)
     VALUES (gen_random_uuid(), 'Test Person', 't@example.com', '+234 800 000 0000', 'general', 'Testing role isolation', true, now(), 'passed')`,
  );
});
afterAll(async () => pool?.end());

async function as(kind: "READER" | "WRITER", sql: string) {
  const c = roleClient(kind, "roles");
  await c.connect();
  try {
    return await c.query(sql);
  } finally {
    await c.end();
  }
}

describe("least-privilege roles (research.md R3, FR-028)", () => {
  it("reader cannot read enquiries or attempts", async () => {
    await expect(as("READER", "SELECT * FROM enquiries")).rejects.toThrow(/permission denied/);
    await expect(as("READER", "SELECT * FROM submission_attempts")).rejects.toThrow(/permission denied/);
  });
  it("reader cannot read draft rows: status-bearing tables only through published views", async () => {
    await expect(as("READER", "SELECT * FROM projects")).rejects.toThrow(/permission denied/);
    const r = await as("READER", "SELECT slug FROM v_published_projects WHERE slug = 'fixture-draft-project'");
    expect(r.rowCount).toBe(0);
    const ok = await as("READER", "SELECT count(*)::int AS n FROM v_published_projects");
    expect(ok.rows[0].n).toBeGreaterThan(0);
  });
  it("writer can insert an enquiry but cannot read its personal data or any content", async () => {
    const ins = await as(
      "WRITER",
      `INSERT INTO enquiries (form_token, full_name, email, phone, service_of_interest, message, consent_given, consent_at, spam_check)
       VALUES (gen_random_uuid(), 'Writer Test', 'w@example.com', '+234 800 000 0001', 'general', 'Insert allowed', true, now(), 'passed') RETURNING id`,
    );
    expect(ins.rowCount).toBe(1);
    await expect(as("WRITER", "SELECT full_name, email FROM enquiries")).rejects.toThrow(/permission denied/);
    await expect(as("WRITER", "SELECT * FROM company_info")).rejects.toThrow(/permission denied/);
    await expect(as("WRITER", "UPDATE enquiries SET status = 'closed'")).rejects.toThrow(/permission denied/);
  });
});
