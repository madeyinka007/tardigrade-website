# Implementation Plan: Header Navigation and "Get Quote" Call to Action

**Branch**: `002-header-nav-quote-cta` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-header-nav-quote-cta/spec.md`; builds on the
implemented `specs/001-corporate-website`; constitution v1.1.0.

## Summary

Change the site header to six links (Home, About Us, Services, Projects, Blog, Contact) and replace the
"Contact Us" button with a "Get Quote" button that opens the existing enquiry form with Subject
pre-filled as "Quote request" (plus the service, when clicked on a service page). The change only
affects the header: other calls to action stay as they are (FR-010). Approach: extend the existing
Server Component header and `NavLink` pattern with a small `QuoteLink` client component, add an
`intent=quote` parameter to the already request-rendered contact page, make the CTA visible at
every width with a compact mobile variant, and align the footer label, the brief (`notes.md`) and the
001 routes contract. No data, API or infrastructure changes. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Node.js 22 (unchanged from 001)

**Primary Dependencies**: Next.js 16 App Router, React 19, vendored Tardigrade design system
`1797057957-52a6` (unchanged; no new dependencies)

**Storage**: N/A (no schema or content changes; see [data-model.md](data-model.md))

**Testing**: Playwright e2e (all 7 projects incl. no-JS and 320–1920px), axe, Vitest, Lighthouse CI

**Target Platform**: as 001 (evergreen browsers 320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing single Next.js app)

**Performance Goals**: no regression: page JS ≤ 175 KB (≤ 210 KB `/contact`); `QuoteLink` adds < 1 KB

**Constraints**: works without JavaScript; WCAG 2.2 AA (incl. 24px targets); no horizontal overflow at
320px; token-only styling; no new enquiry fields

**Scale/Scope**: ~6 source files, 2 test files, 2 documents

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-14; research decisions R1–R6).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre-research | Post-design |
|---|---|---|---|
| I. Verified Content Only | No new factual content; "Get Quote" offers an enquiry, not prices or promises (spec Assumptions) | ✅ | ✅ |
| II. Design System as single visual source | Existing `tg-nav`, `tg-btn`, `tg-btn--sm`, `tg-disc` classes; one proposed token (mobile wordmark size). **Six links exceed the NavBar's five-link guidance** | ⚠️ | ⚠️ justified (Complexity Tracking) |
| III. Accessible by default | `aria-current` on one item, plain anchors, `<details>` mobile menu, 24px targets, axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Links rendered as HTML; `QuoteLink` is SSR'd so it works without JS; negligible JS | ✅ | ✅ |
| V. Structured, editable content | Navigation is fixed site structure (not content); no content-model change | ✅ | ✅ |
| VI. Search visibility | Same URLs; `/contact?intent=quote` canonicalises to `/contact` (existing canonical) | ✅ | ✅ |
| VII. Conversion & enquiry integrity | "Get Quote" is not in the brief's CTA set → **update `notes.md`** (task); no new fields; same storage/notification; one header CTA, other CTAs unchanged | ⚠️ | ✅ (brief update is part of this plan) |
| Brand/IA constraints | Header identical on all pages; Services dropdown kept; constitution says "header and footer identical in structure" ✅; nine page types unchanged | ✅ | ✅ |
| Gates 1–6 | Content gate (brief updated), design gate (Stylelint), a11y gate (axe + keyboard e2e), performance gate (lhci), SEO gate (canonical unchanged), form gate (quote submission e2e) | ✅ | ✅ |

**Result**: PASS with one justified deviation (Principle II) recorded below.

## Project Structure

### Documentation (this feature)

```text
specs/002-header-nav-quote-cta/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── header-navigation.md
│   └── contact-prefill.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
src/components/layout/Header.tsx        # six links; QuoteLink replaces "Contact Us" button
src/components/layout/QuoteLink.tsx     # NEW client component: /contact?intent=quote[&service=slug]
src/components/layout/MobileNav.tsx     # "Contact Us" → "Contact"
src/components/layout/Footer.tsx        # Quick Links "Contact Us" → "Contact"
src/app/contact/page.tsx                # read ?intent=quote → defaultSubject
src/components/contact/EnquiryForm.tsx  # defaultSubject prop (submitted values take precedence)
src/styles/ds-extensions.css            # CTA visible at all widths; compact mobile variant; wordmark token
tests/e2e/chrome.spec.ts                # updated header expectations
tests/e2e/quote.spec.ts                 # NEW: quote flows (US2)
notes.md                                # brief: navigation, header, footer, global CTAs
specs/001-corporate-website/contracts/routes.md  # "Global page chrome" points to 002 contract
docs/design-system-proposals.md         # P13: six-link NavBar; P14: mobile wordmark token
```

**Structure Decision**: Change within the existing single Next.js app from 001; no new routes,
tables or deployables.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R6 (pre-fill mechanism, current-service detection, six links, mobile
  CTA, CTA styling, brief alignment).
- [data-model.md](data-model.md): no schema changes; navigation definition table.
- [contracts/header-navigation.md](contracts/header-navigation.md): header/mobile/footer UI contract.
- [contracts/contact-prefill.md](contracts/contact-prefill.md): `intent` and `service` parameters.
- [quickstart.md](quickstart.md): validation per story and automated gates.

## Complexity Tracking

| Violation / deviation | Why needed | Simpler alternative rejected because |
|---|---|---|
| Six header links vs. design-system NavBar guidance of at most five (Principle II) | Owner requires Contact as a navigation item alongside the "Get Quote" CTA (spec FR-001, Assumptions) | Dropping a link or folding Contact into the CTA contradicts the owner's instruction; layout measured to fit at 1024px (research R3). Proposed upstream as P13 |
| Proposed token `--type-wordmark-m` (22px) for the mobile wordmark (Principle II) | Fit wordmark + "Get Quote" + menu button in 288px at 320px (research R4) | Hiding the CTA on mobile fails FR-008; shrinking with an off-token value is disallowed |
