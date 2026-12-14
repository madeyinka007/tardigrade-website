---

description: "Task list for the simpler, consistent home hero slider"
---

# Tasks: Simpler, Consistent Home Hero Slider

**Input**: Design documents from `specs/003-hero-slider-refresh/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/hero-slider.md, quickstart.md;
constitution v1.1.0

**Tests**: Included. The constitution's accessibility (pause, reduced motion), performance and content
gates are mandatory. Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) short, smaller text, then US2 (P1) consistent layout and motion. Both edit
`src/components/home/HeroSlider.tsx`, `src/styles/ds-extensions.css` and `tests/e2e/home.spec.ts`, so
they run in sequence.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2)
- Field citations use `data-model.md hero_slides.<field>` (items of `home_settings.hero_slides`).

---

## Phase 1: Setup

- [X] T001 Create branch `003-hero-slider-refresh` from `002-header-nav-quote-cta` (PR #3 not yet merged; both edit `src/styles/ds-extensions.css`) and confirm `.specify/feature.json` points to `specs/003-hero-slider-refresh`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Add the proposed token `--type-hero: 48px` (equals the design system's `h1`) to the PROPOSED tokens block in `src/styles/ds-extensions.css` per research.md R2
- [X] T003 [P] Add proposals P15 (`--type-hero`) and P16 (HeroSlider bar dots with progress fill and `01 / 03` counter, enhancer-owned autoplay) to `docs/design-system-proposals.md`

**Checkpoint**: Foundation ready.

---

## Phase 3: User Story 1 - Understand each slide at a glance (Priority: P1) 🎯 MVP

**Goal**: Each slide has a short label, a ≤ 6-word headline at half today's size and a ≤ 15-word line, with one button, visible without scrolling on phones.

**Independent Test**: quickstart.md rows "US1 Short text" and "US1 Size".

### Tests for User Story 1 ⚠️

- [X] T004 [P] [US1] Add tests to `tests/unit/content-validate.test.ts`: a 7-word headline, a 4-word label, a 16-word supporting line and a two-sentence supporting line each fail with a message naming the field and limit; a slide without `secondaryCta` passes; real content passes (data-model.md hero_slides.eyebrow, hero_slides.headline, hero_slides.copy, hero_slides.secondaryCta)
- [X] T005 [P] [US1] Update `tests/e2e/home.spec.ts`: each slide has exactly one link in `.tg-slide__actions` (labels "Explore HVAC Solutions", "Explore Electrical Solutions", "Discover Our Services"); headline computed font-size is 26px at 320/360px, 32px at 600px, 40px at 768px, 48px at 1280/1920px; headline height ≤ 2 line-heights at 320/768/1280/1920px; at 320×640 the first slide's label, headline, supporting line and button are inside the viewport; the no-JS test still reaches all three buttons

### Implementation for User Story 1

- [X] T006 [US1] In `scripts/content/schemas.ts`, make `eyebrow` required with 1–3 words, limit `headline` to 1–6 words and `copy` to 1–15 words and a single sentence, and make `secondaryCta` optional, per data-model.md hero_slides.eyebrow, hero_slides.headline, hero_slides.copy, hero_slides.secondaryCta (words = whitespace-separated tokens; messages like "headline must be at most 6 words")
- [X] T007 [P] [US1] In `src/db/schema/types.ts`, make `HeroSlide.secondaryCta` optional and `eyebrow` required to match data-model.md hero_slides.secondaryCta and hero_slides.eyebrow
- [X] T008 [US1] Replace the three slides in `content/home.yaml` with the approved wording and one `primaryCta` each, removing `secondaryCta`, exactly as data-model.md "Approved content" (hero_slides.mediaKey and hero_slides.primaryCta unchanged in rules); run `pnpm content:validate`
- [X] T009 [US1] In `src/components/home/HeroSlider.tsx`, render only the primary CTA (`tg-btn tg-btn--surface` with disc) per contracts/hero-slider.md
- [X] T010 [US1] In `src/styles/ds-extensions.css`, set `.tg-slide__title` to `--type-h1-m` below 768px, `--type-display-m` from 768px, `--type-hero` from 1024px (replacing the earlier slide-title overrides; inner-page `.tg-hero__title` sizes unchanged), and the supporting line to the system's `body-lg` size from 1024px, per research.md R2

**Checkpoint**: Short, smaller text with one button per slide.

---

## Phase 4: User Story 2 - A slider that feels polished and consistent (Priority: P1)

**Goal**: Identical layout on every slide; text eases in; the active indicator shows progress; a `01 / 03` counter; calm under reduced motion; all existing controls kept.

**Independent Test**: quickstart.md rows "US2 Consistency", "US2 Motion", "US2 Reduced motion", "US2 No JS".

### Tests for User Story 2 ⚠️

- [X] T011 [US2] Extend `tests/e2e/home.spec.ts`: at 360/768/1280px the text block top and the button top differ by ≤ 4px across slides 1–3 (step with Next); counter reads "01 / 03" → "02 / 03" after Next; slider has `data-state="playing"` then `"paused"` after the pause button and on hover; the active dot's progress element has a running animation when playing and `animation-play-state: paused` when paused; with `reducedMotion: "reduce"` the slider is paused, the progress element has no animation and `.tg-slide__body` has no transition; existing prev/next/dots/arrow keys/swipe/inert checks still pass

### Implementation for User Story 2

- [X] T012 [US2] In `src/components/home/HeroSlider.tsx`, set `data-interval="0"` (design-system autoplay off) and `data-state="paused"`, use `tg-dots tg-dots--bar`, add `<span class="slider-counter" aria-hidden="true" data-slide-counter>01 / 03</span>` in the controls notch per contracts/hero-slider.md
- [X] T013 [US2] Rewrite autoplay in `src/components/enhance/HeroSliderEnhancer.tsx` per research.md R4: own a 7 s timer (≥ 6 s); pause on `mouseenter`/`focusin`, resume on `mouseleave`/`focusout` (unless paused by the button or reduced motion); set `data-state`; on every slide change update the counter (`0n / 03`) and restart the active dot's progress animation (remove/re-add a class with a forced reflow); keep pause button, arrow keys, swipe, `inert` and the live region
- [X] T014 [US2] In `src/styles/ds-extensions.css`, implement the fixed layout per research.md R3: slide body vertically centred at the same position on every slide; headline `min-height` of 2 lines; supporting line `min-height` of 3 lines below 768px and 2 lines from 768px; same scrim (design system) on all slides
- [X] T015 [US2] In `src/styles/ds-extensions.css`, add text easing (current slide `.tg-slide__body` opacity 0→1 and 8px rise, 250ms ease, 150ms delay; hidden slides opacity 0) and the bar-dot progress fill (`@keyframes` over the interval, `animation-play-state: paused` when `[data-state="paused"]`), plus `.slider-counter` styling (tabular numbers, `small` size); under `prefers-reduced-motion` set `animation: none` and `transition: none`, per research.md R4–R5

**Checkpoint**: Both stories work; controls and accessibility unchanged.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T016 [P] Update `notes.md` Home Section 1 with the approved label/headline/supporting line per slide and a single CTA per slide (spec FR-010)
- [X] T017 Run `pnpm lint && pnpm typecheck && pnpm test`, `pnpm content:validate`, `pnpm content:sync --fixtures`, rebuild, then `pnpm test:e2e`, `pnpm test:a11y` and `pnpm lhci` (home LCP/CLS and JS budget unchanged); fix failures
- [X] T018 Visual check of the hero at 320, 768, 1280 and 1920px (screenshots of slides 1–3), confirming identical positions and ≤ 2-line headlines
- [X] T019 Commit, push the branch and open a pull request based on `002-header-nav-quote-cta` (to be retargeted to `main` after PR #3 merges)

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T003)** → **US1 (T004–T010)** → **US2 (T011–T015)** → **Polish (T016–T019)**
- US2 depends on US1 through shared files (`HeroSlider.tsx`, `ds-extensions.css`, `home.spec.ts`).
- Within US1: T006 before T008 (content must satisfy the new schema); T007 alongside T006.

### Parallel Opportunities

- T003 with T002.
- US1: T004 and T005 together; T007 with T006.
- Polish: T016 alongside T017.

## Parallel Example: User Story 1

```bash
Task: "Add word-limit tests to tests/unit/content-validate.test.ts"
Task: "Update tests/e2e/home.spec.ts for one CTA, sizes and line counts"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T010: short wording, one button and smaller headline already address the two main complaints
(text too long, font too big). Validate with quickstart.md US1 rows.

### Incremental Delivery

US2 (T011–T015) adds the consistent layout and motion polish; ship both in one pull request.

## Notes

- No database migration: `hero_slides` is JSON; only the content schema narrows (data-model.md).
- Inner-page heroes, header and other sections are out of scope.
- Token-only styling; the only new token is the proposed `--type-hero`.
