# Research: Service Detail Page Layout

No NEEDS CLARIFICATION items remain (spec Clarifications, 2026-12-16). Decisions:

## R1. What stays and what goes

- **Decision**: Keep `PageHero` (title, short description, image, breadcrumb), the Service JSON-LD
  and the closing `CtaBand` unchanged. Between them, one `section.section.container.detail-layout
  .service-layout` with a main column (capabilities, then projects) and the sidebar. Remove the
  overview `split` (`Prose` of `fullDescription`), the "Our approach" `ProcessSteps`, the FAQ block
  and `WhyChoose`, and the `getHome()` call that only fed `WhyChoose`.
- **Rationale**: Owner request and clarification (option C). The removal of "Why Choose" from these
  pages was requested on 2026-12-14 and is kept as an uncommitted stash; this feature supersedes the
  stash, which can be dropped after merge.
- **Alternatives considered**: Hiding sections with CSS (still in the HTML and the accessibility
  tree).

## R2. Two-column layout

- **Decision**: Reuse `.detail-layout` (one column below 1024px; `minmax(0, 2fr) minmax(280px, 1fr)`
  from 1024px, already used by the project and contact pages) with a `.service-layout` modifier for
  the service-specific rules. DOM order: main column first, then `aside`, so the stacked order on
  phones (content, then services list) equals the reading and tab order.
- **Alternatives considered**: Sidebar first in the DOM and reordered with CSS (reading order and
  visual order would differ: WCAG 1.3.2 / 2.4.3 risk); sidebar on the left (the design system's
  `tg-side` reference and the existing detail pages put the aside on the right).

## R3. Sidebar component

- **Decision**: The design system's sidebar list: `div.tg-side` containing `h2.tg-side__title`
  "All Services" and a `ul` of `a.tg-side-item` links (title + small outline `Disc` arrow), the
  current one with `aria-current="page"`, filled with `brand-text` rather than the design system's
  `brand` (white on `brand` is 4.24:1 and failed axe; same fix as P3). Wrapped in
  `nav aria-labelledby` pointing at the heading, so its landmark name ("All Services") differs from
  "Primary" and the footer's services nav, which is already named "Our Services" (found by the e2e
  tests; the heading was originally planned as "Our Services"). Data: `listServices()` (published, content order),
  already cached and used by the footer and header.
- **Wrapping**: `.tg-side-item` has a fixed 52px height; long names ("Maintenance and Consultations"
  at 280px) must wrap (spec edge case). Extension: `min-height` at the same 52px, `height: auto`,
  vertical padding `var(--space-3)`, `line-height` 1.3, and the disc `flex: none`. Proposal P27.
- **Alternatives considered**: A plain link list (loses the design-system look and current-page
  styling); the footer's list component (not a sidebar pattern).

## R4. Sticky sidebar

- **Decision**: From 1024px wide **and** when the viewport is tall enough for the whole sidebar, the
  `aside` is `position: sticky; top: var(--space-5); align-self: start`. The height condition is a
  `min-height` media query set from the sidebar's measured height at 1280px plus `--space-5` top
  and bottom margin (estimate ≈ 900px: seven 52px items, heading and padding ≈ 560px; contact box
  ≈ 300px); the implementer measures and records the value. **Measured 2026-12-16**: 943px at
  1280px (927px after aligning the contact box padding) → threshold `min-height: 1000px`. Below that height, or below 1024px wide,
  the sidebar scrolls normally, so no link is ever unreachable (spec assumption). Sticky stops at the
  end of the two-column grid by construction, so it never covers the CTA or footer. The site header
  is not sticky, so no header offset is needed.
- **Alternatives considered**: Sticky services list only with the contact box scrolling (splits the
  aside and looks unbalanced); `max-height` with inner scrolling (a nested scroll area is harder on
  touch and keyboard); script-based sticky (constitution IV).

## R5. Contact box

- **Decision**: A second block in the aside, `div.tg-card.service-help` (on the design system's
  surface colour like `tg-side`): `h2.tg-side__title` "Need Help?", one line "Talk to our technical
  team about your {service} requirements.", each phone from `company.phones` as `a.tg-phone` with a
  `tg-i--phone` icon and `telHref()` (already used by the footer), the email as `a.tg-phone` with
  `tg-i--mail` and `mailto:`, then `a.tg-btn.tg-btn--solid` "Request a Consultation" →
  `/contact?service={slug}`. Data from `getCompanyInfo()` (same query as the footer). The email may be
  long; it wraps with `overflow-wrap: anywhere` at 320px.
- **Rationale**: Clarification option A; constitution I (no new contact details) and VII (enquiry
  routes pre-select the service, same as the closing CTA).
- **Alternatives considered**: A dark `tg-card--night` box (rejected: next to the brand-filled
  current item, two strong blocks compete; the surface card matches `tg-side`), showing the technical contact's name (not
  on other pages today; avoid introducing personal data).

## R6. Main column contents

- **Decision**: Capabilities: `SectionHeader` eyebrow "Technical capabilities", `h2` "What We
  Deliver", then `CapabilityGroups` (group headings `h3`). The existing `.capabilities` two-column grid
  at 1024px stays: in the ~800px main column at 1280px each card is ~390px, which fits the current
  item lengths; it switches to one column if any card is narrower than 320px (checked at 1024px:
  main column ≈ 610px → two ~290px cards, so one column between 1024px and 1279px). Projects (only
  when `s.projects.length > 0`): `SectionHeader` eyebrow "Relevant projects", `h2` "{title} Projects",
  then `ProjectCard`s in `.grid.grid--2` (two per row from 768px, one on phones), with `sizes`
  matching the narrower column. Keep `data-testid="relevant-projects"`.
- **Alternatives considered**: Three project cards per row (too narrow at ~250px in the main
  column).

## R7. Removed code

- **Decision**: Delete `WhyChoose` from `src/components/home/HomeSections.tsx` and `ProcessSteps`,
  `DEFAULT_PROCESS` and `FaqList` from `src/components/services/ServiceParts.tsx` (no other users;
  `.numbered` CSS stays because `/about` uses it; FAQ CSS comes from the design system). Keep the
  `fullDescription`, `processSteps` and `faqs` fields in the schema and content (no migration); the
  content guide notes they are not displayed.
- **Rationale**: Dead code would fail the unused-export lint and mislead future readers.

## R8. Tests and performance

- **Decision**: e2e (`tests/e2e/services.spec.ts`): structure and order per page; sidebar lists the
  seven services in `/services` order with exactly one `aria-current`; clicking another item opens it
  (chromium and no-JS); the solar redirect lands with Renewable Energy current; contact box phones
  are `tel:` links, email `mailto:`, button → `/contact?service={slug}`; removed headings absent;
  projects after capabilities inside the main column (HVAC) and absent where none; sticky at
  1280×1000 (aside `top` unchanged after scrolling half the main column) and not sticky at 1280×720;
  stacked order at 360px; no overflow at 320/768/1280/1920px. Existing tests that match "Request a
  Consultation" now see two links with the same destination and must scope to the CTA band. a11y:
  axe on a service page with a sidebar link focused at 1280px and 360px. Lighthouse: no new script;
  the page gets shorter, CLS unchanged.
