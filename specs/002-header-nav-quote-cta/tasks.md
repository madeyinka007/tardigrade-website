---

description: "Task list for header navigation and Get Quote CTA"
---

# Tasks: Header Navigation and "Get Quote" Call to Action

**Input**: Design documents from `specs/002-header-nav-quote-cta/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md;
implemented `specs/001-corporate-website`; constitution v1.1.0

**Tests**: Included. The constitution's accessibility, form and design gates are mandatory, so each
story carries the automated checks that prove them. Write each story's tests first and confirm they fail.

**Organization**: US1 (P1) navigation, then US2 (P1) "Get Quote". Both touch
`src/components/layout/Header.tsx` and `src/styles/ds-extensions.css`, so the stories run in sequence.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story from spec.md (US1, US2)
- Run checks as in `specs/001-corporate-website/quickstart.md` (Docker Postgres + Mailpit, fixtures synced).

---

## Phase 1: Setup

**Purpose**: Branch for the change (`main` is protected; changes merge by pull request)

- [X] T001 Create branch `002-header-nav-quote-cta` from an up-to-date `main` and confirm `.specify/feature.json` points to `specs/002-header-nav-quote-cta`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Token and proposals both stories rely on

- [X] T002 Add the proposed token `--type-wordmark-m: 22px` to the PROPOSED tokens block in `src/styles/ds-extensions.css` per research.md R4
- [X] T003 [P] Add proposals P13 (NavBar up to six links when one is "Contact") and P14 (`--type-wordmark-m`) to `docs/design-system-proposals.md` per plan.md Complexity Tracking

**Checkpoint**: Foundation ready.

---

## Phase 3: User Story 1 - Find the main sections from any page (Priority: P1) 🎯 MVP

**Goal**: Header, mobile menu and footer show Home, About Us, Services, Projects, Blog, Contact with the current section marked.

**Independent Test**: quickstart.md rows "US1 Navigation", "US1 Mobile", "US1 No-JS" and "Footer".

### Tests for User Story 1 ⚠️

- [X] T004 [US1] Update `tests/e2e/chrome.spec.ts`: assert the primary nav link texts are exactly `["Home","About Us","Services","Projects","Blog","Contact"]` in order; Services disclosure still lists four services; exactly one `aria-current="page"` item on `/`, `/projects/fixture-complete-project` (Projects), `/blog/fixture-article-03` (Blog), `/contact/thank-you` (Contact); mobile menu (`[data-mobile-nav]`) lists the same six labels; footer Quick Links includes "Contact" and not "Contact Us"; no horizontal overflow at 320px per contracts/header-navigation.md

### Implementation for User Story 1

- [X] T005 [US1] Add a "Contact" `NavLink` to `/contact` as the sixth item in `src/components/layout/Header.tsx` (keep `ServicesMenu`; update the component doc comment to "six links") per contracts/header-navigation.md
- [X] T006 [P] [US1] Change the mobile menu item label "Contact Us" → "Contact" in `src/components/layout/MobileNav.tsx`
- [X] T007 [P] [US1] Change the footer Quick Links label "Contact Us" → "Contact" in `src/components/layout/Footer.tsx` (spec FR-011)
- [X] T008 [US1] Verify the six links fit from 1024px in `src/styles/ds-extensions.css`; if they do not, reduce `.tg-nav__links` gap from `--space-6` to `--space-5` between 1024px and 1279px only (tokens only)

**Checkpoint**: Navigation matches the spec on desktop, mobile and without JS.

---

## Phase 4: User Story 2 - Ask for a quote from anywhere (Priority: P1)

**Goal**: One "Get Quote" header button on every page opens the enquiry form with Subject "Quote request" (and the service on service pages).

**Independent Test**: quickstart.md rows "US2 Quote", "US2 Service quote", "US2 Edit kept", "US2 Submit".

### Tests for User Story 2 ⚠️

- [X] T009 [P] [US2] Create `tests/e2e/quote.spec.ts`: header has exactly one link named "Get Quote" (and none named "Contact Us") at 320/768/1280px, visible without opening the menu; from `/about` it goes to `/contact?intent=quote` with Subject "Quote request" and other fields empty; from `/services/hvac-solutions` it also pre-selects HVAC Solutions; `/contact` (no intent) and `/contact?intent=other` leave Subject empty; clearing Subject then submitting with an empty Email keeps Subject empty; a valid quote submission redirects to thank-you and stores data-model.md `enquiries.subject` = "Quote request" (check via `sql()` helper and Mailpit body "Subject: Quote request"); works in the `no-js` project
- [X] T010 [P] [US2] Extend `tests/a11y/pages.spec.ts` with `/contact?intent=quote` (0 serious/critical)

### Implementation for User Story 2

- [X] T011 [P] [US2] Create client component `src/components/layout/QuoteLink.tsx`: uses `usePathname()`; renders `next/link` with class `tg-btn header-cta`, text "Get Quote", the brand arrow disc (hidden below 768px via CSS), and `href` = `/contact?intent=quote` or, on `/services/{slug}`, `/contact?intent=quote&service={slug}` per contracts/contact-prefill.md and research.md R2
- [X] T012 [US2] Replace the "Contact Us" `Link` in `src/components/layout/Header.tsx` with `<QuoteLink />` (depends on T005, T011)
- [X] T013 [US2] In `src/app/contact/page.tsx`, read `searchParams.intent`; when it equals `quote`, pass `defaultSubject="Quote request"` to `EnquiryForm`; ignore other values (contracts/contact-prefill.md)
- [X] T014 [US2] In `src/components/contact/EnquiryForm.tsx`, add optional prop `defaultSubject` and use `values.subject ?? defaultSubject ?? ""` as the Subject `defaultValue`, so submitted values (including an emptied Subject) take precedence; the field keeps data-model.md `enquiries.subject` rules unchanged and `enquiries.service_of_interest` pre-selection unchanged
- [X] T015 [US2] In `src/styles/ds-extensions.css`, show `.header-cta` at every width (remove `display: none` below 1024px); below 768px apply the `tg-btn--sm` sizing (height 44px, `--space-4` side padding), hide its `.tg-disc`, and set `.tg-wordmark` to `var(--type-wordmark-m)` so wordmark + CTA + menu fit in 288px (research.md R4)

**Checkpoint**: Both stories work independently; quote requests stored and notified like other enquiries.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T016 [P] Update the brief `notes.md`: Primary Navigation → "Home, About Us, Services, Projects, Blog, Contact"; Header → "Get Quote" CTA; Footer Quick Links "Contact"; add "Get Quote (header)" to Global Calls to Action (research.md R6, constitution VII)
- [X] T017 [P] Update "Global page chrome → Header" in `specs/001-corporate-website/contracts/routes.md` to reference `specs/002-header-nav-quote-cta/contracts/header-navigation.md`, and add the `intent` parameter to the `/contact` row
- [X] T018 Run `pnpm lint && pnpm typecheck && pnpm test`, rebuild, then `pnpm test:e2e`, `pnpm test:a11y` and `pnpm lhci` (no regression in JS budgets); fix any failures
- [X] T019 Visual check of the header at 320, 768, 1024, 1280 and 1920px (screenshots), confirming no truncation and the CTA's outline style (research.md R5)
- [X] T020 Commit, push the branch and open a pull request to `main` describing both stories and the Principle II deviation

---

## Dependencies & Execution Order

- **Setup (T001)** → **Foundational (T002–T003)** → **US1 (T004–T008)** → **US2 (T009–T015)** → **Polish (T016–T020)**
- US2 depends on US1 only through shared files: T012 edits `Header.tsx` after T005; T015 edits `ds-extensions.css` after T002/T008.
- Within each story: tests first (must fail) → implementation.

### Parallel Opportunities

- T003 with T002 (different files).
- US1: T006 and T007 together after T004.
- US2: T009, T010 and T011 together; T013 and T014 are sequential (prop contract).
- Polish: T016 and T017 together.

## Parallel Example: User Story 2

```bash
Task: "Create tests/e2e/quote.spec.ts"
Task: "Extend tests/a11y/pages.spec.ts with /contact?intent=quote"
Task: "Create src/components/layout/QuoteLink.tsx"
```

## Implementation Strategy

### MVP First (User Story 1)

1. T001–T003, then US1 (T004–T008). Validate with quickstart.md US1 rows. The header then has six links and still shows the old "Contact Us" button.
2. US2 (T009–T015) replaces the button with "Get Quote" and adds pre-fill.

### Incremental Delivery

Both stories are small; ship them together in one pull request after Polish, or US1 alone first if the "Get Quote" wording needs company sign-off.

## Notes

- No database, content or route changes (data-model.md).
- Other calls to action on pages stay unchanged (spec FR-010).
- Token-only styling; the only new token is the proposed `--type-wordmark-m`.
