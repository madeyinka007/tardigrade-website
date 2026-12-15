# Implementation Plan: Home Latest Articles Section

**Branch**: `008-home-latest-articles` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/008-home-latest-articles/spec.md`; builds on specs
001–007 (merged); constitution v1.1.0.

## Summary

Add a "Latest Articles" section below the testimonials on the home page, matching the owner's
reference: a centred "Latest Articles" pill and "Read Our Latest News" heading over up to three
cards for the newest published articles (photo with category notch, date and "By {author}", title,
Read More arrow that turns brand on hover and focus). Approach: reuse the blog's `ArticleCard`
(design-system `tg-post`) with a `home` variant, a `latestArticles(3)` query on the existing
published-articles view, and a wrapping, centred card row. No data changes; the section stays hidden
on the live site until the company publishes an article. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, Drizzle ORM, vendored Tardigrade design
system (no new dependencies)

**Storage**: N/A (reads existing published articles; [data-model.md](data-model.md))

**Testing**: Integration (query), Playwright (chromium, webkit, no-JS), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s, CLS ≤ 0.1, JS ≤ 175 KB (no new script; lazy images)

**Constraints**: WCAG 2.2 AA; works without JS; no overflow at 320px; token-only styling; only
approved, published articles

**Scale/Scope**: 1 component, 1 query, a card variant, CSS, tests, brief and docs

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-15; research R1–R6).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | Only published articles (approval and publication date required); drafted articles stay unpublished; the section hides when none exist; no sample articles | ✅ | ✅ |
| II. Design System as single visual source | `tg-post`, `tg-media`, `tg-notch--label`, `tg-meta`, `tg-more`, `tg-head`, `tg-pretitle--light`; the blog card reused, small additions as proposal P26 | ✅ | ✅ |
| III. Accessible by default | One named link per card; hover = focus; visible focus outline; headings in order; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered plain links; no script; lazy images with fixed aspect ratio | ✅ | ✅ |
| V. Structured, editable content | Articles already come from content files; selection is automatic (newest three) | ✅ | ✅ |
| VI. Search visibility | Section `h2`, card `h3`; crawlable links to the blog | ✅ | ✅ |
| VII. Conversion & enquiry integrity | No change to enquiry paths | ✅ | ✅ |
| Brief alignment | `notes.md` home sections updated | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/008-home-latest-articles/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── reference.png
├── contracts/latest-articles-section.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
src/db/queries/articles.ts                 # latestArticles(limit = 3)
src/components/blog/BlogParts.tsx          # ArticleCard variant "home" (date + author, no excerpt)
src/components/home/LatestArticles.tsx     # NEW: section
src/app/page.tsx                           # render after Testimonials
src/styles/ds-extensions.css               # card row, title clamp, hover/focus arrow
tests/integration, tests/e2e/home.spec.ts, tests/a11y/pages.spec.ts
notes.md, docs/design-system-proposals.md (P26), specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: Changes inside the existing app; no routes, data or dependencies added.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R6 (components, data, layout, hover/focus, visibility,
  performance).
- [data-model.md](data-model.md): fields read from published articles.
- [contracts/latest-articles-section.md](contracts/latest-articles-section.md): structure, layout,
  behaviour.
- [quickstart.md](quickstart.md): validation scenarios and gates.

## Complexity Tracking

No constitution deviations.
