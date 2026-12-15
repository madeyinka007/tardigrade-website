# Quickstart: Validate the Home Testimonials Section

## Prerequisites

- Local Postgres and `.env` as in specs 001–006.
- `pnpm db:migrate` (applies `0004_testimonials.sql`), then `pnpm content:sync --fixtures`.
- Production build on port 3100: `pnpm build && PORT=3100 pnpm start`; tests use
  `BASE_URL=http://localhost:3100`.

## Scenarios

| Row | Steps | Expected |
|---|---|---|
| US1 Look | Open `/` at 1280px, scroll below "Trusted Across Different Industries" | Centred pill and "What Our Clients Say"; three cards with stars, quote mark, quotation, name/role and avatar in the notch; buttons at the sides; matches `reference.png` |
| US1 Move | Press next until the end | Moves one card per press; next disabled at the end; previous enabled |
| US1 Widths | 800px, 360px, 320px | 2 cards; 1 plus the edge of the next with buttons below; no page overflow |
| US1 Heights | At 1280px | All visible cards the same height; names on one line at the bottom |
| US1 No JS | `no-js` project | Buttons hidden; row scrollable and focusable |
| US2 Samples | Any sample card | "Sample" tag visible; `content:validate` warns; `--strict` fails |
| US2 Approval | Unit tests | Non-sample without `approvedBy`/`approvedAt`, rating other than 5, unapproved client, or photo without approval are rejected |
| US2 Real path | Fixture testimonial (approved, fixture client, photo) | Shows photo and "Role, Organisation" |
| US2 Hidden | Integration test with no testimonials | Section absent |

## Gates

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm drizzle-kit check
BASE_URL=http://localhost:3100 pnpm test:e2e && BASE_URL=http://localhost:3100 pnpm test:a11y
pnpm lhci   # home CLS ≤ 0.1, LCP ≤ 2.5 s, JS ≤ 175 KB (known /contact Turnstile budget out of scope)
```
