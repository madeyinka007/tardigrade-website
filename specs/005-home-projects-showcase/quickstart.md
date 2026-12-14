# Quickstart: validate the home projects showcase

Prerequisites: as `specs/001-corporate-website/quickstart.md` (Docker Postgres + Mailpit, fixtures
synced with `pnpm content:sync --fixtures`), then `pnpm build && pnpm start`.

| Check | Steps | Expected |
|---|---|---|
| US1 Look | Screenshots of the section at 360/768/1280/1920px vs the reference | Pill label, centred heading, filter pills, mosaic of mixed tiles with straight outer edges |
| US1 Desktop | 1280px | All featured tiles visible, pattern for the count (contracts/projects-showcase.md) |
| US1 Phone | 320px and 360px | One column, no horizontal page overflow |
| US1 Placeholders | Fixture data (no photos) | Neutral placeholders at tile size, no stock imagery |
| US2 Hover/focus | Hover a tile; Tab to another | Same overlay, arrow and caption; visible focus outline |
| US2 Touch | Emulate a touch device (`hasTouch`, `hover: none`) | Captions visible without hover |
| US2 Links | Click each tile and "Explore Our Projects" | Correct `/projects/{slug}`; `/projects` |
| US2 Names | Accessibility tree | Each tile link named "{title} {location}" |
| US3 Filter | Click HVAC, then Electrical, then All | Only matching tiles, no gaps, selected pill filled, live region updated |
| US3 No JS | `no-js` project: click HVAC | Navigates to `/projects/category/hvac` |
| Reduced motion | Emulate reduced motion | No overlay transition |

Automated gates:

```bash
pnpm lint && pnpm typecheck && pnpm test
pnpm test:e2e && pnpm test:a11y
pnpm lhci        # home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB
```
