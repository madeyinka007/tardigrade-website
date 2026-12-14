# Implementation Plan: Simpler, Consistent Home Hero Slider

**Branch**: `003-hero-slider-refresh` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-hero-slider-refresh/spec.md`; builds on
`specs/001-corporate-website` and `specs/002-header-nav-quote-cta`; constitution v1.1.0.

## Summary

Make the home hero slider short, smaller and consistent: approved 3/6/15-word wording with one call to
action per slide, a headline at half today's size (48/40/32px), one fixed text layout for all slides,
and calm motion: text eases in, the active indicator fills to show time to the next slide, and a
`01 / 03` counter. Approach: enforce word limits in the content schema and update `content/home.yaml`
and the brief; restyle the existing design-system HeroSlider with token-only CSS; move autoplay from
the design-system script into `HeroSliderEnhancer` so progress, pause and timing stay in sync.
No database migration, new routes or dependencies. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.x (strict), Node.js 22 (unchanged)

**Primary Dependencies**: Next.js 16, React 19, vendored Tardigrade design system `1797057957-52a6`
(unchanged; no new dependencies)

**Storage**: Neon Postgres, unchanged schema; JSON shape of `home_settings.hero_slides` narrowed
([data-model.md](data-model.md))

**Testing**: Vitest (content schema limits), Playwright (home slider across 7 projects incl. no-JS and
reduced motion), axe, Lighthouse CI

**Target Platform**: as 001 (320px–1920px+, AWS Amplify)

**Project Type**: Web application (existing Next.js app)

**Performance Goals**: home LCP ≤ 2.5 s and CLS ≤ 0.1 on mobile unchanged; JS ≤ 175 KB (enhancer change
< 1 KB)

**Constraints**: WCAG 2.2 AA (2.2.2 pause, 2.3.3 reduced motion, 2.5.8 targets); slider works without
JS; token-only styling; motion within the design system's 200–250ms range

**Scale/Scope**: 1 content file, 1 schema/type, 2 components, CSS, 2 test files, brief

No NEEDS CLARIFICATION items remain (spec clarified 2026-12-14).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | Assessment | Pre | Post |
|---|---|---|---|
| I. Verified Content Only | New wording only restates documented services (HVAC; electrical, generators, UPS, solar inverters; consultation, installation, repairs, maintenance); no new claims; owner-approved, company sign-off before launch | ✅ | ✅ |
| II. Design System as single visual source | Uses HeroSlider, `tg-pretitle`, `tg-btn--surface`, `tg-dots--bar`, `scrim`; motion 250ms within the system's 200–250ms; one proposed token `--type-hero` (48px, equals the system's `h1`) | ✅ | ✅ |
| III. Accessible by default | Pause control kept; autoplay ≥ 6 s, pauses on hover/focus, off under reduced motion; progress/counter decorative (`aria-hidden`), live region announces position; hidden slides `inert`; axe gate | ✅ | ✅ |
| IV. Performance & progressive enhancement | Text and button in HTML for all slides; first slide image priority unchanged; reserved heights avoid layout shift; no-JS scroll-snap fallback kept | ✅ | ✅ |
| V. Structured, editable content | Wording stays in `content/home.yaml`; limits enforced by `content:validate` for future edits | ✅ | ✅ |
| VI. Search visibility | Slide headlines remain `h2` under the page's single `h1` | ✅ | ✅ |
| VII. Conversion & enquiry integrity | One clear CTA per slide (fewer repeated CTAs, as the brief advises); enquiries via header "Get Quote" | ✅ | ✅ |
| Brand constraints | British English; no superlatives; brief (`notes.md`) updated to match (governing document) | ✅ | ✅ |

**Result**: PASS, no deviations.

## Project Structure

### Documentation (this feature)

```text
specs/003-hero-slider-refresh/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/hero-slider.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root) — files touched

```text
scripts/content/schemas.ts                  # word limits; secondaryCta optional
src/db/schema/types.ts                      # HeroSlide.secondaryCta optional
content/home.yaml                           # approved wording, one CTA per slide
src/components/home/HeroSlider.tsx          # single CTA, bar dots, counter, data-state
src/components/enhance/HeroSliderEnhancer.tsx # owns autoplay; progress restart; counter; paused state
src/styles/ds-extensions.css                # sizes, fixed layout, reserved heights, easing, progress
tests/unit/content-validate.test.ts         # word-limit rules
tests/e2e/home.spec.ts                      # one CTA, sizes/lines, consistency, counter, progress, reduced motion
notes.md                                    # Home Section 1 wording and single CTA
docs/design-system-proposals.md             # P15: --type-hero; P16: progress bar dots + counter
```

**Structure Decision**: changes inside the existing app; no new files.
**Sequencing**: this branch starts from `002-header-nav-quote-cta` (PR #3, not yet merged) because both
edit `src/styles/ds-extensions.css`; rebase onto `main` after PR #3 merges.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R6 (word limits, sizes, fixed layout, autoplay ownership with progress
  and counter, text easing, brief alignment).
- [data-model.md](data-model.md): narrowed `hero_slides` item shape and approved content.
- [contracts/hero-slider.md](contracts/hero-slider.md): structure and behaviour contract.
- [quickstart.md](quickstart.md): validation per story.

## Complexity Tracking

No constitution deviations.
