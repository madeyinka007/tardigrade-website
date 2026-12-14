# Quickstart: Validate the Home Clients Section

## Prerequisites

- Local Postgres running, `.env` set up as in specs 001–005.
- `pnpm db:migrate` (applies `0003_home_commitments.sql`), then `pnpm content:sync --fixtures`.
- Production build on port 3100 (a dev server may be using port 3000):
  `pnpm build && PORT=3100 pnpm start`; tests use `BASE_URL=http://localhost:3100`.

## Scenarios

| Row | Steps | Expected |
|---|---|---|
| US1 Look | Open `/` at 1280px, scroll to "Trusted Across Different Industries" | Pill and heading top left; 4 commitments on one line with discs above, dots on a full-width line; matches `reference.png` |
| US1 Titles | Read the titles | "01. Quality", "02. Compliance", "03. Delivery", "04. Cost Saving" in order; each description ≤ 2 lines |
| US1 Hover | Hover "03. Delivery" | Its disc and dot turn brand; others unchanged |
| US1 Desktop buttons | At 1280px | Previous/next buttons hidden |
| US1 Phone | At 360px, press next | Row moves by one item; previous enabled; next disabled at the last; no page overflow at 320px |
| US1 No JS | `no-js` project | All four commitments reachable by scrolling; no buttons |
| US2 Grid | With fixtures (7 approved clients) at 1280px | Two full rows of 5 (3 blank cells complete the second); dividers aligned; name-only client as text |
| US2 Widths | At 800px and 360px | 3 and 2 per row |
| US2 Hidden | Integration test with no approved clients | No grid; commitments shown |
| Content | `pnpm content:validate` | Warning: commitments wording pending sign-off; `--strict` fails until it is removed |

## Gates

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration
BASE_URL=http://localhost:3100 pnpm test:e2e && BASE_URL=http://localhost:3100 pnpm test:a11y
pnpm lhci   # home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB (known /contact Turnstile budget issue is out of scope)
```
