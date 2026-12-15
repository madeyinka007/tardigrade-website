# Contract: Home Testimonials Section

UI contract for the home page testimonials section (spec FR-001–FR-012). Placed after the clients
section ([006 clients-section](../../006-home-clients-approach/contracts/clients-section.md)) and
before the closing CTA.

## Structure (server-rendered HTML)

```html
<section class="section container testimonials" id="testimonials" aria-labelledby="testimonials-title">
  <div class="tg-head tg-head--center">
    <span class="tg-pretitle tg-pretitle--light">Testimonials</span>
    <h2 class="tg-head__title" id="testimonials-title">What Our Clients Say</h2>
  </div>
  <div class="tg-carousel testimonials__carousel">
    <button class="tg-disc tg-disc--outline carousel-btn carousel-btn--prev" type="button" data-prev aria-label="Previous testimonials" hidden>…</button>
    <div class="tg-carousel__viewport" tabindex="0" aria-label="Client testimonials">
      <ul class="tg-carousel__track plain-list">
        <li class="testimonial" data-sample>             <!-- data-sample only on samples -->
          <figure class="tg-quote">
            <div class="testimonial__top">
              <span class="tg-stars" aria-hidden="true">…5 × tg-i--star…</span>
              <span class="visually-hidden">Rated 5 out of 5</span>
              <span class="testimonial__sample">Sample</span>   <!-- samples only -->
            </div>
            <span class="tg-quote__mark" aria-hidden="true"><span></span><span></span></span>
            <blockquote class="tg-quote__text"><p>{quote}</p></blockquote>
            <figcaption class="tg-quote__who">{personName} <small>/{personRole}[, {organisation}]</small></figcaption>
            <span class="tg-notch"><span class="tg-avatar">{photo img alt="{personName}" | initials}</span></span>
          </figure>
        </li>
        …
      </ul>
    </div>
    <button class="tg-disc tg-disc--outline carousel-btn carousel-btn--next" type="button" data-next aria-label="Next testimonials" hidden>…</button>
  </div>
</section>
```

- Omitted entirely when there are no testimonials.
- Initials avatar: `aria-hidden="true"` (the name is already in the caption); a photo has
  `alt` = the person's name.

## Layout

| Width | Cards visible | Buttons |
|---|---|---|
| ≥ 1024px | 3 | At the left and right of the row |
| 768–1023px | 2 | At the left and right of the row |
| < 768px | 1 plus the edge of the next | Below the row, centred |

- All cards in a row have the same height; names align at the bottom.
- One testimonial: a single card, centred, no buttons.
- No horizontal page overflow at 320px.

## Behaviour

| Condition | Result |
|---|---|
| Row overflows (JS) | Buttons shown; disabled at the ends; scroll by one card |
| Everything fits, or no JS | Buttons `hidden`; the row scrolls by touch, trackpad or keyboard |
| Reduced motion | Instant scroll |
| Sample testimonial | "Sample" tag visible on the card |

## Accessibility

- Section `h2`; each card is a `figure` with `blockquote` and `figcaption`.
- Stars decorative with a visually hidden "Rated 5 out of 5".
- Named buttons ≥ 24px; focusable labelled viewport; axe 0 serious/critical.
