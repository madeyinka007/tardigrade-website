// pnpm enquiries:list [--status new|in_progress|closed]. Prints to the terminal only.
import "../env";
import { desc, eq } from "drizzle-orm";
import { closeAll, connect } from "../../src/db/connect";
import { enquiries } from "../../src/db/schema";

const i = process.argv.indexOf("--status");
const status = i > 0 ? (process.argv[i + 1] as "new" | "in_progress" | "closed") : undefined;
const db = connect("migrator");
db.select().from(enquiries).where(status ? eq(enquiries.status, status) : undefined).orderBy(desc(enquiries.submittedAt))
  .then((rows) => {
    for (const r of rows) {
      console.log(`\n${r.id}  [${r.status}]  ${r.submittedAt.toISOString()}  notified=${r.notificationSent}  spam=${r.spamCheck}`);
      console.log(`  ${r.fullName}${r.organisation ? ` (${r.organisation})` : ""} <${r.email}> ${r.phone}`);
      console.log(`  ${r.serviceOfInterest}${r.projectLocation ? ` · ${r.projectLocation}` : ""}${r.subject ? ` · ${r.subject}` : ""}`);
      console.log(`  ${r.message.replace(/\s+/g, " ").slice(0, 300)}`);
    }
    console.log(`\n${rows.length} enquir${rows.length === 1 ? "y" : "ies"}.`);
  })
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(closeAll);
