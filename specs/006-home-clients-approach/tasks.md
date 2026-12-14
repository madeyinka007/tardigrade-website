---

description: "Task list for the home clients section with four commitments"
---

# Tasks: Home Clients Section with Four Commitments

**Input**: Design documents from `specs/006-home-clients-approach/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/clients-section.md,
quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's accessibility, performance, content and design gates are
mandatory. Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) the four commitments row, US2 (P2) the client logo grid. Both edit
`src/components/home/ClientsSection.tsx`, `src/styles/ds-extensions.css` and
`tests/e2e/home.spec.ts`, so they run in sequence.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2)
- Field citations use `data-model.md <Entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Create branch `006-home-clients-approach` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/006-home-clients-approach`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Add `COMMITMENT_ICONS` (`quality`, `compliance`, `delivery`, `cost-saving`) and the `commitments` column (`jsonb`, `{ title, description, icon }[]`, `NOT NULL DEFAULT '[]'`, CHECK length 0 or 4) to `homeSettings` in `src/db/schema/company.ts` per data-model.md "Home settings".commitments and data-model.md Commitment.icon
- [X] T003 Write migration `drizzle/0003_home_commitments.sql` by hand (`ALTER TABLE home_settings ADD COLUMN commitments jsonb NOT NULL DEFAULT '[]'::jsonb`, `ADD CONSTRAINT home_settings_commitments CHECK (jsonb_array_length(commitments) IN (0, 4))`), regenerate the drizzle meta snapshot/journal so `pnpm drizzle-kit check` passes, and run `pnpm db:migrate` locally (research.md R6)
- [X] T004 [P] Add a failing unit test in `tests/unit/content-validate.test.ts`: `commitments` must have exactly 4 items; a title over 3 words, a description over 12 words or 72 characters or with two sentences, an unknown icon and a duplicate icon are rejected; `commitmentsCopyStatus: pending-signoff` gives a launch warning (error under `--strict`)
- [X] T005 Add `commitments` to `homeSchema` in `scripts/content/schemas.ts` (data-model.md Commitment.title, Commitment.description, Commitment.icon; list `length(4)`) and optional `commitmentsCopyStatus: z.literal("pending-signoff")` (not stored); in `scripts/content/rules.ts` add the unique-icon error and the sign-off launch warning; make `scripts/content/sync.ts` drop `commitmentsCopyStatus` before upserting `home_settings`
- [X] T006 Add the four commitments to `content/home.yaml` with the owner's titles and the drafted descriptions and icons from research.md R5, plus `commitmentsCopyStatus: pending-signoff` and a source comment; run `pnpm content:validate`, `pnpm content:sync --fixtures` and the T004 test (now passing)
- [X] T007 [P] Add the four commitment icons as proposed tokens `--i-commit-quality`, `--i-commit-compliance`, `--i-commit-delivery`, `--i-commit-cost-saving` and their `.tg-i--commit-*` classes in `src/styles/ds-extensions.css` (24px grid, 1.75 stroke, round caps; research.md R7), plus proposed tokens `--disc-xl: 100px` and `--logo-cell: 160px`
- [X] T008 [P] Generalise `src/components/enhance/ServicesCarouselEnhancer.tsx` into `src/components/enhance/CarouselEnhancer.tsx` with an `item` selector prop (default `.tg-shot`) and a viewport lookup that works when the buttons sit outside the viewport's parent (pass the root id that contains both); update `src/components/home/ServicesCarousel.tsx` to use it and delete the old file; existing services carousel tests must still pass (research.md R2)

**Checkpoint**: Data, content, icons and shared enhancer ready.

---

## Phase 3: User Story 1 - See what the company commits to on every project (Priority: P1) 🎯 MVP

**Goal**: Pill and heading top left, buttons top right, four numbered commitments with icon discs along a full-width line with dots.

**Independent Test**: quickstart.md rows "US1 Look", "US1 Titles", "US1 Hover", "US1 Desktop buttons", "US1 Phone", "US1 No JS".

### Tests for User Story 1 ⚠️

- [X] T009 [US1] Add to `tests/e2e/home.spec.ts`: section labelled "Trusted Across Different Industries" with pill "Our Clients" and no lead paragraph; `ol` of 4 items whose `h3` texts are exactly "01. Quality", "02. Compliance", "03. Delivery", "04. Cost Saving"; at 1280px all four items inside the viewport in one row, every description ≤ 2 lines, each dot's vertical centre on the line (± 1px) and the line spanning the full page width, previous/next buttons hidden; hovering item 3 makes its disc background and dot the brand colour while item 1 stays unchanged; at 360px the buttons are visible, previous disabled, next scrolls by one item, next disabled at the end; no page overflow and all titles and descriptions visible at 320, 768 and 1920px (SC-002); with `reducedMotion: "reduce"` the disc has no colour transition; in the `no-js` project the buttons are hidden and the viewport is scrollable and focusable; update the existing heading-order test so the section appears whether or not clients are approved
- [X] T010 [P] [US1] Add to `tests/a11y/pages.spec.ts`: axe on `.clients-section` at 1280px and 360px, 0 serious/critical

### Implementation for User Story 1

- [X] T011 [US1] Create `src/components/home/ClientsSection.tsx` (Server Component) per contracts/clients-section.md: `section.clients-section` with `tg-pretitle tg-pretitle--light` "Our Clients", `h2` "Trusted Across Different Industries", hidden outline `tg-disc` previous/next buttons with labels, full-width `.commitments` wrapper containing `ol.tg-carousel__viewport.commitments__row` (`tabindex="0"`, `aria-label="Our commitments"`) with one `li.commitment` per item (aria-hidden disc with `tg-i--commit-{icon}`, aria-hidden dot, `h3` "{NN}. {title}" with the number derived from position, `p` description) per data-model.md Commitment.title, Commitment.description, Commitment.icon; mount `CarouselEnhancer` with `id="clients-section"` and `item=".commitment"`; render nothing when there are no commitments and no clients; omit the commitments row when `commitments` is empty
- [X] T012 [US1] In `src/app/page.tsx` replace `<Clients>` with `<ClientsSection commitments={settings.commitments} clients={clients} />`, and remove the `Clients` component from `src/components/home/HomeSections.tsx` (and any now-unused imports)
- [X] T013 [US1] In `src/styles/ds-extensions.css` style the section per research.md R1–R4: head row (`tg-head` left, buttons right, wrapping on phones); `.commitments` full-width with `overflow-x: clip` and the 1px `var(--line)` line at `--disc-xl + --space-6` from the top; `.commitments__row` scroll-snap with items at 25% (≥ 1024px), 50% (768–1023px) and about 85% (< 768px); disc `--disc-xl` white (`var(--surface)`) with `--icon-lg` icon in `ink`; 8px dot on the line at the item's left edge; title at `--type-sm` weight 500, description `ink-muted`; `@media (hover: hover)` item hover sets disc `brand`, icon `on-brand`, dot `brand`; reduced motion removes the transition; visible focus ring on the viewport
- [X] T014 [US1] Measure the four descriptions at 1280px (lines per description) and confirm the 72-character limit in research.md R5 holds; if not, adjust the limit in `scripts/content/schemas.ts` and the wording in `content/home.yaml`, and record the measurement in research.md R5

**Checkpoint**: The commitments look like the reference at every width, with or without approved clients.

---

## Phase 4: User Story 2 - See which organisations the company has worked for (Priority: P2)

**Goal**: Approved client logos (or names) in a rounded outlined grid, 5/3/2 per row, last row stretched; hidden with no approvals.

**Independent Test**: quickstart.md rows "US2 Grid", "US2 Widths", "US2 Hidden".

### Tests for User Story 2 ⚠️

- [X] T015 [US2] Add fixture clients to `content/fixtures/base/clients.yaml` (6 approved with `logoApproved` and fixture logos from `content/fixtures/base/media`, 1 name-only, all with `approvalNote: Test fixture only`) so the grid has 7 cells; add any fixture logo files and `content/fixtures/base/media.yaml` entries needed; `pnpm content:validate --fixtures` passes
- [X] T016 [US2] Extend `tests/e2e/home.spec.ts`: `ul.logo-grid` has 7 items in client-name order; at 1280px two rows of 5 and 2 completed by blank cells, every row's cell positions matching the first row (dividers aligned), straight edges and all cells have equal height; at 800px 3 per row and at 360px 2 per row; logos have `alt` equal to the client name and render grey (`filter` contains `grayscale`) and full colour on hover; the name-only client shows its name as text; no page overflow at 320px
- [X] T017 [P] [US2] Add to `tests/integration/content-sync.test.ts`, running `getHome()` against the test database (point the reader connection at the test DB the same way `tests/integration/db-roles.test.ts` does, and restore the approvals in `afterAll`): with no `nameApproved` client, `getHome()` returns an empty `clients` list and the commitments (4); with a name-approved client without `logoApproved`, its `logo` is undefined (data-model.md Client.nameApproved, Client.logoApproved)
- [X] T017a [P] [US2] Add to `tests/a11y/pages.spec.ts`: axe on `.logo-grid` with the 7 fixture clients at 1280px and 360px, 0 serious/critical (logo `alt` text, name-only cell contrast)

### Implementation for User Story 2

- [X] T018 [US2] Render `ul.logo-grid` with `data-count` in `src/components/home/ClientsSection.tsx` per contracts/clients-section.md: an `Image` (lazy, `alt` = client name, `sizes="240px"`) when the logo is approved, otherwise `span.logo-grid__name`; omit the list when there are no clients; display rules per data-model.md Client.name (text or `alt`), Client.nameApproved (shown only when true), Client.logoApproved and Client.logoMediaId (logo only when approved), implemented in `src/db/queries/home.ts` (unchanged)
- [X] T019 [US2] In `src/styles/ds-extensions.css` style `.logo-grid` per research.md R8: 1px `var(--line)` outline, `--radius-lg`, `overflow: hidden`; flex-wrap cells with basis 20% / 33.33% / 50% and `flex-grow: 1`; dividers by `box-shadow` right and bottom; cell height `--logo-cell`; logo max height 56px centred, `grayscale(1)` and `opacity: 0.6`, full colour on `@media (hover: hover)` hover; name text `ink-muted`; remove the old `.client-list` rules

**Checkpoint**: Both stories work.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T020 [P] Update `notes.md` Home Section 6 with the layout (pill, heading, buttons, four commitments on a line, logo grid; grid only for approved clients) and the four commitments marked as drafted, pending company sign-off
- [X] T021 [P] Add proposals P22 (commitment icons), P23 (timeline row, `--disc-xl`, line and dots) and P24 (logo grid, `--logo-cell`) to `docs/design-system-proposals.md`
- [X] T022 [P] Point "Home" in `specs/001-corporate-website/contracts/routes.md` to `specs/006-home-clients-approach/contracts/clients-section.md` for the clients section; add the commitments field and its sign-off flag to `docs/content-guide.md` and `docs/content-review-checklist.md`
- [X] T023 Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm drizzle-kit check`, rebuild, run on port 3100, `pnpm test:e2e` (all projects), `pnpm test:a11y`, `pnpm lhci` (home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB); fix failures. The known `/contact` Turnstile script-budget failure is out of scope: report it, don't change the budget
- [X] T024 Visual check at 360, 768, 1280 and 1920px (screenshots incl. a hovered commitment) against `reference.png`; save two in `specs/006-home-clients-approach/screenshots/`
- [X] T025 Commit, push and open a pull request to `main` with the screenshots for the owner's side-by-side confirmation (SC-001); mention migration 0003 and the pending sign-off of the descriptions

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T008)** → **US1 (T009–T014)** → **US2 (T015–T019)** → **Polish (T020–T025)**
- T002 → T003 → T005 → T006 (schema, migration, content in order); T004 before T005 (test first).
- US1 and US2 share `ClientsSection.tsx`, `ds-extensions.css` and `home.spec.ts`, so they run in order.
- Tests first in each story (must fail), then implementation.

### Parallel Opportunities

- Foundational: T004, T007, T008 alongside T002–T003.
- US1: T010 with T009.
- US2: T017 and T017a with T015–T016.
- Polish: T020, T021, T022 together.

## Parallel Example: Foundational

```bash
Task: "Failing content tests for commitments in tests/unit/content-validate.test.ts"
Task: "Commitment icon tokens in src/styles/ds-extensions.css"
Task: "Generalise CarouselEnhancer in src/components/enhance/CarouselEnhancer.tsx"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T014: the section shows the four commitments like the reference, even though no client is
approved yet. Validate with quickstart.md US1 rows.

### Incremental Delivery

US2 adds the logo grid, which appears on the live site only once clients approve. Ship both in one
pull request.

## Notes

- No change to client approval rules or to the "Quality and Safety at Every Stage" section.
- Token-only styling; new values only as proposed tokens (`--disc-xl`, `--logo-cell`, icon tokens).
- Commit or push only at T025, when the user asks.
