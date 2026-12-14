import { describe, expect, it, vi } from "vitest";
import { handleEnquiry, type EnquiryDeps } from "@/lib/enquiry/handler";
import { clientIp, hashIp } from "@/lib/enquiry/rate-limit";

const NOW = new Date("2026-12-14T10:00:00Z");
const TOKEN = "3b241101-e2bb-4255-8caf-4136c566a962";

function form(over: Record<string, string> = {}) {
  const fd = new FormData();
  const base: Record<string, string> = {
    fullName: "Ada Obi", email: "ada@company.com", phone: "+234 802 268 8892", serviceOfInterest: "hvac-solutions",
    message: "We need a chiller assessed.", consent: "on", formToken: TOKEN, startedAt: String(NOW.getTime() - 60_000),
    "cf-turnstile-response": "tok", website: "",
  };
  Object.entries({ ...base, ...over }).forEach(([k, v]) => fd.set(k, v));
  return fd;
}

function deps(over: Partial<EnquiryDeps> = {}) {
  const store = new Map<string, number>();
  const tokens = new Set<string>();
  const d: EnquiryDeps & { inserted: unknown[]; mails: unknown[]; marks: [string, boolean][] } = {
    inserted: [], mails: [], marks: [],
    async insert(e) {
      if (tokens.has(e.formToken)) return { id: "", inserted: false };
      tokens.add(e.formToken);
      d.inserted.push(e);
      return { id: `id-${d.inserted.length}`, inserted: true };
    },
    async markNotified(id, sent) { d.marks.push([id, sent]); },
    attempts: { async record(h) { store.set(h, (store.get(h) ?? 0) + 1); return store.get(h)!; } },
    async notifyAddress() { return "tardigradeintegrated@gmail.com"; },
    mailer: async (n) => { d.mails.push(n); },
    verify: async () => "passed",
    now: () => NOW,
    ...over,
  };
  return d;
}

describe("handleEnquiry (contracts/enquiry-submission.md)", () => {
  it("stores then notifies, returning success", async () => {
    const d = deps();
    expect(await handleEnquiry(form(), "1.2.3.4", d)).toEqual({ status: "success" });
    expect(d.inserted).toHaveLength(1);
    expect(d.inserted[0]).toMatchObject({ spamCheck: "passed", formToken: TOKEN, submittedAt: NOW });
    expect(d.marks).toEqual([["id-1", true]]);
    const mail = d.mails[0] as { subject: string; text: string; replyTo: string };
    expect(mail.subject).toBe("New enquiry: HVAC Solutions – Ada Obi");
    expect(mail.replyTo).toBe("ada@company.com");
    // body contains every submitted value and the enquiry id
    for (const v of ["Ada Obi", "ada@company.com", "+234 802 268 8892", "HVAC Solutions", "We need a chiller assessed.", "Enquiry id: id-1", "Company / Organisation: —"]) expect(mail.text).toContain(v);
  });

  it("returns field errors and values without storing", async () => {
    const d = deps();
    const r = await handleEnquiry(form({ email: "bad", message: "" }), "1.2.3.4", d);
    expect(r.status).toBe("invalid");
    if (r.status === "invalid") {
      expect(Object.keys(r.errors).sort()).toEqual(["email", "message"]);
      expect(r.values.fullName).toBe("Ada Obi");
    }
    expect(d.inserted).toHaveLength(0);
  });

  it.each([[{ website: "http://spam" }], [{ startedAt: String(NOW.getTime() - 1000) }]])("silently succeeds for spam %o without storing", async (over) => {
    const d = deps();
    expect(await handleEnquiry(form(over), "1.2.3.4", d)).toEqual({ status: "success" });
    expect(d.inserted).toHaveLength(0);
  });

  it("rate limits the 6th attempt from one IP within 10 minutes", async () => {
    const d = deps();
    for (let i = 0; i < 5; i++) await handleEnquiry(form({ formToken: `3b241101-e2bb-4255-8caf-4136c566a9${String(i).padStart(2, "0")}` }), "1.2.3.4", d);
    const r = await handleEnquiry(form({ formToken: "3b241101-e2bb-4255-8caf-4136c566a999" }), "1.2.3.4", d);
    expect(r.status).toBe("rate_limited");
    expect(d.inserted).toHaveLength(5);
  });

  it("uses the last x-forwarded-for entry so a spoofed prefix still counts against the real IP", async () => {
    expect(clientIp("1.2.3.4, 9.9.9.9")).toBe("9.9.9.9");
    const seen: string[] = [];
    const d = deps({ attempts: { async record(h) { seen.push(h); return 1; } } });
    await handleEnquiry(form(), clientIp("1.2.3.4, 9.9.9.9"), d);
    expect(seen).toEqual([hashIp("9.9.9.9")]);
  });

  it("stores as unverified when Turnstile is unreachable", async () => {
    const d = deps({ verify: async () => "unreachable" });
    expect((await handleEnquiry(form(), "1.2.3.4", d)).status).toBe("success");
    expect(d.inserted[0]).toMatchObject({ spamCheck: "unverified" });
  });

  it("returns not_verified on explicit Turnstile failure", async () => {
    const d = deps({ verify: async () => "failed" });
    const r = await handleEnquiry(form(), "1.2.3.4", d);
    expect(r.status).toBe("not_verified");
    expect(d.inserted).toHaveLength(0);
  });

  it("returns unavailable with values when the database fails", async () => {
    const d = deps({ insert: async () => { throw new Error("db down"); } });
    const r = await handleEnquiry(form(), "1.2.3.4", d);
    expect(r.status).toBe("unavailable");
    if (r.status === "unavailable") expect(r.values.message).toBe("We need a chiller assessed.");
  });

  it("still succeeds when email fails, leaving notification_sent false", async () => {
    const d = deps({ mailer: async () => { throw new Error("smtp down"); } });
    expect((await handleEnquiry(form(), "1.2.3.4", d)).status).toBe("success");
    expect(d.marks).toEqual([["id-1", false]]);
  });

  it("treats a repeated formToken as success without a second insert", async () => {
    const d = deps();
    await handleEnquiry(form(), "1.2.3.4", d);
    const mailer = vi.fn();
    expect(await handleEnquiry(form(), "1.2.3.4", { ...d, mailer })).toEqual({ status: "success" });
    expect(d.inserted).toHaveLength(1);
    expect(mailer).not.toHaveBeenCalled();
  });
});
