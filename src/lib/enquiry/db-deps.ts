import "server-only";
import { and, count, eq, gte } from "drizzle-orm";
import { readerDb, writerDb } from "@/db/client";
import { companyInfo, enquiries, submissionAttempts } from "@/db/schema";
import type { EnquiryDeps } from "./handler";
import { defaultMailer } from "./notify";

/** Production wiring: writer role for inserts/attempts, reader role for the notify address. */
export function dbDeps(): EnquiryDeps {
  return {
    async insert(e) {
      const rows = await writerDb()
        .insert(enquiries)
        .values({
          formToken: e.formToken,
          fullName: e.fullName,
          organisation: e.organisation ?? null,
          email: e.email,
          phone: e.phone,
          serviceOfInterest: e.serviceOfInterest,
          projectLocation: e.projectLocation ?? null,
          subject: e.subject ?? null,
          message: e.message,
          consentGiven: true,
          consentAt: e.submittedAt,
          submittedAt: e.submittedAt,
          spamCheck: e.spamCheck,
        })
        .onConflictDoNothing({ target: enquiries.formToken })
        .returning({ id: enquiries.id });
      return rows[0] ? { id: rows[0].id, inserted: true } : { id: "", inserted: false };
    },
    async markNotified(id, sent) {
      await writerDb()
        .update(enquiries)
        .set({ notificationSent: sent, notificationAttempts: 1 }) // inline send is always the first attempt
        .where(eq(enquiries.id, id));
    },
    attempts: {
      async record(ipHash, now, windowStart) {
        const db = writerDb();
        await db.insert(submissionAttempts).values({ ipHash, attemptedAt: now });
        const [r] = await db
          .select({ n: count() })
          .from(submissionAttempts)
          .where(and(eq(submissionAttempts.ipHash, ipHash), gte(submissionAttempts.attemptedAt, windowStart)));
        return r?.n ?? 0;
      },
    },
    async notifyAddress() {
      const [row] = await readerDb().select({ to: companyInfo.enquiryNotifyEmail }).from(companyInfo).limit(1);
      if (!row) throw new Error("company_info missing");
      return row.to;
    },
    mailer: defaultMailer(),
    log: (event, ms) => console.info(`[enquiry] ${event} ${ms}ms`),
  };
}
