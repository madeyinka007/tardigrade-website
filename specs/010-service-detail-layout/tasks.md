---

description: "Task list for the service detail page layout"
---

# Tasks: Service Detail Page Layout

**Input**: Design documents from `specs/010-service-detail-layout/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md,
contracts/service-detail-page.md, quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's accessibility, performance and design gates are mandatory.
Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) sidebar and two-column layout; US2 (P2) projects beneath the
capabilities. No data or schema change.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2)
- Field citations use `data-model.md <Entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Before branching, the spec 009 working-tree changes (PR #12) must be committed when the user asks, or otherwise set aside with the user's agreement; then create branch `010-service-detail-layout` from an up-to-date `main`, carry over the untracked `specs/010-service-detail-layout/` and confirm `.specify/feature.json` points to it. Take the "before" screenshots of `/services/hvac-solutions` at 1280px and 360px into `specs/010-service-detail-layout/screenshots/before-*.png` (quickstart.md prerequisites)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Restructure `src/app/services/[slug]/page.tsx` per contracts/service-detail-page.md and research.md R1/R6: keep `PageHero`, `JsonLd` and `CtaBand` unchanged; replace the sections between them with one `section.section.container.detail-layout.service-layout` holding `div.service-main` with the capabilities section (eyebrow "Technical capabilities", `h2#cap-title` "What We Deliver", `CapabilityGroups` of data-model.md Service.capabilityGroups) and an empty `aside.service-aside` placeholder; remove the overview `Prose` (data-model.md Service.fullDescription), the "Our approach" steps (Service.processSteps), the FAQ block (Service.faqs), `WhyChoose` and the `getHome()` call; temporarily keep the projects section after the grid so nothing regresses before US2

**Checkpoint**: Pages render banner → capabilities → projects → CTA, with nothing removed that the spec keeps.

---

## Phase 3: User Story 1 - Read a service and move to another one from the sidebar (Priority: P1) 🎯 MVP

**Goal**: Two-column area with the services sidebar (current item marked) and the "Need Help?" contact box; sticky on tall desktop screens; stacked on phones.

**Independent Test**: quickstart.md rows "US1 Structure", "US1 Sidebar", "US1 Navigate", "US1 Sticky", "US1 Short screen", "US1 Contact", "US1 Stacked", "US1 Redirect", "Widths".

### Tests for User Story 1 ⚠️

- [X] T003 [US1] In `tests/e2e/services.spec.ts`: for every service slug, `main` shows the banner `h1`, `.service-layout` and the CTA band in that order, and no heading matching "Service overview", "How We Plan", "Our approach", "Why Choose" or "Frequently Asked"; the sidebar `nav` named "All Services" lists seven links whose texts and order equal the service cards on `/services`, exactly one has `aria-current="page"` and it is the current service; clicking "Electrical Engineering" from HVAC opens `/services/electrical-engineering` with that item current (also in the `no-js` project); `/services/solar-energy-systems` lands on Renewable Energy marked current; the "Need Help?" box has one `tel:` link per phone in `content/company.yaml`, a `mailto:` link to its email and a "Request a Consultation" link to `/contact?service={slug}`; chromium only: at 1280 × (the sticky threshold recorded in T007 + 50px) the aside's `getBoundingClientRect().top` is the same before and after scrolling by half the main column, and at 1280×720 it changes (not sticky); the threshold is a single constant in the test file, set once T007 records it; at 1280px the aside is right of the main column and top-aligned; at 360px the main column comes before the aside vertically; no horizontal overflow at 320, 768, 1280 and 1920px; sidebar items with long names are not clipped (`scrollHeight <= clientHeight`). Scope the existing per-slug "Request a Consultation" assertion to the CTA band, since the page now has two such links with the same destination
- [X] T004 [P] [US1] In `tests/a11y/pages.spec.ts`: axe on `/services/hvac-solutions` at 1280px and 360px with the second sidebar link focused, 0 serious/critical (the existing route sweep already covers the other service pages)

### Implementation for User Story 1

- [X] T005 [US1] Create `src/components/services/ServiceSidebar.tsx` (Server Component) per contracts/service-detail-page.md and research.md R3/R5: props `services` (data-model.md Service.slug, Service.title, in Service.order order from `listServices()`, which already filters Service.status), `current` slug and `company` (data-model.md Company.phones, Company.email); render `nav[aria-labelledby=side-services-title].tg-side` with `h2.tg-side__title` "All Services" and `ul` of `Link.tg-side-item` + `Disc` (outline, `aria-hidden`), `aria-current="page"` on the current one; then `section[aria-labelledby=help-title].tg-card.service-help` with `h2.tg-side__title` "Need Help?", "Talk to our technical team about your {title} requirements.", a `ul` of `a.tg-phone` (`tg-i--phone`, `telHref()` from `src/lib/site.ts`) and the email `a.tg-phone` (`tg-i--mail`, `mailto:`), and `Link.tg-btn.tg-btn--solid` "Request a Consultation" → `/contact?service={slug}`
- [X] T006 [US1] In `src/app/services/[slug]/page.tsx` load `listServices()` and `getCompanyInfo()` alongside `getService()` and render `<ServiceSidebar>` inside `aside.service-aside` (replacing the T002 placeholder)
- [X] T007 [US1] In `src/styles/ds-extensions.css` add a `.service-layout` block per research.md R2–R5 (tokens only): aside `display: grid; gap: var(--space-5); align-self: start`; `.service-layout .tg-side-item` wraps (`height: auto; min-height: var(--side-item-h)` where `--side-item-h: 52px` is a proposed token defined in the extensions token block and recorded in P27, matching the design system's `.tg-side-item` height; `padding-block: var(--space-3)`; line height from an existing type token, or one added in P27; disc `flex: none`; `gap: var(--space-3)`); `.service-help` spacing and `overflow-wrap: anywhere` for the email; `.service-layout .capabilities` one column below 1280px and two from 1280px; sticky aside (`position: sticky; top: var(--space-5)`) inside `@media (min-width: 1024px) and (min-height: …)`, the height being the sidebar's measured height at 1280px plus top and bottom margin, recorded in a comment and in research.md R4

**Checkpoint**: The sidebar works at every width and the US1 tests pass.

---

## Phase 4: User Story 2 - See relevant projects beneath the capabilities (Priority: P2)

**Goal**: Project cards directly beneath the capabilities in the main column; absent when a service has none.

**Independent Test**: quickstart.md rows "US2 Projects", "US2 None".

### Tests for User Story 2 ⚠️

- [X] T008 [US2] Extend the relevant-projects test in `tests/e2e/services.spec.ts`: on HVAC, `[data-testid=relevant-projects]` is inside `.service-main` and follows the capabilities section; at 1280px the first two cards share a row (equal `top`) and at 360px they stack; clicking the first card's title opens `/projects/{slug}`; services with no published projects have no projects heading (keep the existing checks for no FAQ and no unsupported solar wording)

### Implementation for User Story 2

- [X] T009 [US2] In `src/app/services/[slug]/page.tsx` move the projects section (data-model.md Project, via `getService(slug).projects`) into `div.service-main` after the capabilities section, rendered only when the list is non-empty, with `.grid.grid--2` instead of `.grid--3`, keeping `data-testid="relevant-projects"`, eyebrow "Relevant projects" and `h2` "{title} Projects"
- [X] T010 [US2] Add an optional `sizes` prop to `ProjectCard` in `src/components/projects/ProjectCard.tsx` (default unchanged) and pass `(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw` from the service page so images match the narrower column

**Checkpoint**: Both stories pass independently.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T011 [P] Remove unused code per research.md R7: `WhyChoose` (and its now-unused imports) from `src/components/home/HomeSections.tsx`; `ProcessSteps`, `DEFAULT_PROCESS` and `FaqList` from `src/components/services/ServiceParts.tsx`; confirm `.numbered` is still used by `/about` before leaving its CSS
- [X] T012 [P] Update `notes.md`: Page 04 "Required Content Structure" to the new structure (banner; main column capabilities then relevant projects; sidebar services list and "Need Help?" box; enquiry CTA), marking Sections 2, 4, 6 and 7 as removed at the owner's request (2026-12-16; Why Choose 2026-12-14); Page 01 "Why Choose" note to say it is no longer shown anywhere; the Page 03 notes that say the overview and process appear on the detail pages; add a "Superseded (2026-12-16)" note to R1 of `specs/009-services-page-simplify/research.md`
- [X] T013 [P] Add proposal P27 (wrapping sidebar items with the `--side-item-h` token, sticky service aside, contact box in the sidebar) to `docs/design-system-proposals.md`; note in `docs/content-guide.md` that service `fullDescription`, `processSteps` and `faqs` are kept but not displayed; point "Service detail" in `specs/001-corporate-website/contracts/routes.md` to `specs/010-service-detail-layout/contracts/service-detail-page.md`
- [X] T014 Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration`, rebuild, run on port 3100, `pnpm test:e2e`, `pnpm test:a11y`, `pnpm lhci` (service pages CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB). The known `/contact` Turnstile script-budget failure is out of scope: report it
- [X] T015 Visual check of all seven pages at 360, 768, 1280 and 1920px (long sidebar names, contact box, sticky behaviour); save after screenshots `specs/010-service-detail-layout/screenshots/after-1280.png` and `after-360.png` next to the before ones (SC-002)
- [ ] T016 When the user asks: commit, push and open a pull request to `main` with the before/after screenshots; mention that the `remove-service-why-choose` stash is superseded and can be dropped

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002)** → **US1 (T003–T007)** → **US2 (T008–T010)** → **Polish (T011–T016)**
- US2 does not depend on US1's sidebar, only on T002; it is sequenced after US1 because both edit `page.tsx` and `services.spec.ts`.
- Tests first (T003–T004 must fail before T005–T007; T008 before T009–T010).
- T011 after T002 (the page no longer imports the removed components).
- T003's sticky case is finalised after T007 measures the threshold.

### Parallel Opportunities

- US1 tests: T004 alongside T003.
- Polish: T011, T012 and T013 together.

## Parallel Example: Polish

```bash
Task: "Remove WhyChoose, ProcessSteps, DEFAULT_PROCESS and FaqList"
Task: "Update notes.md Page 04, Page 01 and Page 03 notes"
Task: "Proposal P27, content guide note and routes contract pointer"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T007 deliver the restructured page with the sidebar; projects stay below the grid until US2.

### Incremental Delivery

US2 (T008–T010) moves the projects into the main column; then Polish.

## Notes

- No schema, content or migration change; no new script.
- Only published services and projects appear; the contact box reuses the footer's published phone
  numbers and email (constitution I).
- The spec 009 changes must not be mixed into this branch's commits.
