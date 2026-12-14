# Research: Home Projects Showcase

Spec clarified 2026-12-14 (photo-only tiles; service-category filters). Decisions below settle the
technical questions.

## R1. Building blocks

- **Decision**: Use the design system's image tile `tg-tile` (brand overlay and centred `tg-disc`
  arrow on hover/focus), the pill label `tg-pretitle`, centred `tg-head`, `tg-tabs`/`tg-tab` filter
  pills (selected = the site's existing `brand-text` fill, proposal P3), `tg-media` placeholders and
  `tg-btn` with disc for "Explore Our Projects".
- **Rationale**: `tg-tile` is the reference's tile one-to-one (constitution II); the filter pills
  already exist on the Projects page (`CategoryFilter`), so both pages look the same.
- **Alternatives considered**: Re-using `ProjectCard` (text cards, not the reference); a third-party
  masonry library (JS weight, off-system).

## R2. Mosaic layout (bento) by visible count

- **Decision**: A CSS grid with fixed row height (proposed token `--mosaic-row`: 200px) and one
  pattern per visible tile count, selected by `data-count` on the grid and `data-slot` (1…n, in order
  of visible tiles) on each tile. Patterns at ≥ 1024px (`T` = tall, 2 rows; `W` = wide, 2 columns;
  `S` = small):

  | Count | Columns | Slots |
  |---|---|---|
  | 6 | 4 (1fr 1.15fr 0.85fr 0.85fr) | 1 S c1r1 · 2 S c1r2 · 3 T c2 · 4 W c3–4 r1 · 5 S c3r2 · 6 S c4r2 |
  | 5 | 3 (1fr 1.15fr 1fr) | 1 S c1r1 · 2 S c1r2 · 3 T c2 · 4 S c3r1 · 5 S c3r2 |
  | 4 | 3 (1fr 1fr 1fr) | 1 T c1 · 2 S c2r1 · 3 S c2r2 · 4 T c3 |
  | 3 | 2 (1.2fr 1fr) | 1 T c1 · 2 S c2r1 · 3 S c2r2 |
  | 2 | 2 | 1 T c1 · 2 T c2 |
  | 1 | 1 | 1 W (full width, 2 rows) |

  Every pattern is 2 rows high, so the block keeps straight outer edges (FR-002). 768–1023px: two
  equal columns, rows of `--mosaic-row`, slot 1 spans two rows when the count is odd so there is no
  hole. When the count is 1, the tile spans both columns and two rows. Below 768px: one column, tiles `aspect-ratio: 4 / 3`.
- **Rationale**: Pattern 6 is the reference minus its final tall tile (the site shows at most six
  featured projects). Explicit slots avoid `nth-child` counting hidden tiles after filtering, so the
  mosaic re-forms without gaps (spec US3 AS1). Current filter results are 6 (All), 5 (HVAC),
  1 (Electrical), 1 (Mechanical).
- **Alternatives considered**: CSS `grid-auto-flow: dense` with random spans (holes and unstable
  order); CSS masonry (not yet supported across browsers).

## R3. Tile text: photo-only with an accessible caption

- **Decision**: Each tile is one `<a class="tg-tile">` containing the photo (or `tg-media--light`
  placeholder), a caption (`title` + `location`) and the arrow disc. The caption is always in the DOM
  (it is the link's accessible name) and is visually shown on hover and `:focus-visible`; with
  `@media (hover: none)` it is always shown on a bottom band of `night` at 0.85 opacity (white text
  ≥ 10:1 even over a white photo).
- **Contrast**: the design system overlays `brand` at 85 % opacity; white 15–18px text on `brand` is
  4.24:1 (fails AA). The tile overlay therefore uses `brand-text` at 90 % opacity (white on
  `brand-text` 7.3:1; with 10 % of a white photo showing through it stays above 6:1). The `scrim` token (45 %) is not used
  for text: over light photos and the light placeholder it gives about 3.2:1, below AA.
- **Rationale**: Owner chose photo-only tiles (spec Clarifications). Keeping the caption in the DOM
  gives screen readers the name and location (FR-006) without visible text.
- **Alternatives considered**: `aria-label` on the link (duplicates content and drifts from the
  visible caption).

## R4. Filters: links that filter in place

- **Decision**: Server-render the pills as links: "All" (selected) and one per service category that
  has at least one featured project, in the services' display order, linking to
  `/projects/category/{slug}`. A small enhancer (`ProjectsShowcaseEnhancer`) intercepts clicks,
  hides non-matching tiles (`hidden`), re-numbers `data-slot` and `data-count`, moves
  `aria-current="true"` to the chosen pill, and announces "Showing n projects: {category}" in a
  polite live region. Tiles carry `data-categories="hvac mechanical"`.
- **Rationale**: Without JavaScript the links reach the same filtered list on the Projects page
  (FR-010); with JavaScript the mosaic filters in place like the reference.
- **Alternatives considered**: `<button aria-pressed>` (dead without JS); query-string filtering of
  the home page (makes the home page dynamic, costs caching).

## R5. Data

- **Decision**: No schema or content change. `featuredProjects()` already returns up to six
  published `featured_on_home` projects, newest first, with approved client names only and each
  project's categories ordered by service order (spec 004). Filter pills are derived from those
  categories, ordered by `populatedCategories()`.
- **Rationale**: FR-011 keeps the existing selection rules.

## R6. Background drawing and label

- **Decision**: Re-use `public/media/decor/services-band.svg` as a mask in the `line` colour at low
  opacity behind the section (decorative, `aria-hidden`), and add a light variant of the pill label
  (`brand-text` border and text) because `tg-pretitle` is styled for dark panels.
- **Proposals**: P19 `tg-pretitle` light variant; P20 `--mosaic-row` and the mosaic tile patterns;
  P21 `tg-tile` overlay on `brand-text` with a caption.

## R7. Performance

- **Decision**: Tiles use `next/image` with `sizes` per pattern, lazy loading (section is below the
  fold), fixed grid rows/aspect ratios (no layout shift). Enhancer < 1 KB.
