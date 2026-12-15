# Operations

How the Tardigrade website runs in the cloud, how releases and rollbacks work, and how enquiries
are handled while there is no administrator dashboard (constitution v1.1.0, Principle V).
Design: `specs/001-corporate-website/` (research.md R3, R7–R9, R14; contracts/content-release.md).

> Status: cloud resources **not yet provisioned**; GitHub repository, environment and branch
> protection are set up (see "GitHub settings"). Fill in the IDs below as each resource is created.
> Never record secrets here.

## Cloud resources (T058)

| Resource | Setting | ID / value |
|---|---|---|
| Neon project | Region AWS eu-west-2 (London), database `tardigrade`, branch `main` | `NEON_PROJECT_ID` = … |
| Neon roles | `tg_migrator` (owner), `tg_reader_login`, `tg_writer_login` (create in Neon console; `db:migrate` grants them `tg_reader` / `tg_enquiry_writer`) | — |
| S3 bucket | `tardigrade-media-prod`, private, versioning on, lifecycle: delete non-current objects after 30 days | … |
| CloudFront | Origin = media bucket (OAC), cache 1 year (keys are content hashes) → `MEDIA_BASE_URL` | … |
| Amplify app | eu-west-2, Next.js SSR, branch `main`, **auto-build off**, custom domain + TLS | `AMPLIFY_APP_ID` = … |
| Amplify env vars | `DATABASE_DRIVER=neon-http`, `DATABASE_URL_READER`, `DATABASE_URL_WRITER`, `MEDIA_BASE_URL`, `MAIL_TRANSPORT=ses`, `MAIL_FROM`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `IP_HASH_SALT`, `SITE_URL`, `PRODUCTION_SITE_URL` (secrets via SSM Parameter Store) | — |
| Amplify compute role | `ses:SendEmail` on the domain identity | … |
| SES | Domain identity with DKIM, SPF, DMARC; **request production access early** (sandbox only sends to verified addresses) | … |
| GitHub OIDC role | Trusts `repo:<org>/<repo>:ref:refs/heads/main` and `environment:production`; allows `amplify:StartJob`, `amplify:GetJob`, `s3:PutObject`/`HeadObject` on the media bucket, `ses:SendEmail` | `AWS_RELEASE_ROLE_ARN` = … |
| Turnstile | Site for the production and staging hostnames | … |

### GitHub settings

Repository: https://github.com/madeyinka007/tardigrade-website (public; made public on 2026-12-14
because branch protection on private repositories needs a paid plan. `content/clients.yaml` and the
history are therefore public, including client names not yet approved for display on the site).

Status as of 2026-12-14:

| Item | Where | Status |
|---|---|---|
| `LAUNCHED` = `false` | Repository variable | ✅ Set (`true` at launch makes content validation strict in releases) |
| `LAUNCHED` = `false` | App build/runtime environment (Amplify) | Set `true` at launch too: the home page then hides sample testimonials (spec 007) |
| `NEON_PROJECT_ID` | Repository variable | ⏳ Needs the Neon project |
| `AMPLIFY_APP_ID` | Repository variable | ⏳ Needs the Amplify app |
| `MEDIA_BUCKET` | Repository variable | ⏳ Needs the S3 bucket |
| `PRODUCTION_SITE_URL` | Repository variable | ⏳ Needs the confirmed domain |
| `MAIL_FROM` | Repository variable | ⏳ Needs the SES-verified domain |
| `NEON_API_KEY`, `NEON_READER_PASSWORD`, `NEON_WRITER_PASSWORD` | Repository secrets (`pr` workflow) | ⏳ Needs the Neon project and login roles |
| `production` environment | Repository environment | ✅ Created |
| `DATABASE_URL_MIGRATOR`, `DATABASE_URL_READER`, `AWS_RELEASE_ROLE_ARN` | `production` environment secrets (`release`, `scheduled`) | ⏳ Needs Neon and the GitHub OIDC role |

Set secrets interactively so values never appear in chat or shell history, e.g.
`gh secret set NEON_API_KEY -R madeyinka007/tardigrade-website` or
`gh secret set DATABASE_URL_MIGRATOR -R madeyinka007/tardigrade-website --env production`.

Branch protection on `main` (T109) ✅ applied:

- Pull request required; 0 approvals (single maintainer); stale reviews dismissed.
- Required status check `checks` (the `pr` workflow job), branch must be up to date with `main`.
- Conversations must be resolved; force pushes and branch deletion blocked.
- Not enforced for admins, so an admin can override when needed.

Workflows:

| Workflow | State | Notes |
|---|---|---|
| `pr` | Active | `checks` fails until the Neon secrets exist, so merges currently need the admin override |
| `release` | Active | Runs on every push to `main`; passes lint/types/tests/content checks, then fails at AWS credentials until `production` secrets exist |
| `neon-cleanup` | Active | Deletes the PR's Neon branch when a PR closes (needs `NEON_API_KEY`) |
| `scheduled` | ⏸ Disabled | Re-enable with `gh workflow enable scheduled -R madeyinka007/tardigrade-website` once the `production` secrets and `MAIL_FROM` are set |

## Release (every merge to `main`)

`.github/workflows/release.yml`: checks → `db:migrate` → `content:sync --release <sha>` → Amplify
job → smoke test → `content_releases.status = live`. Target: merge to live ≤ 15 minutes; request to
live ≤ 1 working day (SC-008).

Check what is live:

```sql
SELECT git_sha, author, status, started_at, finished_at, summary FROM content_releases ORDER BY id DESC LIMIT 5;
```

## Rollback

1. `git revert <sha>` on a branch, open a PR, merge. The release workflow re-syncs the previous
   content and rebuilds (≤ 15 minutes).
2. Emergency (pipeline broken): Amplify console → app → `main` → redeploy the previous successful
   build. Pages are restored immediately; the database is reconciled by the next good release.
3. Migrations are forward-only and must stay backward-compatible for one release (expand → migrate →
   contract), so a revert never needs a down-migration.

## Enquiries without a dashboard

Every enquiry is emailed to `company_info.enquiry_notify_email` and stored with status `new`.
The scheduled workflow re-sends unsent notifications every 10 minutes (5 attempts, then the job fails
and alerts). Run these from a developer machine with `DATABASE_URL_MIGRATOR` set (never deployed):

```bash
pnpm enquiries:list --status new
pnpm enquiries:set-status <id> in_progress --by "Name"
pnpm enquiries:set-status <id> closed --by "Name"
pnpm enquiries:resend
pnpm enquiries:purge          # also runs daily/monthly in .github/workflows/scheduled.yml
```

Do not export enquiries to files or share them outside the company (NDPA 2023). Enquiries are deleted
24 months after submission.

## Local environment notes

- Docker Desktop on macOS cannot bind-mount folders under `~/Documents` without Full Disk Access.
  If `docker compose up app` fails with "operation not permitted", either grant Docker Desktop access
  (System Settings → Privacy & Security → Files and Folders) or run the app on the host with
  `pnpm dev` while `docker compose up -d db mailpit` provides Postgres and Mailpit.
