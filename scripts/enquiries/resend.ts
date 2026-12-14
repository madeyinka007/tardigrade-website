// pnpm enquiries:resend (scheduled every 10 minutes in .github/workflows/scheduled.yml)
import "../env";
import { closeAll, connect } from "../../src/db/connect";
import { defaultMailer } from "../../src/lib/enquiry/notify";
import { resendUnsent } from "./ops";

resendUnsent(connect("migrator"), defaultMailer())
  .then((r) => {
    console.log(`resend: sent=${r.sent} failed=${r.failed} exhausted=${r.exhausted}`);
    if (r.exhausted > 0) {
      console.log(`::error::${r.exhausted} enquiry notification(s) failed 5 times; check pnpm enquiries:list --status new`);
      process.exitCode = 1;
    }
  })
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(closeAll);
