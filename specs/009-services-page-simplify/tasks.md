---

description: "Task list for the simpler Services page"
---

# Tasks: Simpler Services Page

**Input**: Design documents from `specs/009-services-page-simplify/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/services-page.md,
quickstart.md; constitution v1.1.0

**Tests**: Included (the constitution's accessibility gate is mandatory). Update the test first and
confirm it fails.

**Organization**: One user story (US1, P1). No data change (data-model.md: none).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1)

---

## Phase 1: Setup

- [X] T001 Create branch `009-services-page-simplify` from an up-to-date `main`, confirm `.specify/feature.json` points to `specs/009-services-page-simplify`, and record the current `/services` page height at 1280px in chromium (production build on port 3100) in `specs/009-services-page-simplify/research.md` R4 as the SC-003 baseline

---

## Phase 2: User Story 1 - Find a service quickly on an uncluttered page (Priority: P1) 🎯 MVP

**Goal**: `/services` shows only the banner, the "What we do" heading with the seven cards, and the call to action.

**Independent Test**: quickstart.md rows "Structure", "Cards", "CTA", "Height", "Widths".

### Tests for User Story 1 ⚠️

- [X] T002 [US1] Rewrite the overview test in `tests/e2e/services.spec.ts` per contracts/services-page.md: titles of the seven cards in order; the "What we do" section has the heading "Engineering Services for Modern Infrastructure" and no paragraph between the heading and the cards; `main` contains exactly three blocks (hero, the cards section, the CTA band) and no "Learn More" link, no capability lists and no "From Technical Planning to Project Delivery" heading; each card links to `/services/{slug}`; "Request a Consultation" links to `/contact`; in chromium only (the baseline is a chromium measurement), page height at 1280px is at most 45% of the T001 baseline (corrected from 30% after measuring; spec SC-003); no page overflow at 320, 768 and 1920px (confirm it fails before T003)

### Implementation for User Story 1

- [X] T003 [US1] In `src/app/services/page.tsx` remove the `lead` from the "What we do" `SectionHeader`, the per-service sections (`services.map(...)` with `CapabilityGroups` and "Learn More") and the "Our engineering approach" section, plus the now-unused imports (`CapabilityGroups`, `DEFAULT_PROCESS`, `ProcessSteps`, `Link`, `Disc`); keep `PageHero`, `ServiceCards` and `CtaBand` unchanged (research.md R1); leave `src/components/services/ServiceParts.tsx` untouched (still used by the detail pages)

**Checkpoint**: The page is short and every card leads to its detail page.

---

## Phase 3: Polish & Cross-Cutting Concerns

- [X] T004 [P] Update `notes.md` Page 03: mark Section 1's supporting copy, Section 2 (primary service categories) and Section 3 (engineering approach) as removed from the Services page at the owner's request (2026-12-15), wording kept for reference (the detail pages carry it); keep Section 4 (CTA)
- [X] T005 [P] Point `/services` in `specs/001-corporate-website/contracts/routes.md` to `specs/009-services-page-simplify/contracts/services-page.md`
- [ ] T006 Run `pnpm lint && pnpm typecheck && pnpm test`, rebuild, run on port 3100, `pnpm test:e2e`, `pnpm test:a11y` (covers `/services`) and `pnpm lhci`; fix failures (the known `/contact` Turnstile budget is out of scope: report it)
- [X] T007 Screenshot `/services` at 1280 and 360px into `specs/009-services-page-simplify/screenshots/`
- [X] T008 When the user asks: commit, push and open a pull request to `main` with the screenshots and the before/after page height

---

## Dependencies & Execution Order

- T001 → T002 (test first, must fail) → T003 → T004/T005 (parallel) → T006 → T007 → T008.

### Parallel Opportunities

- T004 and T005 together.

## Implementation Strategy

T001–T003 deliver the whole change; T004–T008 document and verify it.

## Notes

- Service detail pages, content files and `ServiceParts.tsx` are unchanged.
- The stashed "Why Choose" removal (service detail pages) is unrelated and stays in its stash.
