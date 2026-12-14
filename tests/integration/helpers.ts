import "../../scripts/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, Pool } from "pg";
import * as schema from "../../src/db/schema";

/** Uses a separate database (<name>_test) on the same server so development data is untouched. */
export function testUrl(kind: "MIGRATOR" | "READER" | "WRITER", suffix: string): string {
  const u = new URL(process.env[`DATABASE_URL_${kind}`]!);
  u.pathname = `${u.pathname.replace(/^\//, "")}_test_${suffix}`;
  return u.toString();
}

export async function freshTestDb(suffix: string) {
  const admin = new URL(process.env.DATABASE_URL_MIGRATOR!);
  const dbName = `${admin.pathname.replace(/^\//, "")}_test_${suffix}`;
  admin.pathname = "/postgres";
  const c = new Client({ connectionString: admin.toString() });
  await c.connect();
  await c.query(`DROP DATABASE IF EXISTS ${dbName} WITH (FORCE)`);
  await c.query(`CREATE DATABASE ${dbName}`);
  await c.end();
  const pool = new Pool({ connectionString: testUrl("MIGRATOR", suffix), max: 2 });
  const db = drizzle(pool, { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return { db, pool };
}

export function roleClient(kind: "READER" | "WRITER", suffix: string) {
  return new Client({ connectionString: testUrl(kind, suffix) });
}
