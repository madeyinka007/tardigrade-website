# Contract: Contact Page Pre-fill Parameters

Extends `specs/001-corporate-website/contracts/routes.md` (`/contact`) and
`contracts/enquiry-submission.md` (no change to submission handling).

| Query parameter | Values | Effect | Invalid value |
|---|---|---|---|
| `service` (existing) | `hvac-solutions`, `mechanical-engineering`, `electrical-engineering`, `solar-energy-systems`, `general`, `other` | Pre-selects Service of Interest | Ignored (no selection) |
| `intent` (new) | `quote` | Subject default value = "Quote request" | Ignored (Subject empty) |

## "Get Quote" link targets

| Current page | `href` |
|---|---|
| `/services/{slug}` (published service) | `/contact?intent=quote&service={slug}` |
| any other page | `/contact?intent=quote` |

## Precedence

Values the visitor submitted (returned with a validation error) always win over pre-fill defaults,
so an edited or cleared Subject is never overwritten. Pre-fill never adds fields or stored data;
submission, storage and notification are unchanged (spec FR-012, constitution VII).
