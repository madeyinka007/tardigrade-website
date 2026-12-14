# Tardigrade Integrated Technology — website

Next.js (App Router) site generated from Neon Postgres via Drizzle; content authored in `content/`
and released through GitHub Actions to AWS Amplify. Spec, plan and tasks:
`specs/001-corporate-website/`. Rules: `.specify/memory/constitution.md`.

## Quick start (local)

```bash
cp .env.example .env
docker compose up -d db mailpit          # Postgres 17 + Mailpit (http://localhost:8025)
pnpm install
pnpm db:local-logins && pnpm db:migrate
pnpm content:sync --fixtures             # real content + test fixtures
pnpm dev                                 # http://localhost:3000
```

## Checks

`pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm test:integration` · `pnpm content:validate`
· `pnpm build && pnpm start` then `pnpm test:e2e`, `pnpm test:a11y`, `pnpm lhci`.

## Docs

- `docs/content-guide.md` — how the website team updates content (no dashboard yet)
- `docs/operations.md` — cloud resources, releases, rollback, enquiry handling
- `docs/content-review-checklist.md`, `docs/design-system-proposals.md`
