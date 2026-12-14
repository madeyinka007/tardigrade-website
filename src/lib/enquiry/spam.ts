// Spam checks without an inaccessible CAPTCHA (research.md R6).
export const MIN_FILL_MS = 3000;

export function isHoneypotOrTooFast(fd: FormData, now = Date.now()): boolean {
  const hp = fd.get("website");
  if (typeof hp === "string" && hp.trim() !== "") return true;
  const started = Number(fd.get("startedAt"));
  if (!Number.isFinite(started) || started <= 0) return true;
  return now - started < MIN_FILL_MS;
}

export type TurnstileResult = "passed" | "failed" | "unreachable";

export async function verifyTurnstile(token: string | null, ip: string | undefined, fetchImpl: typeof fetch = fetch): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "unreachable";
  // No token = no JavaScript (Turnstile needs JS). The form must still work (spec edge case), so the
  // enquiry is stored as unverified; honeypot, timing and rate limit still apply.
  if (!token) return "unreachable";
  try {
    const body = new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) });
    const res = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return "unreachable";
    const json = (await res.json()) as { success?: boolean };
    return json.success ? "passed" : "failed";
  } catch {
    return "unreachable";
  }
}
