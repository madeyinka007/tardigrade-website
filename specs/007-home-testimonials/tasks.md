---

description: "Task list for the home testimonials section"
---

# Tasks: Home Testimonials Section

**Input**: Design documents from `specs/007-home-testimonials/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/testimonials-section.md,
quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's content, accessibility, performance and design gates are
mandatory. Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) the section and carousel, US2 (P1) approval and sample rules. Both edit
`src/components/home/Testimonials.tsx` and `tests/e2e/home.spec.ts`, and US2 edits the content
rules, so they run in sequence after the shared foundation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2)
- Field citations use `data-model.md <Entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Create branch `007-home-testimonials` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/007-home-testimonials`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Create `src/db/schema/testimonials.ts` with the `testimonials` table per data-model.md Testimonial.slug, Testimonial.quote, Testimonial.personName, Testimonial.personRole, Testimonial.client (FK `clients.id`), Testimonial.photo (FK `media.id`), Testimonial.photoApproved, Testimonial.rating, Testimonial.sample, Testimonial.approvedBy, Testimonial.approvedAt, plus `sort_order` and `timestamps`, and the six DB CHECKs listed in data-model.md; export it from `src/db/schema/index.ts`
- [X] T003 Generate `drizzle/0004_testimonials.sql` with `pnpm drizzle-kit generate --name testimonials`, append `GRANT SELECT ON testimonials TO tg_reader;` (research.md R7), check the SQL by hand, run `pnpm db:migrate` and `pnpm drizzle-kit check`
- [X] T004 Add `testimonialListSchema` to `scripts/content/schemas.ts` (fields and limits per data-model.md Testimonial.slug, Testimonial.quote, Testimonial.personName, Testimonial.personRole, Testimonial.rating, Testimonial.sample; `client`, `photo`, `photoApproved`, `approvedBy`, `approvedAt` optional at the schema level, cross-checked in US2); load `content/testimonials.yaml` (and fixture overlays, upsert by slug) into `bundle.testimonials` in `scripts/content/load.ts`
- [X] T005 In `scripts/content/sync.ts` upsert testimonials by slug (resolving `client` and `photo` to ids, `sort_order` from file order) and delete rows whose slug left the file, inside the existing transaction; delete removed testimonials **before** clients and media are deleted, so a removed client or photo cannot fail the transaction on its foreign key; add the table to the sync summary
- [X] T006 Write `content/testimonials.yaml` with a source comment and five sample testimonials per research.md R5 (`sample: true`, `personName` starting "Sample", generic roles such as "Facility Manager", `rating: 5`, no `client`/`photo`/`approvedBy`/`approvedAt`, quotes within data-model.md Testimonial.quote limits); run `pnpm content:validate` and `pnpm content:sync --fixtures`
- [X] T007 Create `src/db/queries/testimonials.ts` with `listTestimonials()` returning the read model in data-model.md "Read model" (organisation only when the client's `name_approved`, photo only when `photo_approved`, initials from the first letters of the first two words of `personName`, `sample`), ordered by `sort_order`
- [X] T007a In `src/db/queries/testimonials.ts` exclude rows with `sample = true` when `process.env.LAUNCHED === "true"` (research.md R5 runtime safeguard); document `LAUNCHED` in `.env.example` (no value change) and note in `docs/content-review-checklist.md` that at launch `LAUNCHED=true` must be set in the app's build and runtime environment as well as the GitHub variable, or the safeguard does nothing; the integration case is in T016

**Checkpoint**: Data, content and query ready.

---

## Phase 3: User Story 1 - Read what clients say about the company (Priority: P1) 🎯 MVP

**Goal**: Centred pill and heading, a carousel of quote cards (five stars, quote mark, quotation, name/role, avatar in the notch) with side buttons, below the clients section.

**Independent Test**: quickstart.md rows "US1 Look", "US1 Move", "US1 Widths", "US1 Heights", "US1 No JS".

### Tests for User Story 1 ⚠️

- [X] T008 [US1] Add to `tests/e2e/home.spec.ts` (chromium, viewport per test): the section labelled "What Our Clients Say" with pill "Testimonials" comes after `#clients-section` and before `#final-cta`, and the home heading-order test includes it; each card is a `figure` with `blockquote`, `figcaption` (name and `/role`), five `aria-hidden` stars plus the text "Rated 5 out of 5", the `tg-quote__mark` and a `tg-avatar` in a `tg-notch`; at 1280px three cards fully visible, all visible cards equal height with name rows at the same y, Next steps one card and disables at the end, Previous disables at the start; at 800px two cards; at 360px one card plus the edge of the next with buttons below the row; no page overflow at 320px and 1920px; reduced motion scrolls instantly; `no-js`: buttons hidden, viewport focusable (`tabindex="0"`, `aria-label="Client testimonials"`) and scrollable
- [X] T009 [P] [US1] Add to `tests/a11y/pages.spec.ts`: axe on `.testimonials` at 1280px and 360px, 0 serious/critical

### Implementation for User Story 1

- [X] T010 [US1] Create `src/components/home/Testimonials.tsx` (Server Component) per contracts/testimonials-section.md: `section.testimonials#testimonials`, centred `tg-head` with `tg-pretitle--light` "Testimonials" and `h2` "What Our Clients Say", `tg-carousel` with outline previous/next buttons (`hidden`), focusable labelled `tg-carousel__viewport`, one `li.testimonial` per item with `figure.tg-quote` (stars, visually hidden rating text, `tg-quote__mark`, `blockquote.tg-quote__text`, `figcaption.tg-quote__who` "{name} <small>/{role}[, {organisation}]</small>", `tg-notch` with `tg-avatar` showing the photo (`next/image`, 44px, lazy, `alt` = name) or `aria-hidden` initials); mount `CarouselEnhancer` with `id="testimonials"` and `item=".testimonial"`; render nothing for an empty list
- [X] T011 [US1] In `src/app/page.tsx` load `listTestimonials()` and render `<Testimonials>` after `<ClientsSection>` and before the closing `CtaBand`
- [X] T012 [US1] In `src/styles/ds-extensions.css` style `.testimonials` per research.md R1–R3: the services-band carousel grid (buttons at the sides from 768px, below the row on phones, `tg-disc--outline` at `--disc-lg`), scroll-snap viewport, `--per` 1.15 / 2 / 3, cards stretched to equal height with the caption pushed to the bottom (`margin-top: auto`) and room on the right for the notch, `tg-notch` with `--notch-bg: var(--page)`, single-card centring, reduced-motion `scroll-behavior: auto`, visible focus ring on the viewport
- [X] T013 [US1] Measure the five sample quotations at 1280px (lines per card, card heights) and confirm the 220-character limit in research.md R3; adjust the limit in `scripts/content/schemas.ts` and the sample wording in `content/testimonials.yaml` if needed, and record the measurement in research.md R3

**Checkpoint**: The section looks like the reference at every width.

---

## Phase 4: User Story 2 - Only genuine, approved testimonials are shown (Priority: P1)

**Goal**: Approval, rating and sample rules enforced in content and DB; samples tagged and blocked at launch; real testimonials show photo and organisation only when approved.

**Independent Test**: quickstart.md rows "US2 Samples", "US2 Approval", "US2 Real path", "US2 Hidden".

### Tests for User Story 2 ⚠️

- [X] T014 [P] [US2] Add failing unit tests to `tests/unit/content-validate.test.ts` (overlaying `testimonials.yaml`): a non-sample without `approvedBy` or `approvedAt` fails naming the slug; `rating` other than 5 fails; a quote over 40 words or 200 characters fails; a sample with a `client`, `photo`, `approvedBy`/`approvedAt`, or a `personName` not starting with "Sample" fails; `client` that is unknown or not `nameApproved` fails; `photoApproved` without `photo` fails and `photo` not in `media.yaml` fails; any sample gives a launch warning and fails with `--strict` ("sample testimonial … must be replaced before launch")
- [X] T015 [P] [US2] Add an approved fixture testimonial to `content/fixtures/base/testimonials.yaml` (not a sample; `client: fixture-approved-client`; `photo` a new fixture portrait added to `content/fixtures/base/media/` and `content/fixtures/base/media.yaml`; `photoApproved: true`; `approvedBy: Test fixture only`; `approvedAt`), so the fixture site shows six cards
- [X] T016 [US2] Add integration tests to `tests/integration/content-sync.test.ts`: testimonials sync (upsert, delete, order); the DB rejects `rating <> 5`, a non-sample with null `approved_by`, a sample with a `client_id`, and a sample with `approved_by` set; removing a client that a testimonial still references is rejected by `content:validate` and the database is unchanged; with `LAUNCHED=true` `listTestimonials()` returns no samples; `tg_reader` can `SELECT` from `testimonials`; `listTestimonials()` against the test DB (reader URL pointed at the test DB as in the spec 006 tests) returns the organisation and photo for the fixture testimonial, drops the organisation when the client's `name_approved` is false, gives initials for samples, and returns an empty list when the table is empty (restore data in `afterAll`)
- [X] T017 [US2] Extend `tests/e2e/home.spec.ts`: every sample card has `data-sample` and a visible "Sample" tag; the fixture (approved) card has no tag, shows its photo with `alt` = the person's name and "/{role}, Fixture Approved Client"; sample cards show initials; with a single testimonial (fixture overlay synced for this test), the card is centred (its centre within 1px of the viewport's centre) and the buttons are hidden

### Implementation for User Story 2

- [X] T018 [US2] In `scripts/content/rules.ts` add the cross-file testimonial rules per data-model.md Testimonial.sample, Testimonial.approvedBy, Testimonial.approvedAt, Testimonial.client, Testimonial.photo, Testimonial.photoApproved and Testimonial.personName (the sample-only "Sample" prefix): errors for each rule in T014, and the sample launch warning (error with `--strict`); a testimonial whose `client` or `photo` is no longer in `clients.yaml` or `media.yaml` fails with a message naming both; run the T014 tests (now passing)
- [X] T019 [US2] Render the sample tag in `src/components/home/Testimonials.tsx` (`li[data-sample]` and `span.testimonial__sample` "Sample" next to the stars) and style it in `src/styles/ds-extensions.css` as a small outlined pill in `brand-text` (proposal P25)

**Checkpoint**: Both stories work.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T020 [P] Update `notes.md` home sections: add "Testimonials" (layout, five stars, approval rule, samples until real ones are collected, request email) between Our Clients and the closing section
- [X] T021 [P] Add proposal P25 (testimonial carousel on `tg-quote` with avatar notch and sample tag) to `docs/design-system-proposals.md`; extend the P17 implementation note to the testimonials carousel
- [X] T022 [P] Document `content/testimonials.yaml` in `docs/content-guide.md` (fields, rules, how to replace a sample), add a "Sample testimonials to replace" checklist to `docs/content-review-checklist.md`, link `docs/testimonial-request-email.md` from both, and point "Home" in `specs/001-corporate-website/contracts/routes.md` to `specs/007-home-testimonials/contracts/testimonials-section.md`
- [X] T023 Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm drizzle-kit check`, rebuild, run on port 3100, `pnpm test:e2e`, `pnpm test:a11y`, `pnpm lhci` (home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB); fix failures. The known `/contact` Turnstile script-budget failure is out of scope: report it, don't change the budget
- [X] T024 Visual check at 360, 768, 1280 and 1920px against `reference.png`; save two screenshots in `specs/007-home-testimonials/screenshots/`
- [X] T025 When the user asks: commit, push and open a pull request to `main` with the screenshots (SC-001); mention migration 0004 and that the five samples block launch until replaced

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T007)** → **US1 (T008–T013)** → **US2 (T014–T019)** → **Polish (T020–T025)**
- T002 → T003 → T005; T004 → T005 → T006 → T007 → T007a.
- US1 and US2 share `Testimonials.tsx`, `ds-extensions.css` and `home.spec.ts`, so they run in order.
- Tests first in each story (must fail), then implementation.

### Parallel Opportunities

- Foundational: T004 alongside T002–T003.
- US1: T009 with T008.
- US2: T014 and T015 together.
- Polish: T020, T021, T022 together.

## Parallel Example: User Story 2

```bash
Task: "Failing testimonial rule tests in tests/unit/content-validate.test.ts"
Task: "Approved fixture testimonial with photo in content/fixtures/base/testimonials.yaml"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T013: the section shows the five samples like the reference. Validate with quickstart.md US1
rows. Note: the visible "Sample" tag arrives in US2 (T019), so ship US1 only together with US2.

### Incremental Delivery

US2 adds the approval and sample rules, the tag and the real-testimonial path. Ship both in one pull
request.

## Notes

- No invented testimonials presented as real (constitution I); samples are tagged and launch-blocked.
- No review structured data.
- Token-only styling; the sample tag is the only new style (P25).
