# Quickstart: Validate the Simpler Services Page

## Prerequisites

Production build on port 3100 (`pnpm build && PORT=3100 pnpm start`), `BASE_URL=http://localhost:3100`.
Measure the current page height at 1280px **before** the change (for SC-003).

## Scenarios

| Row | Steps | Expected |
|---|---|---|
| Structure | Open `/services` | Banner; "What we do" heading with no paragraph; seven cards; CTA. Nothing else |
| Cards | Click each card | Opens `/services/{slug}`, which still shows description, capabilities and process |
| CTA | Click "Request a Consultation" | Opens `/contact` |
| Height | Page height at 1280px | At least 70% shorter than before |
| Widths | 320, 768, 1280, 1920px | No horizontal overflow |

## Gates

```bash
pnpm lint && pnpm typecheck && pnpm test
BASE_URL=http://localhost:3100 pnpm test:e2e && BASE_URL=http://localhost:3100 pnpm test:a11y
pnpm lhci
```
