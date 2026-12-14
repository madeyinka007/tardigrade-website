import { createHash } from "node:crypto";

export const LIMIT = 5;
export const WINDOW_MS = 10 * 60 * 1000;

/**
 * Client IP = the LAST x-forwarded-for entry (appended by Amplify/CloudFront). Earlier entries are
 * client-supplied and ignored, so they cannot be used to dodge the limit (research.md R6).
 */
export function clientIp(xff: string | null | undefined, fallback?: string | null): string | undefined {
  const parts = (xff ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return parts.at(-1) ?? fallback ?? undefined;
}

export function hashIp(ip: string, salt = process.env.IP_HASH_SALT ?? ""): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export interface AttemptStore {
  /** Records an attempt and returns how many attempts (including this one) fall in the window. */
  record(ipHash: string, now: Date, windowStart: Date): Promise<number>;
}

export async function overLimit(store: AttemptStore, ip: string | undefined, now = new Date()): Promise<boolean> {
  if (!ip) return false;
  const n = await store.record(hashIp(ip), now, new Date(now.getTime() - WINDOW_MS));
  return n > LIMIT;
}
