# Implementation Plan: Simpler Services Page

**Branch**: `009-services-page-simplify` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/009-services-page-simplify/spec.md`; constitution v1.1.0.

## Summary

Make `/services` a short overview: the banner, the "What we do" heading with the seven service cards
(the two introductory paragraphs removed), and the closing call to action. Remove the seven
per-service sections and the "Our engineering approach" section from this page; their content stays
on the service detail pages. One page file changes, plus tests and the brief. Details:
[research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19 (no new dependencies)

**Storage**: N/A ([data-model.md](data-model.md))

**Testing**: Playwright (services e2e), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: unchanged budgets (the page gets lighter)

**Constraints**: WCAG 2.2 AA; unique title and description; heading order

**Scale/Scope**: 1 page file, 1 e2e test, brief and route contract

No NEEDS CLARIFICATION items remain.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | Content removed from the page only; no new wording | ✅ | ✅ |
| II. Design System | Existing components only | ✅ | ✅ |
| III. Accessible by default | Fewer sections; `h1` → `h2` → card headings stay in order; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Less HTML, no script change | ✅ | ✅ |
| V. Structured, editable content | Content files unchanged; detail pages still render them | ✅ | ✅ |
| VI. Search visibility | Title/description unchanged; links to all seven detail pages, which hold the full content | ✅ | ✅ |
| VII. Conversion & enquiry integrity | "Request a Consultation" CTA kept | ✅ | ✅ |
| Brief alignment | `notes.md` Page 03 updated | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

```text
specs/009-services-page-simplify/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/services-page.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks

src/app/services/page.tsx                  # remove lead, per-service sections, approach section
tests/e2e/services.spec.ts                 # overview test updated
notes.md (Page 03), specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: One page changes; `ServiceParts.tsx` stays (used by detail pages).

## Complexity Tracking

No constitution deviations.
