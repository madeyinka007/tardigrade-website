# Data Model: Header Navigation and "Get Quote" CTA

**Feature**: `002-header-nav-quote-cta` | **Date**: 2026-12-14 | **Plan**: [plan.md](plan.md)

**No database or content-model changes.** Tables, migrations and `content/` files from
`specs/001-corporate-website/data-model.md` are unchanged.

## Affected existing data

| Data | Change |
|---|---|
| `enquiries.subject` (001 data-model.md) | None to the column. When the visitor arrives via "Get Quote" the form pre-fills it with "Quote request"; the visitor may edit or clear it. Existing rules apply (optional, ≤ 150 characters). |
| `enquiries.service_of_interest` | None. Still pre-selected from `?service=` (now also passed by "Get Quote" on service pages). |

## Navigation definition (static, in code)

The header items are fixed by the spec, not content-managed:

| Order | Label | Destination | Current when path is |
|---|---|---|---|
| 1 | Home | `/` | `/` |
| 2 | About Us | `/about` | `/about` |
| 3 | Services | `/services` (+ list of the 4 services) | `/services` or `/services/*` |
| 4 | Projects | `/projects` | `/projects` or `/projects/*` |
| 5 | Blog | `/blog` | `/blog` or `/blog/*` |
| 6 | Contact | `/contact` | `/contact` or `/contact/*` |

CTA: "Get Quote" → see [contracts/contact-prefill.md](contracts/contact-prefill.md).
