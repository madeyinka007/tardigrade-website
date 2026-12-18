# Contract: Public Routes

Every public URL the site exposes, its rendering mode, data source and required metadata.
`S` = statically generated at `next build` from Neon (published rows only; `dynamicParams = false`);
`R` = rendered on request on Amplify SSR compute. Sources are tables in
[data-model.md](../data-model.md).

| Route | Mode | Source | Notes |
|---|---|---|---|
| `/` | S | home_settings, services, projects (featured_on_home), clients, company_info | Visually hidden `h1`; hero slides use `h2`; services overview is the band in [004 services-carousel](../../004-home-services-carousel/contracts/services-carousel.md); featured projects are the showcase in [005 projects-showcase](../../005-home-projects-showcase/contracts/projects-showcase.md); the clients section (four commitments and logo grid) is [006 clients-section](../../006-home-clients-approach/contracts/clients-section.md); testimonials follow it ([007 testimonials-section](../../007-home-testimonials/contracts/testimonials-section.md)), then the latest articles ([008 latest-articles-section](../../008-home-latest-articles/contracts/latest-articles-section.md)) |
| `/about` | S | company_info | `#standards` anchor on HSE & Quality section (US4-2) |
| `/services` | S | services (by `sort_order`) | Banner, the seven cards and the CTA only: [009 services-page](../../009-services-page-simplify/contracts/services-page.md) |
| `/services/{slug}` | S | services + projects via project_categories | `slug` ∈ the seven in [004 service-catalogue](../../004-home-services-carousel/contracts/service-catalogue.md); `/services/solar-energy-systems` 308 → `/services/renewable-energy`; layout (capabilities and projects beside the services sidebar): [010 service-detail-page](../../010-service-detail-layout/contracts/service-detail-page.md) |
| `/projects` | S | v_published_projects | Filter pills = links; "All" has `aria-current="page"` |
| `/projects/category/{categorySlug}` | S | projects by category | Generated only for categories with ≥ 1 published project; canonical points to itself. A valid category with no published projects → 307 to `/projects` (spec edge case "Empty filter result"); unknown slug → 404 |
| `/projects/{slug}` | S | projects + related | Sections omitted when empty |
| `/blog` | S | articles (page 1) | No featured article (removed 2026-12-17); empty state when 0 articles |
| `/blog/page/{n}` | S | articles | 9 per page; `n ≥ 2`; `/blog/page/1` → 308 `/blog` |
| `/blog/category/{categorySlug}` | S | articles by category | Only categories with ≥ 1 article; paginated as `/blog/category/{slug}/page/{n}` |
| `/blog/{slug}` | S | articles + prev/next + related | |
| `/contact` | R | company_info | `GET ?service={serviceSlug}` pre-selects; `?intent=quote` pre-fills Subject "Quote request" ([002 contact-prefill](../../002-header-nav-quote-cta/contracts/contact-prefill.md)); form posts to the `submitEnquiry` Server Action, see [enquiry-submission.md](enquiry-submission.md) |
| `/contact/thank-you` | S | — | `noindex` |
| `/privacy-policy` | S | pages | |
| (not found) | S | — | `app/not-found.tsx`, served with status 404 |
| `/sitemap.xml` | S | published rows | `app/sitemap.ts`; excludes `/contact/thank-you` |
| `/robots.txt` | S | — | `app/robots.ts`; allows all in production, disallows all on preview hosts; links sitemap |

Unpublished or missing slugs → 404 (US6-2). Trailing slashes: none (`trailingSlash: false`;
`/about/` → 308 `/about`). No `/admin`, `/api` or sign-in route exists (FR-028).

## Required head metadata (every HTML route)

- `<title>`: unique; pattern `{Page title} | Tardigrade Integrated Technology` (home: brand
  positioning line).
- `<meta name="description">`: unique, ≤ 160 chars.
- `<link rel="canonical">`: absolute URL on the production domain.
- Open Graph: `og:title`, `og:description`, `og:image` (1200×630 derived from featured image or a
  default), `og:url`, `og:type` (`article` on articles, else `website`).
- JSON-LD: `Organization` (all pages); `BreadcrumbList` (non-home); `Service` (service detail);
  `Article` (blog detail).
- `lang="en-GB"`.

## Global page chrome

- Header: superseded by [002 header-navigation](../../002-header-nav-quote-cta/contracts/header-navigation.md): wordmark → `/`; links Home, About Us, Services (button opening a menu of the seven
  service links + "All Services"), Projects, Blog, Contact; "Get Quote" button → `/contact?intent=quote`.
- Footer: overview, quick links (Contact, not Contact Us), service links, address, `tel:` links, `mailto:` link,
  Privacy Policy, © {current year} Tardigrade Integrated Technology Limited.
- Skip link "Skip to main content" as first focusable element.
