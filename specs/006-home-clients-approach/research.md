# Research: Home Clients Section with Four Commitments

Decisions that settle the technical questions in the spec. No NEEDS CLARIFICATION items remain.

## R1. Building blocks

- **Decision**: Use the design system's `tg-pretitle` (pill label, light variant from P19),
  `tg-head` (left-aligned), `tg-disc--outline` for the previous/next buttons, and `tg-disc` with a
  `tg-i` icon for each commitment's icon disc. The scrolling row reuses the native scroll-snap
  viewport from the services carousel (`tg-carousel__viewport`).
- **Rationale**: Every part of the reference already exists in the design system except the
  timeline line with dots and the logo grid (constitution II). Reusing the services carousel
  pattern keeps swipe, keyboard scrolling and the no-JS fallback without new script.
- **Alternatives considered**: A third-party slider (JS weight, off-system); a static four-column
  grid with no scrolling (fails the reference's buttons and makes phones show four stacked items
  with a broken timeline).

## R2. Scrolling and buttons

- **Decision**: Generalise `ServicesCarouselEnhancer` into a shared `CarouselEnhancer` that takes the
  item selector (`.tg-shot` for services, `.commitment` for this section). It shows the buttons only
  when the row overflows, scrolls by one item, disables the buttons at the ends, and scrolls without
  animation under reduced motion. The services carousel keeps working exactly as before.
- **Rationale**: One enhancer for two carousels, no added JS weight (the existing ~1 KB chunk is
  shared).
- **Layout by width**: ≥ 1024px all four fit (25% each), so the buttons stay hidden. 768–1023px: two
  items visible. < 768px: one item plus the edge of the next. Without JS the row scrolls by touch,
  trackpad or keyboard (the viewport is focusable with `tabindex="0"`, a label and a visible focus
  ring), and the buttons stay `hidden`.

## R3. Timeline line and dots

- **Decision**: The line is a 1px `var(--line)` rule on a full-width wrapper (`.commitments`)
  positioned at a fixed offset below the discs, so it runs across the whole page like the reference
  without causing horizontal overflow (`overflow-x: clip` on the wrapper). Each item has an 8px dot
  (`var(--ink)`, brand on hover) on the line, aligned with the item's left edge. The offset uses the
  disc size token (`--disc-xl`, proposed: 100px, matches the reference's large disc) plus
  `--space-6`.
- **Rationale**: Fixed sizes keep the dots exactly on the line at every width and give no layout
  shift.
- **Alternatives considered**: A border on each item (the line would break at the gaps between
  items).

## R4. Highlight

- **Decision**: On `:hover` (pointer devices only, `@media (hover: hover)`), the item's disc fills
  with `var(--brand)` and its icon turns `on-brand`; the dot turns `var(--brand)`. Nothing is
  highlighted at rest. Items are not links and get no `tabindex`, so the keyboard reaches only the
  scroller and the buttons. Reduced motion removes the colour transition.
- **Rationale**: Making non-interactive items tab stops is an accessibility anti-pattern (WCAG
  2.4.3 focus order noise). The highlight carries no information. The spec's FR-005 and acceptance
  scenario 3 were updated during planning to say this.

## R5. Heading, label and wording

- **Decision**: Pill "Our Clients"; heading "Trusted Across Different Industries" (the brief's
  approved heading, notes.md Home Section 6). The brief's supporting line is not shown, to match the
  reference (the owner removed similar intros in PR #8). The four titles are the owner's. The
  descriptions are drafted and marked `commitmentsCopyStatus: pending-signoff`, which the content
  check reports as a launch warning (error with `--strict`), like spec 004:

  | # | Title | Icon | Drafted description |
  |---|---|---|---|
  | 01 | Quality | `quality` (rosette) | Structured quality checks and inspection at every stage of the work. |
  | 02 | Compliance | `compliance` (clipboard with tick) | Installations that follow applicable codes, standards and safety rules. |
  | 03 | Delivery | `delivery` (calendar with tick) | Planned schedules, clear communication and handover on agreed dates. |
  | 04 | Cost Saving | `cost-saving` (coins) | Efficient designs and maintenance that help reduce running costs. |

- **Limits**: description is one sentence, at most 12 words and 72 characters. At 1280px each item
  is about 270px wide at 16px type (about 38 characters per line), so 72 characters fit in two
  lines. Measured on implementation (2026-12-14, 1280px, chromium): each item is 286px wide and every
  description wraps to exactly two lines; the fullest second line (Delivery, 68 characters) uses
  199px, about 70 % of the width, so the 72-character limit stands. The e2e test asserts ≤ 2 lines at 1280px.
- **Rationale**: Owner-approved heading over new wording (constitution I); no unsupported claims
  ("help reduce", "applicable").

## R6. Data storage

- **Decision**: Add `commitments` (jsonb, array of `{ title, description, icon }`) to the singleton
  `home_settings` row, with migration `0003_home_commitments.sql`:
  `ADD COLUMN commitments jsonb NOT NULL DEFAULT '[]'` and a CHECK that the length is 0 or 4. Zero
  is allowed only between the migration and the next `content:sync` (release order is migrate, then
  sync); Zod requires exactly 4 in `content/home.yaml`. The component hides the commitments row when
  the array is empty. Numbers ("01." … "04.") are derived from the order, not stored.
  `home_settings` is granted directly (no `v_published_*` view), so no view is re-created.
- **Rationale**: Content stays editable without code (constitution V); no duplicated wording in the
  migration.
- **Alternatives considered**: A new `commitments` table (overkill for four fixed items); a
  `NOT NULL` column with the drafted wording as default (copy in a migration, drifts from content).

## R7. Icons

- **Decision**: Four new mask icons as proposed tokens `--i-commit-quality`, `--i-commit-compliance`,
  `--i-commit-delivery`, `--i-commit-cost-saving` in `ds-extensions.css`, drawn on the same 24px grid
  with 1.75 stroke and round caps as the service icons (P18). `COMMITMENT_ICONS` lists them for the
  content schema. Each icon must be unique among the four.
- **Proposal**: P22 commitment icons; P23 timeline row (`--disc-xl`, line and dots); P24 logo grid.

## R8. Client logo grid

- **Decision**: A list (`ul.logo-grid`) inside a 1px `var(--line)` outline with `--radius-lg`.
  Cells sit in a CSS grid of 5 (≥ 1024px), 3 (768–1023px) or 2 (< 768px) equal columns. Blank,
  `aria-hidden` cells complete the last row; the server renders the blanks needed for each column
  count and CSS shows only those for the current width, so every divider lines up across rows.
  (Revised 2026-12-14 at the owner's request: the first version stretched the last row's cells,
  which put its dividers out of line with the rows above.) Dividing lines are drawn with `box-shadow` on each cell (right and bottom), and the outline
  clips the outer ones (`overflow: hidden`). Each cell is a fixed 160px high (proposed token
  `--logo-cell`), with the logo at most 56px high, centred.
- **Logos**: `next/image` with `alt` = client name, `filter: grayscale(1)` and `opacity: 0.6`, full
  colour on hover (pointer devices). Logos are logotypes, which WCAG exempts from contrast; a client
  shown as text uses `ink-muted` (≥ 4.5:1 on the section background).
- **Display rules (unchanged, constitution I, FR-032)**: only `nameApproved` clients; logo only if
  `logoApproved`; otherwise the name as text. Order by name.
- **Section visibility**: the section now always renders (commitments do not depend on approvals);
  only the grid is omitted when no client is approved.

## R9. Tests and fixtures

- **Decision**: Add fixture clients to `content/fixtures/base/clients.yaml` so the grid shows 7
  cells (6 with logos, 1 name-only): 5 + 2 on desktop, which exercises the stretched last row.
  E2E: layout at 1280/800/360/320px, titles, line and dots alignment, hover colour, buttons hidden at
  desktop and working at phone width, no-JS, reduced motion, grid columns and straight edges, grid
  hidden with no approvals (integration test on the query). Axe on the section.

## R10. Performance

- **Decision**: No new script (shared enhancer). Logos are lazy-loaded, with fixed cell heights (no
  layout shift). Icons are CSS masks (no requests).
