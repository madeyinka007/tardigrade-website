import { randomUUID } from "node:crypto";

/** One-time form token (duplicate guard, data-model.md enquiries.form_token) and render time (spam timing). */
export function issueFormTicket(): { formToken: string; startedAt: number } {
  return { formToken: randomUUID(), startedAt: Date.now() };
}
