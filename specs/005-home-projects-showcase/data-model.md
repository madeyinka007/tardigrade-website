# Data Model: Home Projects Showcase

No database, migration or content-file change. The section reads existing data
(`specs/001-corporate-website/data-model.md`).

## Featured project (read model)

| Field | Source | Rule |
|---|---|---|
| `slug` | `projects.slug` | link target `/projects/{slug}` |
| `title` | `projects.title` | caption line 1; part of the link's accessible name |
| `location` | `projects.location` | caption line 2; part of the accessible name |
| `clientName` | `clients.name` | shown only when `clients.name_approved` (unchanged rule); not shown on tiles |
| `categories` | `project_categories` → `service_categories.slug` | `data-categories` on the tile; ordered by the services' `sort_order` |
| `image` | `projects.featured_media_id` → `media` | photo, or the neutral placeholder when absent |

Selection (unchanged): published, `featured_on_home = true`, at most 6, newest first.

## Project filter (derived)

| Field | Rule |
|---|---|
| `slug` | `all`, or a `service_categories.slug` used by at least one featured project |
| `label` | "All", or `service_categories.title` |
| `href` | `/projects` for All; `/projects/category/{slug}` otherwise (no-JS target) |
| order | All first, then the services' display order (`services.sort_order`) |

Current values: All (6), Electrical (1), Mechanical (1), HVAC (5).
