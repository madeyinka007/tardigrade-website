# Phase 0 Research: Simpler, Consistent Home Hero Slider

**Feature**: `003-hero-slider-refresh` | **Date**: 2026-12-14 | **Plan**: [plan.md](plan.md)

Stack unchanged from `specs/001-corporate-website`. No NEEDS CLARIFICATION remained after the spec
session; these are the design decisions.

## R1. Where the word limits are enforced

**Decision**: enforce the limits in the content schema used by `content:validate` (label ≤ 3 words,
headline ≤ 6 words, supporting line ≤ 15 words and one sentence), and make the second call to action
optional in the schema and type, then remove it from `content/home.yaml`.

**Rationale**: content lives in `content/home.yaml` and is validated before every release (001 R2), so
the limits hold for future edits by the website team, not just today's wording. Optional (not deleted)
`secondaryCta` keeps old data valid during the transition; no database migration is needed because
slides are stored as JSON in `home_settings.hero_slides`.

**Alternatives considered**: database CHECK on JSON word counts (awkward, duplicates validation);
truncating text in the template (hides over-long copy instead of rejecting it).

## R2. Headline size

**Decision**: headline sizes by width: ≥ 1024px 48px (the design system's `h1` size, half of today's
96px), 768–1023px 40px, 480–767px 32px, < 480px 26px (proposed `--type-hero-xs`, the design system's `h3` size) with the
slide's side padding reduced to `--space-4`. Measured at implementation: 32px and 28px wrapped
"Comfortable Spaces," and "Engineering Support," to 3 lines at 320–360px; 26px fits in 2. Introduce one proposed token `--type-hero: 48px`; reuse existing
proposed tokens `--type-display-m` (40px) and `--type-h1-m` (32px). Supporting line stays at the design
system's `tg-slide__lead` size (15px), 17px from 1024px using the system's `body-lg` scale.

**Rationale**: FR-003 "about half"; 6 words at these sizes fit in ≤ 2 lines within the text column at all
widths (measured during implementation, SC-002). All values are design-system sizes.

**Alternatives considered**: fluid `clamp()` sizing (harder to keep identical across slides and to
test; introduces non-token values).

## R3. Identical layout on every slide (FR-004, SC-003)

**Decision**: one fixed text block for all slides: label → headline → supporting line → button, left
aligned, vertically centred in a fixed-height slide. Reserve space so short text does not shift things:
headline `min-height` = 2 lines; supporting line `min-height` = 3 lines below 768px and 2 lines from
768px. Same scrim on every slide (the design system's `scrim` token), same button style
(`tg-btn--surface` with arrow disc).

**Rationale**: with reserved heights, the button sits at the same position regardless of whether a
headline takes 1 or 2 lines, which makes SC-003 (within 4px) testable.

## R4. Autoplay, progress indicator and counter (FR-007, FR-009)

**Decision**: initialise the design system slider with autoplay off (`interval: 0`) and run autoplay in
`HeroSliderEnhancer`, which then knows exactly when the timer starts, pauses (hover, focus, pause
button) and resumes. The enhancer sets `data-state="playing|paused"` on the slider and restarts the
progress animation on each slide change. Indicators use the design system's bar variant
(`tg-dots--bar`): the active dot is a pill whose fill animates over the interval (CSS animation,
`animation-play-state: paused` when paused). A counter `01 / 03` (tabular numbers) sits beside the dots
in the control notch and is updated by the enhancer; the live region keeps announcing "Slide n of 3".

**Rationale**: the design system's built-in autoplay restarts silently on mouseleave, so a progress bar
driven separately would drift out of sync; owning the timer keeps progress, pause and the 6-second
minimum consistent.

**Alternatives considered**: progress via `requestAnimationFrame` in JS (more script, same result);
counter only, no progress (less "alive", fails FR-007).

## R5. Text easing (FR-006, FR-008)

**Decision**: when a slide becomes current, its text block fades in and rises 8px using the design
system's motion range (250ms ease, 150ms delay after the image slide starts). Hidden slides' text is at
opacity 0. Under `prefers-reduced-motion` no transition or progress animation runs (existing global rule
plus explicit `animation: none`) and autoplay stays off.

**Rationale**: the design system specifies small motion of 200–250ms; a short delay separates text from
the image move so it reads as calm, not busy.

## R6. Content and brief alignment

**Decision**: update `content/home.yaml` with the approved wording and one CTA per slide, and update
`notes.md` Home Section 1 (headlines, supporting copy, single CTA). Update the home e2e test and add
schema unit tests for the word limits.
