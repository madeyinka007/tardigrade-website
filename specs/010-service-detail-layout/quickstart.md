# Quickstart: Validate the Service Detail Page Layout

## Prerequisites

Production build on port 3100 (`pnpm build && PORT=3100 pnpm start`),
`BASE_URL=http://localhost:3100`. Take before screenshots of `/services/hvac-solutions` at 1280px and
360px **before** the change (for SC-002).

## Scenarios

| Row | Steps | Expected |
|---|---|---|
| US1 Structure | Open `/services/hvac-solutions` at 1280px | Banner; two columns (capabilities left, sidebar right); CTA. No overview, approach, FAQ or Why Choose |
| US1 Sidebar | Read the sidebar | "All Services" heading; seven services in `/services` order; HVAC highlighted and `aria-current="page"` |
| US1 Navigate | Click "Electrical Engineering" in the sidebar (also with JS off) | Opens `/services/electrical-engineering`, now highlighted |
| US1 Sticky | 1280 × (recorded sticky threshold + 50px): scroll down half the page | Sidebar stays in view; at the end of the grid it scrolls away before the CTA |
| US1 Short screen | 1280×720 | Sidebar scrolls with the page; every link reachable |
| US1 Contact | Read "Need Help?" | Phones as `tel:` links, email as `mailto:`, button → `/contact?service=hvac-solutions` |
| US1 Stacked | 360px | Capabilities, projects, then services list and contact box; no overflow |
| US1 Redirect | Open `/services/solar-energy-systems` | Lands on Renewable Energy, marked current |
| US2 Projects | HVAC page | Project cards beneath capabilities in the main column, two per row; a card opens its project |
| US2 None | `/services/cctv-and-surveillance` | No projects heading or gap |
| Widths | Every service at 320, 768, 1280, 1920px | No horizontal overflow; long names wrap in the sidebar |

## Gates

```bash
pnpm lint && pnpm typecheck && pnpm test
BASE_URL=http://localhost:3100 pnpm test:e2e && BASE_URL=http://localhost:3100 pnpm test:a11y
pnpm lhci   # service pages: LCP ≤ 2.5 s, CLS ≤ 0.1, JS ≤ 175 KB; /contact Turnstile budget is a known, separate failure
```
