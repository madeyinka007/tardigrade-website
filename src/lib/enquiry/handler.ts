// Enquiry handling, exactly as contracts/enquiry-submission.md "Server side effects":
// validate → honeypot/timing → rate limit → Turnstile → insert (status new) → notify → result.
import { readForm, validate, type Field, type Values } from "./schema";
import { buildNotification, type Mailer } from "./notify";
import { overLimit, type AttemptStore } from "./rate-limit";
import { isHoneypotOrTooFast, verifyTurnstile } from "./spam";
import type { EnquiryInput } from "./schema";

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<Field, string>>; values: Values }
  | { status: "rate_limited"; values: Values }
  | { status: "unavailable"; values: Values }
  | { status: "not_verified"; values: Values }
  | { status: "success" };

export type InsertResult = { id: string; inserted: boolean };

export interface EnquiryDeps {
  insert(e: EnquiryInput & { formToken: string; spamCheck: "passed" | "unverified"; submittedAt: Date }): Promise<InsertResult>;
  markNotified(id: string, sent: boolean): Promise<void>;
  attempts: AttemptStore;
  notifyAddress(): Promise<string>;
  mailer: Mailer;
  verify?: typeof verifyTurnstile;
  now?: () => Date;
  log?: (event: string, ms: number) => void;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function handleEnquiry(fd: FormData, ip: string | undefined, deps: EnquiryDeps): Promise<EnquiryState> {
  const t0 = Date.now();
  const now = deps.now?.() ?? new Date();
  const log = (e: string) => deps.log?.(e, Date.now() - t0);
  const { raw, values } = readForm(fd);

  const v = validate(raw);
  if (!v.ok) {
    log("invalid");
    return { status: "invalid", errors: v.errors, values };
  }
  if (isHoneypotOrTooFast(fd, now.getTime())) {
    log("spam");
    return { status: "success" }; // silent: nothing stored
  }
  const formToken = String(fd.get("formToken") ?? "");
  if (!UUID.test(formToken)) {
    log("bad_token");
    return { status: "unavailable", values };
  }
  try {
    if (await overLimit(deps.attempts, ip, now)) {
      log("rate_limited");
      return { status: "rate_limited", values };
    }
  } catch {
    log("db_error");
    return { status: "unavailable", values };
  }
  const ts = await (deps.verify ?? verifyTurnstile)(fd.get("cf-turnstile-response") as string | null, ip);
  if (ts === "failed") {
    log("not_verified");
    return { status: "not_verified", values };
  }

  let result: InsertResult;
  try {
    result = await deps.insert({ ...v.data, formToken, spamCheck: ts === "passed" ? "passed" : "unverified", submittedAt: now });
  } catch {
    log("db_error");
    return { status: "unavailable", values };
  }
  if (!result.inserted) {
    log("duplicate");
    return { status: "success" }; // same formToken already stored (e.g. double submit)
  }

  // Email failure never fails the request; the scheduled resend job retries (R7).
  try {
    const to = await deps.notifyAddress();
    await deps.mailer(buildNotification({ ...v.data, id: result.id, submittedAt: now }, to));
    await deps.markNotified(result.id, true);
  } catch {
    await deps.markNotified(result.id, false).catch(() => {});
    log("notify_failed");
  }
  log("stored");
  return { status: "success" };
}
