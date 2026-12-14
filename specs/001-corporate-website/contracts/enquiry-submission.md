# Contract: Enquiry Submission

One entry point: the `submitEnquiry` **Server Action** bound to the form on `/contact`
(`<form action={…}>` with `useActionState`). Without JavaScript it is a normal browser POST to
`/contact` and the server re-renders the page; with JavaScript the same action runs without a page
reload. See [research.md](../research.md) R5–R7; columns in [data-model.md](../data-model.md)
`enquiries`.

## Fields (both entry points)

| Name | Required | Constraint |
|---|---|---|
| `fullName` | yes | 2–100 chars, trimmed |
| `organisation` | no | ≤ 150 |
| `email` | yes | valid email, ≤ 254 |
| `phone` | yes | 7–20 chars `[0-9 +()-]` |
| `serviceOfInterest` | yes | `hvac-solutions` \| `mechanical-engineering` \| `electrical-engineering` \| `solar-energy-systems` \| `general` \| `other` |
| `projectLocation` | no | ≤ 150 |
| `subject` | no | ≤ 150 |
| `message` | yes | 10–5000 chars |
| `consent` | yes | must equal `"on"` / `true` |
| `cf-turnstile-response` | yes* | Turnstile token (*see failure modes) |
| `website` | — | honeypot; must be empty |
| `formToken` | yes | UUID issued when the form rendered; unique per enquiry (duplicate → success without insert) |
| `startedAt` | — | ms timestamp set when the form rendered; submission < 3s after → treated as spam |

Unknown fields are ignored and never stored.

## Action result

`submitEnquiry(prevState, formData) → EnquiryState`

```ts
type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<Field, string>>; values: Partial<Record<Field, string>> }
  | { status: "rate_limited"; values: … }
  | { status: "unavailable"; values: … }
  | { status: "not_verified"; values: … };
// success never returns: the action calls redirect("/contact/thank-you")
```

| Outcome | Behaviour (no-JS and JS identical) |
|---|---|
| Valid, stored | `redirect("/contact/thank-you")` (303) |
| Validation errors | `invalid`: page shows error summary (focused, `role="alert"`) linking to each field, per-field messages (`aria-describedby`), `aria-invalid="true"`, all `values` restored as `defaultValue` |
| Duplicate `formToken` | `redirect("/contact/thank-you")`; no second insert |
| Spam (honeypot / < 3 s) | `redirect("/contact/thank-you")`; nothing stored |
| Rate limited (> 5 per IP hash / 10 min) | `rate_limited`: message giving phone numbers and email; values kept |
| Turnstile explicit failure | `not_verified`: "We couldn't verify this submission. Please try again or call us." |
| Database failure | `unavailable`: message giving phone numbers and email; values kept |

The submit button shows a pending state and is disabled while the action is in flight (`useFormStatus`),
preventing duplicate submissions; a network failure on the client shows the `unavailable` message
without clearing fields. The Server Action's ID is not a public API and is not documented for
third parties.

## Error messages (exact copy)

| Field | Message |
|---|---|
| fullName | "Enter your full name." |
| email | "Enter a valid email address, like name@company.com." |
| phone | "Enter a phone number using digits, spaces, + or -." |
| serviceOfInterest | "Choose the service you are interested in." |
| message | "Tell us about your project (at least 10 characters)." |
| consent | "Please agree to the Privacy Policy so we can respond to your enquiry." |

## Server side effects (in order)

1. Validate (shared Zod schema) → 2. Honeypot / timing → 3. Rate limit: insert into
   `submission_attempts` and count the IP hash's rows in the last 10 min → 4. Verify Turnstile
   (network failure, or no token because JavaScript is unavailable: continue with
   `spam_check = 'unverified'`; explicit failure: `not_verified`) → 5. `INSERT` into `enquiries` as `tg_enquiry_writer` (`status = 'new'`,
   `submitted_at`, `consent_at`) → 6. Send notification via Amazon SES to
   `company_info.enquiry_notify_email` (read per request via the `tg_reader` connection; `/contact` is
   already rendered on request), `Reply-To` = enquirer, subject
   `New enquiry: {service label} – {fullName}`; body (plain text): every submitted field with its
   label in form order (empty optional fields as "—"), submission time in Africa/Lagos time and the
   enquiry id; no HTML, no tracking; on success set
   `notification_sent = true` → 7. Redirect.

Email failure after a successful insert does **not** fail the request; the scheduled
`enquiries:resend` workflow retries unsent notifications every 10 minutes (max 5 attempts, then
alerts the website team).

## Not provided in this release

No endpoint lists, reads, updates or exports enquiries (FR-027, FR-028); status changes are made by
the website team with the `enquiries:set-status` script.

## Logging

Log outcome category and timing only; never log message bodies, emails or phone numbers.
