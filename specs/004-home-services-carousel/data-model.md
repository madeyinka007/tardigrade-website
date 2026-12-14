# Data Model: Home Services Carousel and Seven-Service Catalogue

Changes relative to `specs/001-corporate-website/data-model.md`. Unlisted fields are unchanged.

## services

| Field | Change | Rule |
|---|---|---|
| `slug` | allowed set widened | exactly one of: `electrical-engineering`, `mechanical-engineering`, `hvac-solutions`, `cctv-and-surveillance`, `smart-home-automations`, `renewable-energy`, `maintenance-and-consultations` (DB CHECK `services_slug`; `content:validate` requires all seven to exist) |
| `title` | values change | as research.md R6; unique; HVAC Solutions → "HVAC"; Solar Energy Systems → "Renewable Energy" |
| `sort_order` | values change | 1–7 in the owner's order (R6); unique |
| `card_summary` | **new** | text; required by `content:validate`; 1–12 words and ≤ 48 characters; single sentence (no `. `/`! `/`? ` followed by text); shown on home cards only |
| `icon` | **new** | text; required by `content:validate`; one of `electrical`, `mechanical`, `hvac`, `cctv`, `smart-home`, `renewable`, `maintenance`; unique across services |
| `short_description` | unchanged | ≤ 220 chars (existing CHECK) |
| `capability_groups`, `full_description` | content for new services | drafted (R8); `faqs` and `process_steps` empty for new services |

Content front-matter only (not stored): `copyStatus: pending-signoff` (optional). Warns in
`content:validate`; error in `content:validate --strict`.

`v_published_services` is recreated to include `card_summary` and `icon`.

## service_categories

| slug | title | Change |
|---|---|---|
| `electrical` | Electrical | none |
| `mechanical` | Mechanical | none |
| `hvac` | HVAC | none |
| `cctv` | CCTV & Surveillance | new |
| `smart-home` | Smart Home | new |
| `renewable` | Renewable Energy | renamed in place from `solar` / Solar |
| `maintenance` | Maintenance | new |

Each service references exactly one category (existing unique `category_id`).

## enquiries.service_of_interest (enum `service_of_interest`)

Values after migration: `hvac-solutions`, `mechanical-engineering`, `electrical-engineering`,
`renewable-energy` (renamed from `solar-energy-systems`), `cctv-and-surveillance`,
`smart-home-automations`, `maintenance-and-consultations`, `general`, `other`. Stored rows keep
their meaning. The contact form lists the seven services in the owner's order, then General and
Other. `?service=` accepts the seven service slugs.

## articles.related_service

Allowed values follow the seven service slugs; the solar inverter article moves to
`renewable-energy`.

## home_settings

No schema change. Section copy is fixed in code per contract: label "Our Services", heading
"Comprehensive Engineering Solutions", lead unchanged from today.

## Migration `drizzle/0002_seven_services.sql` (order matters)

1. Enum rename and three `ADD VALUE`s.
2. `UPDATE services SET slug='renewable-energy', title='Renewable Energy' WHERE slug='solar-energy-systems'`;
   `UPDATE service_categories SET slug='renewable', title='Renewable Energy' WHERE slug='solar'`
   (`articles.related_service_id` and `project_categories` follow the renamed rows by foreign key).
3. Drop and add CHECK `services_slug`.
4. Add columns `card_summary`, `icon`; recreate `v_published_services`; re-grant `SELECT` to
   `tg_reader`.

## Drafted content (pending sign-off; research.md R8)

Every statement traces to the brief (`notes.md`) or to the owner's written instruction of 2026-12-14
naming the seven services (spec Clarifications, recorded in the brief).

| Service | Card summary (≤ 12 words, ≤ 48 chars) | Short description | Capabilities | Source |
|---|---|---|---|---|
| Electrical Engineering | Power, lighting, generators and UPS systems. | unchanged | unchanged | brief |
| Mechanical Engineering | Chilled water, pumps, piping and equipment. | unchanged | unchanged | brief |
| HVAC | Air conditioning and ventilation, end to end. | unchanged | unchanged | brief |
| CCTV & Surveillance | CCTV, security and public address systems. | Installation of CCTV and security systems for commercial, industrial and institutional facilities, delivered as part of our electrical engineering services. | CCTV systems · Security systems · Public address systems · Associated power and control cabling | brief Page 03 Electrical list ("CCTV systems", "Public address systems", "Underground power and control cable laying and termination"); Home Section 3 ("security systems") |
| Smart Home Automations | Automation linked to your electrical systems. | Smart home automation installation for residential and commercial properties, integrated with the building's electrical systems. | Automation installation · Integration with existing electrical systems | owner's instruction of 2026-12-14 (no brief source; company to supply detail) |
| Renewable Energy | Solar inverters, integration and connections. | Solar inverter installation with associated electrical integration and power distribution and connection works. | Solar inverter installation · Associated electrical integration · Power distribution and connection works | brief Page 03 §04; constitution I (no PV panels, batteries, solar farms or manufacturing) |
| Maintenance & Consultations | Consultation, repairs, maintenance and support. | Consultation, requirements assessment, repairs, maintenance and ongoing technical support for HVAC, mechanical and electrical systems. | Consultation and requirements assessment · Preventive maintenance and repairs · Testing, inspection and commissioning · Handover and ongoing technical support · After-sales support | brief Overview, Why Choose Tardigrade, Our Engineering Approach |

New service pages carry **no FAQs** and no process steps until the company supplies them; the
service template hides those sections (constitution I). Each page gets one overview paragraph
restating its short description and capabilities, with no further claims.
