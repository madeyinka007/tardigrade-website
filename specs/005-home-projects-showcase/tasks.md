---

description: "Task list for the home projects showcase"
---

# Tasks: Home Projects Showcase

**Input**: Design documents from `specs/005-home-projects-showcase/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/projects-showcase.md,
quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's accessibility, performance and design gates are mandatory.
Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) reference look and mosaic, US2 (P1) tile interaction and links, US3 (P2)
in-place filters. All three edit `src/components/home/ProjectsShowcase.tsx`,
`src/styles/ds-extensions.css` and `tests/e2e/home.spec.ts`, so they run in sequence.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2, US3)
- Field citations use `data-model.md <entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Create branch `005-home-projects-showcase` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/005-home-projects-showcase`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Add proposed token `--mosaic-row: 200px` to the PROPOSED tokens block of `src/styles/ds-extensions.css` (research.md R2)
- [X] T003 [P] In `src/db/queries/home.ts`, return `featuredFilters` alongside the featured projects: "All" plus each category used by a featured project, ordered by `populatedCategories()` (services' display order), each with `slug`, `label`, `href` and match count, per data-model.md "Project filter".slug, "Project filter".label, "Project filter".href and order

**Checkpoint**: Data and token ready.

---

## Phase 3: User Story 1 - A projects showcase that looks like the reference (Priority: P1) 🎯 MVP

**Goal**: Pill label, centred heading and introduction, mosaic of mixed tiles with straight outer edges, "Explore Our Projects".

**Independent Test**: quickstart.md rows "US1 Look", "US1 Desktop", "US1 Phone", "US1 Placeholders".

### Tests for User Story 1 ⚠️

- [X] T004 [US1] Add to `tests/e2e/home.spec.ts` (chromium, viewport per test): section labelled "Engineering Experience in Action" with pill "Our Projects"; 6 tiles in `ul.mosaic[data-count="6"]` with `data-slot` 1–6; at 1280px all tiles fully inside the viewport width, tile tops/bottoms align to two rows (block top = min tile top, block bottom = max tile bottom, every tile's top equals one of two row tops) and slot 3 is about twice the height of slot 1, slot 4 about twice the width of slot 5; at 800px two columns; at 360px one column and no page overflow at 320px; tiles without photos render `.tg-media--light`; "Explore Our Projects" links to `/projects`

### Implementation for User Story 1

- [X] T005 [US1] Create `src/components/home/ProjectsShowcase.tsx` (Server Component) with the structure in contracts/projects-showcase.md: `tg-head tg-head--center` with `tg-pretitle tg-pretitle--light` "Our Projects", the brief's heading and introduction; `ul.mosaic` with `data-count`; one `li[data-slot][data-categories]` per project containing `a.tg-tile` with `Media` (lazy, `sizes` per pattern, `light` placeholder), `.tile-caption` (title, location) and arrow `tg-disc`; "Explore Our Projects" `tg-btn` (data-model.md "Featured project".slug, "Featured project".title, "Featured project".location, "Featured project".image, "Featured project".categories (for `data-categories`); client names not shown per "Featured project".clientName)
- [X] T006 [US1] Replace `<FeaturedProjects>` with `<ProjectsShowcase>` in `src/app/page.tsx` and remove the unused `FeaturedProjects` export from `src/components/home/HomeSections.tsx` (keep the section hidden when there are no featured projects)
- [X] T007 [US1] In `src/styles/ds-extensions.css`, add the mosaic: `.mosaic` grid with `grid-auto-rows: var(--mosaic-row)`, `--space-5` gaps; at ≥ 1024px the column templates and slot placements for `data-count` 1–6 from research.md R2; 768–1023px two columns with slot 1 spanning two rows when the count is odd and a single tile spanning both columns and two rows; < 768px one column with 4:3 tiles; tiles fill their cell (`tg-tile` media `height: 100%`, `object-fit: cover`); no overflow at 320px
- [X] T008 [US1] In `src/styles/ds-extensions.css`, add `.tg-pretitle--light` (`brand-text` border and text) and the decorative drawing behind `.projects-showcase` (`public/media/decor/services-band.svg` as a mask in `var(--line)`, `aria`-free, `pointer-events: none`), and centre `.section-action--center` (research.md R6)

**Checkpoint**: The section looks like the reference at every width.

---

## Phase 4: User Story 2 - Open a project from its tile (Priority: P1)

**Goal**: Hover and focus show the brand overlay, arrow and caption; touch screens show captions; each tile is a named link to its project.

**Independent Test**: quickstart.md rows "US2 Hover/focus", "US2 Touch", "US2 Links", "US2 Names".

### Tests for User Story 2 ⚠️

- [X] T009 [US2] Extend `tests/e2e/home.spec.ts`: each tile link's accessible name contains its title and location and its href is `/projects/{slug}` for the six featured fixtures; hovering a tile makes its caption visible (opacity 1) and overlay opaque while other captions stay hidden; Tab focus gives the same computed caption opacity and overlay colour as hover, plus a visible outline; in a `hasTouch` context with `hover: none` emulated (`page.emulateMedia` is not enough—use a context created with `hasTouch: true, isMobile: true`) captions are visible without hover; with `reducedMotion: "reduce"` the overlay has no transition; at 1280px no caption's text extends beyond its tile
- [X] T010 [P] [US2] Add to `tests/a11y/pages.spec.ts`: axe on `.projects-showcase` with a tile focused, 0 serious/critical (incl. caption contrast), and a second axe run in a `hasTouch`/`isMobile` context (captions visible), 0 serious/critical

### Implementation for User Story 2

- [X] T011 [US2] In `src/styles/ds-extensions.css`, style `.projects-showcase .tg-tile`: overlay `::after` on `var(--brand-text)` at 0.9 opacity on `:hover`/`:focus-visible` (research.md R3), caption positioned bottom-left in `on-brand` text (`h3`-like title at `--type-sm`/18px system sizes, location in `--type-xs`), hidden until hover/focus; `@media (hover: none)` captions always visible on a bottom band of `var(--night)` at 0.85 opacity (not `scrim`; research.md R3); caption title wraps to at most 3 lines with no overflow, location on one line with an ellipsis; focus outline `brand` with 3px offset; reduced motion removes transitions
- [X] T012 [US2] Ensure the caption is the tile link's text content (not `aria-hidden`) and the arrow disc is `aria-hidden` in `src/components/home/ProjectsShowcase.tsx`, so the accessible name is "{title} {location}"

**Checkpoint**: Tiles are usable by pointer, keyboard, touch and screen reader.

---

## Phase 5: User Story 3 - Filter the featured projects (Priority: P2)

**Goal**: "All, Electrical, Mechanical, HVAC" pills filter the mosaic in place without holes; links work without JS.

**Independent Test**: quickstart.md rows "US3 Filter", "US3 No JS".

### Tests for User Story 3 ⚠️

- [X] T013 [US3] Extend `tests/e2e/home.spec.ts`: pills read exactly All, Electrical, Mechanical, HVAC with All `aria-current="true"`; clicking HVAC shows 5 tiles (`data-count="5"`, slots 1–5, others `hidden`), HVAC pill current, live region "Showing 5 projects: HVAC", no tile overlaps and the block still has straight edges; Electrical shows 1 tile filling the block; All restores 6; at 800px the Electrical filter's single tile spans the full block width (no empty cell); in the `no-js` project clicking HVAC navigates to `/projects/category/hvac`

### Implementation for User Story 3

- [X] T014 [US3] Render the filter `nav.filter-tabs` (All + `featuredFilters`, links per data-model.md "Project filter".href) and the visually hidden polite live region in `src/components/home/ProjectsShowcase.tsx`; omit the nav when fewer than two category filters exist
- [X] T015 [US3] Create `src/components/enhance/ProjectsShowcaseEnhancer.tsx` per research.md R4: intercept pill clicks, set `hidden` on tiles whose `data-categories` lacks the slug, renumber `data-slot` 1…n on visible tiles and set `data-count` on the grid, move `aria-current="true"` to the chosen pill, update the live region; mount it from `ProjectsShowcase.tsx`
- [X] T016 [US3] In `src/styles/ds-extensions.css`, centre the pills (`.projects-showcase .filter-tabs`) and style `[aria-current="true"]` like the existing selected pill (`brand-text`)

**Checkpoint**: All three stories work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T017 [P] Update `notes.md` Home Section 5 with the layout (pill label, mosaic of photo-only tiles, hover/focus overlay with name and location, service-category filters, "Explore Our Projects")
- [X] T018 [P] Add proposals P19 (`tg-pretitle` light variant), P20 (`--mosaic-row` and mosaic patterns), P21 (`tg-tile` overlay on `brand-text` with caption) to `docs/design-system-proposals.md`
- [X] T019 [P] Point "Home" in `specs/001-corporate-website/contracts/routes.md` to `specs/005-home-projects-showcase/contracts/projects-showcase.md` for the featured projects section
- [X] T020 Run `pnpm lint && pnpm typecheck && pnpm test`, rebuild, `pnpm test:e2e` (all projects), `pnpm test:a11y`, `pnpm lhci` (home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB); fix failures. The known `/contact` Turnstile script-budget failure (spec 004 T041) is out of scope: report it, don't change the budget
- [X] T021 Visual check at 360, 768, 1280 and 1920px (screenshots incl. a hovered tile and the HVAC filter) against the reference; save two in `specs/005-home-projects-showcase/screenshots/`
- [X] T022 Commit, push and open a pull request to `main` with the screenshots for the owner's side-by-side confirmation (SC-001)

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T003)** → **US1 (T004–T008)** → **US2 (T009–T012)** → **US3 (T013–T016)** → **Polish (T017–T022)**
- Stories share `ProjectsShowcase.tsx`, `ds-extensions.css` and `home.spec.ts`, so they run in order.
- Tests first in each story (must fail), then implementation.

### Parallel Opportunities

- T003 with T002.
- US2: T010 with T009.
- Polish: T017, T018, T019 together.

## Parallel Example: Polish

```bash
Task: "Update notes.md Home Section 5"
Task: "Add P19–P21 to docs/design-system-proposals.md"
Task: "Point routes.md Home to the showcase contract"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T008: the section already looks like the reference with links on every tile. Validate with
quickstart.md US1 rows.

### Incremental Delivery

US2 adds the overlay and captions; US3 adds in-place filters. Ship all three in one pull request.

## Notes

- No data, schema or content changes; featured selection rules unchanged.
- Token-only styling; new values only as proposed tokens (`--mosaic-row`).
