---

description: "Task list for the home latest articles section"
---

# Tasks: Home Latest Articles Section

**Input**: Design documents from `specs/008-home-latest-articles/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md,
contracts/latest-articles-section.md, quickstart.md; constitution v1.1.0

**Tests**: Included. The constitution's accessibility, performance and design gates are mandatory.
Write the story's tests first and confirm they fail.

**Organization**: One user story (US1, P1). No data or schema change.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1)
- Field citations use `data-model.md <Entity>.<field>`.

---

## Phase 1: Setup

- [X] T001 Create branch `008-home-latest-articles` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/008-home-latest-articles`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Add `latestArticles(limit = 3)` to `src/db/queries/articles.ts` (React `cache`): the existing published-articles `base()` query ordered by data-model.md Article.publishedAt desc then id desc, limited to `limit`, mapped with `toCard` (data-model.md Article.slug, Article.title, Article.category, Article.authorName, Article.image); no featured-article exclusion (research.md R2)

**Checkpoint**: Query ready.

---

## Phase 3: User Story 1 - See and open the latest articles from the home page (Priority: P1) 🎯 MVP

**Goal**: Centred pill and heading over up to three article cards (photo with category notch, date and "By {author}", title, Read More arrow), below the testimonials.

**Independent Test**: quickstart.md rows "US1 Look", "US1 Order", "US1 Open", "US1 Hover/focus", "US1 Widths", "Hidden", "No author".

### Tests for User Story 1 ⚠️

- [X] T003 [P] [US1] Add to `tests/integration/content-sync.test.ts` (reader pointed at the test DB as in the spec 006/007 blocks): `latestArticles()` returns the three newest published fixture articles in `published_at` order, never a draft or future-dated article, `authorName` undefined when the article has none (set `author_name = NULL` on one row and restore it), and an empty list when no article is published (set all to `draft` and restore)
- [X] T004 [US1] Add to `tests/e2e/home.spec.ts` (chromium, viewport per test): section labelled "Read Our Latest News" with pill "Latest Articles" after `#testimonials` and before the closing CTA, and the home heading-order test includes it; three cards whose titles equal the three newest titles on `/blog` (newest first) and whose links go to `/blog/{slug}`; each card has a category notch label, a `time` with a date, "By {author}" with the person icon, an `h3` title and "Read More"; no excerpt and no reading time; at 1280px three cards in one row with equal heights and "Read More" at the same y; hovering a card and focusing its link both give the arrow disc the brand colour, and focus shows the card outline; at 800px two per row with the third centred below; at 360px one per row; no page overflow at 320px and 1920px; titles at most three lines; clicking the photo area of the first card (not the title) opens `/blog/{slug}`; each card shows its photo or, for an article without one, the `.tg-media--light` placeholder; with the list cut down to one card in the browser (as in the spec 007 single-card test), the card's centre is within 1px of the list's centre; `no-js`: links work
- [X] T005 [P] [US1] Add to `tests/a11y/pages.spec.ts`: axe on `.latest-articles` at 1280px and 360px with a card link focused, 0 serious/critical

### Implementation for User Story 1

- [X] T006 [US1] Add a `variant?: "listing" | "home"` prop to `ArticleCard` in `src/components/blog/BlogParts.tsx` (default `"listing"`, blog unchanged): `home` shows the date and, when data-model.md Article.authorName is present, a `user` icon with "By {author}" in the meta line, and omits the excerpt and reading time; adds the class `article-card--home`
- [X] T007 [US1] Create `src/components/home/LatestArticles.tsx` (Server Component) per contracts/latest-articles-section.md: `section.latest-articles#latest-articles`, centred `tg-head` with `tg-pretitle--light` "Latest Articles" and `h2` "Read Our Latest News", `ul.latest-articles__list[data-count]` of `ArticleCard variant="home"` items; render nothing for an empty list
- [X] T008 [US1] In `src/app/page.tsx` load `latestArticles()` and render `<LatestArticles>` after `<Testimonials>` and before the closing `CtaBand`
- [X] T009 [US1] In `src/styles/ds-extensions.css` per research.md R3–R4: `.latest-articles__list` wrapping centred flex row with `--space-5` gaps and cards at one third / half / full width; cards stretched to equal height with `.tg-more` pushed to the bottom (`margin-top: auto`); `.article-card--home .tg-post__title` clamped to three lines; card hover and `:has(.card-link:focus-visible)` turn `.tg-more .tg-disc` to `var(--brand)`; reduced motion removes the transition

**Checkpoint**: The section looks like the reference at every width and hides when nothing is published.

---

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T010 [P] Update `notes.md` home sections: add "Latest Articles" (layout, newest three published articles, hidden until the company publishes) between Testimonials and the closing section
- [X] T011 [P] Add proposal P26 (home article-card variant: date and author meta, no excerpt, three-line title clamp, arrow brand on card hover and focus) to `docs/design-system-proposals.md`, and point "Home" in `specs/001-corporate-website/contracts/routes.md` to `specs/008-home-latest-articles/contracts/latest-articles-section.md`
- [X] T012 Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration`, rebuild, run on port 3100, `pnpm test:e2e`, `pnpm test:a11y`, `pnpm lhci` (home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB); also re-run the blog e2e to confirm the listing cards are unchanged. The known `/contact` Turnstile script-budget failure is out of scope: report it
- [X] T013 Visual check at 360, 768, 1280 and 1920px against `reference.png`; save two screenshots in `specs/008-home-latest-articles/screenshots/`
- [X] T014 When the user asks: commit, push and open a pull request to `main` with the screenshots (SC-001); note that the section stays hidden on the live site until the company publishes an article

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002)** → **US1 (T003–T009)** → **Polish (T010–T014)**
- Tests first (T003–T005, must fail), then T006 → T007 → T008 → T009.

### Parallel Opportunities

- US1 tests: T003 and T005 alongside T004.
- Polish: T010 and T011 together.

## Parallel Example: User Story 1 tests

```bash
Task: "latestArticles() integration cases in tests/integration/content-sync.test.ts"
Task: "axe on .latest-articles in tests/a11y/pages.spec.ts"
```

## Implementation Strategy

### MVP First (User Story 1)

T001–T009 deliver the whole feature; validate with the quickstart rows.

## Notes

- No schema, content or migration change; no new script.
- All fixture articles have authors, so the "no author" meta line is covered by the integration
  mapping test (T003) and the conditional in T006; there is no e2e case for it.
- Only published articles appear (constitution I); the drafted articles stay drafts.
- The one-line `specs/007-home-testimonials/tasks.md` edit still uncommitted on `main` carries over
  onto this branch and is committed with it.
