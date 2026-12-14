# Phase 0 Research: Tardigrade Corporate Website

**Feature**: `001-corporate-website` | **Date**: 2026-12-14 (rev. 2) | **Plan**: [plan.md](plan.md)

Revision 2 replaces the Astro / Sanity / Cloudflare decisions with the stack set by the project
owner (spec → Assumptions → Delivery constraints): **Docker, Next.js, Neon + Drizzle ORM, GitHub
CI/CD, AWS Amplify**, and reflects constitution v1.1.0 (no administrator dashboard this release).
Stack-independent decisions from revision 1 are kept (R4, R6, R10–R12, R15).

Format per item: Decision / Rationale / Alternatives considered.

---

## R1. Framework and rendering model

**Decision**: **Next.js (App Router, TypeScript strict)** at the newest major version that AWS
Amplify Hosting lists as supported at implementation time (verify Amplify's supported Next.js
versions; pin the last supported major if the newest is not yet listed). Every content route is
**statically generated at build** (`generateStaticParams`, `dynamicParams = false`); only
`/contact` renders on request. Components are **React Server Components by default**; client
components are limited to: hero slider enhancement, Services menu / mobile nav, project filter
enhancement (optional) and the enquiry form enhancement.

**Rationale**:
- Owner-mandated framework. SSG keeps Core Web Vitals within constitution IV on Nigerian mobile
  networks and gives full HTML without JavaScript.
- `dynamicParams = false` means unpublished or unknown slugs are never generated → 404 (US6-2).
- Server Components emit the design system's plain `tg-` markup with no per-component JS.

**Known cost**: Next.js ships its React runtime (≈ 85–100 KB gzip) on every page, above revision
1's 10–30 KB budget. Hydration does not block reading (HTML is complete), so constitution IV's
binding metrics (LCP/INP/CLS) remain achievable; the JS budget is reset in plan.md and the
deviation recorded in Complexity Tracking.

**Alternatives considered**: Pages Router (older model, no Server Components); `output: 'export'`
fully static export (cannot run the server-side form action needed for no-JS submission and
server validation).

---

## R2. Content source and the "no admin dashboard" release

**Decision**: Content is authored as **files in the Git repository** (`content/`: YAML for
singletons and lists, Markdown with YAML front-matter for services, projects, articles and legal
pages), validated by **Zod** schemas, and loaded into **Neon Postgres** by an idempotent
`content:sync` script run by CI on release. The site reads content **only from the database**.

**Rationale**:
- Meets constitution V (v1.1.0) interim rules directly: changes arrive as pull requests (reviewed),
  every release is a Git commit (traceable: what/when/who) and `git revert` + re-release restores
  the previous version (reversible). FR-029a.
- The database schema is the full content model now, so a later admin dashboard writes to the same
  tables; at that point `content:sync` is retired and the database becomes the source of truth
  (no remodelling, no layout change).
- Zod schemas enforce constitution I rules at sync time (e.g. `completionDate` only when
  `completionDateVerified`, `logoApproved` only with `nameApproved`, `approvedBy` required for a
  published article) so a bad record fails CI instead of reaching the site.

**Alternatives considered**:
- *Database as the only source, edited with SQL / Drizzle Studio*: no review step, no history,
  rollback needs point-in-time restore; fails FR-029a.
- *Headless CMS (Sanity, Payload)*: effectively an admin dashboard, explicitly out of scope, and a
  second data store beside the mandated Neon.
- *Read content files directly at build, skip the database*: simpler today, but the mandated DB
  would hold only enquiries and the future dashboard would need a migration of every entity.

---

## R3. Database access: Neon + Drizzle

**Decision**:
- **Neon** project in AWS **eu-west-2 (London)** (closest Neon region to Lagos and co-located with
  the Amplify app; verify region list at setup). Branches: `main` (production), `preview/pr-{n}`
  created per pull request by CI from `main`, `dev-{name}` for developers if not using local
  Postgres.
- **Drizzle ORM** with **drizzle-kit** generated SQL migrations committed under `drizzle/`.
- Driver: **`@neondatabase/serverless` (HTTP)** via `drizzle-orm/neon-http` for build-time reads and
  the enquiry action (stateless, no pool to manage in serverless compute); `node-postgres` for
  local Docker Postgres. Selected by `DATABASE_DRIVER`.
- **Three Postgres roles** (least privilege; enforces FR-028 at the database):
  - `tg_migrator`: owns schema; used only by CI for migrations and `content:sync`.
  - `tg_reader`: `SELECT` on content tables only (no access to `enquiries`); used by `next build`.
  - `tg_enquiry_writer`: `INSERT` on `enquiries`, `INSERT/SELECT/DELETE` on `submission_attempts`,
    `UPDATE (notification_sent)` on `enquiries`; used by the Amplify runtime.

**Rationale**: Neon branching gives every PR a disposable production-shaped database at no extra
cost; Drizzle keeps schema-as-code typed end-to-end; separate roles mean that even a compromised
runtime credential cannot read stored enquiries.

**Alternatives considered**: Prisma (heavier engine, slower cold starts); a single DB role
(simpler, but the runtime could read personal data); Neon pooled TCP driver at runtime (needs
connection management; HTTP is enough at tens of enquiries/month).

---

## R4. Using the design system in code (unchanged from rev. 1, adapted to Next.js)

**Decision**: Vendor the design system's `tokens.css`, `components/bundle.css` and
`components/bundle.js` **unmodified** (version `1797057957-52a6` recorded in `VERSION`) into
`src/styles/design-system/` and `public/ds/`. Import the CSS once in the root layout. Load
`bundle.js` with `next/script` (`afterInteractive`) and initialise behaviours from small client
components (`useEffect` → `window.Tardigrade.slider(el)` etc.). Site-specific needs go in
`ds-extensions.css` and `src/components/enhance/*` built only from existing tokens; gaps needing new
tokens are proposed to the design system first (constitution II).

| # | Gap vs spec/constitution | Resolution |
|---|---|---|
| G1 | No responsive breakpoints; desktop-only type scale (96px hero) | Propose mobile/tablet type tokens upstream; responsive layout in `ds-extensions.css` from spacing tokens |
| G2 | `bundle.css` `@import`s Jost from Google Fonts (300–700) | Strip the `@import` when vendoring; self-host Jost 400/500 with a plain `@font-face { font-family: 'Jost' }` so the vendored tokens resolve unchanged |
| G3 | Field labels are placeholders only; resting border `line` < 3:1 | Visible `<label>`s; propose `line-control` token (≥ 3:1) upstream |
| G4 | HeroSlider: no pause, swipe or arrow keys; hidden-slide CTAs tabbable; no-JS shows slide 1 only | `HeroSliderEnhancer` adds pause/play, swipe, arrow keys, `inert` on hidden slides; no-JS CSS turns the track into a scroll-snap row |
| G5 | NavBar: no dropdown, no mobile menu, ≤ 5 links | Five links + Contact Us pill; `ServicesMenu` (disclosure) and `MobileNav` from tokens; no-JS: Services link goes to `/services`, mobile menu uses `<details>` |
| G6 | Tabs limited to 2–4, `role=tab` | Project filter as links (`aria-current`) styled with `tg-tabs`; up to 5 pills (Complexity Tracking) |
| G7 | No breadcrumb, prose, pagination, form error/success, visually-hidden styles | Built in `ds-extensions.css` from tokens; proposed upstream |
| G8 | Sample content (architecture photos, renovation glyphs, "15+", prices) | Not used (constitution I/II) |
| G9 | Topbar social icons | Omitted (FR-005) |

**Alternatives considered**: re-implementing `tg-` components as a React UI library (a second
source of truth, against constitution II); Tailwind or another CSS framework (second visual
system, prohibited).

---

## R5. Enquiry form handling

**Decision**: A **Server Action** bound to the contact form (`<form action={submitEnquiry}>`) with
`useActionState`. Before hydration (or without JS) the browser does a normal POST and the server
re-renders `/contact` with errors and the submitted values; with JS, the same action runs without
a full reload. One Zod schema (`src/lib/enquiry/schema.ts`) validates on client (on blur and on
submit) and on server.

Flow: validate → spam checks (R6) → `INSERT` enquiry (`status = 'new'`) → send notification
(R7) → `redirect('/contact/thank-you')`.

**Rationale**: progressive enhancement is native to Server Actions; FR-021/FR-022 and the
"JavaScript unavailable" edge case are met with one code path; storing before emailing means an
email failure never loses an enquiry (SC-003).

**Alternatives considered**: separate Route Handler JSON API + client fetch (two paths to keep in
step; unnecessary); third-party form services (data leaves our control, extra NDPA processor).

---

## R6. Spam protection without an inaccessible CAPTCHA (kept)

**Decision**: **Cloudflare Turnstile** (managed, usually invisible; works on any host) + honeypot
field + minimum fill time (3 s) + rate limit of 5 submissions per IP per 10 minutes, counted in the
`submission_attempts` table by **salted SHA-256 of the IP** (no raw IPs stored; rows older than
24 h purged).

**Duplicate submissions**: each rendered form carries a one-time `formToken` (UUID) stored in a
unique column; a repeated POST with the same token (e.g. double submit without JavaScript) is
treated as success without a second insert.

**Edge**: Turnstile unreachable → accept and store with `spam_check = 'unverified'`; explicit
Turnstile failure → 422 with the "couldn't verify" message.

**Alternatives considered**: reCAPTCHA v2 / hCaptcha (puzzles, accessibility failures); AWS WAF
CAPTCHA (puzzle-based); honeypot alone (too weak).

**Purpose and measured cost** (constitution IV): purpose as above; cost measured by T126
(Lighthouse CI on `/contact` with the widget on and off) and recorded here before launch.

**Client IP**: the **last** entry of `x-forwarded-for` (appended by Amplify/CloudFront); entries
earlier in the header are client-supplied and ignored.

---

## R7. Notification email

**Decision**: **Amazon SES** (AWS SDK v3) in the same region, called from the Server Action using
the **Amplify SSR compute role** (IAM, no long-lived API key). Sending identity: the company domain
with DKIM/SPF/DMARC. Recipient: `company_info.enquiry_notify_email` (default
`tardigradeintegrated@gmail.com`); `Reply-To` the enquirer. A scheduled job (R9) re-sends any
enquiry with `notification_sent = false` older than 5 minutes.

**Rationale**: stays inside the AWS account already used for Amplify; IAM-based auth keeps a secret
out of the app. SES production access (leaving the sandbox) must be requested early.

**Alternatives considered**: Resend / Postmark (simpler onboarding, extra vendor and API key —
acceptable fallback behind the same `sendEnquiryNotification` interface if SES approval is slow);
Gmail SMTP (unsuitable for serverless, credential risk).

---

## R8. Hosting and deployment: AWS Amplify + Docker

**Decision**:
- **Production and preview hosting on AWS Amplify Hosting** (Next.js SSR support): static pages and
  assets served from CloudFront (which has edge locations in Lagos); `/contact` and the Server
  Action run on Amplify's managed SSR compute in eu-west-2. `next/image` optimisation is handled by
  Amplify.
- **Docker is used for development and CI parity, not as the production runtime**:
  `Dockerfile` (multi-stage: deps → build → runner using Next.js `output: 'standalone'`) and
  `docker-compose.yml` (app + Postgres 17 matching Neon's major + Mailpit for email capture). CI
  runs the test suites inside the same image. The standalone image is also a ready fallback for
  container hosting (e.g. AWS App Runner) if Amplify ever becomes unsuitable.

**Rationale**: Amplify Hosting builds Next.js from source with its own build image and does not
deploy a user-supplied container; trying to force a container onto Amplify would mean abandoning
Amplify. Using Docker for local and CI environments satisfies "Docker container" while keeping
Amplify as the deploy target. **This interpretation is flagged to the owner in the plan report.**

**Alternatives considered**: containers on App Runner / ECS Fargate (true container runtime, but
replaces Amplify and adds CDN/TLS/image-optimisation work); Amplify with `output: 'export'` (static
only; loses server-side form handling).

---

## R9. CI/CD with GitHub and the release process

**Decision**: **GitHub Actions** orchestrates; Amplify's automatic branch builds are **disabled**
and Amplify builds are started by Actions so database changes always land before the site build.
AWS access via **GitHub OIDC → IAM role** (no static AWS keys).

- **On pull request**: build Docker image → lint, typecheck, unit tests, content validation →
  create Neon branch `preview/pr-{n}` → apply migrations → `content:sync` → `next build` →
  Playwright e2e + axe + Lighthouse CI against `next start` in the container → post results. Neon
  branch deleted when the PR closes. (Optional Amplify preview per PR using the Neon branch.)
- **On merge to `main`** (the release): re-run checks → migrations on Neon `main` (`tg_migrator`)
  → `content:sync` with the commit SHA and author → record a `content_releases` row → start the
  Amplify job (`aws amplify start-job`) → smoke test the production URLs → mark the release
  `live`.
- **Rollback**: `git revert` the release commit and merge (same pipeline, ≤ 15 min, SC-008).
  Schema migrations are forward-only and backward-compatible for one release (expand → migrate →
  contract) so a revert never needs a down-migration.
- **Scheduled workflows**: every 10 min — resend unsent notifications (R7); daily — purge
  `submission_attempts` > 24 h; monthly — delete enquiries > 24 months (R15).
- Branch protection on `main`: PR required, all checks green, one approval.

**Rationale**: delivers FR-029a (reviewed, traceable, reversible) and SC-008 (live within one
working day, rollback within 15 minutes) with tools the owner named.

**Alternatives considered**: Amplify auto-build on push (cannot guarantee migrations/sync run
first); running migrations inside the Amplify build (build would need migrator credentials and
could half-apply on a failed build).

---

## R10. Images and photography

**Decision**: Originals stored in the repo under `content/media/` (**Git LFS**), uploaded by
`content:sync` to a private **S3 bucket** (`tardigrade-media-{env}`) keyed by content hash and
served through CloudFront; a `media` table row holds key, alt text (required), caption, width and
height. Pages render with `next/image` (`sizes`/`srcset`, AVIF/WebP, explicit dimensions,
`loading="lazy"` below the fold, `priority` on the first hero slide only).

**Rationale**: FR-026, FR-043, constitution IV; S3 is also where a future dashboard uploads to.

**Alternatives considered**: images in `public/` (no upload path for the later dashboard; bloats
deploys); Neon `bytea` (wrong tool for binary assets).

---

## R11. Fonts, map, SEO (kept from rev. 1)

- **Fonts**: Jost 400 and 500 self-hosted (Latin subset woff2 in `public/fonts/`) via `@font-face
  { font-family: 'Jost'; font-display: swap }` in `src/styles/fonts.css`, 500 weight preloaded.
  `next/font/local` generates a hashed family name that the unmodified `tokens.css` would not
  match; use it only if `tokens.css` reads a font-family variable.
- **Map**: static location card with "Get directions" link; embedded map loads only on click.
- **SEO**: `generateMetadata` per route (title, description, canonical, Open Graph, Twitter);
  JSON-LD `Organization` (+ `LocalBusiness`) site-wide, `Service`, `Article`, `BreadcrumbList`;
  `app/sitemap.ts` and `app/robots.ts` built from published rows only; `metadataBase` set from
  `SITE_URL`; `lang="en-GB"`.

---

## R12. Analytics and consent (kept)

**Decision**: **no analytics at launch**; Turnstile on `/contact` is the only third-party script.
Before any analytics beacon (e.g. a cookieless Cloudflare Web Analytics beacon, ≈ 5 KB) is added,
Lighthouse CI is run on Home and one detail page with and without it and the delta in script
transfer, TBT and LCP is recorded here; it is adopted only if TBT rises by ≤ 50 ms and LCP stays
within budget (constitution IV). No marketing pixels; no cookie banner needed. Turnstile's
necessary cookie disclosed in the Privacy Policy.

---

## R13. Testing and quality gates

| Gate (constitution) | Tooling |
|---|---|
| Content | Zod validation of `content/` in CI; fixture content with missing optional fields proves sections are omitted; PR review checklist (source traced) |
| Design | Stylelint rule forbidding raw colour/size values outside `design-system/` and `ds-extensions.css` var() usage; visual review |
| Accessibility | `@axe-core/playwright` on every page type (0 serious/critical); scripted keyboard journeys |
| Performance | Lighthouse CI (mobile, throttled) per page type: LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms, perf ≥ 90 |
| SEO | Playwright assertions on metadata/JSON-LD; sitemap contains only published URLs |
| Form | Vitest (schema, spam, handler with fake DB/mailer); Playwright: valid, each invalid field, server error, JS disabled, double-submit |

Also: `tsc --noEmit`, ESLint, Vitest for mappers, reading time, slug helpers and the Zod content
schemas; Drizzle migration check (`drizzle-kit check`) on every PR.

---

## R14. Secrets and configuration

**Decision**: No secrets in Git (constitution). GitHub Actions secrets hold `NEON_API_KEY`, the
migrator connection string and the AWS role ARN; Amplify environment variables (backed by SSM
Parameter Store secrets) hold `DATABASE_URL_READER`, `DATABASE_URL_WRITER`,
`TURNSTILE_SECRET_KEY`, `IP_HASH_SALT`. `TURNSTILE_SITE_KEY` and `SITE_URL` are
non-secret. `.env.example` documents all names.

---

## R15. Data protection (Nigeria Data Protection Act 2023) (kept, processors updated)

**Decision**: collect only the brief's fields; unticked consent checkbox linked to the Privacy
Policy; `consent_at` stored; enquiries deleted 24 months after `submitted_at` (scheduled workflow);
IPs stored only as salted hashes for 24 h (rate limiting; disclosed in the Privacy Policy). Privacy Policy must disclose **Neon (AWS eu-west-2,
UK)**, **AWS (Amplify, SES, S3; UK region)** and **Cloudflare (Turnstile)** as processors and the
cross-border transfer basis. Enquiries are not readable by the website runtime (R3 roles); the
website team reads them only through the notification email or, when necessary, with migrator
credentials from a developer machine (logged in the release log).

**Open item for the company**: Privacy Policy wording supplied or approved before launch.
