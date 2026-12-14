# Contract: Seven-Service Catalogue

Site-wide service list (spec FR-011–FR-016). Order everywhere: Electrical Engineering, Mechanical
Engineering, HVAC, CCTV & Surveillance, Smart Home Automations, Renewable Energy, Maintenance &
Consultations (slugs in data-model.md `services.slug`).

## Routes

| Route | Result |
|---|---|
| `/services/{slug}` for the seven slugs | 200, statically generated |
| `/services/solar-energy-systems` | 308 → `/services/renewable-energy` |
| `/services/{other}` | 404 (unchanged, `dynamicParams = false`) |
| `/projects/category/{cctv,smart-home,renewable,maintenance}` | existing empty-category redirect to `/projects` while no project uses them |
| `/projects/category/solar` | 308 → `/projects/category/renewable` |

## Places that list services (same names and order)

| Place | Source |
|---|---|
| Header Services menu and mobile menu | published services by `sort_order` |
| Services page grid | same |
| Footer "Our Services" | same |
| Home services carousel | same (contracts/services-carousel.md) |
| Contact form "Service of interest" | seven services, then General, Other |
| `/contact?service={slug}` pre-selection | seven slugs; unknown values ignored |
| Sitemap | seven service URLs, no `solar-energy-systems` |
| Project filters | populated categories only (unchanged rule) |

## Content validation (`pnpm content:validate`)

- Exactly the seven service files; each has `cardSummary` (1–12 words, one sentence), a unique
  `icon` from the fixed list, and a unique category.
- `copyStatus: pending-signoff` → warning; with `--strict` → error naming the file.
- Article `relatedService` must be one of the seven slugs.
