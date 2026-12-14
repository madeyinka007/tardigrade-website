<!--
SYNC IMPACT REPORT
- Version change: 1.0.0 → 1.1.0
- Modified principles:
  V. Structured, Editable Content: the "administrators update content without a developer" rule is
     now phased. Self-service editing is deferred to a later release; interim rules added for
     website-team updates (written instruction, reviewed and reversible releases, one-working-day
     turnaround, no public editing surface, dashboard-ready content model). Rationale extended.
- Added sections: none
- Removed sections: none
- Bump rationale: MINOR. No principle is removed or redefined (structured, editable content still
  governs); one rule is phased with materially expanded interim guidance. Plans compliant with
  1.0.0 remain compliant.
- Templates: dependent templates and commands read this file at runtime; none modified by this
  amendment (per command scope).
- Specs/plans affected: specs/001-corporate-website/spec.md already reflects the deferral (revised
  2026-12-14); its plan.md and tasks.md predate the new stack and must be regenerated.
- Deferred TODOs:
  - TODO(TECH_STACK): stack stated by the project owner in spec 001 (Docker, Next.js, Neon +
    Drizzle, GitHub CI/CD, AWS Amplify); still to be checked against Principles IV and V in
    /speckit-plan.
  - TODO(LOGO): design system records that no Tardigrade logo exists yet; wordmark fallback applies
    until an approved mark is supplied.
  - TODO(CLIENT_LOGO_APPROVALS): written authorisation status for each listed client name/logo
    is unknown.
  - TODO(PRIVACY_POLICY): Privacy Policy content is required by the enquiry form and footer but has
    not been supplied.
  - TODO(SELF_SERVICE_RELEASE): release in which administrator self-service editing ships is not
    yet scheduled.
-->

# Tardigrade Integrated Technology Limited Website Constitution

## Core Principles

### I. Verified Content Only (NON-NEGOTIABLE)

The company profile and the approved website brief (`notes.md`) are the only sources of business
facts. Every published statement about the company MUST trace back to one of them or to written
confirmation from the company.

- The site MUST NOT publish invented clients, projects, certifications, awards, partnerships,
  memberships, statistics, budgets, dates, durations, warranties, employee counts or performance
  figures.
- Client names and logos MUST appear only where use is authorised; unconfirmed items stay
  unpublished.
- Solar capabilities are limited to inverter installation, associated electrical integration and
  power distribution/connection works. No other solar capability may be implied.
- Templates (project detail, service detail, blog) MUST hide sections whose verified data is
  absent instead of filling them with placeholder or generated claims.
- Suggested blog topics are editorial direction, not existing publications, and MUST NOT be shown
  as published articles until written and approved.
- Sample copy, numbers ("15+", "89k"), prices and imagery themes inside the design system are
  illustrative and MUST NOT be carried into production content.

Rationale: the site's purpose is credibility with corporate, industrial and institutional buyers;
one fabricated claim undermines all the true ones and creates legal exposure.

### II. Design System as the Single Visual Source

The Tardigrade design system (https://claude.ai/artifact/VMTqp8wZAobGr5hT6u89zK) is the sole
source of visual styling.

- Colours, type, spacing, radii, shadows and motion MUST come from its tokens (`tokens.css`);
  hard-coded values that duplicate or deviate from a token are not allowed.
- UI MUST be composed from its `tg-` components and `bundle.js` behaviours where an equivalent
  exists. A new component is allowed only when none fits, and MUST be built from the same tokens
  and documented as a proposed addition to the design system.
- Its usage rules are binding, including: `brand` red is the only accent and marks the single
  primary action per view; Jost at weights 400/500 only, no italics; pill-shaped interactive
  elements; one notch per card; flat surfaces with `shadow-lift` as the only shadow; `brand-text`
  for small red text; no emoji; no AI-style gradients.
- No second design system, UI kit or theme library may be introduced.
- Where the design system's sample voice or imagery conflicts with the website brief (e.g.
  residential/architectural photography, renovation glyphs), the brief governs content and the
  design system governs form.

Rationale: a single source keeps the nine page types visually consistent and keeps future design
changes to one place.

### III. Accessible by Default

Every page MUST meet WCAG 2.2 Level AA.

- Text contrast MUST be at least 4.5:1 (3:1 for 24px+ text, icons, control borders and focus
  rings); white text on `brand` is restricted to 16px medium or larger.
- All functionality MUST be keyboard operable with a visible focus ring (2px `brand`, 3px offset).
- Semantic landmarks, one `h1` per page and an unbroken heading hierarchy are required.
- Every meaningful image MUST have descriptive alt text; decorative images use empty alt.
- Form fields MUST have programmatic labels; errors MUST be announced, describe the fix, and not
  rely on colour alone.
- The hero slider MUST expose pause control, visible indicators and previous/next buttons, support
  swipe, autoplay at no faster than 6s per slide, pause on hover/focus, and disable autoplay under
  `prefers-reduced-motion`. All motion MUST respect that preference.

Rationale: procurement and institutional audiences include assistive-technology users, and
accessible markup is also what search engines read.

### IV. Performance and Progressive Enhancement

Pages MUST be fast on mid-range mobile devices and Nigerian mobile networks.

- Core Web Vitals at the 75th percentile on mobile MUST be: LCP ≤ 2.5s, INP ≤ 200ms,
  CLS ≤ 0.1.
- Images MUST be served in modern formats with responsive sizes and explicit dimensions;
  below-the-fold images MUST lazy-load; the hero's first slide MUST NOT.
- Core content and navigation MUST render as HTML without client-side JavaScript; JavaScript is
  limited to enhancements (slider, filters, menu, form feedback) and MUST NOT block reading.
- New third-party scripts (analytics, maps, chat, fonts beyond Jost) require a stated purpose and a
  measured performance cost before adoption; maps MUST load on interaction or as a static image
  first.

Rationale: slow pages lose enquiries; much of the audience browses on mobile data.

### V. Structured, Editable Content

Content MUST live in structured data, not in page layouts.

- Company Information, Services, Projects, Blog Articles and Contact Enquiries MUST be modelled as
  the entities and fields defined in the brief (section 7).
- Service, project and blog detail pages MUST each be a single reusable template driven by that
  data; adding a project, service or article MUST NOT require layout code changes.
- Projects and articles MUST carry a publication status so unverified records can exist
  unpublished.
- Company contact details (address, phones, email) MUST be defined once and reused everywhere.
- Project filters MUST show only categories that have at least one published project.
- Self-service editing by company administrators (content, photographs, contact information and
  enquiry status) is deferred to a later release. Until it ships:
  - content changes MUST be made by the website team only on the company's written instruction
    and MUST reach the live site only through the reviewed release process;
  - every release MUST be traceable (what changed, when, by whom) and reversible to the previous
    version;
  - approved content changes MUST be live within one working day of the company's request;
  - no content-editing or enquiry-viewing interface may be exposed on the public site;
  - the content model MUST allow a self-service editing interface to be added later without
    remodelling content or changing page layouts.
- From the release that ships self-service editing, company administrators MUST be able to update
  content, photographs and contact information without a developer.

Rationale: the portfolio and blog are expected to grow; editors must keep them accurate without
redeploying layouts. Self-service editing is phased so the public site can launch first, but the
interim process must be just as accountable and the content model must not block the later
dashboard.

### VI. Search Visibility by Construction

Every page MUST ship with search fundamentals built in, not added later.

- Unique `<title>` and meta description, canonical URL, Open Graph metadata and descriptive,
  stable slugs (e.g. `/services/hvac-solutions`) on every page.
- XML sitemap and `robots.txt` generated from published content only.
- Breadcrumbs on all non-home pages, with matching BreadcrumbList structured data; Organization,
  Service and Article structured data where applicable.
- Services and projects MUST interlink (service → relevant projects, project → service and
  related projects).
- Keywords MUST read naturally; keyword stuffing is not allowed.

Rationale: discoverability for engineering services in Nigeria is a primary business objective.

### VII. Purposeful Conversion and Enquiry Integrity

The site exists to generate qualified business enquiries, and it MUST handle them responsibly.

- Each page MUST offer a clear, relevant route to contact, using the brief's CTA set without
  repeating the same CTA in every section; one solid primary CTA per view.
- Telephone numbers and email MUST be clickable `tel:`/`mailto:` links.
- The enquiry form MUST validate on both client and server, give clear success and error
  feedback, preserve user input on error, and include spam protection that does not rely on an
  inaccessible CAPTCHA.
- Enquiry submissions MUST require explicit Privacy Policy consent, be stored or delivered
  reliably with a status field, collect only the fields defined in the brief, and be handled in
  line with the Nigeria Data Protection Act 2023.
- No unsupported social media profiles or unverified contact details may be published.

Rationale: an enquiry lost to a broken form or mishandled personal data costs both revenue and
trust.

## Brand, Content and Design Constraints

- **Voice:** corporate, professional, technically informed. No generic marketing phrases,
  excessive superlatives, casual tone or unsupported leadership claims. British English spelling
  ("organisation", "optimisation") as used in the brief.
- **Positioning:** every page reinforces "reliable engineering solutions through technical
  expertise, quality-driven execution, safety, and professional project delivery".
- **Information architecture:** exactly nine page types (Home, About Us, Services, Service Detail,
  Projects Listing, Project Detail, Blog, Blog Detail, Contact Us), plus required legal pages
  (Privacy Policy). Header and footer are identical in structure across all pages; Services exposes
  its four categories via dropdown.
- **Photography:** authentic engineering imagery (HVAC plant, chillers, electrical panels,
  mechanical rooms, inverter installs, technicians on site), preferring company-profile originals.
  Residential construction or generic office stock MUST NOT stand in for engineering work.
- **Logo:** until an approved logo is supplied, use the design system's lowercase Jost 500
  wordmark; no borrowed or improvised marks.
- **Responsive:** layouts MUST work from 320px mobile to large desktop, with mobile users having
  the same access to information and conversion routes as desktop users.

## Development Workflow and Quality Gates

- Work follows the Spec Kit flow: specify → clarify → plan → tasks → implement. Each plan MUST
  include a Constitution Check against Principles I–VII; any deviation MUST be recorded with
  justification in the plan's complexity tracking.
- A change is not complete until it passes these gates:
  1. **Content gate:** new or changed factual content is traced to the company profile, the brief
     or written company confirmation (Principle I).
  2. **Design gate:** no off-token values; components match the design system (Principle II).
  3. **Accessibility gate:** automated audit (e.g. axe) reports zero serious/critical issues, plus
     a keyboard-only pass on changed interactions (Principle III).
  4. **Performance gate:** lab measurement on a throttled mobile profile meets Principle IV budgets
     for changed pages.
  5. **SEO gate:** metadata, canonical, structured data and sitemap inclusion verified
     (Principle VI).
  6. **Form gate:** enquiry form tested for valid submission, each validation error, network
     failure and spam rejection (Principle VII).
- Acceptance is measured against section 11 of the brief; all its criteria MUST be met before
  launch.
- Secrets (form endpoints, API keys) MUST be kept out of source control.

## Governance

This constitution supersedes other project practices and conventions. Where a specification,
plan or task conflicts with it, the constitution wins until it is amended.

- **Amendments:** proposed via `/speckit-constitution` with a written rationale, reviewed and
  approved by the project owner, and accompanied by a note of any specs, plans or tasks that must
  be updated as a result.
- **Versioning:** semantic versioning. MAJOR for removing or redefining a principle; MINOR for a
  new principle or section or materially expanded guidance; PATCH for clarifications and wording.
- **Compliance review:** every plan's Constitution Check and every review of a change MUST verify
  the quality gates above. `/speckit-analyze` findings that contradict a principle are treated as
  blocking.
- **Runtime guidance:** the design system README governs visual detail; `notes.md` governs page
  content and structure; this document governs how both are applied.

**Version**: 1.1.0 | **Ratified**: 2026-12-14 | **Last Amended**: 2026-12-14
