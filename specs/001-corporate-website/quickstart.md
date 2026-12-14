# Quickstart & Validation Guide: Tardigrade Corporate Website

How to run the site locally and prove each user story works. Implementation detail lives in
`tasks.md`; columns and rules in [data-model.md](data-model.md); interfaces in
[contracts/](contracts/).

## Prerequisites

- Docker Desktop (or compatible engine) with Compose v2
- Git with **Git LFS** (`git lfs install`; photographs in `content/media/`)
- For cloud work only: Neon account (project in eu-west-2), AWS account (Amplify, SES, S3, IAM
  OIDC for GitHub), Cloudflare account (Turnstile keys)
- Optional: Node.js LTS + pnpm on the host for editor tooling (everything runs in containers)

## Environment

Copy `.env.example` to `.env`. Locally, the Compose defaults need no edits:

| Variable | Local default | Purpose |
|---|---|---|
| `DATABASE_DRIVER` | `pg` | `pg` (Docker Postgres) or `neon-http` |
| `DATABASE_URL_MIGRATOR` / `_READER` / `_WRITER` | Compose Postgres, one per role | least-privilege roles (research R3) |
| `MEDIA_BASE_URL` | `http://localhost:3000/local-media` | local media served from `content/media/` |
| `MAIL_TRANSPORT` | `smtp://mailpit:1025` | Mailpit captures email at http://localhost:8025 (`ses` in cloud) |
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare test keys | spam check |
| `IP_HASH_SALT` | any string | rate-limit hashing |
| `SITE_URL` | `http://localhost:3000` | canonical base |

Never commit `.env` (constitution: secrets out of source control).

## Run

```bash
docker compose up -d db mailpit
pnpm db:local-logins                                  # local login roles for tg_reader / tg_enquiry_writer
docker compose run --rm app pnpm db:migrate         # apply drizzle/ migrations + roles
docker compose run --rm app pnpm content:sync --fixtures   # brief content + edge-case fixtures
docker compose up app                                # http://localhost:3000 (next dev)
```

Production-like check: `docker compose run --rm app pnpm build && docker compose run --rm -p 3000:3000 app pnpm start`.

## Validate by user story

| Story | Steps | Expected |
|---|---|---|
| US1 Enquiry | Open `/`; tab through hero controls; press pause; go to `/contact`; submit empty; then submit valid | Error summary focused with 6 errors, values kept; valid submit → `/contact/thank-you`; `pnpm enquiries:list --status new` shows it; email in Mailpit with Reply-To = enquirer |
| US1 no-JS | Disable JavaScript; repeat | All 3 slides reachable by scrolling; form posts, errors re-render with values kept, success redirects |
| US1 email failure | Stop `mailpit`; submit valid enquiry; start `mailpit`; run `pnpm enquiries:resend` | Visitor still sees success; row has `notification_sent = false` until resend, then `true` |
| US2 Services | Header → Services menu → each service | 4 pages at contract URLs; every capability from the brief present; CTA opens `/contact?service=…` with service pre-selected |
| US3 Projects | `/projects` → each filter → a project → related project | Only populated categories offered; fixture project without gallery/date shows no empty sections |
| US4 About | `/about`; home "Learn About Our Standards" | Lands on `#standards`; no undocumented statistics |
| US5 Blog | `/blog` → category → article → next/related | 9 per page; reading time shown; with `--fixtures=no-articles` the empty state shows |
| US6 Release | Set a fixture project to `status: draft`; `pnpm content:validate && pnpm content:sync`; rebuild | Project gone from listing, filter, service page and sitemap; its URL returns 404 |
| US6 Single source | Change one phone number in `content/company.yaml`; sync; rebuild | New number in header, footer, contact page and JSON-LD |
| US6 Guard rails | Add `completionDate` without `completionDateVerified`; run `pnpm content:validate` | Validation fails naming the file and rule |
| US6 No admin surface | Request `/admin`, `/api/enquiries`, `/studio` | 404 for each |

## Automated gates (run in the CI image)

```bash
docker compose run --rm app pnpm lint          # ESLint + Stylelint (token-only rule)
docker compose run --rm app pnpm typecheck
docker compose run --rm app pnpm test          # Vitest: schemas, mappers, enquiry handler, content rules
docker compose run --rm app pnpm content:validate
docker compose run --rm app pnpm test:e2e      # Playwright, 360/768/1280/1920, Chromium + WebKit
docker compose run --rm app pnpm test:a11y     # axe on every page type: 0 serious/critical
docker compose run --rm app pnpm lhci          # mobile: LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms, perf ≥ 90
```

All six constitution quality gates must pass before merge; see plan.md Constitution Check.

## Release validation (staging / production)

1. Merge a content-only PR; watch the `release` workflow: migrate → sync → Amplify job → smoke test.
2. `content_releases` latest row is `live` with the merge SHA and author.
3. Revert the PR and merge; previous content is live within 15 minutes (SC-008).
4. Submit a real enquiry on staging; the email arrives at the configured address within 5 minutes
   (SC-003).

## Updating the design system

1. Read the new `project/tokens.css`, `components/bundle.css`, `components/bundle.js` from the
   design system artifact.
2. Replace the vendored copies; strip the Google Fonts `@import` from `bundle.css`.
3. Update `src/styles/design-system/VERSION`.
4. Run `pnpm test:e2e && pnpm test:a11y` and review visual diffs.
