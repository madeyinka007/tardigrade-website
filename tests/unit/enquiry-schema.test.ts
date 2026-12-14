import { describe, expect, it } from "vitest";
import { MESSAGES, readForm, validate } from "@/lib/enquiry/schema";

const valid = { fullName: "Ada Obi", email: "ada@company.com", phone: "+234 802 268 8892", serviceOfInterest: "hvac-solutions", message: "We need a chiller assessed.", consent: true };

describe("enquiry schema (contracts/enquiry-submission.md)", () => {
  it("accepts a valid enquiry and drops empty optional fields", () => {
    const r = validate({ ...valid, organisation: "", subject: "  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.organisation).toBeUndefined();
  });

  it("reports all six required-field errors with the exact copy", () => {
    const r = validate({ consent: false });
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.errors).toEqual({
        fullName: MESSAGES.fullName, email: MESSAGES.email, phone: MESSAGES.phone,
        serviceOfInterest: MESSAGES.serviceOfInterest, message: MESSAGES.message, consent: MESSAGES.consent,
      });
  });

  it.each([
    ["fullName", "A", MESSAGES.fullName],
    ["email", "not-an-email", MESSAGES.email],
    ["phone", "abc123", MESSAGES.phone],
    ["phone", "123", MESSAGES.phone],
    ["serviceOfInterest", "plumbing", MESSAGES.serviceOfInterest],
    ["serviceOfInterest", "solar-energy-systems", MESSAGES.serviceOfInterest], // renamed in spec 004
    ["message", "short", MESSAGES.message],
    ["subject", "x".repeat(151), MESSAGES.subject],
  ])("rejects invalid %s", (field, value, message) => {
    const r = validate({ ...valid, [field]: value });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[field as keyof typeof r.errors]).toBe(message);
  });

  it.each([
    "electrical-engineering", "mechanical-engineering", "hvac-solutions", "cctv-and-surveillance",
    "smart-home-automations", "renewable-energy", "maintenance-and-consultations", "general", "other",
  ])("accepts service of interest %s (spec 004 data-model.md enquiries.service_of_interest)", (v) => {
    expect(validate({ ...valid, serviceOfInterest: v }).ok).toBe(true);
  });

  it("reads consent from a checkbox and ignores unknown fields", () => {
    const fd = new FormData();
    Object.entries({ ...valid, consent: "on", admin: "true" }).forEach(([k, v]) => fd.set(k, String(v)));
    const { raw, values } = readForm(fd);
    expect(raw.consent).toBe(true);
    expect(values).not.toHaveProperty("admin");
  });
});
