"use client";
import Script from "next/script";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitEnquiry } from "@/app/contact/actions";
import type { EnquiryState } from "@/lib/enquiry/handler";
import { FIELD_LABELS, FIELD_ORDER, SERVICE_OPTIONS, validate, readForm, type Field, type Values } from "@/lib/enquiry/schema";

type Props = { preselect?: string; defaultSubject?: string; formToken: string; startedAt: number; turnstileSiteKey?: string; phones: string[]; email: string };

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="tg-btn tg-btn--solid" type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? "Sending…" : "Send Enquiry"}
      <span className="tg-disc"><span className="tg-i tg-i--arrow-up-right" aria-hidden="true" /></span>
    </button>
  );
}

/**
 * Progressively enhanced enquiry form (research.md R5, G3): visible labels, error summary, per-field
 * errors, values kept on error, works without JS through the same Server Action.
 */
export function EnquiryForm({ preselect, defaultSubject, formToken, startedAt, turnstileSiteKey, phones, email }: Props) {
  const [state, action] = useActionState<EnquiryState, FormData>(submitEnquiry, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const serverErrors = state.status === "invalid" ? state.errors : {};
  const errors: Partial<Record<Field, string>> = { ...serverErrors, ...clientErrors };
  const values: Values = "values" in state ? state.values : {};
  const errorFields = FIELD_ORDER.filter((f) => errors[f]);

  useEffect(() => {
    if (state.status === "invalid") summaryRef.current?.focus();
    else if (state.status !== "idle") alertRef.current?.focus();
  }, [state]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const v = validate(readForm(new FormData(e.currentTarget)).raw);
    if (!v.ok) {
      e.preventDefault();
      setClientErrors(v.errors);
      requestAnimationFrame(() => summaryRef.current?.focus());
    } else setClientErrors({});
  };
  const onBlur = (f: Field) => (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!errors[f]) return; // only re-check fields already in error, so typing is not interrupted
    const form = e.currentTarget.form!;
    const v = validate(readForm(new FormData(form)).raw);
    setClientErrors((prev) => {
      const next = { ...prev };
      if (v.ok || !v.errors[f]) delete next[f];
      else next[f] = v.errors[f];
      return next;
    });
  };

  const describedBy = (f: Field, hint?: boolean) => [hint ? `${f}-hint` : "", errors[f] ? `${f}-error` : ""].filter(Boolean).join(" ") || undefined;
  const err = (f: Field) => errors[f] && <p className="form-error" id={`${f}-error`}>{errors[f]}</p>;
  const label = (f: Field, required?: boolean) => (
    <label className="form-label" htmlFor={f}>
      {FIELD_LABELS[f]}
      {required ? <span className="req" aria-hidden="true"> *</span> : <span className="form-hint"> (optional)</span>}
    </label>
  );
  const input = (f: Field, type: string, required: boolean, autoComplete?: string, fallback = "") => (
    <div className="form-field">
      {label(f, required)}
      <input
        className="tg-input" id={f} name={f} type={type} required={required} autoComplete={autoComplete}
        defaultValue={values[f] ?? fallback} aria-invalid={errors[f] ? true : undefined} aria-describedby={describedBy(f)} onBlur={onBlur(f)}
      />
      {err(f)}
    </div>
  );

  const alt = (
    <>
      Please try again, or call {phones.map((p, i) => (<span key={p}>{i > 0 && (i === phones.length - 1 ? " or " : ", ")}<a href={`tel:${p.replace(/[^+0-9]/g, "")}`}>{p}</a></span>))}, or email <a href={`mailto:${email}`}>{email}</a>.
    </>
  );

  return (
    <form className="form tg-card" action={action} onSubmit={onSubmit} noValidate aria-labelledby="form-title">
      <h2 className="h3" id="form-title">Send a Project Enquiry</h2>
      <p className="form-hint">Fields marked * are required.</p>

      {errorFields.length > 0 && (
        <div className="error-summary" role="alert" tabIndex={-1} ref={summaryRef} aria-labelledby="error-summary-title">
          <h2 id="error-summary-title">There {errorFields.length === 1 ? "is a problem" : `are ${errorFields.length} problems`} with your enquiry</h2>
          <ul>
            {errorFields.map((f) => (
              <li key={f}><a href={`#${f}`}>{errors[f]}</a></li>
            ))}
          </ul>
        </div>
      )}
      {(state.status === "rate_limited" || state.status === "unavailable" || state.status === "not_verified") && (
        <div className="form-alert" role="alert" tabIndex={-1} ref={alertRef}>
          <p>
            {state.status === "rate_limited" && "We have received several enquiries from your connection in a short time. "}
            {state.status === "unavailable" && "We could not send your enquiry just now. "}
            {state.status === "not_verified" && "We couldn't verify this submission. "}
            {alt}
          </p>
          <p className="form-hint">Your details are still in the form.</p>
        </div>
      )}

      <div className="form-grid">
        {input("fullName", "text", true, "name")}
        {input("organisation", "text", false, "organization")}
        {input("email", "email", true, "email")}
        {input("phone", "tel", true, "tel")}
        <div className="form-field">
          {label("serviceOfInterest", true)}
          <select
            className="tg-input" id="serviceOfInterest" name="serviceOfInterest" required
            defaultValue={values.serviceOfInterest ?? preselect ?? ""} aria-invalid={errors.serviceOfInterest ? true : undefined}
            aria-describedby={describedBy("serviceOfInterest")} onBlur={onBlur("serviceOfInterest")}
          >
            <option value="">Select a service</option>
            {SERVICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {err("serviceOfInterest")}
        </div>
        {input("projectLocation", "text", false, "address-level2")}
        <div className="form-field form-field--full">{input("subject", "text", false, undefined, defaultSubject)}</div>
        <div className="form-field form-field--full">
          {label("message", true)}
          <textarea
            className="tg-input" id="message" name="message" required rows={6} defaultValue={values.message ?? ""}
            aria-invalid={errors.message ? true : undefined} aria-describedby={describedBy("message")} onBlur={onBlur("message")}
          />
          {err("message")}
        </div>
        <div className="form-field form-field--full">
          <label className="form-check" htmlFor="consent">
            <input
              type="checkbox" id="consent" name="consent" required defaultChecked={values.consent === "on"}
              aria-invalid={errors.consent ? true : undefined} aria-describedby={describedBy("consent")}
            />
            <span>I agree to the <a href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a> and to Tardigrade contacting me about this enquiry. <span className="req" aria-hidden="true">*</span></span>
          </label>
          {err("consent")}
        </div>
      </div>

      <div className="hp-field" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="formToken" value={formToken} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {turnstileSiteKey && (
        <>
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-size="flexible" data-appearance="interaction-only" />
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
        </>
      )}
      <div>
        <Submit />
      </div>
    </form>
  );
}
