# Implementation Plan: Home Clients Section with Four Commitments

**Branch**: `006-home-clients-approach` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-home-clients-approach/spec.md`; builds on specs
001–005 (merged); constitution v1.1.0.

## Summary

Rebuild the home "Our Clients" section to the owner's reference: a left-aligned pill and heading
with previous/next buttons, four numbered commitments (01. Quality, 02. Compliance, 03. Delivery,
04. Cost Saving) with icon discs along a full-width line with dots, and a grid of approved client
logos in a rounded outline. Approach: the commitments become editable content (`home_settings.commitments`,
migration 0003); the row reuses the services carousel's native scroll-snap viewport with a shared,
generalised enhancer; the grid has fixed columns, with blank cells completing the last row. Client approval rules are
unchanged, but the section now shows even before any client is approved. Details:
[research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, Drizzle ORM, Zod, vendored Tardigrade
design system (no new dependencies)

**Storage**: PostgreSQL: one new jsonb column on `home_settings` ([data-model.md](data-model.md))

**Testing**: Vitest (content schema and rules), integration (home query), Playwright (7 projects incl.
no-JS, reduced motion), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s, CLS ≤ 0.1, JS ≤ 175 KB (no new script; enhancer shared)

**Constraints**: WCAG 2.2 AA; works without JS; no overflow at 320px; token-only styling; client
names and logos only with written approval

**Scale/Scope**: 1 rewritten component, 1 generalised enhancer, 1 migration, content schema and
rules, CSS, fixtures, tests, brief and docs

No NEEDS CLARIFICATION items remain (research R1–R10).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | Titles from the owner; heading from the brief; descriptions drafted and flagged `pending-signoff` (launch gate); client names and logos only when approved; no placeholder logos | ✅ | ✅ |
| II. Design System as single visual source | `tg-pretitle`, `tg-head`, `tg-disc`, `tg-i`, carousel viewport; proposed: commitment icons (P22), timeline row and `--disc-xl` (P23), logo grid and `--logo-cell` (P24) | ✅ | ✅ |
| III. Accessible by default | `h2`/`h3` order; ordered list; focusable labelled scroller; named buttons; no fake tab stops (R4); logo alt = name; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered; buttons only with JS; native scrolling without JS; fixed sizes; lazy logos | ✅ | ✅ |
| V. Structured, editable content | Commitments in `content/home.yaml` → `home_settings`; numbers derived | ✅ | ✅ |
| VI. Search visibility | Section `h2` under the page `h1`; text content in HTML | ✅ | ✅ |
| VII. Conversion & enquiry integrity | No change to enquiry paths | ✅ | ✅ |
| Brief alignment | `notes.md` Home Section 6 updated | ✅ | ✅ |

**Result**: PASS, no deviations. One spec adjustment during planning: the highlight follows hover
only, so commitments do not become extra tab stops (spec FR-005, research R4).

## Project Structure

### Documentation (this feature)

```text
specs/006-home-clients-approach/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── reference.png
├── contracts/clients-section.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
drizzle/0003_home_commitments.sql + meta            # NEW: commitments column + CHECK
src/db/schema/company.ts                            # homeSettings.commitments, COMMITMENT_ICONS
scripts/content/schemas.ts, rules.ts, sync.ts       # commitments schema, sign-off warning, sync
content/home.yaml                                   # four commitments (drafted descriptions)
content/fixtures/base/clients.yaml (+ media)        # more approved fixture clients
src/components/home/ClientsSection.tsx              # NEW: replaces Clients in HomeSections.tsx
src/components/enhance/CarouselEnhancer.tsx         # generalised from ServicesCarouselEnhancer
src/components/home/ServicesCarousel.tsx            # use CarouselEnhancer
src/app/page.tsx                                    # use ClientsSection
src/styles/ds-extensions.css                        # icons, timeline row, logo grid, tokens
tests/unit (content), tests/integration (home), tests/e2e/home.spec.ts, tests/a11y/pages.spec.ts
notes.md, docs/design-system-proposals.md (P22–P24), docs/content-guide.md,
docs/content-review-checklist.md, specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: Changes inside the existing app; one migration; no routes or dependencies.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R10 (components, scrolling, line and dots, highlight, wording,
  storage, icons, logo grid, tests, performance).
- [data-model.md](data-model.md): Commitment, home settings column, client rules.
- [contracts/clients-section.md](contracts/clients-section.md): structure, layout, behaviour.
- [quickstart.md](quickstart.md): validation per story and gates.

## Complexity Tracking

No constitution deviations.
