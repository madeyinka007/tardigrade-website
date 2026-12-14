# Research: Home Services Carousel and Seven-Service Catalogue

All spec clarifications were resolved on 2026-12-14 (site-wide catalogue; drafted wording pending
company sign-off). The decisions below settle the remaining technical questions.

## R1. Building blocks for the reference layout

- **Decision**: Use the design system's existing "services band" components unchanged:
  `tg-band` (dark rounded panel), `tg-pretitle` (outlined pill label), `tg-head tg-head--center` inside
  `tg-on-night`, `tg-carousel` / `__viewport` / `__track` / `__foot`, the image card `tg-shot`
  (`tg-media` with `tg-notch` holding `tg-shot__icon`; `tg-shot > .tg-notch` holding the arrow
  `tg-disc`), `tg-disc--light` side buttons and `tg-btn tg-btn--on-night` with a brand disc for
  "View All Services".
- **Rationale**: The reference image matches these components one-to-one (Principle II); no new
  component is needed, only token-based extensions.
- **Alternatives considered**: Restyling the existing `tg-service` grid (no photo, no notch; would
  need off-system shapes); a third-party carousel (adds JS, off-system).

## R2. Carousel mechanics: native scroll, enhanced buttons

- **Decision**: The viewport is a native horizontal scroller (`overflow-x: auto`,
  `scroll-snap-type: x mandatory`, cards `scroll-snap-align: start`, scrollbar hidden visually).
  A small client enhancer `ServicesCarouselEnhancer` shows the previous/next buttons, scrolls by one
  card width (`scrollBy`, `behavior: auto` under reduced motion, otherwise `smooth`), and sets
  `disabled` from the scroll position (start/end, and hides both when nothing overflows). The design
  system's `Tardigrade.carousel()` (transform-based) is **not** used.
- **Rationale**: The transform carousel hides overflowing cards behind `overflow: hidden`, which
  fails without JavaScript (FR-009) and fights the browser when Tab focuses an off-screen card (the
  browser scrolls the viewport while the transform also moves it). Native scrolling gives swipe,
  trackpad, keyboard focus-into-view and the no-JS fallback for free; the enhancer stays < 1 KB.
  Same pattern as spec 003 (the enhancer owns behaviour; the system supplies the look).
- **Per-view**: `--per` 1.15 below 768px (one card plus the next card's edge), 2 at 768–1023px,
  3 from 1024px, driving the system's flex-basis formula.
- **Alternatives considered**: `Tardigrade.carousel()` plus a no-JS override (two motion models to
  test); CSS-only scroll buttons (`::scroll-button`, not yet in Safari).
- **Proposal**: P17 "scroll-snap carousel variant" in `docs/design-system-proposals.md`.

## R3. Service icons

- **Decision**: Seven line icons as proposed mask tokens in `src/styles/ds-extensions.css`
  (`--i-svc-electrical`, `--i-svc-mechanical`, `--i-svc-hvac`, `--i-svc-cctv`, `--i-svc-smart-home`,
  `--i-svc-renewable`, `--i-svc-maintenance`), drawn on the system's 24px grid with 1.75 stroke and
  round caps like `--i-pause`, rendered with `.tg-i` inside `tg-shot__icon` (26px). Each service
  stores an `icon` key from this fixed list.
- **Rationale**: The system's icon set has no service icons; mask icons take `currentColor`, so the
  hover/focus brand colour needs no second asset. Decorative (`aria-hidden`); the card's name is the
  accessible name.
- **Alternatives considered**: Image files per icon (two colour variants each, extra requests);
  numbers instead of icons (does not match the reference).
- **Proposal**: P18 "service icon set".

## R4. Active state, contrast and focus

- **Decision**: Apply the system's `.tg-shot.is-active` look on `:hover` and `:focus-within` (icon
  disc brand with white icon; arrow disc brand). On the dark band the focus ring uses the
  `on-night` colour with the system's focus offset. Heading `on-night`, lead `on-night-muted`; card
  text keeps `ink`/`ink-muted` on `surface`.
- **Rationale**: FR-008 requires identical hover/focus states; brand vs white is 4.24:1, above the
  3:1 non-text threshold for icons and discs; text pairs are the system's AA pairs.
- **Alternatives considered**: A JS-set `is-active` on the first visible card (the reference's middle
  card) — adds state with no user value.

## R5. Card text length (two lines at every width)

- **Decision**: Add a card line `cardSummary` (1–12 words, single sentence) per service, separate
  from `shortDescription` (Services page, meta fallback). The name is limited to one line at ≥ 360px
  card width by the existing titles; "Maintenance & Consultations" may wrap to two lines and the card
  reserves two title lines so heights match.
- **Rationale**: Measured with the system's `tg-shot__text` (14px/1.6, 30ch): a card at 280–360px
  wide fits about 6–7 words per line; 12 words fit in two lines. The existing short descriptions
  are 14–17 words with long technical terms and wrap to 3–4 lines. A separate field keeps the brief's
  service descriptions intact. 12 words satisfies the spec's ≤ 20-word ceiling (FR-002).
- **Correction (implementation, 2026-12-14)**: measured in the built page, card text is 171px wide
  at 320px, 206px at 360px, 208px at 1024px (3 cards) and 236px at 768px, i.e. about 27–34
  characters per line. Twelve words wrapped to 3–4 lines, so `cardSummary` is also limited to
  48 characters (two lines on the narrowest card) and the drafted summaries were shortened.
- **Alternatives considered**: Clamping text with an ellipsis (hides content); shortening
  `shortDescription` (rewrites brief text used elsewhere).

## R6. Slugs, categories and redirects

- **Decision** (order = owner's order):

  | # | Title | Slug | Category (title / slug) | Change |
  |---|---|---|---|---|
  | 1 | Electrical Engineering | `electrical-engineering` | Electrical / `electrical` | order |
  | 2 | Mechanical Engineering | `mechanical-engineering` | Mechanical / `mechanical` | none |
  | 3 | HVAC | `hvac-solutions` | HVAC / `hvac` | title only |
  | 4 | CCTV & Surveillance | `cctv-and-surveillance` | CCTV & Surveillance / `cctv` | new |
  | 5 | Smart Home Automations | `smart-home-automations` | Smart Home / `smart-home` | new |
  | 6 | Renewable Energy | `renewable-energy` | Renewable Energy / `renewable` | renamed from `solar-energy-systems` / `solar` |
  | 7 | Maintenance & Consultations | `maintenance-and-consultations` | Maintenance / `maintenance` | new |

  Permanent redirects in `next.config.ts`: `/services/solar-energy-systems` → `/services/renewable-energy`
  and `/projects/category/solar` → `/projects/category/renewable` (the latter then follows the
  existing empty-category redirect to `/projects` while it has no projects).
- **Rationale**: Keeping `hvac-solutions` avoids a redirect for a label-only change (FR-013 requires
  redirects only for changed addresses). Solar's name change is substantial, so its URL follows.
  Category titles stay short like the existing filter pills.
- **Alternatives considered**: Slug `hvac` (needless redirect); keeping `solar-energy-systems` under
  the new name (address contradicts the page).

## R7. Database migration and sync

- **Decision**: Migration `drizzle/0002_seven_services.sql`:
  1. `ALTER TYPE service_of_interest RENAME VALUE 'solar-energy-systems' TO 'renewable-energy'` (keeps
     stored enquiries valid) and `ADD VALUE` for the three new slugs (before `general`).
  2. Rename in place: `UPDATE services SET slug='renewable-energy' …` and
     `UPDATE service_categories SET slug='renewable', title='Renewable Energy' …`, so the next
     `content:sync` upserts onto the same rows and project links survive.
  3. Replace CHECK `services_slug` with the seven slugs.
  4. Add `services.card_summary text` and `services.icon text` (nullable in SQL, required by
     `content:validate`, like `featured_media_id`), and recreate `v_published_services` to include them
     (grants unchanged).
  Generated with drizzle-kit from the schema; the hand-written parts (rename, view) follow the
  `0001_roles_views.sql` pattern.
- **Rationale**: Postgres enum values cannot be removed; renaming preserves history. Upserts by slug
  mean an in-place rename is the only way to avoid an orphan `solar` row.
- **Alternatives considered**: Converting the enum to text (larger change); deleting and re-creating
  rows (breaks foreign keys from `project_categories` and `enquiries`).

## R8. Drafted wording and the launch gate

- **Decision**: Wording for the new or renamed services (CCTV & Surveillance, Smart Home Automations,
  Maintenance & Consultations, Renewable Energy) and the seven card summaries is drafted so that every
  statement traces to the brief or to the owner's written instruction of 2026-12-14 naming the seven
  services, which is recorded in `notes.md`. Renewable Energy keeps the three documented solar works.
  New services carry no FAQs or process steps (template hides them). Each drafted file carries
  front-matter `copyStatus: pending-signoff`; `content:validate` warns and `content:validate --strict`
  (the launch gate) fails while any remain. The brief and `docs/content-review-checklist.md` list every
  drafted item. Wording per data-model.md "Drafted content".
- **Rationale**: Constitution I (non-negotiable) requires every published statement to trace to the
  profile, the brief or written company confirmation, limits solar to three capabilities and forbids
  generated content in template sections. The owner's instruction confirms the service list; the
  wording adds no capability beyond the brief except the bare existence of Smart Home Automations.
- **Alternatives considered**: Typical contractor scope (PV panels, batteries, remote monitoring,
  generated FAQs) — rejected by `/speckit-analyze` as a constitution I violation; leaving pages as
  drafts (contradicts the owner's "generate relevant content for now").

## R9. Projects for the new services

- **Decision**: No project gains a new category (FR-014). Project filters already show only populated
  categories, and empty category URLs already redirect to `/projects`; service pages without related
  projects omit the "Related projects" section (existing behaviour).
- **Rationale**: Assigning projects to new categories would be an unverified claim.
