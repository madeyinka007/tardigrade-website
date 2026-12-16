# Data Model: Service Detail Page Layout

No schema, migration or content change. The page reads existing data only.

## Service (existing, `services` table via `getService(slug)` and `listServices()`)

| Field | Use |
|---|---|
| `slug` | Page URL, sidebar link `/services/{slug}`, current-item match, enquiry link `/contact?service={slug}` |
| `title` | Banner, sidebar item text, projects heading "{title} Projects", contact box line, CTA heading |
| `shortDescription` | Banner lead (unchanged) |
| `image` | Banner image (unchanged) |
| `capabilityGroups` | Main column capabilities (`heading` optional, `items` 1+) |
| `order` | Sidebar order (same as the services page) |
| `status` | Only `published` services appear in the sidebar and have pages |
| `fullDescription`, `processSteps`, `faqs` | Kept in the schema and content; **no longer rendered** |

## Project (existing, via `getService(slug).projects`)

Published projects in the service's category, rendered with the existing project card. Empty list →
projects block omitted.

## Company (existing, `getCompanyInfo()`)

| Field | Use |
|---|---|
| `phones` | Contact box `tel:` links (same values as the footer) |
| `email` | Contact box `mailto:` link |
