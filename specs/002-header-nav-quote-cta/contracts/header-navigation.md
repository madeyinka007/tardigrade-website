# Contract: Header Navigation (UI)

Supersedes the "Global page chrome → Header" part of `specs/001-corporate-website/contracts/routes.md`.

## Markup and behaviour

- `nav[aria-label="Primary"]` contains exactly six links in order: **Home, About Us, Services,
  Projects, Blog, Contact** (labels exact). Services keeps its disclosure button listing the four
  services and "All Services" (hidden without JS; the Services link still goes to `/services`).
- The active item has `aria-current="page"`; section pages count (e.g. `/projects/x` marks Projects,
  `/contact/thank-you` marks Contact). Exactly one item is current, or none on unknown routes.
- One header CTA, accessible name **"Get Quote"**, class `header-cta`, visible at every width:
  - ≥ 768px: `tg-btn` (outline) with the brand arrow disc.
  - < 768px: `tg-btn tg-btn--sm`, no disc; menu toggle remains beside it.
  - `href`: see [contact-prefill.md](contact-prefill.md).
- Mobile menu (`details[data-mobile-nav]`) lists the same six labels in the same order, with the
  services sub-list under Services.
- Footer Quick Links: Home, About Us, Services, Projects, Blog, **Contact**.

## Layout guarantees

- No horizontal overflow or truncated label at 320, 768, 1024, 1280, 1920px.
- Touch targets ≥ 24px (WCAG 2.2 2.5.8); focus ring per design system.
- Works without JavaScript (links are plain anchors; mobile menu uses `<details>`).
