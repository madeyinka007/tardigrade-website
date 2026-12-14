# Implementation Plan: Tardigrade Corporate Website

**Branch**: `001-corporate-website` | **Date**: 2026-12-14 (rev. 2) | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-corporate-website/spec.md` (revised 2026-12-14:
owner-set stack, no administrator dashboard); constitution v1.1.0.

## Summary

Build the nine-page-type corporate website for Tardigrade Integrated Technology Limited (brief:
`notes.md`), styled only with the Tardigrade design system, with enquiries stored and emailed to
the company. There is no administrator dashboard in this release; the website team maintains
content through reviewed, traceable and reversible releases.

Approach: a **Next.js (App Router)** site whose content pages are statically generated at build
from **Neon Postgres** through **Drizzle ORM**; only `/contact` renders on request, handling the
form with a progressively enhanced **Server Action**. Content is authored as validated files in
`content/` and loaded into Neon by an idempotent `content:sync` run by **GitHub Actions**, which
then starts the **AWS Amplify** build, so every release is a reviewed Git commit that can be
reverted. **Docker** (Compose: app, Postgres, Mailpit) provides identical local and CI
environments; Amplify Hosting is the production runtime. Enquiries are inserted with a write-only
database role, emailed via Amazon SES, and protected by Turnstile + honeypot + rate limiting. The
design system is vendored unmodified; its gaps are filled with token-only extensions and proposed
upstream. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.x (strict); Node.js 22 LTS (Amplify build image and Docker base
`node:22-bookworm-slim`)

**Primary Dependencies**: Next.js (App Router; newest major supported by Amplify Hosting), React
(version paired with Next.js), Drizzle ORM + drizzle-kit, `@neondatabase/serverless`, `pg` (local),
Zod, unified/remark/rehype (restricted Markdown → sanitised HTML), `@aws-sdk/client-ses`,
`@aws-sdk/client-s3` (sync only), Cloudflare Turnstile, self-hosted Jost 400/500 (`@font-face`),
Tardigrade design system v`1797057957-52a6` (vendored CSS/JS)

**Storage**: Neon Postgres (AWS eu-west-2) for content and enquiries; S3 + CloudFront for media
originals; Git (with LFS for media) as the authoring source for content in this release

**Testing**: Vitest (unit), Playwright (e2e at 360/768/1280/1920, Chromium + WebKit),
`@axe-core/playwright`, Lighthouse CI, ESLint + Stylelint, `tsc --noEmit`, `drizzle-kit check`,
`content:validate`

**Target Platform**: Evergreen browsers (last 2 versions of Chrome, Safari/iOS Safari, Firefox,
Edge, Samsung Internet), 320px to 1920px+; AWS Amplify Hosting (CloudFront + managed SSR compute,
eu-west-2); Docker for development and CI

**Project Type**: Web application: statically generated content site with one server-rendered
route, single Next.js app (no separate backend), plus CLI scripts for content sync and enquiry
operations

**Performance Goals**: Mobile p75 LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (constitution IV);
Lighthouse mobile performance ≥ 90; first-load JS ≤ 175 KB gzip per page, ≤ 210 KB on `/contact`
(measured 2026-12-14: 162 KB / 196 KB; Next.js 16 + React 19 runtime ≈ 117 KB of that); release (merge → live) ≤ 15 min

**Constraints**: All content readable and form submittable without JS; WCAG 2.2 AA; no off-token
styles; no fabricated content; NDPA 2023; no admin/editing/enquiry surface on the public site;
runtime DB role cannot read enquiries or drafts; no secrets in Git; third-party scripts limited to
Turnstile (contact page only); any analytics only after the measurement in research.md R12

**Scale/Scope**: ~9 page types, ~40–60 pages at launch (4 services, ~9 projects, ≥ 3 articles);
content changes a few per month; low traffic (hundreds–low thousands of visits/month); enquiries in
the tens/month

No NEEDS CLARIFICATION items remain; all were resolved in [research.md](research.md).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* (constitution v1.1.0)

| Principle | How the plan satisfies it | Pre-research | Post-design |
|---|---|---|---|
| I. Verified Content Only | Nullable fields + omit-when-empty rendering; DB CHECKs and `content:validate` rules (`completion_date_verified`, `name/logo_approved`, `approved_by`); `source_note`; PR content gate tied to a written request; design-system sample content unused | ✅ | ✅ |
| II. Design System as single visual source | Vendored unmodified; Server Components emit `tg-` markup; `bundle.js` behaviours initialised from client components; extensions token-only; Stylelint token rule; no UI/CSS framework | ✅ | ⚠️ justified (Complexity Tracking) |
| III. Accessible by default | Visible labels, error summary, slider pause/keyboard/swipe/`inert`, disclosure menus, skip link, axe gate, keyboard e2e | ✅ | ✅ |
| IV. Performance & progressive enhancement | SSG for all content routes, CloudFront edge (Lagos PoP), `next/image` AVIF/WebP with dimensions, self-hosted 2-weight font, Server Components by default, Server Action works without JS, click-to-load map, Lighthouse CI budgets | ⚠️ React runtime | ⚠️ justified (Complexity Tracking) |
| V. Structured, editable content (v1.1.0 interim rules) | Entities = Drizzle tables; one template per detail type; `status` + published views; `company_info` singleton; filters from data. Interim: changes only via PR from a written request (reviewed), `content_releases` + Git history (traceable), revert-and-release (reversible, ≤ 15 min), ≤ 1 working day target, no public editing/enquiry surface, DB is the full content model so a dashboard can be added later | ✅ | ✅ |
| VI. Search visibility | `generateMetadata`, JSON-LD (Organization, Service, Article, BreadcrumbList), `app/sitemap.ts` from published rows, canonical, service↔project links, preview hosts `noindex` | ✅ | ✅ |
| VII. Conversion & enquiry integrity | Server Action (no-JS + enhanced), shared Zod schema, store-then-email with scheduled resend, Turnstile + honeypot + hashed-IP rate limit, consent + 24-month purge, write-only DB role, `tel:`/`mailto:` | ✅ | ✅ |
| Gates 1–6 (workflow) | PR checks in the CI Docker image: `lint`, `typecheck`, `test`, `content:validate`, `test:e2e`, `test:a11y`, `lhci`; content gate in PR review ([quickstart.md](quickstart.md)) | ✅ | ✅ |
| Secrets out of source control | GitHub OIDC → IAM, GitHub secrets, Amplify env vars backed by SSM; `.env` ignored | ✅ | ✅ |

**Result**: PASS. Both ⚠️ items are justified deviations recorded below, not unjustified
violations. Principle IV's binding metrics (LCP/INP/CLS) are unaffected; only the plan's own JS
budget changes.

## Project Structure

### Documentation (this feature)

```text
specs/001-corporate-website/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── routes.md
│   ├── enquiry-submission.md
│   └── content-release.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks (stale: regenerate)
```

### Source Code (repository root)

```text
Dockerfile                       # multi-stage: deps → build → runner (output: 'standalone')
docker-compose.yml               # app, db (postgres:17), mailpit
amplify.yml                      # Amplify build spec (pnpm, Node 22, next build)
next.config.ts                   # trailingSlash false, images.remotePatterns (media CDN), output standalone
drizzle.config.ts
package.json / pnpm-lock.yaml
.env.example
lighthouserc.json
playwright.config.ts
.github/workflows/
├── pr.yml                       # checks + Neon preview branch + e2e/a11y/lhci
├── release.yml                  # main: migrate → content:sync → Amplify start-job → smoke → live
├── neon-cleanup.yml             # delete preview branch on PR close
└── scheduled.yml                # resend notifications (10 min), purge attempts (daily), purge enquiries (monthly)
content/                         # authoring source this release (see contracts/content-release.md)
├── company.yaml, home.yaml, clients.yaml, media.yaml
├── service-categories.yaml, article-categories.yaml
├── services/*.md, projects/*.md, articles/*.md, pages/*.md
├── media/**                     # Git LFS
└── fixtures/                    # edge-case records for tests (never synced to production)
drizzle/                         # generated SQL migrations + 0000_roles.sql (roles, grants, views)
public/
├── ds/bundle.js                 # vendored design-system behaviours (unmodified)
├── fonts/                       # Jost 400/500 woff2
└── favicon.svg, og-default.jpg
src/
├── app/
│   ├── layout.tsx               # html lang en-GB, fonts, DS CSS, Header, Footer, skip link, Organization JSON-LD
│   ├── page.tsx                 # Home
│   ├── about/page.tsx
│   ├── services/page.tsx
│   ├── services/[slug]/page.tsx
│   ├── projects/page.tsx
│   ├── projects/category/[category]/page.tsx
│   ├── projects/[slug]/page.tsx
│   ├── blog/page.tsx
│   ├── blog/page/[n]/page.tsx
│   ├── blog/category/[category]/page.tsx (+ /page/[n])
│   ├── blog/[slug]/page.tsx
│   ├── contact/page.tsx         # dynamic; form + submitEnquiry action
│   ├── contact/actions.ts       # 'use server' submitEnquiry
│   ├── contact/thank-you/page.tsx
│   ├── privacy-policy/page.tsx
│   ├── local-media/[...path]/route.ts  # dev only: serves content/media/
│   ├── not-found.tsx
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── layout/                  # Header, ServicesMenu, MobileNav, Footer, Breadcrumbs, JsonLd
│   ├── home/                    # HeroSlider, IntroSplit, ServiceCards, WhyChoose, FeaturedProjects, Clients, QualitySafety
│   ├── services/                # CapabilityGroups, ProcessSteps, Faq
│   ├── projects/                # ProjectCard, CategoryFilter, Gallery, ProjectInfo
│   ├── blog/                    # ArticleCard, FeaturedArticle, CategoryNav, Pagination, Prose, PostNav
│   ├── contact/                 # EnquiryForm (client), ContactDetails, LocationCard
│   ├── shared/                  # SectionHeader, CtaBand, Media (next/image wrapper), EmptyState
│   └── enhance/                 # client: DsScript, HeroSliderEnhancer, MenuEnhancer
├── db/
│   ├── schema/                  # Drizzle tables per domain (enums, company, services, projects, media, articles, enquiries, releases) + index.ts
│   ├── client.ts                # driver by DATABASE_DRIVER; reader/writer connections
│   └── queries/                 # published* query functions per page type
├── lib/
│   ├── enquiry/                 # schema.ts (Zod, shared), handler.ts, spam.ts, rate-limit.ts, notify.ts
│   ├── content/                 # markdown.ts (restricted render), reading-time.ts
│   ├── seo/                     # metadata.ts, jsonld.ts
│   └── util/
└── styles/
    ├── design-system/           # tokens.css, bundle.css (minus @import), VERSION — unmodified
    ├── ds-extensions.css        # token-only: breakpoints, labels, errors, prose, crumbs, pagination, menus
    └── fonts.css                # @font-face Jost 400/500 (files in public/fonts/)
scripts/
├── db/migrate.ts
├── content/                     # validate.ts, sync.ts, schemas.ts (Zod for content files), media.ts
└── enquiries/                   # list.ts, set-status.ts, resend.ts, purge.ts
tests/
├── unit/
├── integration/                 # DB roles, content:sync (Compose Postgres)
├── e2e/
└── a11y/
docs/                            # operations, content guide, design-system proposals, launch acceptance
.github/pull_request_template.md
```

**Structure Decision**: Single repository, single Next.js application with no separate backend:
the only server logic is the `submitEnquiry` Server Action (`src/app/contact/actions.ts` →
`src/lib/enquiry/`). Build-time data access is in `src/db/queries/`. Operational code
(`scripts/content`, `scripts/enquiries`) runs in CI or on a developer machine and is not part of
the deployed bundle. One Dockerfile serves local development, CI and a container fallback;
Amplify builds from source for production.

## Phase 0 / Phase 1 outputs

- [research.md](research.md): R1–R15, including the content-release model for "no dashboard",
  Neon roles, the Docker/Amplify split and the design-system gap analysis (G1–G9).
- [data-model.md](data-model.md): Drizzle/Postgres tables, CHECK rules, enquiry state machine,
  content-file mapping.
- [contracts/routes.md](contracts/routes.md): every URL, rendering mode, metadata contract.
- [contracts/enquiry-submission.md](contracts/enquiry-submission.md): Server Action contract and
  exact error copy.
- [contracts/content-release.md](contracts/content-release.md): request → PR → sync → live,
  validation rules, rollback, enquiry scripts.
- [quickstart.md](quickstart.md): Docker setup, per-story validation, gates, release checks.
- Removed: `contracts/cms-publish-webhook.md` (Sanity no longer used).

## Dependencies on the company / external inputs

| Input | Needed by | Blocks |
|---|---|---|
| Original photographs from the company profile | `content/media/` | Launch (not development) |
| Written client name/logo approvals | `clients.yaml` | Clients section, client names on projects |
| Privacy Policy text (NDPA-compliant, naming Neon, AWS, Cloudflare) | `content/pages/privacy-policy.md` | Launch |
| Domain + DNS access | Amplify custom domain, SES DKIM/SPF/DMARC | Production email, launch |
| AWS account; SES production access request | Enquiry email | Production email (request early; can take days) |
| Neon project (eu-west-2) and API key for CI | Preview branches, production DB | CI preview, launch |
| Design-system additions (G1, G3 tokens) | `ds-extensions.css` | Mobile type scale, input borders |
| Approved launch articles (≥ 3 target) | `content/articles/` | Blog content (empty state otherwise) |

## Complexity Tracking

| Violation / deviation | Why needed | Simpler alternative rejected because |
|---|---|---|
| React/Next.js runtime on every page; plan JS budget raised from 10–30 KB to ≤ 175 KB (≤ 210 KB on `/contact`, Zod client validation), measured at implementation (Principle IV spirit) | Framework set by the project owner; Server Action progressive enhancement needs Next.js server | Fully static export drops server-side validation and no-JS form; another framework contradicts the owner's stack. Mitigated: SSG, Server Components by default, 3–4 small client components, Lighthouse CI enforces LCP/INP/CLS |
| Docker used for development/CI (and as a fallback image), not the production runtime | Amplify Hosting builds Next.js from source and does not run user containers | Running the container in production means replacing Amplify (App Runner/ECS) and rebuilding CDN, TLS and image optimisation. **Owner to confirm this reading of "docker container".** |
| Site-level `ds-extensions.css` and enhancer components beside the vendored design system (Principle II) | No breakpoints, visible labels, dropdown/mobile nav or slider pause in the design system (G1–G7); without them the site fails Principle III and FR-038 | Editing vendored files breaks updates; waiting for upstream blocks the build. Extensions use only existing tokens; new tokens go to the design system first |
| Project filter shows up to 5 pills (Tabs guideline: 2–4) | Brief requires All + 4 categories | Dropping "All" or merging categories contradicts the brief; only populated categories render |
| Visible form labels instead of placeholder-only labels | WCAG 2.2 AA (3.3.2, 1.3.1), Principle III | Placeholder-only fails accessibility |
| Content authored in Git and copied into Neon (two representations) | Constitution V interim rules need review, history and rollback without a dashboard; DB must hold the full model for the later dashboard | Editing the DB directly has no review or history; skipping the DB would force a full migration when the dashboard arrives |
| Solid buttons and selected pills use `brand-text` instead of `brand` (Principle II), found at implementation | White on `brand` is 4.24:1, failing WCAG AA 4.5:1 for 16px text (Principle III outranks); axe flagged it on every page | Keeping `brand` fails the accessibility gate; `brand-text` is already the system's solid-hover colour. Proposed upstream (docs/design-system-proposals.md P3) |
| PGlite dev dependency kept only for possible in-process tests; local DB is Docker Compose Postgres | `next build` renders pages in several worker processes, which an embedded single-process database cannot serve | — |

