// Driver selection shared by the app (src/db/client.ts) and scripts (no 'server-only' here).
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Db = ReturnType<typeof drizzlePg<typeof schema>>;
export type DbRole = "reader" | "writer" | "migrator";

const envVar: Record<DbRole, string> = {
  reader: "DATABASE_URL_READER",
  writer: "DATABASE_URL_WRITER",
  migrator: "DATABASE_URL_MIGRATOR",
};

const cache = new Map<DbRole, Db>();
const pools: Pool[] = [];

export function connect(role: DbRole): Db {
  const existing = cache.get(role);
  if (existing) return existing;
  const url = process.env[envVar[role]];
  if (!url) throw new Error(`${envVar[role]} is not set`);
  const driver = process.env.DATABASE_DRIVER ?? "pg";
  let db: Db;
  if (driver === "neon-http") {
    // neon-http and node-postgres expose the same query builder surface we use.
    db = drizzleNeon(neon(url), { schema }) as unknown as Db;
  } else if (driver === "pg") {
    const pool = new Pool({ connectionString: url, max: role === "migrator" ? 1 : 5 });
    pools.push(pool);
    db = drizzlePg(pool, { schema });
  } else {
    throw new Error(`Unknown DATABASE_DRIVER "${driver}" (expected pg or neon-http)`);
  }
  cache.set(role, db);
  return db;
}

export async function closeAll(): Promise<void> {
  await Promise.all(pools.splice(0).map((p) => p.end()));
  cache.clear();
}
