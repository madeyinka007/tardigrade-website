# Implementation Plan: Home Projects Showcase

**Branch**: `005-home-projects-showcase` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/005-home-projects-showcase/spec.md`; builds on specs
001–004 (merged); constitution v1.1.0.

## Summary

Replace the home page's three-column project cards with the reference showcase: an "Our Projects"
pill, centred heading, service-category filter pills and a mosaic ("bento") of photo-only tiles that
show a brand overlay, arrow and the project name on hover, focus or touch. Approach: the design
system's `tg-tile`, `tg-pretitle`, `tg-tabs` and `tg-media`; a CSS grid with one pattern per visible
tile count (explicit slots, so filtering never leaves holes); pills rendered as links (no-JS falls
back to the Projects page) that a < 1 KB enhancer turns into in-place filters. No data changes.
Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, vendored Tardigrade design system
`1797057957-52a6` (no new dependencies)

**Storage**: N/A (reads existing featured projects; [data-model.md](data-model.md))

**Testing**: Playwright (home section across 7 projects incl. no-JS, touch emulation, reduced motion),
axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s, CLS ≤ 0.1; JS ≤ 175 KB (enhancer < 1 KB); tile images lazy

**Constraints**: WCAG 2.2 AA (caption contrast, focus, 24px targets); works without JS; no overflow at
320px; token-only styling

**Scale/Scope**: 1 new component + enhancer, CSS, 1 query helper, 2 test files, brief and docs

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-14; research R1–R7).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | Same featured projects and rules; unapproved client names never shown; placeholders instead of stock photos; no new wording except the label "Our Projects" and filter labels from category titles | ✅ | ✅ |
| II. Design System as single visual source | `tg-tile`, `tg-pretitle`, `tg-tabs`, `tg-media`, `tg-btn`; proposed: light pill variant (P19), `--mosaic-row` + patterns (P20), tile overlay on `brand-text` with caption (P21) | ✅ | ✅ |
| III. Accessible by default | One named link per tile; hover = focus; captions always visible on touch; overlay text ≥ 4.5:1 (`brand-text`, not `brand`); live region for filter results; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered tiles and link pills; filters fall back to the Projects page; fixed rows; lazy images | ✅ | ✅ |
| V. Structured, editable content | Selection stays driven by `featuredOnHome` in content files | ✅ | ✅ |
| VI. Search visibility | Section `h2` under the page `h1`; plain links to project and category pages | ✅ | ✅ |
| VII. Conversion & enquiry integrity | No change to enquiry paths; "Explore Our Projects" kept | ✅ | ✅ |
| Brief alignment | `notes.md` Home Section 5 updated with the layout and filters | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/005-home-projects-showcase/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/projects-showcase.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
src/components/home/ProjectsShowcase.tsx              # NEW: section, filters, mosaic tiles
src/components/enhance/ProjectsShowcaseEnhancer.tsx   # NEW: in-place filtering, slots, live region
src/components/home/HomeSections.tsx                  # remove FeaturedProjects grid
src/app/page.tsx                                      # use ProjectsShowcase
src/db/queries/home.ts                                # featured filters (categories in service order)
src/styles/ds-extensions.css                          # mosaic patterns, tile caption/overlay, light pill, drawing
tests/e2e/home.spec.ts                                # US1–US3 checks
tests/a11y/pages.spec.ts                              # section with a tile focused
notes.md, docs/design-system-proposals.md (P19–P21), specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: Changes inside the existing app; no routes, data or dependencies added.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R7 (components, mosaic patterns, captions and contrast, filters,
  data, drawing and label, performance).
- [data-model.md](data-model.md): read model for featured projects and derived filters.
- [contracts/projects-showcase.md](contracts/projects-showcase.md): structure, layout, behaviour.
- [quickstart.md](quickstart.md): validation per story and gates.

## Complexity Tracking

No constitution deviations.
