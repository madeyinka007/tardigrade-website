# Data Model: Tardigrade Corporate Website

**Feature**: `001-corporate-website` | **Date**: 2026-12-14 (rev. 2) | **Plan**: [plan.md](plan.md)

Tables live in **Neon Postgres**, defined with **Drizzle** (`src/db/schema.ts`), changed only by
committed migrations (`drizzle/`). Content tables are populated from files in `content/` by
`content:sync` (see [contracts/content-release.md](contracts/content-release.md)); `enquiries` and
`submission_attempts` are written only by the website runtime. Column names are snake_case in SQL,
camelCase in TypeScript.

Legend: **R** = NOT NULL / required in the content file; *opt* = nullable (the site omits the
section or field when empty, FR-031). All tables have `created_at`, `updated_at` (timestamptz) —
not repeated below.

Long-form text columns marked *md* hold **restricted Markdown** (headings h2–h4, paragraphs,
lists, links, images by media key with caption, blockquote-as-pull-quote, GFM tables). It is
rendered server-side and sanitised; raw HTML is rejected by the content validator.

---

## Publication status

`publication_status` enum: `draft` | `published`. Present on `services`, `projects`, `articles`,
`pages`. All site queries go through `published*` helpers that filter `status = 'published'`;
`tg_reader` is additionally limited to **views** (`v_published_projects`, `v_published_articles`,
…) so a missing filter cannot leak drafts.

---

## company_info (singleton, `id = 1` enforced by CHECK)

| Column | Type | Rules |
|---|---|---|
| name | text | **R** |
| short_description | text | **R**, ≤ 300 chars |
| description | text *md* | **R** |
| established_year | smallint | **R**, 1900–2100 |
| industry, core_expertise, operating_location, service_coverage | text | **R** |
| address_street, address_area, address_city, address_country | text | **R** |
| phones | text[] | **R**, 1–5, international format |
| email | text | **R**, valid email |
| enquiry_notify_email | text | **R**, defaults to `email` |
| technical_contact_name, technical_contact_role | text | *opt* |
| vision, mission | text | **R** |
| core_values | jsonb `{title, description}[]` | **R**, 1–8 (Zod-validated) |
| hse_commitments | jsonb `string[]` | **R** |
| map_url | text | *opt* |

Every page reads contact details from this row (FR-029).

## home_settings (singleton)

| Column | Type | Rules |
|---|---|---|
| hero_slides | jsonb, exactly 3 `{eyebrow?, headline, copy, mediaKey, primaryCta{label,href}, secondaryCta{label,href}}` | **R** |
| intro_heading / intro_body | text / text *md* | **R** |
| why_choose | jsonb `{title, description}[]`, 5 items | **R** |
| quality_heading / quality_body | text | **R** |
| final_cta_heading / final_cta_body | text | **R** |

---

## service_categories

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| title | text | **R**, unique: HVAC, Mechanical, Electrical, Solar |
| slug | text | **R**, unique: `hvac`, `mechanical`, `electrical`, `solar` |

## services

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| slug | text | **R**, unique, CHECK in (`hvac-solutions`, `mechanical-engineering`, `electrical-engineering`, `solar-energy-systems`) |
| category_id | FK → service_categories | **R**, unique (1:1) |
| title | text | **R**, unique |
| short_description | text | **R**, ≤ 220 |
| full_description | text *md* | **R** |
| featured_media_id | FK → media | **R** at launch (nullable column; enforced by `content:validate --strict` so development can proceed before photographs arrive) |
| capability_groups | jsonb `{heading?, items: string[]}[]` | **R**, ≥ 1 item |
| process_steps | jsonb `{title, description}[]` | *opt* (falls back to company-wide 5 steps) |
| faqs | jsonb `{question, answer}[]` | *opt* |
| sort_order | smallint | **R** |
| seo_title / seo_description | text | *opt*, ≤ 60 / ≤ 160 |
| status | publication_status | **R** |

Related projects are derived via `project_categories` (not stored).

---

## clients

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| slug | text | **R**, unique (content key) |
| name | text | **R** |
| logo_media_id | FK → media | *opt* |
| name_approved | boolean | **R**, default false |
| logo_approved | boolean | **R**, default false; CHECK `NOT logo_approved OR name_approved` |
| approval_note | text | *opt*, internal (who approved, when) |

Display (FR-032): name only if `name_approved`; logo only if `logo_approved`; Home "Our Clients"
hidden when no client has `name_approved`.

## projects

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| slug | text | **R**, unique |
| title | text | **R** |
| client_id | FK → clients | *opt*; shown only if client `name_approved` |
| facility_name | text | *opt* |
| location | text | **R** |
| project_type | text | *opt* |
| summary | text | **R**, ≤ 240 |
| overview, scope, execution | text *md* | *opt* |
| featured_media_id | FK → media | *opt* (neutral design-system placeholder if null) |
| completion_date | date | *opt*; CHECK `completion_date IS NULL OR completion_date_verified` |
| completion_date_verified | boolean | default false |
| featured_on_home | boolean | default false; ≤ 6 featured (validated at sync) |
| source_note | text | *opt*, internal provenance (constitution I) |
| seo_title / seo_description | text | *opt* |
| status | publication_status | **R** |

## project_categories (m:n, FR-013)

`project_id` FK, `category_id` FK, PK (project_id, category_id). Each project ≥ 1 row
(validated at sync).

## project_gallery

`project_id` FK, `media_id` FK, `position` smallint, `caption` text *opt*; PK
(project_id, position).

Related projects (FR-014): up to 3 published projects sharing ≥ 1 category, excluding self,
featured first, then newest `completion_date` / `created_at`.

---

## media

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| key | text | **R**, unique: `content/media/` relative path (stable reference used in content files) |
| storage_key | text | **R**: S3 object key `{sha256}.{ext}` |
| alt | text | **R** (empty string allowed only when `decorative = true`) |
| decorative | boolean | default false |
| caption | text | *opt* |
| width, height | integer | **R** (measured at sync; prevents CLS) |
| source | enum `company_profile` \| `licensed` \| `other_approved` | **R** |

---

## article_categories

`id`, `title` **R** unique, `slug` **R** unique. Seeded: HVAC and Climate Control, Mechanical
Engineering, Electrical Engineering, Solar and Energy Solutions, Building Systems and
Infrastructure, Engineering Maintenance, Company News and Updates. Navigation shows only
categories with ≥ 1 published article.

## articles

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| slug | text | **R**, unique |
| title | text | **R** |
| category_id | FK → article_categories | **R** |
| author_name, author_role | text | *opt* |
| excerpt | text | **R**, ≤ 200 |
| body | text *md* | **R** |
| featured_media_id | FK → media | **R** at launch (as services) |
| published_at | timestamptz | **R** when published |
| reading_time_minutes | smallint | **R**; computed at sync (~200 wpm) unless set in front-matter (FR-017) |
| featured | boolean | default false; newest featured = Blog hero |
| related_service_id | FK → services | *opt* (article CTA target) |
| approved_by | text | CHECK `status <> 'published' OR approved_by IS NOT NULL` (constitution I, FR-034) |
| seo_title / seo_description | text | *opt* |
| status | publication_status | **R** |

## article_related

`article_id` FK, `related_id` FK, `position` (≤ 3); fallback at query time: same category, newest.
Previous/next: by `published_at` over published articles.

## pages (legal / simple)

`slug` **R** unique (e.g. `privacy-policy`), `title` **R**, `body` *md* **R**, `last_updated` date
**R**, `status`.

---

## enquiries (personal data; never read by the website)

| Column | Type | Rules |
|---|---|---|
| id | uuid PK (`gen_random_uuid()`) | |
| form_token | uuid | **R**, unique (duplicate-submission guard, research.md R6) |
| full_name | text | **R**, 2–100 |
| organisation | text | *opt*, ≤ 150 |
| email | text | **R**, ≤ 254, valid |
| phone | text | **R**, 7–20 of `[0-9 +()-]` |
| service_of_interest | enum `hvac-solutions` \| `mechanical-engineering` \| `electrical-engineering` \| `solar-energy-systems` \| `general` \| `other` | **R** |
| project_location | text | *opt*, ≤ 150 |
| subject | text | *opt*, ≤ 150 |
| message | text | **R**, 10–5000 |
| consent_given | boolean | **R**, CHECK = true |
| consent_at | timestamptz | **R**, server-set |
| submitted_at | timestamptz | **R**, server-set |
| status | enum `new` \| `in_progress` \| `closed` | **R**, default `new` |
| spam_check | enum `passed` \| `unverified` | **R** |
| notification_sent | boolean | default false |
| notification_attempts | smallint | default 0 |
| internal_notes | text | *opt* |

Access (R3): `tg_enquiry_writer` may `INSERT`, `SELECT (id)` (for `RETURNING`), and
`UPDATE (notification_sent, notification_attempts)`; `tg_reader` has no privileges. Deleted 24
months after `submitted_at` by the scheduled purge. The enquiry dashboard (listing, status changes)
is deferred; until then status changes are made by the website team with the
`enquiries:set-status` script (migrator credentials), and each change is logged.

### Enquiry state transitions

```text
          (submit)
             │
             ▼
           new ──────────► closed
             │               ▲  │
             ▼               │  │ (reopen)
        in_progress ─────────┘  │
             ▲──────────────────┘
```

## submission_attempts (rate limiting, R6)

`id` bigserial, `ip_hash` text **R** (salted SHA-256), `attempted_at` timestamptz **R**; index
(`ip_hash`, `attempted_at`). Rows older than 24 h deleted daily.

## content_releases (FR-029a traceability)

| Column | Type | Rules |
|---|---|---|
| id | serial PK | |
| git_sha | text | **R**, unique |
| author | text | **R** (commit author / merger) |
| pr_number | integer | *opt* |
| started_at / finished_at | timestamptz | |
| status | enum `syncing` \| `synced` \| `live` \| `failed` \| `rolled_back` | **R** |
| summary | jsonb | counts of inserted / updated / deleted rows per table |

---

## Relationships summary

```text
service_categories 1 ── 1 services
service_categories * ── * projects      (project_categories)
clients            1 ── * projects
article_categories 1 ── * articles
articles           * ── * articles      (article_related)
articles           * ── 0..1 services   (related_service_id)
media              1 ── * services/projects/articles/clients/project_gallery
company_info, home_settings: singletons
enquiries, submission_attempts: standalone, never joined to content
content_releases: audit of content:sync runs
```

## Content files → tables

| File(s) in `content/` | Table(s) | Key |
|---|---|---|
| `company.yaml` | company_info | singleton |
| `home.yaml` | home_settings | singleton |
| `service-categories.yaml`, `article-categories.yaml` | *_categories | slug |
| `services/{slug}.md` | services | slug |
| `clients.yaml` | clients | slug |
| `projects/{slug}.md` | projects, project_categories, project_gallery | slug |
| `articles/{slug}.md` | articles, article_related | slug |
| `pages/{slug}.md` | pages | slug |
| `media/**` + `media.yaml` (alt, caption, source per file) | media | key |

A file removed from `content/` deletes its row on the next sync (after FK checks); setting
`status: draft` keeps the row but hides it.
