---

description: "Task list for the Tardigrade corporate website (rev. 2: Next.js, Neon + Drizzle, GitHub Actions, Amplify, Docker; no admin dashboard)"
---

# Tasks: Tardigrade Corporate Website

**Input**: Design documents from `specs/001-corporate-website/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md;
constitution v1.1.0

**Tests**: Included. The spec does not ask for TDD, but the constitution's quality gates
(content, accessibility, performance, SEO, form) are mandatory, so each story carries the automated
checks that prove its gate. Write each story's tests first and confirm they fail.

**Organization**: Grouped by user story in spec priority order: US1 (P1) → US2 (P1) → US3 (P2) →
US6 (P2) → US4 (P3) → US5 (P3). Story labels keep the spec's numbering.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: User story from spec.md (US1–US6)
- Paths follow plan.md "Source Code". One refinement: the Drizzle schema is split per domain in
  `src/db/schema/*.ts` (re-exported from `src/db/schema/index.ts`) so schema tasks can run in
  parallel.
- Field citations use `data-model.md <table>.<column>`; constraints are not repeated here unless a
  task narrows them.
- Run all commands inside the Docker image (`docker compose run --rm app …`) per quickstart.md.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialisation, containers, tooling, vendored design system

- [X] T001 Initialise the Next.js App Router project with TypeScript strict and pnpm at repository root (`package.json`, `tsconfig.json`, `src/app/`), pinning the newest Next.js major supported by AWS Amplify Hosting and Node 22 (`.nvmrc`, `engines`) per plan.md Technical Context and research.md R1
- [X] T002 Create `next.config.ts`: `output: 'standalone'`, `trailingSlash: false`, `images.remotePatterns` for `MEDIA_BASE_URL` host, `poweredByHeader: false`, typed routes per research.md R1, R10
- [X] T003 [P] Create the multi-stage `Dockerfile` (`node:22-bookworm-slim`; stages deps → dev → build → runner using `.next/standalone`) and `.dockerignore` per research.md R8
- [X] T004 [P] Create `docker-compose.yml` with services `app` (dev stage, source mounted, port 3000), `db` (postgres:17, init script creating the three roles' logins) and `mailpit` (ports 1025/8025) per research.md R8 and quickstart.md
- [X] T005 [P] Create `.env.example` with every variable in quickstart.md "Environment" and research.md R14, and add `.env*` (except `.env.example`) to `.gitignore`
- [X] T006 [P] Configure Git LFS for `content/media/**` in `.gitattributes` per research.md R10
- [X] T007 [P] Configure ESLint (next + typescript), Prettier, and Stylelint with a rule rejecting raw colour, font-size, spacing, radius and shadow values outside `src/styles/design-system/` (allowing `var(--…)` tokens only) in `eslint.config.mjs`, `.prettierrc`, `stylelint.config.mjs` per research.md R13
- [X] T008 [P] Configure Vitest in `vitest.config.ts` and Playwright in `playwright.config.ts` (Chromium + WebKit; viewports 360, 768, 1280, 1920; a `no-js` project with JavaScript disabled; `webServer` = `pnpm start`) per research.md R13
- [X] T009 [P] Add `lighthouserc.json` asserting mobile LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms, performance ≥ 0.9 and script transfer ≤ 130 KB (home) / 110 KB (others) for one URL per page type per plan.md Performance Goals
- [X] T010 Add package scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`, `test:a11y`, `lhci`, `db:generate`, `db:migrate`, `content:validate`, `content:sync`, `enquiries:list`, `enquiries:set-status`, `enquiries:resend`, `enquiries:purge` in `package.json` per quickstart.md and contracts/content-release.md
- [X] T011 [P] Create `amplify.yml` (Node 22, `corepack enable`, `pnpm install --frozen-lockfile`, `pnpm build`, artifacts `.next`, cache `node_modules` and `.next/cache`) per research.md R8
- [X] T012 Vendor the design system unmodified: copy `project/tokens.css` and `project/components/bundle.css` (removing only the Google Fonts `@import`) into `src/styles/design-system/`, `project/components/bundle.js` into `public/ds/bundle.js`, write `1797057957-52a6` to `src/styles/design-system/VERSION` per research.md R4 G2
- [X] T013 [P] Add Jost 400 and 500 Latin woff2 to `public/fonts/` and declare `@font-face { font-family: 'Jost'; font-display: swap; … }` in `src/styles/fonts.css` so the family named in the vendored `tokens.css` resolves unchanged; preload the 500 weight from `src/app/layout.tsx`; use `next/font/local` only if `tokens.css` reads a font-family variable (check first) per research.md R4 G2, R11
- [X] T014 [P] Copy the design system UI icon SVGs used by the site (arrow-up-right, arrow-left, arrow-right, chevron-down, check-circle, map-pin, mail, phone, calendar, clock, user, menu, plus, pause, play) into `public/icons/` per research.md R4 — *bundle.css already ships the icons as mask classes; only `pause` and `close` were added (proposed upstream)*

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema and roles, content pipeline, data access, layout shell, SEO plumbing,
CI and release pipeline

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Database (Drizzle + Neon)

- [X] T015 Create `drizzle.config.ts` (schema `src/db/schema/index.ts`, out `drizzle/`, `DATABASE_URL_MIGRATOR`) and `src/db/client.ts` exporting `readerDb` and `writerDb`, choosing `drizzle-orm/neon-http` or `drizzle-orm/node-postgres` by `DATABASE_DRIVER`, server-only (`import 'server-only'`) per research.md R3
- [X] T016 [P] Define enums in `src/db/schema/enums.ts`: `publication_status` per data-model.md "Publication status"; `enquiry_status`, `service_of_interest`, `spam_check` per data-model.md enquiries.status, enquiries.service_of_interest, enquiries.spam_check; `media_source` per data-model.md media.source; `release_status` per data-model.md content_releases.status
- [X] T017 [P] Define `company_info` (singleton CHECK `id = 1`) and `home_settings` (singleton) in `src/db/schema/company.ts` per data-model.md company_info.name, company_info.short_description, company_info.description, company_info.established_year, company_info.industry, company_info.core_expertise, company_info.operating_location, company_info.service_coverage, company_info.address_street, company_info.address_area, company_info.address_city, company_info.address_country, company_info.phones, company_info.email, company_info.enquiry_notify_email, company_info.technical_contact_name, company_info.technical_contact_role, company_info.vision, company_info.mission, company_info.core_values, company_info.hse_commitments, company_info.map_url, home_settings.hero_slides, home_settings.intro_heading, home_settings.intro_body, home_settings.why_choose, home_settings.quality_heading, home_settings.quality_body, home_settings.final_cta_heading, home_settings.final_cta_body (jsonb columns typed with `$type<…>()`)
- [X] T018 [P] Define `service_categories` and `services` in `src/db/schema/services.ts` per data-model.md service_categories.title, service_categories.slug, services.slug (CHECK on the four values), services.category_id (unique), services.title, services.short_description, services.full_description, services.featured_media_id, services.capability_groups, services.process_steps, services.faqs, services.sort_order, services.seo_title, services.seo_description, services.status
- [X] T019 [P] Define `clients`, `projects`, `project_categories`, `project_gallery` in `src/db/schema/projects.ts` per data-model.md clients.slug, clients.name, clients.logo_media_id, clients.name_approved, clients.logo_approved (CHECK `NOT logo_approved OR name_approved`), clients.approval_note, projects.slug, projects.title, projects.client_id, projects.facility_name, projects.location, projects.project_type, projects.summary, projects.overview, projects.scope, projects.execution, projects.featured_media_id, projects.completion_date (CHECK with projects.completion_date_verified), projects.completion_date_verified, projects.featured_on_home, projects.source_note, projects.seo_title, projects.seo_description, projects.status, and the project_categories / project_gallery keys and columns listed there
- [X] T020 [P] Define `media` in `src/db/schema/media.ts` per data-model.md media.key, media.storage_key, media.alt, media.decorative, media.caption, media.width, media.height, media.source, with CHECK `alt <> '' OR decorative`
- [X] T021 [P] Define `article_categories`, `articles`, `article_related`, `pages` in `src/db/schema/articles.ts` per data-model.md article_categories.title, article_categories.slug, articles.slug, articles.title, articles.category_id, articles.author_name, articles.author_role, articles.excerpt, articles.body, articles.featured_media_id, articles.published_at, articles.reading_time_minutes, articles.featured, articles.related_service_id, articles.approved_by (CHECK with articles.status), articles.seo_title, articles.seo_description, articles.status, article_related (position ≤ 3), pages.slug, pages.title, pages.body, pages.last_updated, pages.status
- [X] T022 [P] Define `enquiries` and `submission_attempts` in `src/db/schema/enquiries.ts` per data-model.md enquiries.id, enquiries.full_name, enquiries.organisation, enquiries.email, enquiries.phone, enquiries.service_of_interest, enquiries.project_location, enquiries.subject, enquiries.message, enquiries.consent_given (CHECK = true), enquiries.consent_at, enquiries.submitted_at, enquiries.status, enquiries.spam_check, enquiries.notification_sent, enquiries.notification_attempts, enquiries.internal_notesenquiries.form_token (unique), , submission_attempts.ip_hash, submission_attempts.attempted_at (index on ip_hash, attempted_at); length limits as DB CHECKs matching data-model.md
- [X] T023 [P] Define `content_releases` in `src/db/schema/releases.ts` per data-model.md content_releases.git_sha, content_releases.author, content_releases.pr_number, content_releases.started_at, content_releases.finished_at, content_releases.status, content_releases.summary
- [X] T024 Create `src/db/schema/index.ts` re-exporting T016–T023 and generate the first migration into `drizzle/` with `pnpm db:generate`; commit the SQL (depends on T016–T023)
- [X] T025 Write custom migration `drizzle/0001_roles_views.sql`: views `v_published_services`, `v_published_projects`, `v_published_articles`, `v_published_pages`; roles `tg_reader` (SELECT on `v_published_services`, `v_published_projects`, `v_published_articles`, `v_published_pages` and on the status-less tables `company_info`, `home_settings`, `media`, `service_categories`, `article_categories`, `clients`, `project_categories`, `project_gallery`, `article_related`; **no** SELECT on `services`, `projects`, `articles`, `pages`, `enquiries`, `submission_attempts`, `content_releases`), `tg_enquiry_writer` (privileges exactly as data-model.md enquiries "Access" plus submission_attempts INSERT/SELECT/DELETE), `tg_migrator` owner, per research.md R3 and FR-028
- [X] T026 Implement `scripts/db/migrate.ts` (drizzle migrator as `tg_migrator`, fails loudly) and wire `pnpm db:migrate`
- [X] T027 [P] Integration test proving `tg_reader` cannot SELECT `enquiries` and `tg_enquiry_writer` cannot SELECT content tables or other enquiry columns, and `tg_reader` cannot SELECT a draft row from `projects`, against the Compose Postgres, in `tests/integration/db-roles.test.ts`

### Content pipeline (authoring source this release)

- [X] T028 [P] Define Zod schemas for every content file in `scripts/content/schemas.ts` (camelCase keys mapping 1:1 to the columns cited in T017–T021, unknown keys rejected) following the "Content files → tables" mapping in data-model.md
- [X] T029 [P] Implement the restricted Markdown renderer in `src/lib/content/markdown.ts` (unified + remark-gfm + rehype-sanitize allowlist: h2–h4, p, lists, links, tables, blockquote → pull quote, images by `media:` key resolved to `Media` with caption; raw HTML rejected) per data-model.md "restricted Markdown"
- [X] T030 [P] Implement `src/lib/content/reading-time.ts` (~200 wpm from Markdown text) used to fill data-model.md articles.reading_time_minutes when not set in front-matter (FR-017)
- [X] T031 Implement `scripts/content/validate.ts` enforcing every rule in contracts/content-release.md "`content:validate` (blocking rules)", printing file + rule on failure, exit code 1 (depends on T028, T029)
- [X] T032 Implement `scripts/content/media.ts`: read `content/media.yaml`, measure width/height, SHA-256 hash → data-model.md media.storage_key, upload to S3 (`MEDIA_BUCKET`) idempotently, or no-op locally where `/local-media` serves `content/media/` per research.md R10
- [X] T033 Implement `scripts/content/sync.ts`: run media upload, then one transaction as `tg_migrator` upserting by slug/key, deleting removed rows, rebuilding join tables, computing reading time; `--release {sha}` writes data-model.md content_releases rows (`syncing` → `synced`/`failed`) with counts; `--fixtures` also loads `content/fixtures/`; idempotent per contracts/content-release.md (depends on T031, T032)
- [X] T034 [P] Add the local media route `src/app/local-media/[...path]/route.ts` serving `content/media/` only when `NODE_ENV !== 'production'`
- [X] T035 Author launch content from notes.md and the company profile: `content/company.yaml`, `content/home.yaml`, `content/service-categories.yaml`, `content/article-categories.yaml` (seven categories), `content/services/*.md` (four services, every capability in notes.md Page 03), `content/projects/*.md` (nine documented engagements, verified facts only, `sourceNote` on each), `content/clients.yaml` (all approvals `false` until written confirmation), `content/media.yaml` with source for each image (constitution I)
- [X] T036 [P] Create edge-case fixtures in `content/fixtures/`: project with no gallery/date/client, service with no related projects, multi-category project, unapproved client, zero-article and one-article sets, draft project and draft article
- [X] T037 [P] Unit tests for content schemas and validation rules (each rule in contracts/content-release.md fails with the expected message) in `tests/unit/content-validate.test.ts`
- [X] T038 [P] Integration test for `content:sync` (idempotent second run, removed file deletes row, failed validation leaves DB unchanged, release row status) in `tests/integration/content-sync.test.ts`

### Data access

- [X] T039 Create `src/db/queries/shared.ts` (`getCompanyInfo`, `getServiceMenu`, `getMedia`) reading status-bearing content only through `v_published_*` views (status-less tables directly) via `readerDb`, returning typed objects with empty optional fields removed so templates can omit sections (FR-031)
- [X] T040 [P] Create the `Media` component in `src/components/shared/Media.tsx` wrapping `next/image` (alt from data-model.md media.alt, width/height from media.width/media.height, `sizes` prop, `priority` prop, neutral design-system placeholder when absent) per research.md R10

### Design-system extensions (token-only)

- [X] T041 Create `src/styles/ds-extensions.css` with responsive layout (breakpoints 360/768/1024/1440, container, section spacing, 4-up/3-up/2-col collapse) using existing tokens only per research.md R4 G1
- [X] T042 [P] Draft proposed design-system additions (mobile/tablet type tokens, `line-control` border token, ServicesMenu, MobileNav, Breadcrumbs, Pagination, Prose, form states, visually-hidden) in `docs/design-system-proposals.md` per research.md R4 G1–G7
- [X] T043 Add visually-hidden utility, skip link, breadcrumb and focus-ring styles to `src/styles/ds-extensions.css`

### Layout shell and SEO

- [X] T044 [P] Implement `src/lib/seo/metadata.ts` (`buildMetadata({title, description, path, image, type})`: title pattern, canonical from `SITE_URL`, Open Graph, Twitter) per contracts/routes.md "Required head metadata"
- [X] T045 [P] Implement JSON-LD builders (Organization + LocalBusiness from company_info, BreadcrumbList, Service, Article) in `src/lib/seo/jsonld.ts` and `src/components/layout/JsonLd.tsx` per research.md R11
- [X] T046 [P] Create `src/components/layout/Breadcrumbs.tsx` (`tg-crumbs`, "Home - Page", BreadcrumbList JSON-LD)
- [X] T047 Create `src/components/layout/Header.tsx` (Server Component): `tg-nav`, wordmark, Home/About Us/Services/Projects/Blog with `aria-current`, Contact Us pill, no social icons per contracts/routes.md "Global page chrome" and research.md G5/G9
- [X] T048 Create `src/components/layout/ServicesMenu.tsx` (Services link to `/services` + disclosure button listing four services and All Services) and `src/components/layout/MobileNav.tsx` (`<details>`-based, works without JS), styles in `src/styles/ds-extensions.css`
- [X] T049 Create client component `src/components/enhance/MenuEnhancer.tsx` (disclosure open/close, Esc closes, focus return, outside click, mobile nav focus management)
- [X] T050 [P] Create `src/components/layout/Footer.tsx` (`tg-footer`: overview, quick links, service links, address, `tel:`/`mailto:` links, Privacy Policy, © current year) from `getCompanyInfo()` per FR-002, FR-029
- [X] T051 [P] Create client component `src/components/enhance/DsScript.tsx` loading `/ds/bundle.js` with `next/script` (`afterInteractive`) and exposing a ready promise for enhancers per research.md R4
- [X] T052 Create `src/app/layout.tsx`: `<html lang="en-GB">`, fonts, design-system CSS + `ds-extensions.css`, skip link, Header, `<main id="main">`, Footer, Organization JSON-LD, `metadataBase`, `tg` root class, DsScript, MenuEnhancer (depends on T044–T051)
- [X] T053 [P] Create `src/components/shared/SectionHeader.tsx`, `src/components/shared/CtaBand.tsx`, `src/components/shared/EmptyState.tsx`
- [X] T054 [P] Create `src/app/not-found.tsx` (links to Home, Services, Contact Us) and `src/app/robots.ts` (allow in production, disallow all when `SITE_URL` is not the production domain) per contracts/routes.md
- [X] T055 Create `src/app/sitemap.ts` listing published static routes and every published service, project, project category, article, article category and page from the reader views; excludes `/contact/thank-you` per contracts/routes.md
- [X] T056 [P] Unit tests for metadata and JSON-LD builders in `tests/unit/seo.test.ts`
- [X] T057 [P] E2E test for header/footer consistency, services menu keyboard use, mobile nav at 360px with and without JS, and every non-home route (one per page type plus `/contact`, `/privacy-policy`) renders `Breadcrumbs` with matching BreadcrumbList JSON-LD (FR-004) in `tests/e2e/chrome.spec.ts`

### CI/CD and environments

- [ ] T058 Provision and record (no secrets) in `docs/operations.md`: Neon project in eu-west-2 with `main` branch and the three role logins; S3 media bucket + CloudFront; Amplify app (eu-west-2, auto-build disabled, env vars from research.md R14 via SSM, SSR compute role with `ses:SendEmail`); GitHub OIDC IAM role (`amplify:StartJob`, S3 put, SES send); SES domain identity and production-access request; Turnstile site per research.md R3, R7–R9, R14 — *NOT DONE: needs AWS/Neon/Cloudflare accounts; docs/operations.md lists every resource to create*
- [X] T059 Create `.github/workflows/pr.yml`: build CI image → `lint`, `typecheck`, `test`, `content:validate`, `drizzle-kit check` → create Neon branch `preview/pr-{n}` (neondatabase actions) → `db:migrate` → `content:sync --fixtures` → `build` → `test:e2e`, `test:a11y`, `lhci` against `pnpm start` in the container → upload reports per research.md R9 — *written; first run happens when the repo is pushed to GitHub*
- [X] T060 [P] Create `.github/workflows/neon-cleanup.yml` deleting `preview/pr-{n}` when a PR closes — *written; not yet run on GitHub*
- [X] T061 Create `.github/workflows/release.yml` on push to `main`: rerun checks → `db:migrate` on Neon `main` → `content:sync --release ${{ github.sha }}` → `aws amplify start-job` and wait → smoke test (`/`, `/contact`, `/sitemap.xml` 200) → set content_releases status `live` (or `failed`) per contracts/content-release.md step 6 — *written; not yet run (needs T058)*

**Checkpoint**: `docker compose` brings up a site shell with header/footer/metadata reading synced
content from Postgres; PRs run all gates; merges deploy to Amplify. Story work can begin.

---

## Phase 3: User Story 1 - Understand the company and send a project enquiry (Priority: P1) 🎯 MVP

**Goal**: Home page and Contact page with a working, accessible, progressively enhanced enquiry
flow that stores and emails every enquiry.

**Independent Test**: quickstart.md rows "US1 Enquiry", "US1 no-JS", "US1 email failure".

### Tests for User Story 1 ⚠️

- [X] T062 [P] [US1] Unit tests for the enquiry Zod schema (each rule and exact message in contracts/enquiry-submission.md) in `tests/unit/enquiry-schema.test.ts`
- [X] T063 [P] [US1] Unit tests for the handler with fake DB/mailer/Turnstile: honeypot and < 3 s silently succeed without insert; 6th attempt in 10 min → `rate_limited`; Turnstile unreachable → stored `unverified`; explicit failure → `not_verified`; DB failure → `unavailable` with values; mail failure still redirects and leaves `notification_sent = false`; a spoofed `x-forwarded-for: 1.2.3.4, <real>` still counts against `<real>`; a repeated data-model.md enquiries.form_token redirects without a second insert in `tests/unit/enquiry-handler.test.ts`
- [X] T064 [P] [US1] E2E tests for `/contact`: empty submit → focused error summary with 6 errors and values kept; valid submit → `/contact/thank-you` and a Mailpit message with Reply-To; `?service=hvac-solutions` pre-selects, unknown value → none; double-click creates one enquiry; same flows in the `no-js` project; the Mailpit message body contains every submitted value and the enquiry id; double submit with JS disabled stores one row in `tests/e2e/contact.spec.ts`
- [X] T065 [P] [US1] E2E tests for the home page: section order per notes.md, slider prev/next/dots/pause/arrow keys/swipe, autoplay ≥ 6 s and off under reduced motion, hidden-slide CTAs not focusable, all slides reachable with JS off in `tests/e2e/home.spec.ts`
- [X] T066 [P] [US1] axe checks for `/`, `/contact`, `/contact/thank-you` in `tests/a11y/us1.spec.ts`

### Implementation for User Story 1

- [X] T067 [P] [US1] Implement the shared Zod schema and field labels in `src/lib/enquiry/schema.ts` per data-model.md enquiries.full_name, enquiries.organisation, enquiries.email, enquiries.phone, enquiries.service_of_interest, enquiries.project_location, enquiries.subject, enquiries.message, enquiries.consent_given, with error copy from contracts/enquiry-submission.md
- [X] T068 [P] [US1] Implement `src/lib/enquiry/spam.ts` (honeypot `website`, `startedAt` < 3 s, Turnstile verify with network failure → `unverified`) per research.md R6
- [X] T069 [P] [US1] Implement `src/lib/enquiry/rate-limit.ts` (salted SHA-256 of the client IP taken as the **last** `x-forwarded-for` entry, earlier client-supplied entries ignored, insert into submission_attempts, count last 10 min, limit 5) per data-model.md submission_attempts.ip_hash, submission_attempts.attempted_at
- [X] T070 [P] [US1] Implement `src/lib/enquiry/notify.ts` with `sendEnquiryNotification()` over SES (`MAIL_TRANSPORT=ses`) or SMTP/Mailpit locally: to the address read with `readerDb` from data-model.md company_info.enquiry_notify_email, Reply-To enquirer, subject and plain-text body (every field, Africa/Lagos time, enquiry id) per contracts/enquiry-submission.md; no personal data in logs per research.md R7
- [X] T071 [US1] Implement `src/lib/enquiry/handler.ts` following contracts/enquiry-submission.md "Server side effects" exactly: insert via `writerDb` setting data-model.md enquiries.status (`new`), enquiries.submitted_at, enquiries.consent_at, enquiries.spam_check, enquiries.form_token (unique violation → treated as success, no second insert); then notify and update enquiries.notification_sent and enquiries.notification_attempts; returns `EnquiryState` (depends on T067–T070)
- [X] T072 [US1] Implement the Server Action `src/app/contact/actions.ts` (`'use server'`, `submitEnquiry(prevState, formData)` → handler → `redirect('/contact/thank-you')`) per contracts/enquiry-submission.md "Action result"
- [X] T073 [US1] Create client component `src/components/contact/EnquiryForm.tsx`: `useActionState(submitEnquiry)`, visible labels and required markers, `tg-input` fields in `tg-card`, Service of Interest options from FR-020, consent `tg-check` linking Privacy Policy, honeypot, `startedAt`, hidden one-time `formToken` (UUID generated on render), Turnstile widget, error summary (focused, `role="alert"`) and per-field `aria-describedby`/`aria-invalid`, `defaultValue` from returned values, client-side validation with the shared schema, pending/disabled submit via `useFormStatus`; label/error/success styles in `src/styles/ds-extensions.css` per research.md G3
- [X] T074 [P] [US1] Create `src/components/contact/ContactDetails.tsx` (address, three `tel:` links, `mailto:`, technical contact) from data-model.md company_info.phones, company_info.email, company_info.technical_contact_name, company_info.technical_contact_role per FR-018
- [X] T075 [P] [US1] Create `src/components/contact/LocationCard.tsx` (address text, directions link from company_info.map_url, click-to-load map) per research.md R11
- [X] T076 [US1] Implement `src/app/contact/page.tsx` (dynamic; reads `searchParams.service`, pre-selects only a valid service slug; intro, details, form, location, final CTA per notes.md Page 09; metadata) — with `Breadcrumbs` (FR-004)
- [X] T077 [P] [US1] Create `src/app/contact/thank-you/page.tsx` (`robots: noindex`, next steps, links to Services and Projects)
- [X] T078 [US1] Implement `scripts/enquiries/resend.ts` (as `tg_migrator`: rows with `notification_sent = false` older than 5 min and `notification_attempts < 5`; resend; after 5 failures emit an alert to the workflow log) and the 10-minute job in `.github/workflows/scheduled.yml` per research.md R7, R9
- [X] T079 [US1] Create `src/db/queries/home.ts` (home_settings, services by sort_order, featured projects, clients) applying display rules from data-model.md clients.name_approved and clients.logo_approved, and ≤ 6 data-model.md projects.featured_on_home
- [X] T080 [US1] Create `src/components/home/HeroSlider.tsx` (Server Component) with the design system HeroSlider markup: first slide `Media priority`, slide titles `h2`, primary/secondary CTAs, pause/play disc; no-JS scroll-snap fallback CSS in `src/styles/ds-extensions.css`
- [X] T081 [US1] Create client component `src/components/enhance/HeroSliderEnhancer.tsx` initialising `Tardigrade.slider()` after DsScript is ready and adding pause/play, swipe, arrow keys, `inert` on hidden slides, ≥ 6 s autoplay paused on hover/focus and disabled under `prefers-reduced-motion` per research.md G4
- [X] T082 [P] [US1] Create `src/components/home/IntroSplit.tsx`, `src/components/home/ServiceCards.tsx` (4 cards with image + Learn More → `/services/{slug}`), `src/components/home/WhyChoose.tsx` (5 strengths)
- [X] T083 [P] [US1] Create `src/components/home/FeaturedProjects.tsx` (links to `/projects/{slug}`, hidden when none) and `src/components/home/Clients.tsx` (approved names/logos only, hidden when none) per FR-009, FR-032
- [X] T084 [P] [US1] Create `src/components/home/QualitySafety.tsx` ("Learn About Our Standards" → `/about#standards`)
- [X] T085 [US1] Assemble `src/app/page.tsx` in the brief's section order with a visually hidden `h1`, final CTA and home metadata per contracts/routes.md

**Checkpoint**: Home and Contact work end to end; enquiries are stored and emailed; MVP deployable
through `release.yml`.

---

## Phase 4: User Story 2 - Assess technical capability for a specific discipline (Priority: P1)

**Goal**: Services overview and four statically generated service detail pages.

**Independent Test**: quickstart.md row "US2 Services".

### Tests for User Story 2 ⚠️

- [X] T086 [P] [US2] E2E tests: four service URLs resolve, unknown slug 404s, every brief capability present, relevant-projects section absent for the fixture service with none, solar page limited to FR-033 scope, CTA → `/contact?service={slug}` pre-selects in `tests/e2e/services.spec.ts`
- [X] T087 [P] [US2] axe checks for `/services` and each service page in `tests/a11y/us2.spec.ts`

### Implementation for User Story 2

- [X] T088 [US2] Create `src/db/queries/services.ts` (list by sort_order, by slug, published projects by category) mapping data-model.md services.capability_groups, services.process_steps (fallback to company-wide 5 steps), services.faqs, services.seo_title, services.seo_description
- [X] T089 [P] [US2] Create `src/components/services/CapabilityGroups.tsx`, `src/components/services/ProcessSteps.tsx`, `src/components/services/Faq.tsx` (design-system FAQ on native `details/summary`)
- [X] T090 [US2] Implement `src/app/services/page.tsx` (intro, four categories with capabilities, 5-step approach, "Request a Consultation" CTA, metadata) per notes.md Page 03 — with `Breadcrumbs` (FR-004)
- [X] T091 [US2] Implement `src/app/services/[slug]/page.tsx` with `generateStaticParams` and `dynamicParams = false`: page hero + breadcrumb, overview (Markdown), capabilities, approach, relevant projects (omitted when empty), strengths, FAQs, "Let's Discuss Your {Service} Requirements." CTA → `/contact?service={slug}`, Service JSON-LD, `generateMetadata` with SEO fallbacks

**Checkpoint**: US1 + US2 work independently.

---

## Phase 5: User Story 3 - Verify experience through the project portfolio (Priority: P2)

**Goal**: Projects listing, category filter pages and project detail.

**Independent Test**: quickstart.md row "US3 Projects".

### Tests for User Story 3 ⚠️

- [X] T092 [P] [US3] E2E tests: only populated categories offered, each filter correct, multi-category project under each, fixture project without gallery/date/client shows no empty sections, unapproved client name hidden, related links work, draft project URL 404s in `tests/e2e/projects.spec.ts`; a stale link to an emptied category lands on `/projects`
- [X] T093 [P] [US3] axe checks for `/projects`, a category page and a project page in `tests/a11y/us3.spec.ts`
- [X] T094 [P] [US3] Unit tests for related-projects selection and omit-empty mapping in `tests/unit/projects.test.ts`

### Implementation for User Story 3

- [X] T095 [US3] Create `src/db/queries/projects.ts` (published list, by category, by slug, populated categories, related: up to 3 sharing a category, featured first then newest) per data-model.md project_categories and projects.featured_on_home, projects.completion_date
- [X] T096 [P] [US3] Create `src/components/projects/ProjectCard.tsx` (cover, name, client only when approved else facility, location, categories, summary, View Project) per data-model.md projects.client_id, projects.facility_name, projects.summary, clients.name_approved
- [X] T097 [P] [US3] Create `src/components/projects/CategoryFilter.tsx` (links styled `tg-tabs`, `aria-current`, populated categories only) per research.md G6
- [X] T098 [P] [US3] Create `src/components/projects/Gallery.tsx` (lazy `Media` with captions from data-model.md project_gallery) and `src/components/projects/ProjectInfo.tsx` (completion date only when data-model.md projects.completion_date_verified is true)
- [X] T099 [US3] Implement `src/app/projects/page.tsx` and `src/app/projects/category/[category]/page.tsx` (`generateStaticParams` for populated categories only, `dynamicParams = false`, metadata) — with `Breadcrumbs` (FR-004); add `next.config.ts` redirects (307), generated at build from data-model.md service_categories, sending valid categories with no published projects to `/projects` per contracts/routes.md
- [X] T100 [US3] Implement `src/app/projects/[slug]/page.tsx` (`generateStaticParams`, `dynamicParams = false`; hero, overview, scope, execution, gallery, info, related, "Have a Similar Engineering Requirement?" CTA; each section omitted when empty; links to its service pages per FR-042; metadata) — with `Breadcrumbs` (FR-004)
- [X] T101 [US3] Add the "Relevant Projects" section using `ProjectCard` to `src/app/services/[slug]/page.tsx` (skip if US2 not yet built; US2 then shows the section omitted)

**Checkpoint**: Portfolio browsable and filterable; service ↔ project links in place.

---

## Phase 6: User Story 6 - Keep content current and receive enquiries without an admin dashboard (Priority: P2)

**Goal**: Approved content changes reach the live site through reviewed, traceable, reversible
releases within a working day; enquiries are retained and managed by the website team; no editing
surface exists publicly.

**Independent Test**: quickstart.md rows "US6 Release", "US6 Single source", "US6 Guard rails",
"US6 No admin surface", plus "Release validation" on staging.

### Tests for User Story 6 ⚠️

- [X] T102 [P] [US6] E2E test: with a fixture project and article set to draft, they are absent from listings, filters, related items, service page and `/sitemap.xml`, and their URLs 404 in `tests/e2e/publishing.spec.ts`
- [X] T103 [P] [US6] E2E test: changing one phone number in fixture `company.yaml` and re-syncing updates header, footer, contact page and JSON-LD in `tests/e2e/single-source.spec.ts`
- [X] T104 [P] [US6] E2E test: `/admin`, `/api/enquiries`, `/studio`, `/login` return 404 in `tests/e2e/no-admin-surface.spec.ts`
- [X] T105 [P] [US6] Unit tests for enquiry operations (status transitions per data-model.md "Enquiry state transitions", invalid transition rejected, purge cut-off at 24 months) in `tests/unit/enquiry-ops.test.ts`

### Implementation for User Story 6

- [X] T106 [P] [US6] Implement `scripts/enquiries/list.ts` (filter by data-model.md enquiries.status, prints to terminal only, never writes files) and `scripts/enquiries/set-status.ts` (enforces the state machine, appends who/when to enquiries.internal_notes) per contracts/content-release.md "Enquiry operations"
- [X] T107 [P] [US6] Implement `scripts/enquiries/purge.ts` (delete enquiries 24 months after data-model.md enquiries.submitted_at; delete submission_attempts older than 24 h) and add daily and monthly jobs to `.github/workflows/scheduled.yml` per research.md R9, R15
- [X] T108 [P] [US6] Add `.github/pull_request_template.md` with fields: company request reference, content changed, source of each new fact, approvals (client names/logos, articles) per contracts/content-release.md step 2 and constitution content gate
- [ ] T109 [US6] Configure `main` branch protection (PR required, all `pr.yml` checks, one approval) and document it plus the rollback procedure (revert PR, emergency Amplify redeploy) in `docs/operations.md` per contracts/content-release.md "Rollback" — *NOT DONE: no GitHub repository yet; settings documented in docs/operations.md*
- [X] T110 [US6] Write the website-team guide `docs/content-guide.md`: receiving a request, editing each `content/` file type, adding photos with alt text, draft vs published, approvals, running `content:validate` locally, release and rollback, target of one working day (SC-008)
- [ ] T111 [US6] Rehearse on staging: content-only PR → merge → live; revert → previous content live within 15 min; record timings in `docs/operations.md` (SC-008) — *NOT DONE: needs a deployed staging site (T058)*

**Checkpoint**: Content changes go live only through reviewed releases; enquiries retained and
purged on schedule; no admin surface.

---

## Phase 7: User Story 4 - Build trust in the organisation (Priority: P3)

**Goal**: About Us page.

**Independent Test**: quickstart.md row "US4 About".

### Tests for User Story 4 ⚠️

- [X] T112 [P] [US4] E2E + axe test for `/about` (all sections present, `#standards` reachable from the home CTA, no statistics beyond company_info) in `tests/e2e/about.spec.ts`

### Implementation for User Story 4

- [X] T113 [US4] Implement `src/app/about/page.tsx` (intro with image, Who We Are, Company at a Glance, Vision & Mission, six core values, HSE & Quality with `id="standards"`, "Let's Build Something That Works." CTA, metadata) from data-model.md company_info.description, company_info.established_year, company_info.industry, company_info.core_expertise, company_info.operating_location, company_info.service_coverage, company_info.vision, company_info.mission, company_info.core_values, company_info.hse_commitments — with `Breadcrumbs` (FR-004)

---

## Phase 8: User Story 5 - Read engineering insights (Priority: P3)

**Goal**: Blog listing, category pages, pagination and article pages.

**Independent Test**: quickstart.md row "US5 Blog".

### Tests for User Story 5 ⚠️

- [X] T114 [P] [US5] Unit tests for reading time and the Markdown renderer (allowed constructs render, raw HTML rejected, `media:` images resolve with captions) in `tests/unit/markdown.test.ts`
- [X] T115 [P] [US5] E2E tests: featured article, 9 per page, `/blog/page/1` → 308 `/blog`, category pages only for populated categories, empty state with zero articles, rich content, prev/next, related, CTA in `tests/e2e/blog.spec.ts`
- [X] T116 [P] [US5] axe checks for `/blog`, a category page and an article in `tests/a11y/us5.spec.ts`

### Implementation for User Story 5

- [X] T117 [US5] Create `src/db/queries/articles.ts` (paged list, featured = newest with data-model.md articles.featured, by category, by slug, prev/next by articles.published_at, related from article_related with same-category fallback, populated categories)
- [X] T118 [P] [US5] Create `src/components/blog/ArticleCard.tsx`, `src/components/blog/FeaturedArticle.tsx`, `src/components/blog/CategoryNav.tsx`, `src/components/blog/Pagination.tsx`, `src/components/blog/PostNav.tsx`
- [X] T119 [P] [US5] Create `src/components/blog/Prose.tsx` rendering `src/lib/content/markdown.ts` output with prose styles (headings, lists, captioned images, pull quotes, tables) in `src/styles/ds-extensions.css`
- [X] T120 [US5] Implement `src/app/blog/page.tsx`, `src/app/blog/page/[n]/page.tsx` (n ≥ 2; redirect 1 → `/blog` in `next.config.ts` redirects) and `src/app/blog/category/[category]/page.tsx` (+ `/page/[n]`), all `dynamicParams = false`, 9 per page, empty state, "Need Professional Engineering Support?" CTA — with `Breadcrumbs` (FR-004)
- [X] T121 [US5] Implement `src/app/blog/[slug]/page.tsx` (category, title, intro, date, author, reading time, image, body, prev/next, related, CTA to data-model.md articles.related_service_id or contact, Article JSON-LD, metadata) — with `Breadcrumbs` (FR-004)
- [X] T122 [US5] Draft launch articles from notes.md suggested topics as `content/articles/*.md` with `status: draft` and no `approvedBy`; publish only after company approval sets data-model.md articles.approved_by (FR-034) — *3 of the 10 suggested topics drafted (status: draft, no approvedBy)*

---

## Phase 9: Polish & Cross-Cutting Concerns

- [X] T123 [P] Implement `src/app/privacy-policy/page.tsx` from `content/pages/privacy-policy.md` showing data-model.md pages.last_updated; text supplied by the company and naming Neon, AWS and Cloudflare as processors per research.md R15 — with `Breadcrumbs` (FR-004); must also disclose rate-limit IP hashes kept 24 h — *page built; draft text in content/pages/privacy-policy.md awaits company approval*
- [X] T124 [P] Add security headers in `next.config.ts` `headers()`: CSP (self, media CDN, Turnstile, analytics), HSTS, Referrer-Policy, X-Content-Type-Options, Permissions-Policy
- [ ] T125 Measure each third-party script (Turnstile on `/contact`; an analytics beacon if proposed) with Lighthouse CI with and without it and record purpose and measured cost in research.md R6/R12; add an analytics beacon to `src/app/layout.tsx` (`lazyOnload`, behind `NEXT_PUBLIC_ANALYTICS_TOKEN`) only if within the R12 threshold (constitution IV) — *NOT DONE: no analytics added (R12: none at launch); Turnstile cost still to be measured with the live widget*
- [X] T126 Run `pnpm lhci` and fix any page type over budget (image `sizes`, font preload, client-component count, JS ≤ plan.md limits)
- [ ] T127 Run `pnpm lint && pnpm typecheck` plus an HTML validation and link check over the built site; fix all failures — *PARTIAL: lint and typecheck pass; HTML validation and a link checker are not yet set up*
- [X] T128 Content gate: review every published record against notes.md and the company profile using `docs/content-review-checklist.md` (no invented claims, approvals recorded, `sourceNote` filled) per constitution Principle I
- [ ] T129 [P] Visual check of every page type at 320, 768, 1280, 1920 px against the design system; record deviations in `docs/design-system-proposals.md` — *PARTIAL: overflow checked automatically at 360/768/1280/1920; visual review done at 360 and 1280 only*
- [ ] T130 Check every acceptance criterion in notes.md section 11 against the staging site and record pass/fail with evidence in `docs/launch-acceptance.md`; all must pass before launch (SC-011, constitution "Acceptance") — *NOT DONE: launch step*
- [ ] T131 Launch: Amplify custom domain + TLS, SES DKIM/SPF/DMARC verified and out of sandbox, production Neon roles rotated, full quickstart.md validation including "Release validation", submit sitemap to search engines — *NOT DONE: launch step*

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2)** → user stories → **Polish (Phase 9)**
- Within Phase 2: T015–T026 (database) before T033 (sync) and T039 (queries); T028–T031 before
  T033; T044–T051 before T052; T058 before T059/T061.

### User Story Dependencies

- **US1 (P1)**: after Phase 2. No story dependencies. MVP.
- **US2 (P1)**: after Phase 2. Independent; "Relevant Projects" added by T101 in US3.
- **US3 (P2)**: after Phase 2. T101 edits US2's page; skip if US2 not done.
- **US6 (P2)**: after Phase 2. Testable with fixtures alone; T111 needs a deployed staging site.
  T107 appends to `scheduled.yml` created by T078 (US1) — create the file if US1 is not done.
- **US4 (P3)**: after Phase 2. Independent.
- **US5 (P3)**: after Phase 2. Independent; T122 needs company approval to publish.

### Within Each Story

Tests first (must fail) → queries → components → pages → client enhancers.

### Parallel Opportunities

- Phase 1: T003–T009, T011, T013, T014 in parallel after T001–T002.
- Phase 2: schema files T016–T023 in parallel; T027–T030, T034, T036–T038, T040, T042, T044–T046,
  T050, T051, T053, T054, T056, T057, T060 in parallel once their inputs exist.
- After Phase 2: US1–US6 can be staffed in parallel. Shared files needing coordination:
  `src/styles/ds-extensions.css`, `src/app/services/[slug]/page.tsx` (US2/US3),
  `.github/workflows/scheduled.yml` (US1/US6), `next.config.ts` (US5/Polish).

---

## Parallel Example: User Story 1

```bash
# Tests together:
Task: "Unit tests for the enquiry schema in tests/unit/enquiry-schema.test.ts"
Task: "Unit tests for the handler in tests/unit/enquiry-handler.test.ts"
Task: "E2E tests for /contact in tests/e2e/contact.spec.ts"
Task: "E2E tests for the home page in tests/e2e/home.spec.ts"

# Enquiry building blocks together:
Task: "Zod schema in src/lib/enquiry/schema.ts"
Task: "Spam checks in src/lib/enquiry/spam.ts"
Task: "Rate limit in src/lib/enquiry/rate-limit.ts"
Task: "Notification in src/lib/enquiry/notify.ts"

# Home sections together:
Task: "IntroSplit, ServiceCards, WhyChoose in src/components/home/"
Task: "FeaturedProjects and Clients in src/components/home/"
Task: "QualitySafety in src/components/home/QualitySafety.tsx"
```

## Parallel Example: Phase 2 schema

```bash
Task: "Enums in src/db/schema/enums.ts"
Task: "company_info, home_settings in src/db/schema/company.ts"
Task: "services in src/db/schema/services.ts"
Task: "projects in src/db/schema/projects.ts"
Task: "media in src/db/schema/media.ts"
Task: "articles in src/db/schema/articles.ts"
Task: "enquiries in src/db/schema/enquiries.ts"
Task: "content_releases in src/db/schema/releases.ts"
```

## Parallel Example: User Story 6

```bash
Task: "Enquiry list/set-status scripts in scripts/enquiries/"
Task: "Purge script + scheduled jobs in scripts/enquiries/purge.ts"
Task: "PR template in .github/pull_request_template.md"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 + Phase 2 (including CI and release pipeline, so the MVP ships the way every later
   release will).
2. Phase 3 (US1): home + contact + enquiry pipeline + resend job.
3. Validate quickstart.md US1 rows and all gates in CI; release to staging via `release.yml`.

### Incremental Delivery

1. MVP (US1) → 2. US2 services → 3. US3 projects → 4. US6 release discipline and enquiry ops →
5. US4 about → 6. US5 blog → 7. Polish and launch.

Each increment passes its tests and the constitution gates before the next starts.

### Parallel Team Strategy

After Phase 2: Developer A on US1 (form + home), Developer B on US2 + US3 (services and projects),
Developer C on US6 + US4 + US5 (operations, about, blog).

---

## Notes

- [P] = different files, no dependency on unfinished tasks.
- Never invent content to fill a template; omit the section (constitution I).
- Only design-system tokens; new tokens go to `docs/design-system-proposals.md` and the design
  system first (constitution II).
- Server Components by default; add a client component only for the enhancers and the enquiry form
  (plan.md JS budget).
- No admin, API or sign-in routes in this release (FR-028).
- Commit after each task or logical group.
