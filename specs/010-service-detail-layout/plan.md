# Implementation Plan: Service Detail Page Layout

**Branch**: `010-service-detail-layout` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/010-service-detail-layout/spec.md`; builds on specs
001–009; constitution v1.1.0.

## Summary

Restructure the seven service pages (`/services/{slug}`) into banner → two-column area → closing
call to action. The main column holds the technical capabilities and, beneath them, the relevant
project cards. The sidebar holds the design system's sidebar list (`tg-side`, `tg-side-item`) with all
services, the current one marked `aria-current="page"`, and below it a "Need Help?" contact box
(phones, email, "Request a Consultation"). The overview text, "Our approach" steps, FAQ block and
"Why Choose Tardigrade" are removed. At desktop width the sidebar is sticky (CSS only) when the screen
is tall enough; below desktop the columns stack, main content first. No data, script or dependency
changes. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, Drizzle ORM, vendored Tardigrade design
system (no new dependencies)

**Storage**: N/A (reads existing services, projects and company contact data;
[data-model.md](data-model.md))

**Testing**: Playwright (chromium, webkit, no-JS), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: service pages LCP ≤ 2.5 s, CLS ≤ 0.1, JS ≤ 175 KB (no new script)

**Constraints**: WCAG 2.2 AA; works without JS; no overflow at 320px; token-only styling; no new
content or contact details

**Scale/Scope**: 1 page restructured, 2 small components, removal of 4 unused components, CSS,
tests, brief and docs

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-16; research R1–R8).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | No new wording beyond the headings "All Services" and "Need Help?" and one supporting line; contact details are the published company phones and email already in the footer; projects only when published | ✅ | ✅ |
| II. Design System as single visual source | `tg-side`, `tg-side__title`, `tg-side-item` (with `aria-current`), `tg-disc`, `tg-card`, `tg-phone`, `tg-btn`, `tg-checklist`, the existing project card and `detail-layout`; the only additions (wrapping sidebar items, sticky column, contact box spacing) are token-only and recorded as proposal P27 | ✅ | ✅ |
| III. Accessible by default | Sidebar is a `nav` labelled by its visible heading (distinct from "Primary" and the footer navs); current page via `aria-current`; DOM order = stacked reading order; headings h1 → h2 → h3; focus outline from the design system; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered links; sticky by CSS only; no script; fewer sections than today | ✅ | ✅ |
| V. Structured, editable content | Services list from `listServices()` (content order); contact box from `content/company.yaml`; nothing hard-coded except the two headings and button label | ✅ | ✅ |
| VI. Search visibility | Title, description and Service JSON-LD unchanged; every service page now links to all others (stronger internal linking). The longer overview text is no longer on the page; the capability lists remain as the main indexable content (owner's choice, spec Clarifications) | ✅ | ✅ |
| VII. Conversion & enquiry integrity | Two routes to the pre-selected enquiry form (sidebar button and closing CTA) plus tap-to-call and email links | ✅ | ✅ |
| Brief alignment | `notes.md` Page 04 updated; Page 01 "Why Choose" note updated | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/010-service-detail-layout/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/service-detail-page.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
src/app/services/[slug]/page.tsx            # new structure; drops overview, approach, FAQ, Why Choose
src/components/services/ServiceSidebar.tsx  # NEW: services nav + "Need Help?" contact box
src/components/services/ServiceParts.tsx    # remove ProcessSteps, DEFAULT_PROCESS, FaqList (unused)
src/components/home/HomeSections.tsx        # remove WhyChoose (unused)
src/components/projects/ProjectCard.tsx     # optional sizes prop for the narrower column
src/styles/ds-extensions.css                # .service-layout: sticky aside, wrapping side items, contact box
tests/e2e/services.spec.ts, tests/a11y/pages.spec.ts
notes.md, docs/design-system-proposals.md (P27), docs/content-guide.md,
specs/001-corporate-website/contracts/routes.md
```

**Structure Decision**: Changes inside the existing app; no routes, data, script or dependencies
added. The schema fields `fullDescription`, `processSteps` and `faqs` stay (no migration) but are no
longer rendered.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R8 (sections kept, layout, sidebar component, sticky, contact box,
  projects grid, removed code, tests and performance).
- [data-model.md](data-model.md): fields read from services, projects and company.
- [contracts/service-detail-page.md](contracts/service-detail-page.md): structure, layout, behaviour.
- [quickstart.md](quickstart.md): validation scenarios and gates.

## Complexity Tracking

No constitution deviations.
