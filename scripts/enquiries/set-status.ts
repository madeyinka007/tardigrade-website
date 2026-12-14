// pnpm enquiries:set-status <id> <in_progress|closed> [--by "Name"]
import "../env";
import { closeAll, connect } from "../../src/db/connect";
import { setStatus, type Status } from "./ops";

const [id, to] = process.argv.slice(2);
const byIdx = process.argv.indexOf("--by");
const actor = byIdx > 0 ? process.argv[byIdx + 1]! : (process.env.USER ?? "website team");
if (!id || !to || !["new", "in_progress", "closed"].includes(to)) {
  console.error("usage: pnpm enquiries:set-status <id> <in_progress|closed> [--by Name]");
  process.exit(2);
}
setStatus(connect("migrator"), id, to as Status, actor)
  .then(() => console.log(`Enquiry ${id} is now ${to}.`))
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(closeAll);
