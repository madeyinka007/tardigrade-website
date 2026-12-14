# Implementation Plan: Home Services Carousel and Seven-Service Catalogue

**Branch**: `004-home-services-carousel` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-home-services-carousel/spec.md`; builds on
specs 001–003 (all merged to `main`); constitution v1.1.0.

## Summary

Replace the home page's four-card services grid with the reference "services band": a dark panel,
"Our Services" pill, centred heading, a carousel of image cards with an overlapping icon and a notched
arrow corner, side previous/next buttons, and one "View All Services" button. At the same time the
site's service list grows from four to seven (Electrical Engineering, Mechanical Engineering, HVAC,
CCTV & Surveillance, Smart Home Automations, Renewable Energy, Maintenance & Consultations)
everywhere services appear. Approach: reuse the design system's existing `tg-band`, `tg-carousel`
and `tg-shot` components; make the carousel a native scroll-snap row with a < 1 KB enhancer for the
buttons; add seven proposed service icons; a database migration widens the service slugs and enquiry
enum, renames Solar to Renewable Energy in place and adds `card_summary` and `icon`; drafted wording
for the new services, drawn only from the brief and the owner's recorded instruction, ships flagged
`pending-signoff` and blocks the strict launch gate until the company confirms it. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16 App Router, React 19, Drizzle ORM 0.45 + drizzle-kit, Zod 4,
vendored Tardigrade design system `1797057957-52a6` (unchanged; no new dependencies)

**Storage**: Neon Postgres; migration `0002_seven_services.sql` (enum rename/add, slug CHECK, two
columns, view recreate) — [data-model.md](data-model.md)

**Testing**: Vitest (content rules, enquiry schema), Vitest integration (migration + sync on a test
DB), Playwright (home carousel, services, contact, projects, chrome; 7 projects incl. no-JS), axe,
Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s, CLS ≤ 0.1 on mobile; page JS ≤ 175 KB (enhancer < 1 KB);
below-fold card images lazy

**Constraints**: WCAG 2.2 AA; works without JS; no horizontal overflow at 320px; token-only styling;
no unverified claims past the launch gate; existing enquiries keep their service value

**Scale/Scope**: 7 service content files (3 new, 1 renamed), 1 migration, ~10 source files, ~8 test
files, brief and docs

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-14; research R1–R9).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | All wording traces to the brief or the owner's recorded instruction of 2026-12-14 (data-model.md "Drafted content"); Renewable Energy keeps the three permitted solar works; no generated FAQs or process steps; drafted items flagged `copyStatus: pending-signoff`, strict launch gate fails until the company confirms; no project re-categorised | ✅ | ✅ |
| II. Design System as single visual source | Uses existing `tg-band`, `tg-pretitle`, `tg-carousel`, `tg-shot`, `tg-notch`, `tg-disc`, `tg-btn--on-night`; proposed tokens only: 7 service icons (P18) and the scroll-snap carousel variant (P17) | ✅ | ✅ |
| III. Accessible by default | Real buttons with labels, disabled states, one link per card, focus into view, visible focus on dark, hover = focus, reduced motion, no autoplay, axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Server-rendered cards; native scrolling works without JS; enhancer < 1 KB; lazy images with fixed ratio | ✅ | ✅ |
| V. Structured, editable content | Services stay in `content/services/*.md`; new fields validated; changes via reviewed release (interim rules) | ✅ | ✅ |
| VI. Search visibility | Seven indexable service pages with SEO fields; permanent redirect for the renamed page; sitemap updated | ✅ | ✅ |
| VII. Conversion & enquiry integrity | Contact form and Get Quote pre-selection cover all seven; stored enquiries preserved by enum rename; same notification path | ✅ | ✅ |
| Brief alignment | `notes.md` updated (seven services, home section, Services page, drafted copy flagged) | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/004-home-services-carousel/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── services-carousel.md
│   └── service-catalogue.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
drizzle/0002_seven_services.sql + meta          # enum, CHECK, columns, view (R7)
src/db/schema/enums.ts, services.ts, types.ts   # seven slugs; card_summary, icon
src/db/queries/services.ts, home.ts             # select cardSummary, icon
scripts/content/schemas.ts, rules.ts            # seven slugs, cardSummary ≤ 12 words, icon, copyStatus
content/services/*.md                           # 7 files (3 new, solar → renewable-energy.md)
content/service-categories.yaml                 # 7 categories
content/articles/what-to-consider-before-installing-solar-inverter-systems.md  # relatedService
content/fixtures/**                             # fixtures follow the seven slugs
src/lib/enquiry/schema.ts                       # SERVICE_OPTIONS (seven + General, Other)
src/components/home/ServicesCarousel.tsx        # NEW: band + carousel (contracts/services-carousel.md)
src/components/enhance/ServicesCarouselEnhancer.tsx  # NEW: buttons, disabled state, reduced motion
src/components/home/ServiceCards.tsx            # Services page grid only (seven cards)
src/app/page.tsx                                # use ServicesCarousel
src/styles/ds-extensions.css                    # icons, band drawing, scroll-snap, active state
public/media/decor/services-band.svg            # decorative line drawing (mask, token colour)
next.config.ts                                  # two permanent redirects
tests/unit/content-validate.test.ts, enquiry-schema.test.ts
tests/integration/content-sync.test.ts          # migration rename keeps rows/links
tests/e2e/home.spec.ts, services.spec.ts, contact.spec.ts, quote.spec.ts, chrome.spec.ts, projects.spec.ts, helpers.ts
tests/a11y/pages.spec.ts                        # new service pages
notes.md, docs/content-review-checklist.md, docs/design-system-proposals.md (P17, P18)
specs/001-corporate-website/contracts/routes.md # services list and home section pointers
```

**Structure Decision**: Changes inside the existing app plus one migration; no new routes beyond
the three service pages generated from content.

**Sequencing**: Migration and content first (the build fails without seven valid services), then the
catalogue (US3) and carousel (US1/US2). Branch `004-home-services-carousel` from up-to-date `main`.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R9 (components, scroll mechanics, icons, active/contrast, card text
  length, slugs/redirects, migration, drafted copy gate, projects).
- [data-model.md](data-model.md): service fields, categories, enum, migration order, drafted copy.
- [contracts/services-carousel.md](contracts/services-carousel.md): home section structure/behaviour.
- [contracts/service-catalogue.md](contracts/service-catalogue.md): routes, places, validation.
- [quickstart.md](quickstart.md): validation per story and automated gates.

## Complexity Tracking

No constitution deviations. (An earlier draft treated generated service copy as a justified
Principle I deviation; `/speckit-analyze` rejected that and the wording was limited to documented
sources, research.md R8.)
