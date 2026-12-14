// Enquiry operations for the website team (contracts/content-release.md "Enquiry operations").
// Run with migrator credentials from a developer machine or CI only; never deployed.
import { and, eq, lt, lte } from "drizzle-orm";
import type { Db } from "../../src/db/connect";
import { companyInfo, enquiries, submissionAttempts } from "../../src/db/schema";
import { buildNotification, type Mailer } from "../../src/lib/enquiry/notify";

export type Status = "new" | "in_progress" | "closed";

/** data-model.md "Enquiry state transitions". */
const ALLOWED: Record<Status, Status[]> = { new: ["in_progress", "closed"], in_progress: ["closed"], closed: ["in_progress"] };

export function canTransition(from: Status, to: Status): boolean {
  return ALLOWED[from].includes(to);
}

export async function setStatus(db: Db, id: string, to: Status, actor: string, now = new Date()): Promise<void> {
  const [row] = await db.select({ status: enquiries.status, notes: enquiries.internalNotes }).from(enquiries).where(eq(enquiries.id, id));
  if (!row) throw new Error(`enquiry ${id} not found`);
  if (!canTransition(row.status, to)) throw new Error(`cannot move enquiry from ${row.status} to ${to}`);
  const note = `${now.toISOString()} ${actor}: ${row.status} -> ${to}`;
  await db.update(enquiries).set({ status: to, internalNotes: row.notes ? `${row.notes}\n${note}` : note }).where(eq(enquiries.id, id));
}

export const RETENTION_MONTHS = 24;

export function retentionCutoff(now = new Date()): Date {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - RETENTION_MONTHS);
  return d;
}

export async function purge(db: Db, now = new Date()): Promise<{ enquiries: number; attempts: number }> {
  const e = await db.delete(enquiries).where(lt(enquiries.submittedAt, retentionCutoff(now))).returning({ id: enquiries.id });
  const a = await db
    .delete(submissionAttempts)
    .where(lt(submissionAttempts.attemptedAt, new Date(now.getTime() - 24 * 3600 * 1000)))
    .returning({ id: submissionAttempts.id });
  return { enquiries: e.length, attempts: a.length };
}

export const MAX_ATTEMPTS = 5;

/** Re-sends notifications not yet sent, older than 5 minutes, fewer than 5 attempts (research.md R7). */
export async function resendUnsent(db: Db, mailer: Mailer, now = new Date()): Promise<{ sent: number; failed: number; exhausted: number }> {
  const [c] = await db.select({ to: companyInfo.enquiryNotifyEmail }).from(companyInfo);
  const rows = await db
    .select()
    .from(enquiries)
    .where(and(eq(enquiries.notificationSent, false), lte(enquiries.submittedAt, new Date(now.getTime() - 5 * 60 * 1000)), lt(enquiries.notificationAttempts, MAX_ATTEMPTS)));
  let sent = 0, failed = 0, exhausted = 0;
  for (const r of rows) {
    try {
      await mailer(
        buildNotification(
          {
            id: r.id, submittedAt: r.submittedAt, fullName: r.fullName, organisation: r.organisation ?? undefined, email: r.email, phone: r.phone,
            serviceOfInterest: r.serviceOfInterest, projectLocation: r.projectLocation ?? undefined, subject: r.subject ?? undefined, message: r.message, consent: true,
          },
          c!.to,
        ),
      );
      await db.update(enquiries).set({ notificationSent: true, notificationAttempts: r.notificationAttempts + 1 }).where(eq(enquiries.id, r.id));
      sent++;
    } catch {
      const attempts = r.notificationAttempts + 1;
      await db.update(enquiries).set({ notificationAttempts: attempts }).where(eq(enquiries.id, r.id));
      failed++;
      if (attempts >= MAX_ATTEMPTS) exhausted++;
    }
  }
  return { sent, failed, exhausted };
}
