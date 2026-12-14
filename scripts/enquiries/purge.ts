// pnpm enquiries:purge: enquiries older than 24 months, rate-limit hashes older than 24 h (R15).
import "../env";
import { closeAll, connect } from "../../src/db/connect";
import { purge } from "./ops";

purge(connect("migrator"))
  .then((r) => console.log(`purge: enquiries=${r.enquiries} attempts=${r.attempts}`))
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(closeAll);
