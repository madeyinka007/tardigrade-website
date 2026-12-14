---

description: "Task list for the home services carousel and seven-service catalogue"
---

# Tasks: Home Services Carousel and Seven-Service Catalogue

**Input**: Design documents from `specs/004-home-services-carousel/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/services-carousel.md,
contracts/service-catalogue.md, quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's content, accessibility, performance, SEO and form gates are
mandatory. Write each story's tests first and confirm they fail.

**Organization**: The seven-service data (migration, schema, content) is foundational because the
build and every story need seven valid services. Then US1 (P1) carousel behaviour, US2 (P1) reference
look, US3 (P2) consistent catalogue across the site. US1 and US2 share `ServicesCarousel.tsx`,
`ds-extensions.css` and `home.spec.ts`, so they run in sequence; US3 touches different files and can
run in parallel with them.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2, US3)
- Field citations use `data-model.md <entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Create branch `004-home-services-carousel` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/004-home-services-carousel`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Seven valid services in schema, database and content.

### Tests ⚠️

- [X] T002 [P] Extend `tests/unit/content-validate.test.ts`: a bundle missing one of the seven services fails naming the slug; an unknown slug fails; a 13-word or two-sentence `cardSummary` fails naming the field and limit; a missing or duplicate `icon` fails; an icon outside the fixed list fails; `copyStatus: pending-signoff` is a warning normally and an error with `strict: true`; an article `relatedService: solar-energy-systems` fails; real content passes non-strict (data-model.md services.slug, services.card_summary, services.icon, articles.related_service)
- [X] T003 [P] Extend `tests/integration/content-sync.test.ts`: on a DB at migration 0001 seeded with the old four services, a `solar` category linked to a project and an enquiry with `solar-energy-systems`, applying `0002` then syncing content yields seven services in order, the project still linked to category `renewable`, no `solar` rows, and the enquiry reading `renewable-energy`; `v_published_services` exposes `card_summary` and `icon` to `tg_reader` (data-model.md "Migration", enquiries.service_of_interest, service_categories)

### Implementation

- [X] T004 Update `src/db/schema/enums.ts` and `src/db/schema/services.ts`: `SERVICE_OF_INTEREST` and `SERVICE_SLUGS` per data-model.md enquiries.service_of_interest and services.slug (owner's order for services); CHECK `services_slug` for the seven slugs; add columns `cardSummary` (`card_summary`) and `icon` to the shared column function so `vPublishedServices` includes them (data-model.md services.card_summary, services.icon)
- [X] T005 Generate `drizzle/0002_seven_services.sql` with `pnpm db:generate`, then edit it into the order of data-model.md "Migration": enum `RENAME VALUE` + three `ADD VALUE`; in-place `UPDATE` of the solar service and category (data-model.md services.title, service_categories.slug, service_categories.title); drop/add CHECK; add columns; `DROP VIEW`/`CREATE VIEW v_published_services` with the new columns and re-`GRANT SELECT` to `tg_reader` (pattern of `drizzle/0001_roles_views.sql`); keep `drizzle/meta` consistent
- [X] T006 Update `scripts/content/schemas.ts` and `scripts/content/rules.ts`: `SERVICE_SLUGS` from the seven; service front-matter `cardSummary` (1–12 words, single sentence, reuse the `maxWords` helper), `icon` (enum of seven, unique across services), optional `copyStatus: pending-signoff` (warning, or error under `strict`); `relatedService` uses the seven slugs (data-model.md services.card_summary, services.icon, services.slug, articles.related_service)
- [X] T007 Update `src/db/schema/types.ts` and `scripts/content/sync.ts` so `cardSummary` and `icon` are written on upsert (data-model.md services.card_summary, services.icon)
- [X] T008 [P] Update `content/service-categories.yaml` to the seven categories per data-model.md service_categories.slug and service_categories.title (`solar` becomes `renewable`)
- [X] T009 Rename `content/services/solar-energy-systems.md` to `content/services/renewable-energy.md` (git mv) and rewrite it as Renewable Energy with the short description and the three capabilities from data-model.md "Drafted content" (research.md R8; no other solar capability), no FAQs or process steps, `category: renewable`, `icon: renewable`, `order: 6`, SEO title/description, `copyStatus: pending-signoff` (data-model.md services.title, services.sort_order, services.short_description)
- [X] T010 [P] Create `content/services/cctv-and-surveillance.md`, `content/services/smart-home-automations.md` and `content/services/maintenance-and-consultations.md` with the short description, capabilities and overview from data-model.md "Drafted content" (no FAQs, no process steps), SEO fields, `category`, `icon`, `order` 4/5/7, `status: published`, `copyStatus: pending-signoff`, following research.md R8 rules (data-model.md services.slug, services.title, services.sort_order, services.short_description, services.icon)
- [X] T011 [P] Update `content/services/electrical-engineering.md` (order 1), `mechanical-engineering.md` (order 2) and `hvac-solutions.md` (title "HVAC", order 3, SEO title unchanged if it still fits): add `icon` and the `cardSummary` from data-model.md "Drafted content", plus `copyStatus: pending-signoff` because the card summaries are new wording (data-model.md services.title, services.sort_order, services.card_summary, services.icon)
- [X] T012 Add the `cardSummary` from data-model.md "Drafted content" to the four files from T009/T010 (data-model.md services.card_summary)
- [X] T013 [P] Change `relatedService` in `content/articles/what-to-consider-before-installing-solar-inverter-systems.md` to `renewable-energy`, update any fixture articles in `content/fixtures/articles/articles/*.md` that use `solar-energy-systems` (data-model.md articles.related_service), and change `content/fixtures/base/projects/fixture-draft-project.md` `categories: [solar]` to `[renewable]` (data-model.md service_categories.slug)
- [X] T014 Run `pnpm db:migrate`, `pnpm content:validate` (warnings only for `pending-signoff`), `pnpm content:sync --fixtures`, `pnpm test` and `pnpm test:integration`; T002 and T003 pass

**Checkpoint**: Seven services in the database with card summaries and icons; site builds.

---

## Phase 3: User Story 1 - See every service the company offers from the home page (Priority: P1) 🎯 MVP

**Goal**: A carousel on the home page with seven linked cards, operable by buttons, swipe and keyboard, working without JS.

**Independent Test**: quickstart.md rows "US1 Order", "US1 Desktop", "US1 Phone", "US1 Links", "US1 Keyboard", "US1 No JS".

### Tests for User Story 1 ⚠️

- [X] T015 [US1] Rewrite the services checks in `tests/e2e/home.spec.ts` per contracts/services-carousel.md: section labelled by "Comprehensive Engineering Solutions" with pill "Our Services"; 7 card links in owner's order with hrefs `/services/{slug}`; at 1280px 3 cards fully inside the viewport, Previous disabled, 4 Next presses reach the end and disable Next; at 768px 2 cards; at 360px 1 card plus a partly visible second; no horizontal page overflow at 320px; Tab to the 5th card scrolls it into view; "View All Services" links to `/services`; no-JS project: buttons hidden, row scrollable, all 7 links present

### Implementation for User Story 1

- [X] T016 [US1] Select `cardSummary` and `icon` in `src/db/queries/services.ts` (`listServices`) and pass them through `src/db/queries/home.ts` (data-model.md services.card_summary, services.icon)
- [X] T017 [US1] Create `src/components/home/ServicesCarousel.tsx` (Server Component) with the markup in contracts/services-carousel.md: `tg-band tg-on-night`, centred head with `tg-pretitle`, `tg-carousel` with `[data-prev]`/`[data-next]` `tg-disc tg-disc--light` buttons (`hidden` by default, labels "Previous services"/"Next services"), viewport + `ul.tg-carousel__track`, one `li.tg-shot` per service using `Media` (lazy after the third card, fixed ratio), `tg-shot__icon` with `<i class="tg-i tg-i--svc-{icon}">`, `h3` with `card-link`, `tg-shot__text` = card summary, arrow disc in `tg-notch`, and the "View All Services" `tg-btn tg-btn--on-night` in `tg-carousel__foot`
- [X] T018 [US1] Create `src/components/enhance/ServicesCarouselEnhancer.tsx` per research.md R2: on mount un-hide buttons when `scrollWidth > clientWidth`; Next/Previous `scrollBy` one card step (card offset difference), `behavior` `auto` under `prefers-reduced-motion`, else `smooth`; update `disabled` on `scroll` (rAF-throttled) and `resize`; hide both buttons when nothing overflows; no autoplay, no loop
- [X] T019 [US1] In `src/app/page.tsx`, replace the services `<section>` (heading, lead, `ServiceCards`) with `<ServicesCarousel>` + enhancer, keeping the existing lead text; keep `ServiceCards` for the Services page
- [X] T020 [US1] In `src/styles/ds-extensions.css`, make `.services-band .tg-carousel__viewport` a native scroller (`overflow-x: auto`, `scroll-snap-type: x mandatory`, hidden scrollbar, `overscroll-behavior-x: contain`), cards `scroll-snap-align: start`, `--per` 1.15 / 2 / 3 at <768 / 768–1023 / ≥1024px, buttons below the track below 768px, `scroll-behavior` off under reduced motion; no page overflow at 320px

**Checkpoint**: Seven cards reachable and linked on every width and without JS.

---

## Phase 4: User Story 2 - A services section that looks like the reference (Priority: P1)

**Goal**: The band matches the reference: dark panel with drawing, pill, centred heading, notched cards with icons, side buttons, active brand state, equal heights.

**Independent Test**: quickstart.md rows "US2 Look", "US2 Active", "US2 Heights", "US2 Reduced motion".

### Tests for User Story 2 ⚠️

- [X] T021 [US2] Extend `tests/e2e/home.spec.ts`: band background is the `night` token colour; every card has an icon inside the media notch and an arrow disc in the card notch; each card has a divider between name and summary; hovering a card makes its icon disc background the `brand` colour while others stay `surface`; focusing a card via Tab gives the same computed colours as hover; all card heights equal and each `.tg-shot__text` ≤ 2 line-heights at 360/768/1280/1920px; under `reducedMotion: "reduce"` a Next press changes `scrollLeft` immediately
- [X] T022 [P] [US2] Ensure `tests/a11y/pages.spec.ts` covers `/` with the band (0 serious/critical, incl. contrast on night and focus visible)

### Implementation for User Story 2

- [X] T023 [P] [US2] Add the seven proposed service icons (`--i-svc-electrical`, `--i-svc-mechanical`, `--i-svc-hvac`, `--i-svc-cctv`, `--i-svc-smart-home`, `--i-svc-renewable`, `--i-svc-maintenance`) to the PROPOSED tokens block of `src/styles/ds-extensions.css` with matching `.tg-i--svc-*` classes, 24px grid, 1.75 stroke, round caps (research.md R3; data-model.md services.icon)
- [X] T024 [P] [US2] Create `public/media/decor/services-band.svg`: a single-colour line drawing of a building outline/blueprint, used as a mask
- [X] T025 [US2] In `src/styles/ds-extensions.css`, style `.services-band`: decorative `::before` using the SVG as `mask-image` with `background: var(--night-line)`, `aria`-free and `pointer-events: none`; side buttons vertically centred beside the viewport from 768px; card `.tg-shot` uses `--notch-outer: var(--night)`; apply the `.tg-shot.is-active` look on `:hover` and `:focus-within` (icon disc and arrow disc `brand`, icon `on-brand`); `on-night` focus ring on the card link and buttons; a 1px `var(--line)` divider under the title with `--space-3` spacing; title reserves 2 lines, text reserves 2 lines; reduced-motion removes transitions (research.md R4–R5)
- [X] T026 [US2] Visual check at 360, 768, 1280 and 1920px (screenshots of the band) against the reference description in spec.md; adjust spacing with tokens only

**Checkpoint**: Section matches the reference; US1 behaviour unchanged.

---

## Phase 5: User Story 3 - The seven services are the site's service list (Priority: P2)

**Goal**: Header and mobile menus, Services page, footer, contact form, Get Quote pre-selection, project filters and sitemap all use the seven services; old URLs redirect.

**Independent Test**: quickstart.md rows "US3 Lists", "US3 Redirects", "US3 Projects", "US3 Enquiries".

### Tests for User Story 3 ⚠️

- [X] T027 [P] [US3] Update `tests/unit/enquiry-schema.test.ts` (and `tests/unit/enquiry-handler.test.ts` where it uses solar) for the nine service-of-interest values in data-model.md enquiries.service_of_interest; `solar-energy-systems` is rejected
- [X] T028 [P] [US3] Update `tests/e2e/chrome.spec.ts`: Services disclosure and mobile menu list the seven titles in order; footer "Our Services" lists the same seven
- [X] T029 [P] [US3] Update `tests/e2e/services.spec.ts`: `/services` shows seven cards in order; each of the seven `/services/{slug}` pages returns 200 with its `h1`; `/services/solar-energy-systems` responds 308 to `/services/renewable-energy`; pages without related projects have no "Related projects" section; sitemap lists the seven and not the old slug
- [X] T030 [P] [US3] Update `tests/e2e/contact.spec.ts` and `tests/e2e/quote.spec.ts`: the select lists the seven services then General, Other; `/contact?intent=quote&service=cctv-and-surveillance` pre-selects CCTV & Surveillance; a submission stores `cctv-and-surveillance` (via `sql()` helper)
- [X] T031 [P] [US3] Update `tests/e2e/projects.spec.ts`: every fixture project still appears with its category; `/projects/category/solar` redirects permanently to `/projects/category/renewable` (then on to `/projects` while empty)
- [X] T032 [P] [US3] Update `tests/e2e/helpers.ts`, `tests/e2e/publishing.spec.ts`, `tests/e2e/blog.spec.ts`, `tests/unit/seo.test.ts` and `tests/a11y/pages.spec.ts` for the new slugs (replace `solar-energy-systems`; add the three new service pages to the a11y list)

### Implementation for User Story 3

- [X] T033 [US3] Update `SERVICE_OPTIONS` in `src/lib/enquiry/schema.ts` to the seven services (owner's order, titles from data-model.md services.title) then General and Other, matching data-model.md enquiries.service_of_interest; confirm `src/app/contact/page.tsx` pre-selection accepts the seven slugs and ignores others
- [X] T034 [US3] Add permanent redirects `/services/solar-energy-systems` → `/services/renewable-energy` and `/projects/category/solar` → `/projects/category/renewable` in `next.config.ts` (contracts/service-catalogue.md "Routes")
- [X] T035 [US3] Make `src/components/home/ServiceCards.tsx` (Services page) render seven cards cleanly: grid of 3/2/1 columns, update the doc comment ("seven service cards"); confirm header `ServicesMenu`, `MobileNav`, `Footer` and `src/app/sitemap.ts` read the published services by `sort_order` (data-model.md services.sort_order) with no hard-coded list
- [X] T036 [US3] Confirm the service detail page (`src/app/services/[slug]/page.tsx`) renders the new services (capabilities, CTA "Let's Discuss Your {title} Requirements") and hides empty FAQ, process and related-projects sections

**Checkpoint**: All lists agree; redirects work; enquiries store the new values.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T037 [P] Update `notes.md`: record the owner's written instruction of 2026-12-14 (the seven services) under Company Overview as the source for the service list; overview and services lists to the seven services; Home Section 3 → "Our Services" band with carousel, card summaries and "View All Services"; Services page and Service Detail sections list the seven with drafted wording marked "Draft – awaiting company sign-off"; `/services/renewable-energy` replaces solar in the URL list (spec FR-017)
- [X] T038 [P] Add every drafted item (four service pages and seven card summaries) to `docs/content-review-checklist.md` and describe `copyStatus: pending-signoff` and the strict gate in `docs/content-guide.md`
- [X] T039 [P] Add proposals P17 (scroll-snap carousel variant) and P18 (service icon set) to `docs/design-system-proposals.md`
- [X] T040 [P] Update `specs/001-corporate-website/contracts/routes.md`: the service slug list, the redirect, and "Home → Services overview" pointing to `specs/004-home-services-carousel/contracts/services-carousel.md`
- [ ] T041 Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration`, `pnpm content:validate`, confirm `pnpm content:validate --strict` fails only on `pending-signoff`, `pnpm content:sync --fixtures`, rebuild, then `pnpm test:e2e`, `pnpm test:a11y` and `pnpm lhci` (home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB); fix failures
  - **Open (2026-12-14)**: all checks pass except Lighthouse `/contact` script budget: 230 KB found vs 210 KB, of which 28 KB is Cloudflare Turnstile's third-party `api.js` (site key set in `.env` and in CI); first-party JS is 201.7 KB (within budget) and this feature only adds three select options to that page. Budget change or Turnstile exclusion needs an owner decision. Full Playwright: first run 11 failures under parallel load (contact/quote submissions, timeouts), all passed on rerun and on a second full run (607 passed).
- [ ] T042 Commit, push the branch and open a pull request to `main` describing the three stories, the migration, the drafted copy awaiting sign-off and its sources, with band screenshots at 360 and 1280px for the owner's side-by-side confirmation (SC-006)

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T014)** → **US1 (T015–T020)** → **US2 (T021–T026)**; **US3 (T027–T036)** can start after Foundational, in parallel with US1/US2 → **Polish (T037–T042)**
- Foundational: T004 before T005 (generate from schema); T006 before T009–T012 (content must satisfy schema); T007 after T004; T014 last.
- US1 → US2 through shared files (`ServicesCarousel.tsx`, `ds-extensions.css`, `home.spec.ts`).
- Tests first in each story (must fail), then implementation.

### Parallel Opportunities

- Foundational: T002 with T003; T008, T010, T011 and T013 together after T006.
- US2: T022, T023 and T024 together.
- US3: T027–T032 together; US3 alongside US1/US2 (different files).
- Polish: T037–T040 together.

## Parallel Example: User Story 3

```bash
Task: "Update tests/unit/enquiry-schema.test.ts for nine values"
Task: "Update tests/e2e/chrome.spec.ts for seven menu items"
Task: "Update tests/e2e/services.spec.ts for seven pages and the redirect"
Task: "Update tests/e2e/contact.spec.ts and quote.spec.ts for the new select"
```

## Implementation Strategy

### MVP First (Foundational + User Story 1)

T001–T020: seven services exist and the home page shows them in a working carousel. Validate with
quickstart.md US1 rows.

### Incremental Delivery

1. US2 (T021–T026) adds the reference look.
2. US3 (T027–T036) aligns the rest of the site; ship all three in one pull request, since the
   foundational change already alters menus and the contact form.

## Notes

- Drafted wording traces to the brief or the owner's recorded instruction and ships with
  `copyStatus: pending-signoff`; the strict launch gate fails until the company confirms it
  (research.md R8).
- No project gains a new category (research.md R9).
- Token-only styling; new values only as proposed tokens (icons) and the decorative mask asset.
