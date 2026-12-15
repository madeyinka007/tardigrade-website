# Quickstart: Validate the Home Latest Articles Section

## Prerequisites

- Local Postgres and `.env` as in specs 001–007; `pnpm content:sync --fixtures` (publishes the
  fixture articles locally only).
- Production build on port 3100: `pnpm build && PORT=3100 pnpm start`; tests use
  `BASE_URL=http://localhost:3100`.

## Scenarios

| Row | Steps | Expected |
|---|---|---|
| US1 Look | Open `/` at 1280px, scroll below "What Our Clients Say" | Centred pill and "Read Our Latest News"; three cards with photo/placeholder, category notch, date and "By {author}", title, Read More; matches `reference.png` |
| US1 Order | Compare with the blog | The three newest published articles, newest first |
| US1 Open | Click a card; Tab to it and press Enter | Opens `/blog/{slug}` |
| US1 Hover/focus | Hover a card; focus its link | Arrow turns brand in both cases |
| US1 Widths | 800px, 360px, 320px, 1920px | 2 per row (third centred below), 1 per row, no overflow |
| Hidden | Integration test with no published article | Section absent |
| No author | Card for an article without an author | Date only in the meta line |

## Gates

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration
BASE_URL=http://localhost:3100 pnpm test:e2e && BASE_URL=http://localhost:3100 pnpm test:a11y
pnpm lhci   # home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB (known /contact budget out of scope)
```
