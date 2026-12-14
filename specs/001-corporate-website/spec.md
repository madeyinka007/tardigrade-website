# Feature Specification: Tardigrade Corporate Website

**Feature Branch**: `001-corporate-website`

**Created**: 2026-12-14

**Status**: Draft (revised 2026-12-14)

**Input**: User description: "Corporate website for Tardigrade Integrated Technology Limited as described in notes.md, styled with the Tardigrade design system at https://claude.ai/artifact/VMTqp8wZAobGr5hT6u89zK."

**Revision 2026-12-14**: User input: "use the following tech stack: docker container, nextjs for
frontend, neon db for database and drizzle as ORM, CI/CD with github and amplify for deployment.
No Admin dashboard yet". Effect on this spec: the administrator editing and enquiry-management
interface is deferred to a later release (User Story 6, FR-025 to FR-029, SC-008 and Key Entities
revised; see Assumptions → Delivery constraints for the stated stack, which governs planning).

**Source documents**: `notes.md` (the website brief; page-level copy, section order and content
rules are defined there and are not repeated in full here) and the Tardigrade design system
(visual styling). Governing rules: `.specify/memory/constitution.md` v1.0.0.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand the company and send a project enquiry (Priority: P1)

A facility manager or procurement officer arrives on the home page, understands within seconds
that Tardigrade is a Nigerian engineering contractor for HVAC, mechanical, electrical and solar
inverter work, and sends a project enquiry or calls the company.

**Why this priority**: Generating qualified enquiries is the website's primary business objective.
A home page, a contact page and consistent header/footer alone already deliver this value.

**Independent Test**: Load the home page on mobile and desktop, follow any "Discuss Your Project"
CTA to the contact page, submit a valid enquiry, and confirm the company receives it; tap each
phone number and the email address and confirm they open the dialler / mail client.

**Acceptance Scenarios**:

1. **Given** a first-time visitor on the home page, **When** the page loads, **Then** they see the
   hero slider's first slide (HVAC & Comfort) with headline, supporting copy and primary and
   secondary CTAs, followed by the company introduction, four service categories, the "Why Choose
   Tardigrade" strengths, featured projects, clients, quality & safety section and final CTA, in
   the order set by the brief.
2. **Given** the hero slider, **When** the visitor uses previous/next controls, slide indicators,
   keyboard or swipe, **Then** the slider moves to the chosen slide; autoplay advances no faster
   than every 6 seconds, pauses on hover or focus, can be paused by the visitor, and is off when
   the visitor's device requests reduced motion.
3. **Given** the contact page, **When** the visitor submits the form with all required fields
   (Full Name, Email, Phone, Service of Interest, Message, Privacy consent) valid, **Then** they
   see a clear success confirmation and the enquiry is recorded with a submission date and status
   "New" and the company is notified.
4. **Given** the contact form, **When** a required field is missing or the email/phone format is
   invalid, **Then** the form does not submit, each problem is identified next to its field in
   text, focus moves to the first error, and everything already typed is preserved.
5. **Given** any page, **When** the visitor looks at the header and footer, **Then** they find the
   same logo/wordmark, navigation (Home, About Us, Services with a dropdown of the four services,
   Projects, Blog, Contact Us), a prominent Contact Us CTA, and in the footer the company overview,
   quick links, service links, address, three phone numbers, email, Privacy Policy link and
   copyright.

---

### User Story 2 - Assess technical capability for a specific discipline (Priority: P1)

A consultant or project manager needs to know whether Tardigrade handles a particular system (for
example VRF installation, chilled water pipework, HV/LV panels or solar inverters). They open the
Services overview, then the relevant service detail page, and review its capabilities, approach,
related projects and FAQs before enquiring about that service.

**Why this priority**: Buyers shortlist contractors by verified capability; detailed service pages
are the main evidence of expertise and the strongest search entry points.

**Independent Test**: From the header Services dropdown open each of the four service pages via
their own URLs, confirm every capability listed in the brief appears, and follow the page's
enquiry CTA to a contact form with that service pre-selected.

**Acceptance Scenarios**:

1. **Given** the Services page, **When** it loads, **Then** it shows the introduction, the four
   service categories with descriptions and key capabilities, the five-step engineering approach
   (Consultation → Planning & Design → Preparation & Installation → Testing & Commissioning →
   Handover & Support) and a "Request a Consultation" CTA.
2. **Given** a service detail page (e.g. `/services/hvac-solutions`), **When** it loads, **Then** it
   shows breadcrumb, title, description, image, overview, grouped technical capabilities,
   approach, relevant projects (each linking to its project page), strengths, FAQs and an
   enquiry CTA headed "Let's Discuss Your [Service Name] Requirements."
3. **Given** a service with no published related projects, **When** its detail page loads,
   **Then** the Relevant Projects section is not shown and no placeholder appears.
4. **Given** the Solar Energy Systems page, **When** it loads, **Then** it describes only solar
   inverter installation, associated electrical integration and power distribution/connection
   works.

---

### User Story 3 - Verify experience through the project portfolio (Priority: P2)

A prospective client wants evidence of comparable work. They browse the Projects page, filter by
service category, and open individual projects to see client, location, scope, execution and
photographs.

**Why this priority**: Documented projects with recognised clients are the strongest trust signal
for corporate and institutional buyers.

**Independent Test**: Open the Projects page, apply each filter, open a project, confirm its
details and gallery, and follow a related project link.

**Acceptance Scenarios**:

1. **Given** the Projects page, **When** it loads, **Then** every published project appears as a
   card with cover image, project name, client/facility (where approved), location, service
   category, short description and a "View Project" link.
2. **Given** the category filter, **When** the visitor selects "HVAC", **Then** only HVAC projects
   are shown; "All Projects" restores the full list; categories with no published projects are not
   offered as filters.
3. **Given** a project detail page, **When** it loads, **Then** it shows title, client, location,
   category, featured image and those of overview, scope, engineering execution, gallery, project
   information, related projects and the "Have a Similar Engineering Requirement?" CTA for which
   verified information exists; sections without information are omitted entirely.
4. **Given** a project with no verified completion date, **When** its information panel is shown,
   **Then** no completion date field appears.

---

### User Story 4 - Build trust in the organisation (Priority: P3)

A decision-maker checking the company's standing reads the About Us page: background since 2015,
company-at-a-glance facts, vision, mission, six core values and HSE & Quality commitments.

**Why this priority**: Supports the decision after capability is established; less often the
first page visited.

**Independent Test**: Open About Us and check every section against the brief's text and the
company profile, with no undocumented statistics.

**Acceptance Scenarios**:

1. **Given** the About Us page, **When** it loads, **Then** it shows the introduction with image,
   "Who We Are", Company at a Glance (Established 2015; Engineering and Technical Contracting;
   HVAC, Mechanical, Electrical and Solar Systems; Lagos, Nigeria; Nigeria and project-dependent
   international engagements), Vision, Mission, the six core values, the six HSE & Quality
   commitments, and the "Let's Build Something That Works." CTA.
2. **Given** the "Learn About Our Standards" CTA on the home page, **When** clicked, **Then** the
   visitor lands on the HSE & Quality section of About Us.

---

### User Story 5 - Read engineering insights (Priority: P3)

A facility manager researching a topic (for example preventive HVAC maintenance) finds a
Tardigrade article, reads it comfortably on a phone, and moves on to the related service or the
contact page.

**Why this priority**: Supports search visibility and expertise over time, but delivers value only
once articles are written and approved.

**Independent Test**: Open the Blog, filter by a category, open an article, use previous/next and
related article links, and follow the article's CTA to a service or contact page.

**Acceptance Scenarios**:

1. **Given** the Blog page, **When** it loads, **Then** it shows the introduction, a featured
   article (image, category, title, introduction, date, "Read Article"), category navigation for
   categories that have published articles, and article cards (image, category, title, excerpt,
   date, reading time where available, "Read More").
2. **Given** more published articles than fit one listing page, **When** the visitor reaches the
   end of the list, **Then** they can load or page to further articles.
3. **Given** an article page, **When** it loads, **Then** it shows category, title, introduction,
   date, author (where available), reading time and featured image, and renders headings, lists,
   captioned images, pull quotes, tables and internal links; it ends with previous/next links
   where they exist, related articles and a CTA.

---

### User Story 6 - Keep content current and receive enquiries without an admin dashboard (Priority: P2)

The company needs a new project published, an approved article added or a phone number corrected.
In this release there is no administrator dashboard: the company sends the approved change to the
website team, who update the structured content and release it through the normal publishing
process. Enquiries reach the company by email and are kept on record with a status.

**Why this priority**: The portfolio and blog must grow and contact details must stay accurate.
Self-service editing is deferred, so a dependable, low-effort update path through the website
team is what keeps the site current until a dashboard is built.

**Independent Test**: Add a project as unpublished content, release it, and confirm it is not
visible publicly; mark it published, release again, and confirm it appears in the listing, its
filter category and the related service page with no page-layout change. Change a phone number in
one place and confirm it updates everywhere. Submit an enquiry and confirm the company email
arrives and the stored record has status "New".

**Acceptance Scenarios**:

1. **Given** an approved change to a project, service, article or the company information, **When**
   the website team updates the structured content and releases it, **Then** the change appears on
   every page that uses it without any change to page layouts.
2. **Given** a project or article in unpublished status, **When** a visitor browses the site,
   **Then** it does not appear in listings, filters, related items, search-engine sitemaps or by
   direct URL.
3. **Given** a submitted enquiry, **When** it is accepted, **Then** the company receives an email
   containing all submitted fields, and the stored record holds those fields, the submission date
   and time, and status "New".
4. **Given** any visitor, **When** they browse the site, **Then** there is no editing area or sign-in
   page, and no stored enquiry or unpublished content can be reached.

---

### Edge Cases

- **Missing verified information**: any project, service or article field without verified data is
  omitted, never filled with placeholder or invented text (constitution Principle I).
- **Client logos not yet authorised**: the client is shown by name only if the name is authorised,
  or omitted entirely; the Clients section is hidden if no client is authorised.
- **No published articles**: the Blog page shows its introduction and a short message with a route
  to services and contact instead of an empty grid; no suggested topic is shown as an article.
- **Empty filter result** (e.g. category becomes empty after unpublishing): that filter disappears;
  a stale link to it shows all projects.
- **Unknown URL**: a not-found page with navigation, links to Home, Services and Contact Us.
- **Form submission fails** (network or server error): the visitor sees an error message with the
  phone numbers and email as alternatives, and their input is kept for retry.
- **Duplicate or spam submissions**: double-clicking submit creates one enquiry; automated spam is
  rejected without an inaccessible challenge.
- **Very long content** (long project names, long client names, many gallery images): layouts wrap
  and paginate without overlapping or breaking on 320px screens.
- **Images fail to load or are absent**: layout holds, alt text is available, and a project without
  a cover image uses a neutral design-system placeholder rather than unrelated stock.
- **JavaScript unavailable**: all content, navigation, every slide's text and CTAs, and the contact
  details remain reachable; the form still submits.
- **Urgent content correction** (e.g. a wrong phone number): with no dashboard, the change goes
  through the website team; it MUST be live within one working day of the company's request
  (see SC-008).
- **Notification email fails** after an enquiry is stored: the enquiry is not lost; it stays on
  record as "New" so the website team can forward it.
- **Arrival with a service pre-selected**: a contact link from a service page pre-fills Service of
  Interest; an unrecognised value falls back to no selection.

## Requirements *(mandatory)*

### Functional Requirements

**Site structure and global elements**

- **FR-001**: The site MUST provide nine page types: Home, About Us, Services, Service Detail
  (one per service), Projects Listing, Project Detail (one per published project), Blog, Blog
  Detail (one per published article) and Contact Us, plus a Privacy Policy page and a not-found
  page.
- **FR-002**: Every page MUST share the same header (logo/wordmark, primary navigation, Services
  dropdown listing the four services, prominent Contact Us CTA, mobile menu) and the same footer
  (company overview, quick links, service links, address, phone numbers, email, Privacy Policy,
  copyright).
- **FR-003**: Service detail pages MUST use the addresses `/services/hvac-solutions`,
  `/services/mechanical-engineering`, `/services/electrical-engineering` and
  `/services/solar-energy-systems`; project and article pages MUST use stable, descriptive
  addresses derived from their titles.
- **FR-004**: All non-home pages MUST display breadcrumb navigation.
- **FR-005**: The site MUST NOT link to any social media profile unless the company supplies and
  verifies it.

**Page content**

- **FR-006**: Each page MUST present the sections, headings, copy and CTAs specified for it in the
  brief (`notes.md` section 4), in the specified order, subject to FR-030 to FR-034.
- **FR-007**: The home hero MUST be a three-slide slider with the brief's distinct headline, copy,
  image direction, primary CTA and secondary CTA per slide; visible indicators; previous/next
  controls; keyboard and swipe navigation; a visitor pause control; autoplay no faster than one
  slide per 6 seconds that pauses on hover/focus and is disabled under reduced-motion
  preferences.
- **FR-008**: Home MUST present the four service categories, each with description, image and a
  "Learn More" link to its service detail page.
- **FR-009**: Home MUST show the projects flagged as featured in the content, each linking to its
  project detail page.
- **FR-010**: Services and each service detail page MUST list every capability the brief documents
  for that service, grouped for scanning.
- **FR-011**: Each service detail page MUST show the published projects tagged with that service
  and service-specific FAQs.
- **FR-012**: The Projects page MUST let visitors filter by service category (All, HVAC,
  Mechanical, Electrical, Solar), offering only categories that contain published projects.
- **FR-013**: A project MAY belong to more than one service category (e.g. the Mandilas electrical
  and mechanical engagements) and MUST then appear under each.
- **FR-014**: Project detail pages MUST show related projects from the same or related category.
- **FR-015**: The Blog MUST support a featured article, category browsing, article cards and
  pagination or load-more.
- **FR-016**: Article pages MUST support headings, paragraphs, ordered/unordered lists, captioned
  images, pull quotes, tables and internal links, plus previous/next and related articles.
- **FR-017**: Reading time MUST be shown for each article, calculated from its length when not set
  manually.

**Contact and enquiries**

- **FR-018**: Contact details (company name, office address, three telephone numbers, email,
  technical contact Adebayo Abisola – Technical/Project Manager) MUST be shown exactly as in the
  brief; phone numbers and email MUST be actionable links.
- **FR-019**: The enquiry form MUST collect Full Name, Company/Organisation, Email, Phone, Service of
  Interest, Project Location, Subject, Message and Privacy Policy consent; Full Name, Email, Phone,
  Service of Interest, Message and consent are required.
- **FR-020**: Service of Interest MUST offer HVAC Solutions, Mechanical Engineering, Electrical
  Engineering, Solar Energy Systems, General Engineering Enquiry and Other.
- **FR-021**: The form MUST validate before and after submission, show field-level error messages
  in text, keep entered values on error, prevent duplicate submission and reject automated spam
  without an inaccessible challenge.
- **FR-022**: A successful submission MUST record the enquiry with all fields, submission date/time
  and status "New", show the visitor a confirmation, and notify the company by email.
- **FR-023**: The contact page MUST show the office location on a map or location visual, with the
  address as text.
- **FR-024**: The form MUST collect no fields beyond FR-019 and MUST link to the Privacy Policy at
  the consent checkbox.

**Content management** *(no administrator dashboard in this release)*

- **FR-025**: Services, projects, articles, clients and company information (description, address,
  phones, email, vision, mission, values, HSE & quality policy) MUST be held as structured content
  separate from page layouts, so that adding or changing any of them requires no change to page
  layouts.
- **FR-026**: Every image in the content, including project gallery images, MUST carry alt text
  and may carry a caption.
- **FR-027**: Every enquiry MUST be stored with a status (at least New, In Progress, Closed),
  starting as "New". Viewing enquiries and changing their status through an interface is deferred
  to the administrator dashboard release.
- **FR-028**: This release MUST NOT expose any content-editing or enquiry-viewing interface on the
  public site; stored enquiries and unpublished content MUST NOT be retrievable by visitors.
- **FR-029**: Company contact details MUST be stored once and reused on every page that shows them.
- **FR-029a**: Content changes MUST reach the live site only through the reviewed release process,
  and every release MUST be traceable (what changed, when, by whom) and reversible to the previous
  version.

**Content accuracy (constitution Principle I)**

- **FR-030**: The site MUST NOT display invented clients, projects, certifications, awards,
  partnerships, statistics, budgets, dates, durations, warranties or performance figures.
- **FR-031**: Any template section or field without verified data MUST be omitted, not
  placeholder-filled.
- **FR-032**: Client names and logos MUST be shown only when marked as authorised.
- **FR-033**: Solar content MUST be limited to inverter installation, associated electrical
  integration and power distribution/connection works.
- **FR-034**: Suggested blog topics MUST NOT appear as published articles until written and
  approved.

**Visual design**

- **FR-035**: All pages MUST be styled with the Tardigrade design system (its colours, Jost type,
  spacing, shapes, components and motion rules); no other visual system may be introduced.
- **FR-036**: Photography MUST show authentic engineering work (HVAC plant, chillers, electrical
  panels, mechanical rooms, inverter installations, technicians on site), preferring the company
  profile's originals; residential construction or generic office stock MUST NOT be used.
- **FR-037**: Until an approved logo is supplied, the header and footer MUST use the design
  system's lowercase "tardigrade" wordmark.
- **FR-038**: Layouts MUST adapt from 320px-wide phones to large desktop screens, with mobile
  visitors having the same content and CTAs as desktop visitors.

**Accessibility, search and performance**

- **FR-039**: Every page MUST meet WCAG 2.2 Level AA, including keyboard operation, visible focus,
  text alternatives, labelled form fields, sufficient contrast and respect for reduced-motion
  preferences.
- **FR-040**: Every page MUST have a unique title and description, a canonical address and social
  sharing preview information.
- **FR-041**: The site MUST publish a sitemap of published pages only and crawler instructions, and
  MUST describe the organisation, services, articles and breadcrumbs in machine-readable form for
  search engines.
- **FR-042**: Service pages MUST link to their projects and project pages to their service(s).
- **FR-043**: Below-the-fold images MUST load only as visitors approach them, and images MUST be
  sized for the visitor's screen.

### Key Entities *(include if feature involves data)*

- **Company Information**: single record: name, description, establishment year, office address,
  telephone numbers, email, technical contact, vision, mission, core values (title + description),
  HSE & quality commitments.
- **Service**: title, address slug, short description, full description, featured image, technical
  capabilities (grouped), service process steps, FAQs (question + answer), search title and
  description. Related to many Projects.
- **Project**: title, slug, client (optional, links to Client), location, one or more service
  categories, overview, scope of work, technical execution, featured image, gallery images,
  project type, completion date (optional, only if verified), featured-on-home flag, publication
  status, search metadata.
- **Client**: name, logo (optional), authorisation status for name and for logo. Related to
  Projects.
- **Blog Article**: title, slug, category, author (optional), excerpt, body, featured image,
  publication date, reading time, featured flag, related articles, publication status, search
  title and description.
- **Article Category**: name and slug; initial set HVAC and Climate Control, Mechanical
  Engineering, Electrical Engineering, Solar and Energy Solutions, Building Systems and
  Infrastructure, Engineering Maintenance, Company News and Updates.
- **Contact Enquiry**: name, organisation, email, phone, service of interest, project location,
  subject, message, consent given, submission date/time, status, notification-sent flag.
- **Image**: file, alt text, caption (optional), source (company profile / other approved).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a 5-second test, at least 8 of 10 representative visitors can state what
  Tardigrade does (HVAC, mechanical, electrical, solar engineering) after viewing the home page.
- **SC-002**: A visitor can go from the home page to a submitted enquiry in under 2 minutes and in
  no more than 3 clicks/taps before filling the form.
- **SC-003**: 100% of valid test enquiries are recorded and the company notification arrives within
  5 minutes while the email service is available (within 30 minutes via automatic retry when it
  is not); 0 test enquiries are lost when submission errors are simulated and retried.
- **SC-004**: From any page, a visitor reaches any of the four service pages in at most 2
  clicks/taps.
- **SC-005**: On a mid-range phone over a typical 4G connection, the main content of every page is
  visible within 2.5 seconds, responds to taps within 0.2 seconds, and does not shift visibly while
  loading.
- **SC-006**: An automated accessibility audit of every page type reports zero serious or critical
  issues, and every interactive task can be completed using only a keyboard.
- **SC-007**: A content review finds zero claims, statistics, clients or project details not
  traceable to the company profile, the brief or written company confirmation.
- **SC-008**: An approved content change (new project with photographs, article, or contact detail
  correction) is live within one working day of the company's request, with no page-layout change,
  and any release can be rolled back to the previous version within 15 minutes.
- **SC-009**: Every published page appears in the sitemap with a unique title and description, and
  within 3 months of launch the service pages are indexed by major search engines.
- **SC-010**: Every page renders correctly, with no overlapping or cut-off content, at 320px,
  768px, 1280px and 1920px widths.
- **SC-011**: All acceptance criteria in section 11 of the brief are met at launch.

## Assumptions

- **Content source**: the company profile and `notes.md` are the sources of truth; copy in the
  brief is used as written, lightly edited only for length.
- **Initial projects**: the nine documented engagements in the brief are entered at launch; detail
  pages show only information the company can verify, so some will be short.
- **Blog at launch**: launch articles are drafted from the brief's suggested topics and published
  only after company approval; a target of at least three approved articles at launch, with the
  empty state (see Edge Cases) used if fewer are approved.
- **Photography**: the company supplies original project and team photographs from its profile;
  any additional imagery is licensed engineering photography matching FR-036.
- **Logo**: no logo exists yet; the wordmark is used until one is provided.
- **Client authorisation**: the company confirms in writing which client names and logos may be
  shown before launch; unconfirmed ones stay hidden.
- **Privacy Policy**: the company supplies (or approves) the Privacy Policy text, written to
  satisfy the Nigeria Data Protection Act 2023.
- **Enquiry notifications** go to the company email in the brief unless the company names another
  address.
- **Enquiry retention**: enquiries are kept for 24 months then deleted, unless the Privacy Policy
  states otherwise.
- **Language**: English only (British spelling); no multilingual support in this release.
- **No administrator dashboard in this release**: content is maintained by the website team on
  the company's written instruction; enquiries are handled from the notification email. A
  dashboard for content editing and enquiry status (1–3 company staff, single role) is planned for
  a later release, and the content structure must allow it to be added without remodelling.
- **Out of scope**: site search, newsletter subscription, administrator dashboard (deferred),
  client portal or login for visitors,
  e-commerce/quotes calculators, careers/job listings, live chat, comments on articles.
- **Design system dependency**: the design system's sample copy, figures and imagery themes are
  illustrative and are not used as content; components missing for this brief (e.g. a project
  filter or article body styles) are built from its tokens.
- **Hosting and domain**: the company owns or will acquire a domain.
- **Delivery constraints** (stated by the project owner; binding on planning, recorded here only so
  the plan honours them): containerised development and build environment (Docker); Next.js for
  the website; Neon (serverless Postgres) as the database for content and enquiries, accessed
  through Drizzle ORM; source control and CI/CD on GitHub; deployment on AWS Amplify. These replace
  the tooling chosen in the earlier `plan.md`, which must be regenerated.
