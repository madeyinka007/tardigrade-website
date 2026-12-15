# Contract: Home Latest Articles Section

UI contract for the home page latest-articles section (spec FR-001–FR-010). Placed after the
testimonials ([007](../../007-home-testimonials/contracts/testimonials-section.md)) and before the
closing CTA.

## Structure (server-rendered HTML)

```html
<section class="section container latest-articles" id="latest-articles" aria-labelledby="latest-articles-title">
  <div class="tg-head tg-head--center">
    <span class="tg-pretitle tg-pretitle--light">Latest Articles</span>
    <h2 class="tg-head__title" id="latest-articles-title">Read Our Latest News</h2>
  </div>
  <ul class="latest-articles__list plain-list" data-count="{1–3}">
    <li>
      <article class="tg-post article-card article-card--home">
        <div class="tg-media-wrap">…photo or tg-media--light placeholder… <span class="tg-notch tg-notch--label">{category}</span></div>
        <div class="tg-post__body">
          <div class="tg-meta">
            <span>…calendar… <time datetime="{iso}">{date}</time></span>
            <span>…user… By {author}</span>          <!-- only when an author is recorded -->
          </div>
          <h3 class="tg-post__title"><a class="card-link" href="/blog/{slug}">{title}</a></h3>
          <span class="tg-more" aria-hidden="true">Read More <span class="tg-disc tg-disc--sm">…</span></span>
        </div>
      </article>
    </li>
  </ul>
</section>
```

- Omitted entirely when no article is published.
- One link per card; its accessible name is the full title.

## Layout

| Width | Cards per row |
|---|---|
| ≥ 1024px | 3 |
| 768–1023px | 2 (third card centred below) |
| < 768px | 1 |

Cards in a row have equal height, "Read More" aligned at the bottom; 1–2 cards are centred; no
page overflow at 320px.

## Behaviour

| Condition | Result |
|---|---|
| Hover on the card, or keyboard focus on its link | Arrow disc `brand`; focus also shows the card outline |
| No JS | Unchanged (plain links) |
| Reduced motion | No transition |
