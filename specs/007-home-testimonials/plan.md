# Implementation Plan: Home Testimonials Section

**Branch**: `007-home-testimonials` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/007-home-testimonials/spec.md`; builds on specs
001–006 (merged); constitution v1.1.0.

## Summary

Add a testimonials section below "Our Clients" on the home page, matching the owner's reference: a
centred "Testimonials" pill and "What Our Clients Say" heading, and a carousel of white quote cards
(five stars, pale quote mark, quotation, name and role, round photo or initials in the corner
notch) with previous/next buttons at the sides. Approach: the design system's `tg-quote`,
`tg-stars`, `tg-avatar` and `tg-notch` as they are; the shared scroll-snap `CarouselEnhancer`; a new
`testimonials` table fed from `content/testimonials.yaml`. Until real, written-approved
testimonials exist, five clearly marked samples fill the section, each tagged "Sample", and the
launch check blocks them. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, Drizzle ORM, Zod, vendored Tardigrade
design system (no new dependencies)

**Storage**: PostgreSQL: new `testimonials` table, migration 0004 ([data-model.md](data-model.md))

**Testing**: Vitest (content rules), integration (sync, CHECKs, reader grant, query), Playwright (7
projects incl. no-JS, reduced motion), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s, CLS ≤ 0.1, JS ≤ 175 KB (no new script)

**Constraints**: WCAG 2.2 AA; works without JS; no overflow at 320px; token-only styling; no
invented testimonials on the launched site

**Scale/Scope**: 1 component, 1 query, 1 table and migration, content schema/rules/sync, CSS,
fixtures, tests, brief and docs

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-15; research R1–R10).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | No invented testimonials presented as real. Samples use generic attributions, carry a visible "Sample" tag and fail the launch gate; real ones need a written approval record and the client's five-star rating; organisations only when the client name is approved; photos only with consent | ✅ | ✅ |
| II. Design System as single visual source | `tg-quote`, `tg-stars`, `tg-quote__mark`, `tg-avatar`, `tg-notch`, `tg-head`, `tg-pretitle--light`, `tg-disc--outline`; scroll-snap carousel (P17); only a small sample-tag style added (proposal P25) | ✅ | ✅ |
| III. Accessible by default | `figure`/`blockquote`/`figcaption`; stars `aria-hidden` with a text equivalent; named buttons; focusable labelled scroller; photo alt; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered; buttons only with JS; native scroll without JS; shared enhancer; lazy 44px avatars | ✅ | ✅ |
| V. Structured, editable content | `content/testimonials.yaml` → `testimonials` table; order from the file | ✅ | ✅ |
| VI. Search visibility | Section `h2`; quotations in HTML. No review structured data (samples and a hand-picked set must not be marked up as aggregate ratings) | ✅ | ✅ |
| VII. Conversion & enquiry integrity | No change to enquiry paths | ✅ | ✅ |
| Brief alignment | `notes.md` home sections updated | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/007-home-testimonials/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── reference.png
├── contracts/testimonials-section.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
drizzle/0004_testimonials.sql + meta                # NEW: table, CHECKs, reader grant
src/db/schema/testimonials.ts (+ index.ts)          # NEW: testimonials table
src/db/queries/testimonials.ts                      # NEW: listTestimonials()
scripts/content/schemas.ts, load.ts, rules.ts, sync.ts   # testimonials file, rules, sync
content/testimonials.yaml                           # NEW: five sample testimonials
content/fixtures/base/testimonials.yaml (+ media)   # approved fixture testimonial with photo
src/components/home/Testimonials.tsx                # NEW: section and cards
src/app/page.tsx                                    # render after ClientsSection
src/styles/ds-extensions.css                        # carousel layout, card details, sample tag
tests/unit, tests/integration, tests/e2e/home.spec.ts, tests/a11y/pages.spec.ts
notes.md, docs/design-system-proposals.md (P25), docs/content-guide.md,
docs/content-review-checklist.md, docs/testimonial-request-email.md,
specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: Changes inside the existing app; one migration; no routes or dependencies.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R10 (components, carousel, heights and length, stars, samples,
  approvals, storage, placement, tests, performance).
- [data-model.md](data-model.md): Testimonial table and read model.
- [contracts/testimonials-section.md](contracts/testimonials-section.md): structure, layout,
  behaviour.
- [quickstart.md](quickstart.md): validation per story and gates.

## Complexity Tracking

No constitution deviations.
