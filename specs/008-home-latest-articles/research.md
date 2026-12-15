# Research: Home Latest Articles Section

Spec clarified 2026-12-15 (section hidden until the company publishes articles). No NEEDS
CLARIFICATION items remain.

## R1. Building blocks

- **Decision**: Reuse the blog's `ArticleCard` (design-system `tg-post`, `tg-media` with a
  `tg-notch--label` category, `tg-meta`, `tg-post__title`, `tg-more` with `tg-disc--sm`, whole-card
  `card-link`) with a new `variant="home"`: the meta line shows the date and "By {author}" (person
  icon) instead of the reading time, and the excerpt is omitted. Header: `tg-head tg-head--center`
  with `tg-pretitle--light` (P19).
- **Rationale**: The blog card already is the reference card (constitution II); one component keeps
  the home and blog cards identical in look and behaviour.
- **Alternatives considered**: A separate home card component (duplicated markup and styles).

## R2. Data

- **Decision**: New `latestArticles(limit = 3)` in `src/db/queries/articles.ts`: the existing
  published-articles base query (`v_published_articles`, which already requires
  `status = 'published'` and `published_at <= now()`), ordered by `published_at` desc then `id`
  desc, limited to 3, mapped with the existing `toCard`. No schema, content or migration change.
- **Rationale**: FR-003 (only published, approved articles) is already enforced by the view and the
  content rule "a published article requires approvedBy and publishedAt". The featured article is
  not excluded: the home shows the three newest regardless.

## R3. Layout

- **Decision**: A flex row that wraps and centres (`justify-content: center`), cards at one third
  (≥ 1024px), half (768–1023px) or full width (< 768px) minus gaps, stretched to equal height with
  "Read More" pushed to the bottom. One or two cards are centred (edge case). Titles are clamped to
  three lines with an ellipsis (`-webkit-line-clamp`); the link text in the DOM stays complete.
- **Rationale**: Matches the reference's fixed row (no carousel) and handles 1–3 articles without
  holes.

## R4. Hover and focus

- **Decision**: `.tg-post` hover or focus-visible within its card link turns the `tg-more` disc to
  `var(--brand)` (the bundle only reacts to hovering the "Read More" text). The existing card focus
  outline (`brand`, offset 3px) is kept. Reduced motion: no transition.
- **Rationale**: FR-005 (same state for pointer and keyboard). The arrow is a non-text graphic; white
  on `brand` is 4.24:1, above the 3:1 needed for graphics.

## R5. Visibility and placement

- **Decision**: Rendered in `src/app/page.tsx` after `Testimonials` and before the closing CTA;
  returns nothing for an empty list. Today no article is published, so the live site shows nothing
  until the company approves one (spec Clarifications). Tests use the published fixture articles.

## R6. Performance

- **Decision**: No new script. Card images are lazy `next/image` with `sizes` per width, fixed
  aspect ratio (no layout shift). One extra query (3 rows) at build time.
