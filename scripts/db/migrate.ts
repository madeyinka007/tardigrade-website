import "../env";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { migrate as migrateNeon } from "drizzle-orm/neon-http/migrator";
import { closeAll, connect } from "../../src/db/connect";

async function main() {
  const db = connect("migrator");
  const opts = { migrationsFolder: "drizzle" };
  if (process.env.DATABASE_DRIVER === "neon-http") await migrateNeon(db as never, opts);
  else await migrate(db, opts);
  console.log("Migrations applied.");
}

main()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  })
  .finally(closeAll);
