# Contract: Home Clients Section

UI contract for the home page "Our Clients" section (spec FR-001–FR-012). Replaces the client pill
list in `specs/001-corporate-website/contracts/routes.md` "Home".

## Structure (server-rendered HTML)

```html
<section class="clients-section" id="clients-section" aria-labelledby="clients-title">
  <div class="container clients-head">
    <div class="tg-head">
      <span class="tg-pretitle tg-pretitle--light">Our Clients</span>
      <h2 class="tg-head__title" id="clients-title">Trusted Across Different Industries</h2>
    </div>
    <div class="carousel-nav">                        <!-- buttons hidden until JS finds overflow -->
      <button class="tg-disc tg-disc--outline" type="button" data-prev aria-label="Previous commitments" hidden>…arrow-left…</button>
      <button class="tg-disc tg-disc--outline" type="button" data-next aria-label="Next commitments" hidden>…arrow-right…</button>
    </div>
  </div>
  <div class="commitments">           <!-- full width; draws the line -->
    <ol class="container tg-carousel__viewport commitments__row plain-list" tabindex="0" aria-label="Our commitments">
      <li class="commitment">
        <span class="tg-disc commitment__disc" aria-hidden="true"><span class="tg-i tg-i--commit-quality"></span></span>
        <span class="commitment__dot" aria-hidden="true"></span>
        <h3 class="commitment__title">01. Quality</h3>
        <p class="commitment__text">{description}</p>
      </li>
      …4 items…
    </ol>
  </div>
  <div class="container">
    <ul class="logo-grid plain-list" data-count="{n}">   <!-- omitted when no approved client -->
      <li><img alt="{client name}" …></li>             <!-- or <li><span class="logo-grid__name">{name}</span></li> -->
    </ul>
  </div>
</section>
```

- The enhancer root is `#clients-section`, which contains both the buttons and the viewport.
- The section is always rendered (when `commitments` is not empty or there is at least one approved
  client). When both are empty it is omitted.
- The row is an ordered list: the numbers are part of the visible title text.

## Layout

| Width | Commitments | Logo grid |
|---|---|---|
| ≥ 1024px | 4 in a row (25% each), buttons hidden | 5 per row |
| 768–1023px | 2 visible, row scrolls, buttons shown | 3 per row |
| < 768px | 1 plus the edge of the next, buttons shown | 2 per row |

- The line runs the full page width at the dot level; no horizontal page overflow at 320px.
- Blank `li.logo-grid__fill` cells (`aria-hidden`) complete the last grid row for the current column
  count, so the dividers line up across rows and the outer edges stay straight.
- Fixed disc size, line offset and grid cell height: no layout shift.

## Behaviour

| Condition | Result |
|---|---|
| Pointer hover on a commitment | Disc fill `brand`, icon `on-brand`, dot `brand` |
| Row overflows (JS) | Buttons shown; disabled at the first and last positions; scroll by one item |
| Row fits or no JS | Buttons `hidden`; row scrolls by touch, trackpad or keyboard |
| Reduced motion | Instant scroll; no colour transition |
| Logo hover (pointer) | Grey → full colour |
| No approved client | Grid omitted; commitments shown |

## Accessibility

- Headings: section `h2`, commitments `h3`.
- Scroller focusable with a label and visible focus ring; buttons named and ≥ 24px targets.
- Logo `alt` = client name; text names ≥ 4.5:1; axe 0 serious/critical.
