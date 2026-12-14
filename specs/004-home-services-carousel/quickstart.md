# Quickstart: validate the services carousel and seven-service catalogue

Prerequisites: as `specs/001-corporate-website/quickstart.md` (Docker Postgres + Mailpit running,
`.env` from `.env.example`).

```bash
pnpm db:migrate              # applies drizzle/0002_seven_services.sql
pnpm content:validate        # passes with warnings for pending-signoff copy
pnpm content:validate --strict   # expected to FAIL until the company signs off (R8)
pnpm content:sync --fixtures
pnpm build && pnpm start
```

| Check | Steps | Expected |
|---|---|---|
| US1 Order | Open `/`, scroll to "Our Services" | 7 cards in the owner's order (contracts/service-catalogue.md) |
| US1 Desktop | 1280px: press Next until disabled | 3 cards visible; Next disabled after 4 presses; Previous disabled at start |
| US1 Phone | 360px | 1 card plus the next card's edge; swipe and buttons work; no page overflow at 320px |
| US1 Links | Click each card and "View All Services" | Correct `/services/{slug}`; `/services` |
| US1 Keyboard | Tab through the section | Each card link focuses and scrolls into view; buttons labelled "Previous services"/"Next services" |
| US1 No JS | `no-js` project or JS disabled | Row scrolls; buttons hidden; all 7 links reachable |
| US2 Look | Compare 360/768/1280/1920px screenshots with the reference | Dark band, pill label, centred heading, notched cards with icon and arrow, side buttons, one CTA |
| US2 Active | Hover a card; then focus another with Tab | Icon and arrow turn brand on the hovered/focused card only |
| US2 Heights | Inspect all cards | Same height; text ≤ 2 lines |
| US2 Reduced motion | Emulate `prefers-reduced-motion` | Buttons move instantly |
| US3 Lists | Header menu, mobile menu, `/services`, footer, contact form | Same 7 names and order |
| US3 Redirects | `curl -I /services/solar-energy-systems`, `/projects/category/solar` | 308 to the new URLs |
| US3 Projects | `/projects` filters | Every project still listed under its category |
| US3 Enquiries | Submit `/contact?intent=quote&service=cctv-and-surveillance` | Stored with `service_of_interest = cctv-and-surveillance`; old solar enquiries read as `renewable-energy` |

Automated gates:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration   # unit; migration, sync
pnpm test:e2e && pnpm test:a11y   # chromium, webkit, no-js; widths per playwright.config.ts
pnpm lhci                                    # home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB
```
