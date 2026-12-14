# Quickstart & Validation: Header Navigation and "Get Quote" CTA

Prerequisites and setup are as in `specs/001-corporate-website/quickstart.md` (Docker Postgres +
Mailpit, `pnpm db:migrate`, `pnpm content:sync --fixtures`, `pnpm build && pnpm start`).

## Validate by user story

| Story | Steps | Expected |
|---|---|---|
| US1 Navigation | Open `/`, `/projects/fixture-complete-project`, `/blog/fixture-article-03`, `/contact/thank-you` at 1280px | Header shows Home, About Us, Services, Projects, Blog, Contact in order; current item is Home / Projects / Blog / Contact respectively (see [contracts/header-navigation.md](contracts/header-navigation.md)) |
| US1 Mobile | 360px and 320px; open the menu | Same six labels and order; services sub-list; no horizontal scroll; "Get Quote" visible next to the menu button |
| US1 No-JS | JavaScript disabled | All six links and "Get Quote" work; mobile menu opens |
| US2 Quote | Click "Get Quote" on `/about` | `/contact?intent=quote`; Subject = "Quote request"; other fields empty |
| US2 Service quote | Click "Get Quote" on `/services/hvac-solutions` | Subject = "Quote request", Service of Interest = HVAC Solutions |
| US2 Edit kept | Clear Subject, submit with an empty Email | Error shown; Subject stays empty |
| US2 Submit | Submit a valid quote request | Thank-you page; enquiry row subject "Quote request"; Mailpit email shows "Subject: Quote request" |
| Footer | Any page | Quick Links shows "Contact" (not "Contact Us") |

## Automated gates

```bash
pnpm lint && pnpm typecheck && pnpm test
pnpm test:e2e      # updated chrome.spec.ts + new quote.spec.ts across all projects
pnpm test:a11y     # header changes: 0 serious/critical
pnpm lhci          # no regression in budgets
```
