# Proposed additions to the Tardigrade design system

Gaps found while building the website (research.md R4 G1–G9). Each is implemented site-side in
`src/styles/ds-extensions.css` using existing tokens, or as a clearly labelled PROPOSED token, and
should move into the design system (constitution II). Version reviewed: `1797057957-52a6`.

| # | Proposal | Why | Site implementation |
|---|---|---|---|
| P1 | Mobile/tablet type tokens: `--type-display-m` 40px, `--type-display-t` 64px, `--type-h1-m` 32px, `--type-h2-m` 28px, `--type-h3-m` 22px | System ships desktop sizes only (96px hero); brief requires 320px support | Media queries in ds-extensions.css |
| P2 | `--line-control` (#8a8f94, 3.3:1 on `surface`) for input borders | `line` is 1.3:1; WCAG 1.4.11 needs 3:1 for control boundaries | `.form .tg-input` |
| P3 | **Solid buttons and selected pills on `brand-text`, not `brand`** | White on `brand` is 4.24:1 (fails WCAG AA 4.5:1 at 16px); white on `brand-text` is 7.3:1. The README's "16px medium" exception is not part of WCAG | Overrides at the end of ds-extensions.css |
| P4 | Visible field labels and error/success styles; error summary component | Placeholder-only labels fail WCAG 1.3.1 / 3.3.2 | `.form-*`, `.error-summary` |
| P5 | HeroSlider: pause/play control, keyboard arrows, swipe, `inert` on hidden slides, no-JS scroll-snap fallback, 24px dot targets | WCAG 2.2.2, 2.1.1, 2.5.8; hidden-slide CTAs were focusable | `HeroSliderEnhancer.tsx`, `.slider-controls` |
| P6 | NavBar dropdown (disclosure) and mobile navigation | Brief requires a Services dropdown and responsive nav | `ServicesMenu`, `MobileNav` |
| P7 | Breadcrumb list markup, pagination, prose (article body), visually-hidden, skip link | Needed by every inner page and the blog | ds-extensions.css |
| P8 | Icons: `pause`, `close` (same 24px / 1.75 stroke style) | Slider pause control, mobile menu close | `--i-pause`, `--i-close` |
| P9 | Tabs used as filter links (`aria-current`), up to 5 items | Project filter needs All + 4 categories | `.filter-tabs` |
| P10 | Engineering service glyphs (HVAC, mechanical, electrical, solar) in the two-tone style | Sample glyphs are renovation-themed | Service cards use numbers until drawn |
| P11 | Remove the Google Fonts `@import` from bundle.css; document self-hosting Jost 400/500 | Third-party request and unused weights | Stripped when vendoring; `fonts.css` |
| P12 | Meta text and PostNav labels on `page` use `ink-soft` | `ink-muted` is 4.1:1 on `page` | `.article-header .tg-meta`, `.tg-postnav__item small` |
| P13 | NavBar: allow up to six links when one is "Contact" | Spec 002: owner requires Home, About Us, Services, Projects, Blog, Contact plus a "Get Quote" CTA; fits at 1024px | `src/components/layout/Header.tsx` |
| P14 | `--type-wordmark-m` (22px) for the wordmark on phones | Wordmark + "Get Quote" + menu button must fit in 288px at 320px | ds-extensions.css (< 768px) |
| P15 | `--type-hero` (48px) and `--type-hero-xs` (26px) for the HeroSlider headline; 40/32px between | Spec 003: the 96px `display-xl` headline was too large for six-word headlines | ds-extensions.css |
| P16 | HeroSlider: bar dots with a progress fill, a `01 / 03` counter in the notch, and autoplay owned by one timer so progress, hover-pause and the pause button stay in sync | Spec 003 FR-007; the bundled autoplay restarts silently on mouseleave | `HeroSliderEnhancer.tsx`, ds-extensions.css |
| P17 | Card carousel: scroll-snap variant (native horizontal scroller, buttons scroll by one card, disabled at the ends, hidden when nothing overflows) | Spec 004: the transform-based `tg-carousel` hides overflowing cards without JS and fights browser focus-into-view; native scrolling gives swipe, keyboard and no-JS for free | `CarouselEnhancer.tsx` (shared with specs 006 and 007), `.services-band`, `.testimonials` in ds-extensions.css |
| P18 | Service icon set (electrical, mechanical, HVAC, CCTV, smart home, renewable, maintenance) as mask icons, plus `--icon-lg` (26px) for the `tg-shot__icon` | Spec 004: the system has no service glyphs (supersedes P10's number placeholders on the home band); mask icons take `currentColor`, so hover/focus needs no second asset | `--i-svc-*`, `.tg-i--svc-*`, `--icon-lg` |
| P19 | `tg-pretitle` light variant (`brand-text` border and text) | Spec 005: the pill label is styled for dark panels only; the projects section is on `page` | `.tg-pretitle--light` |
| P20 | Mosaic ("bento") grid for image tiles: `--mosaic-row` (200px) and one placement per tile count 1–6 via `data-count`/`data-slot`, two rows with straight edges | Spec 005 reference layout; explicit slots keep filtered results free of holes | `.mosaic` in ds-extensions.css |
| P21 | `tg-tile` overlay on `brand-text` (90 %) with a caption (title, location); caption always shown on touch screens on `night` at 85 % | White text on the `brand` overlay is 4.24:1 (fails AA); `scrim` (45 %) is too light for text over light photos | `.projects-showcase .tg-tile`, `.tile-caption` |
| P22 | Commitment icons (quality rosette, compliance clipboard, delivery calendar, cost-saving coins) as mask icons on the P18 grid and stroke | Spec 006: the system has no glyphs for these four commitments | `--i-commit-*`, `.tg-i--commit-*` |
| P23 | Timeline row: large icon discs (`--disc-xl` 100px, icon `--icon-xl` 40px) above a full-width 1px `line` rule with an 8px dot per item on the line; hover fills the disc and dot with `brand`; native scroll-snap with `tg-carousel-head__nav` buttons (P17) | Spec 006 reference layout ("process" row); the system's largest disc is 44px | `.commitments`, `.commitment*` in ds-extensions.css |
| P24 | Logo grid: cells in a rounded `line` outline with 1px dividers, 5/3/2 equal columns, blank cells complete the last row so dividers line up, fixed `--logo-cell` (160px) height, logos grey until hovered | Spec 006 reference layout; `tg-marquee`/pill list did not match | `.logo-grid` in ds-extensions.css |
| P25 | Testimonial carousel on `tg-quote`: equal-height cards with the caption pinned to the bottom (role on its own line), `tg-avatar` in a lower-right `tg-notch`, five `tg-stars` with a text equivalent, and a small outlined "Sample" tag for placeholder testimonials | Spec 007 reference layout; the system shows a single quote, not a row | `.testimonials`, `.testimonial*` in ds-extensions.css |
