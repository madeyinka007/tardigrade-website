# Contract: Home Services Carousel

UI contract for the home page services section (spec FR-001–FR-010). Replaces the services grid of
`specs/001-corporate-website/contracts/routes.md` "Home → Services overview".

## Structure (server-rendered HTML)

```html
<section class="services-band tg-band tg-on-night" aria-labelledby="services-title">
  <div class="tg-head tg-head--center">
    <span class="tg-pretitle">Our Services</span>
    <h2 class="tg-head__title" id="services-title">Comprehensive Engineering Solutions</h2>
    <p class="tg-head__lead">…existing lead…</p>
  </div>
  <div class="tg-carousel" data-services-carousel>
    <button class="tg-disc tg-disc--light" type="button" data-prev aria-label="Previous services" hidden>…arrow-left…</button>
    <div class="tg-carousel__viewport" tabindex="-1">
      <ul class="tg-carousel__track plain-list">
        <li class="tg-shot">                       <!-- × 7, owner's order -->
          <div class="tg-media">…image or placeholder…
            <span class="tg-notch"><span class="tg-shot__icon"><i class="tg-i tg-i--svc-{icon}" aria-hidden="true"></i></span></span>
          </div>
          <h3 class="tg-shot__title"><a class="card-link" href="/services/{slug}">{title}</a></h3>
          <p class="tg-shot__text">{cardSummary}</p>
          <span class="tg-notch" aria-hidden="true"><span class="tg-disc">…arrow-up-right…</span></span>
        </li>
      </ul>
    </div>
    <button class="tg-disc tg-disc--light" type="button" data-next aria-label="Next services" hidden>…arrow-right…</button>
  </div>
  <div class="tg-carousel__foot">
    <a class="tg-btn tg-btn--on-night" href="/services">View All Services <span class="tg-disc">…</span></a>
  </div>
</section>
```

- One link per card (`card-link` stretches over the card); accessible name = service title. The icon,
  photo and arrow are decorative.
- Heading levels: `h2` section, `h3` per card.
- Divider: a 1px `line`-coloured bottom border on `.tg-shot__title` with `--space-3` spacing above
  the summary (no extra markup).
- Decorative background drawing on `.services-band` via a token-coloured mask (`night-line`); no
  content in it.

## Layout

| Width | Visible cards | Buttons |
|---|---|---|
| < 768px | 1 + edge of next (`--per: 1.15`) | below the track, centred, 44px |
| 768–1023px | 2 | at the sides |
| ≥ 1024px | 3 | at the sides (reference) |

- No horizontal page overflow at 320px; card width never exceeds the viewport minus page padding.
- All cards equal height: title reserves 2 lines, text reserves 2 lines (≤ 12 words; data-model.md).
- First three card images may load eagerly only if above the fold; others `loading="lazy"` with
  fixed aspect ratio (no layout shift).

## Behaviour

| Condition | Result |
|---|---|
| No JavaScript | Viewport scrolls horizontally (touch, trackpad, Shift+wheel); buttons stay `hidden`; all links reachable by Tab |
| JavaScript | Buttons shown when content overflows; Next/Previous scroll by one card; `disabled` at start/end; both hidden again if everything fits (resize) |
| Tab onto an off-screen card | Browser scrolls it into view; buttons update |
| `prefers-reduced-motion: reduce` | Scrolling is instant (no smooth behaviour, no transitions) |
| Hover or focus within a card | Icon disc and arrow disc switch to brand (`.tg-shot.is-active` look); same for hover and focus |
| Loop / autoplay | Never |

## Accessibility

- Buttons are `<button>` with the labels above, 44px (≥ 24px minimum), visible `on-night` focus ring.
- Disabled buttons use the system's `.tg-disc[disabled]` style and are skipped by Tab.
- axe: 0 serious/critical on `/`.
