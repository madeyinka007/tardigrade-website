// Shared enquiry validation (client and server). Field rules: data-model.md enquiries.*;
// messages: contracts/enquiry-submission.md "Error messages (exact copy)".
import { z } from "zod";

// Spec 004: the seven services in the owner's order, then General and Other
// (data-model.md enquiries.service_of_interest; labels = services.title).
export const SERVICE_OPTIONS = [
  { value: "electrical-engineering", label: "Electrical Engineering" },
  { value: "mechanical-engineering", label: "Mechanical Engineering" },
  { value: "hvac-solutions", label: "HVAC" },
  { value: "cctv-and-surveillance", label: "CCTV & Surveillance" },
  { value: "smart-home-automations", label: "Smart Home Automations" },
  { value: "renewable-energy", label: "Renewable Energy" },
  { value: "maintenance-and-consultations", label: "Maintenance & Consultations" },
  { value: "general", label: "General Engineering Enquiry" },
  { value: "other", label: "Other" },
] as const;

export type ServiceValue = (typeof SERVICE_OPTIONS)[number]["value"];
export const serviceLabel = (v: string) => SERVICE_OPTIONS.find((o) => o.value === v)?.label ?? v;

export const MESSAGES = {
  fullName: "Enter your full name.",
  email: "Enter a valid email address, like name@company.com.",
  phone: "Enter a phone number using digits, spaces, + or -.",
  serviceOfInterest: "Choose the service you are interested in.",
  message: "Tell us about your project (at least 10 characters).",
  consent: "Please agree to the Privacy Policy so we can respond to your enquiry.",
  organisation: "Keep this under 150 characters.",
  projectLocation: "Keep this under 150 characters.",
  subject: "Keep this under 150 characters.",
} as const;

const optional150 = (msg: string) =>
  z
    .string()
    .trim()
    .max(150, msg)
    .optional()
    .transform((v) => (v ? v : undefined));

export const enquirySchema = z.object({
  fullName: z.string(MESSAGES.fullName).trim().min(2, MESSAGES.fullName).max(100, MESSAGES.fullName),
  organisation: optional150(MESSAGES.organisation),
  email: z.string(MESSAGES.email).trim().max(254, MESSAGES.email).pipe(z.email(MESSAGES.email)),
  phone: z.string(MESSAGES.phone).trim().regex(/^[0-9 +()-]{7,20}$/, MESSAGES.phone),
  serviceOfInterest: z.enum(SERVICE_OPTIONS.map((o) => o.value) as [ServiceValue, ...ServiceValue[]], MESSAGES.serviceOfInterest),
  projectLocation: optional150(MESSAGES.projectLocation),
  subject: optional150(MESSAGES.subject),
  message: z.string(MESSAGES.message).trim().min(10, MESSAGES.message).max(5000, "Keep your message under 5,000 characters."),
  consent: z.literal(true, MESSAGES.consent),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type Field = keyof EnquiryInput;
export const FIELD_ORDER: Field[] = ["fullName", "organisation", "email", "phone", "serviceOfInterest", "projectLocation", "subject", "message", "consent"];
export const FIELD_LABELS: Record<Field, string> = {
  fullName: "Full Name",
  organisation: "Company / Organisation",
  email: "Email Address",
  phone: "Phone Number",
  serviceOfInterest: "Service of Interest",
  projectLocation: "Project Location",
  subject: "Subject",
  message: "Project Description / Message",
  consent: "Privacy Policy consent",
};

export type Values = Partial<Record<Field, string>>;

/** Reads form fields; unknown fields are ignored (contract). */
export function readForm(fd: FormData): { raw: Record<string, unknown>; values: Values } {
  const values: Values = {};
  for (const f of FIELD_ORDER) {
    const v = fd.get(f);
    if (typeof v === "string") values[f] = v;
  }
  const raw = { ...values, consent: values.consent === "on" || values.consent === "true" };
  return { raw, values };
}

export function validate(raw: Record<string, unknown>): { ok: true; data: EnquiryInput } | { ok: false; errors: Partial<Record<Field, string>> } {
  const r = enquirySchema.safeParse(raw);
  if (r.success) return { ok: true, data: r.data };
  const errors: Partial<Record<Field, string>> = {};
  for (const issue of r.error.issues) {
    const f = issue.path[0] as Field;
    if (f && !errors[f]) errors[f] = issue.message;
  }
  return { ok: false, errors };
}
