// Local development only: create the login roles that inherit tg_reader / tg_enquiry_writer
// (on Neon these are created once per project, see docs/operations.md). Run before db:migrate.
import "../env";
import { Client } from "pg";

async function main() {
  if (process.env.DATABASE_DRIVER === "neon-http") throw new Error("Refusing to run against Neon.");
  const client = new Client({ connectionString: process.env.DATABASE_URL_MIGRATOR });
  await client.connect();
  for (const [role, pw] of [["tg_reader_login", "reader"], ["tg_writer_login", "writer"]] as const) {
    await client.query(
      `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${role}') THEN CREATE ROLE ${role} LOGIN PASSWORD '${pw}'; END IF; END $$;`,
    );
  }
  await client.end();
  console.log("Local login roles ready.");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
