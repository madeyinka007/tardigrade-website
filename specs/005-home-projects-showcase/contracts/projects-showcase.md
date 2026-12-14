# Contract: Home Projects Showcase

UI contract for the home page projects section (spec FR-001–FR-013). Replaces the "Featured
Projects" grid in `specs/001-corporate-website/contracts/routes.md` "Home".

## Structure (server-rendered HTML)

```html
<section class="section container projects-showcase" aria-labelledby="featured-title">
  <div class="tg-head tg-head--center">
    <span class="tg-pretitle tg-pretitle--light">Our Projects</span>
    <h2 class="tg-head__title" id="featured-title">Engineering Excellence in Every Project.</h2>
  </div>
  <nav class="filter-tabs" aria-label="Filter featured projects by service">
    <ul class="tg-tabs plain-list">
      <li><a class="tg-tab" href="/projects" aria-current="true" data-filter="all">All</a></li>
      <li><a class="tg-tab" href="/projects/category/electrical" data-filter="electrical">Electrical</a></li>
      …one per category with a featured project, services' order…
    </ul>
  </nav>
  <p class="visually-hidden" aria-live="polite" data-showcase-status></p>
  <ul class="mosaic plain-list" data-count="6">
    <li data-slot="1" data-categories="hvac">
      <a class="tg-tile" href="/projects/{slug}">
        …photo (next/image, lazy) or <span class="tg-media tg-media--light">…</span>…
        <span class="tile-caption"><span class="tile-caption__title">{title}</span>
          <span class="tile-caption__meta">{location}</span></span>
        <span class="tg-disc" aria-hidden="true">…arrow-up-right…</span>
      </a>
    </li>
    …
  </ul>
  <p class="section-action section-action--center">
    <a class="tg-btn" href="/projects">Explore Our Projects <span class="tg-disc">…</span></a>
  </p>
</section>
```

- No introduction paragraph under the heading (removed at the owner's request, 2026-12-14).
- Accessible name of each tile link = title + location (caption text).
- `aria-current="true"` marks the current filter (not the current page); without JavaScript the
  pills are plain links to the Projects page.
- Filter pills render only when there are at least two filters besides "All"; otherwise the nav is
  omitted.

## Layout

| Width | Layout |
|---|---|
| ≥ 1024px | Mosaic patterns by `data-count` (research.md R2), rows of `--mosaic-row`, gaps `--space-5` |
| 768–1023px | 2 equal columns; when the count is odd, slot 1 spans 2 rows; when the count is 1, the tile spans both columns |
| < 768px | 1 column, tiles 4:3 |

No horizontal page overflow at 320px. Fixed rows/aspect ratios: no layout shift.

## Behaviour

| Condition | Result |
|---|---|
| Hover or `:focus-visible` on a tile | `brand-text` overlay (90 %), centred arrow disc, caption shown; identical for both |
| `hover: none` (touch) | Caption always shown on a bottom band of `night` at 0.85 opacity; overlay on press only |
| Filter pill click (JS) | Non-matching tiles `hidden`; visible tiles renumbered `data-slot` 1…n; grid `data-count` = n; pill gets `aria-current="true"`, others none; live region: "Showing n projects: {label}" |
| Filter pill click (no JS) | Normal navigation to `/projects` or `/projects/category/{slug}` |
| Reduced motion | Overlay and caption appear without transition |
| 0 featured projects | Section not rendered (unchanged) |

## Accessibility

- Tiles reachable by Tab in visual order; focus outline visible (`brand` outline, offset 3px).
- Caption text on overlay ≥ 4.5:1; axe 0 serious/critical on `/`.
