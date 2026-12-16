# Contract: Service Detail Page (`/services/{slug}`)

## Structure (in `main`, in this order)

1. `PageHero`: `h1` {title}, lead {shortDescription}, image, breadcrumb Services › {title}
   (unchanged).
2. `section.section.container.detail-layout.service-layout`:
   1. `div.service-main` (main column)
      - `section[aria-labelledby=cap-title]`: eyebrow "Technical capabilities", `h2#cap-title` "What
        We Deliver", `.capabilities` of `tg-card`s (group `h3` + `tg-checklist`).
      - When published projects exist: `section[aria-labelledby=projects-title]
        [data-testid=relevant-projects]`: eyebrow "Relevant projects", `h2#projects-title` "{title}
        Projects", `.grid.grid--2` of project cards (`h3` titles, link to `/projects/{slug}`).
   2. `aside.service-aside`
      - `nav[aria-labelledby=side-services-title].tg-side`: `h2#side-services-title.tg-side__title`
        "All Services"; `ul` → `li` → `a.tg-side-item[href=/services/{slug}]` {title} + arrow disc
        (`aria-hidden`); the current service has `aria-current="page"`; all published services, in
        services-page order.
      - `section[aria-labelledby=help-title].tg-card.service-help` (surface background, like `tg-side`): `h2#help-title.tg-side__title`
        "Need Help?"; `p` "Talk to our technical team about your {title} requirements."; `ul` of
        `a.tg-phone[href=tel:…]` per phone (`tg-i--phone`) and `a.tg-phone[href=mailto:…]`
        (`tg-i--mail`); `a.tg-btn.tg-btn--solid[href=/contact?service={slug}]` "Request a
        Consultation".
3. `CtaBand`: "Let's Discuss Your {title} Requirements." → `/contact?service={slug}` (unchanged).

Not present: "Service overview", "Our approach", "Why Choose Tardigrade", FAQ.

## Layout

| Width | Layout |
|---|---|
| < 1024px | One column: main column, then aside (services list, contact box) |
| ≥ 1024px | Main column 2fr, aside 1fr (min 280px), top-aligned |
| ≥ 1024px and viewport height ≥ measured sidebar height + margins | Aside `position: sticky; top: var(--space-5)` within the grid |

- Capabilities: one column below 1280px, two from 1280px. Projects: one per row below 768px, two from
  768px.
- Sidebar items wrap long names; minimum item height 52px.
- No horizontal page overflow at 320, 768, 1280, 1920px.

## Behaviour

- All links are plain anchors; works without JavaScript; no script added.
- Hover and focus on sidebar items follow the design system (`tg-side-item:hover`, focus ring).
- `/services/solar-energy-systems` redirects (308) to `/services/renewable-energy`, where Renewable
  Energy is the current sidebar item.
- Accessibility: one `h1`; `h2`s for capabilities, projects, "All Services", "Need Help?" and the CTA;
  landmark names unique ("Primary", footer "Quick Links" and "Our Services", sidebar "All Services").
