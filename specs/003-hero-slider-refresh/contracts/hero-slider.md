# Contract: Home Hero Slider (UI)

Supersedes the slider parts of `specs/001-corporate-website` (FR-007 secondary CTA; research G4
markup) for the home page. Built on the design system HeroSlider.

## Structure (per slide, identical for all three)

```text
section#home-slider.tg-slider[data-tg-slider][data-state=playing|paused][aria-roledescription=carousel]
  .tg-slider__track
    .tg-slide[role=group][aria-roledescription=slide][aria-label="n of 3"]
      image or tg-media placeholder (+ design-system scrim)
      .tg-slide__body            ← fixed block: same position on every slide
        .tg-pretitle             label (≤ 3 words)
        h2.tg-slide__title       headline (≤ 6 words, ≤ 2 lines, reserved 2-line height)
        p.tg-slide__lead         supporting line (≤ 15 words, reserved 3 lines <768px / 2 lines ≥768px)
        a.tg-btn.tg-btn--surface one CTA with arrow disc
  .slider-controls (notch)
    button[data-prev]  .tg-dots.tg-dots--bar  span.slider-counter "01 / 03"  button[data-next]  button[data-pause]
  p.visually-hidden[aria-live=polite]  "Slide n of 3"
```

## Behaviour

| Aspect | Rule |
|---|---|
| Headline size | 48px ≥ 1024px · 40px 768–1023px · 32px 480–767px · 26px < 480px (slide side padding `--space-4`) |
| Autoplay | 7 s per slide (≥ 6 s); owned by the enhancer; pauses on hover, focus within, or pause button; never under reduced motion |
| Progress | active bar dot fills left→right over the interval; frozen when paused; absent under reduced motion and without JS |
| Counter | `0n / 03`, updated on every change; `aria-hidden="true"` (the live region announces position) |
| Text easing | current slide's text: opacity 0→1 and 8px rise, 250ms ease, 150ms delay; none under reduced motion |
| Controls | prev/next, dots, arrow keys, swipe, pause/play: unchanged; hidden slides `inert` |
| No JS | scroll-snap row of all three slides with their text and button; controls hidden |
| Consistency | text block and button top edges within 4px across slides at a given width |
