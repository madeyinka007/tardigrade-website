# Contract: Content Release (no administrator dashboard)

How an approved content change reaches the live site in this release (constitution V v1.1.0,
FR-025, FR-029a, SC-008). See [research.md](../research.md) R2, R9; tables in
[data-model.md](../data-model.md).

## Actors

- **Company**: sends a written change request (email) with approved text, photographs and, for
  client names/logos or articles, explicit approval.
- **Website team**: edits `content/`, opens a pull request, merges after review.
- **CI (GitHub Actions)**: validates, migrates, syncs, triggers Amplify, verifies.

## Change request → live

| Step | Who | Action | Output |
|---|---|---|---|
| 1 | Company | Written request | Request reference (email subject/date) |
| 2 | Website team | Branch `content/{short-description}`; edit `content/` files; add media to `content/media/` (Git LFS) with entries in `media.yaml` | Commit(s); PR description links the request reference |
| 3 | CI (PR) | `content:validate` (Zod + constitution rules), migrations + `content:sync` into Neon branch `preview/pr-{n}`, build, e2e/a11y/Lighthouse | Green checks; preview URL |
| 4 | Reviewer | Content gate: every new fact traced to the request, the brief or the company profile | Approval |
| 5 | Website team | Merge to `main` | Release commit |
| 6 | CI (main) | Migrations → `content:sync --release {sha}` on Neon `main` → `content_releases` row `synced` → `aws amplify start-job` → smoke test → row `live` | Live site |

Target: steps 1→6 within one working day of the request (SC-008).

## `content:validate` (blocking rules)

- Every file parses and matches its Zod schema; unknown keys are errors.
- Slugs unique; references (`category`, `client`, `relatedService`, `mediaKey`, related articles)
  resolve.
- Every referenced media file exists and has non-empty `alt` unless `decorative: true`.
- `completionDate` only with `completionDateVerified: true`.
- `logoApproved: true` only with `nameApproved: true`.
- Published article requires `approvedBy` and `publishedAt`.
- Service slugs exactly the four in FR-003; ≤ 6 `featuredOnHome` projects; 3 hero slides.
- Markdown bodies contain no raw HTML and only allowed constructs.

## `content:sync --release {sha}`

- Runs as `tg_migrator` in **one transaction**: upsert by slug/key, delete rows whose files were
  removed, rebuild join tables, compute reading time and image dimensions; any error rolls back
  everything and marks the release `failed` (the live site keeps serving the previous build).
- Media upload to S3 happens **before** the transaction (content-addressed keys, idempotent;
  unreferenced objects are kept 30 days for rollback, then removed by lifecycle rule).
- Idempotent: running twice for the same SHA changes nothing.

## Rollback

`git revert {sha}` → PR → merge; the pipeline re-syncs the previous content and rebuilds.
Target: ≤ 15 minutes from merge to live (SC-008). Emergency path (pipeline broken): Amplify
console "redeploy previous build" restores pages immediately; the database is reconciled by the
next successful release.

## Enquiry operations (website team, migrator credentials, developer machine only)

| Script | Purpose |
|---|---|
| `pnpm enquiries:list --status new` | Read enquiries when an email notification is missing |
| `pnpm enquiries:set-status {id} {in_progress|closed}` | Status change; appends to `internal_notes` with who/when |
| `pnpm enquiries:resend` | Same as the scheduled workflow; resend unsent notifications |
| `pnpm enquiries:purge` | Delete enquiries older than 24 months (scheduled monthly) |

These are not deployed with the website and have no network endpoint (FR-028).
