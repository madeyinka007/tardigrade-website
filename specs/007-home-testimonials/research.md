# Research: Home Testimonials Section

Spec clarified 2026-12-15 (five stars; clearly marked sample testimonials until real ones are
approved). No NEEDS CLARIFICATION items remain.

## R1. Building blocks

- **Decision**: Use the design system's testimonial card one-to-one: `tg-quote` (white card,
  `--radius-lg`), `tg-stars` with five `tg-i--star` icons in `--rating`, `tg-quote__mark` (the pale
  two-block quotation mark at the top right), `tg-quote__text`, `tg-quote__who` with a `small` role,
  and `tg-avatar` (44px round photo or initials) inside a `tg-notch` at the card's lower-right corner
  (`--notch-bg: var(--page)`). Header: `tg-head tg-head--center` with `tg-pretitle--light` (P19).
- **Rationale**: Every element in the reference already exists in the design system (constitution
  II); no new component is needed.
- **Alternatives considered**: A custom card (duplicates `tg-quote`); the dark `tg-quote--night`
  (the reference is light).

## R2. Carousel

- **Decision**: Same pattern as the home services carousel (spec 004 R2): a native scroll-snap
  viewport with `tg-disc--outline` previous/next buttons at the sides (below the row on phones),
  driven by the shared `CarouselEnhancer` with `item=".testimonial"`. 3 cards per view at ≥ 1024px,
  2 at 768–1023px, 1.15 below 768px. No autoplay. Buttons hidden when everything fits and without JS.
  One testimonial: a single card centred, no buttons.
- **Rationale**: One enhancer for three carousels; no new script (SC-005).

## R3. Equal heights and quotation length

- **Decision**: Cards stretch to the tallest in the row (flex `align-items: stretch`), with the
  name row pushed to the bottom (`margin-top: auto`) so names align across cards. Quotation limit:
  at most 40 words and 220 characters. At 1280px a card is about 380px wide; `tg-quote__text` is
  capped at 40ch (about 300px at 15px), so 220 characters is at most five lines. Measured on implementation (2026-12-15, 1280px, chromium): the quote text is 280px wide and holds
  34–41 characters per line, so the five samples (134–165 characters) take four lines each and 220
  characters would take six. The content limit is therefore **200 characters** (about five lines);
  the DB CHECK stays at 220 as an outer backstop.
- **Rationale**: The reference shows four-line quotations; five lines leaves room for real quotes
  without uneven cards.

## R4. Stars and their meaning

- **Decision**: Every card shows five stars, with a visually hidden "Rated 5 out of 5" for screen
  readers (the icons are `aria-hidden`). Real testimonials must carry `rating: 5` (content rule and
  DB CHECK), recorded from the client's reply (`docs/testimonial-request-email.md`, item 5).
  Samples show five stars too and are tagged "Sample".
- **Rationale**: Owner's choice (five stars on every card) while keeping the stars truthful for
  real testimonials (constitution I). No average or aggregate rating is shown anywhere.

## R5. Sample testimonials (constitution I)

- **Decision**: `content/testimonials.yaml` holds five entries with `sample: true`. Rules:
  - a sample's `personName` starts with "Sample" and it has no `client`, `photo`, `approvedBy` or
    `approvedAt`, so it can never look like a named real person or organisation;
  - each sample card shows a visible "Sample" tag (a small outlined pill next to the stars) and the
    sample flag is in the HTML (`data-sample`);
  - `content:validate` warns while any sample exists; `--strict` (the launch gate used by releases
    once `LAUNCHED` is true) fails, so `content:sync --strict` never writes samples to the launched
    database.
  - before launch, releases (non-strict) sync the samples to the production database, so the
    deployed site shows them, tagged "Sample", as it shows other drafted wording today;
  - runtime safeguard: `listTestimonials()` drops `sample` rows when the `LAUNCHED` environment
    variable is `true`, so a stale database row cannot surface after launch.
- **Rationale**: The owner wants the section visible now; samples show the layout honestly and are
  impossible to launch by accident.
- **Alternatives considered**: Invented testimonials presented as real (rejected: misleading, and
  forbidden by constitution I); hiding the section until real testimonials exist (owner wants it
  visible now).

## R6. Real testimonials and approvals

- **Decision**: A non-sample testimonial requires `approvedBy` (the client contact's name and role)
  and `approvedAt` (date of written approval), `rating: 5`, and:
  - `client` (optional) must be an existing client with `nameApproved: true`; the organisation is
    then shown after the role ("Facility Manager, Lacasa Hotel");
  - `photo` (optional) must be in `media.yaml` and needs `photoApproved: true`; otherwise the avatar
    shows the person's initials (first letters of the first two words of the name).
  DB CHECKs mirror the approval rule (`sample OR (approved_by IS NOT NULL AND approved_at IS NOT
  NULL)`), the rating (`rating = 5`) and the length (`char_length(quote) <= 220`).
- **Rationale**: FR-004, FR-007 and the constitution's client-name rule, enforced both in content
  and in the database.

## R7. Storage

- **Decision**: New table `testimonials` (migration `0004_testimonials.sql`), upserted by `slug`
  from `content/testimonials.yaml` and deleted when removed from the file, like clients. No status
  column (published = present), so `tg_reader` gets `SELECT` on the table directly, like `clients`.
  Order: `sortOrder` from the file order.
- **Alternatives considered**: jsonb in `home_settings` (photos and client references are
  relational; approvals are per item).

## R8. Placement and section visibility

- **Decision**: Rendered in `src/app/page.tsx` after `ClientsSection` and before the closing CTA.
  Hidden when there are no testimonials.

## R9. Tests

- **Decision**: Unit (content rules: approval, rating, sample rules, length, client approval, photo
  approval, launch gate), integration (sync, CHECKs, reader grant, query mapping: initials,
  organisation only when name-approved), e2e (layout 1280/800/360/320/1920, equal heights, buttons,
  no-JS, reduced motion, sample tags, stars text), axe. Fixtures add one approved, non-sample
  testimonial with a fixture client and photo so the real-testimonial path is rendered and tested.

## R10. Performance

- **Decision**: No new script; avatars are 44px lazy `next/image`; fixed avatar size and stretch
  heights mean no layout shift.
