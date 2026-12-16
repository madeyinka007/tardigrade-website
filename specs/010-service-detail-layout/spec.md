# Feature Specification: Service Detail Page Layout

**Feature Branch**: `010-service-detail-layout`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "we should make the service detail page look more appealing. I want the
page layout restructured. I want the page to have a sidebar navigation to links to other services
easily. technical capabilities on the main page. relevant project cards beneath the technical
capabilities"

**Current page (for reference)**: each of the seven service pages (`/services/{slug}`) stacks eight
full-width sections: banner, overview, technical capabilities, "Our approach" steps, relevant
projects, "Why Choose Tardigrade", FAQ (shown only when a service has questions; none do today) and
the closing call to action.

## Clarifications

### Session 2026-12-16

- Q: Which of the overview text, "Our approach" steps and FAQ block stay? → A: None (option C). The
  main column holds only the technical capabilities and the relevant projects.
- Q: Does the sidebar hold only the services list? → A: No (option A). The services list plus a
  small contact box below it with phone, email and a "Request a Consultation" button.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a service and move to another one from the sidebar (Priority: P1)

A prospective client opens a service page. Below the banner, the page has two columns: a main
column with what the service covers (the technical capabilities) and a sidebar listing all seven
services, with the current one highlighted. Having read the capabilities, they choose another
service in the sidebar and go straight to it without returning to the services overview.

**Why this priority**: The owner asked for the sidebar and the two-column layout; it is the core of
the change and makes comparing services one click.

**Independent Test**: Open any service page at desktop width. Check the two columns, that the
sidebar lists all seven services in the site's service order with the current one marked, and that
choosing another service opens its page.

**Acceptance Scenarios**:

1. **Given** a service page at desktop width, **When** it loads, **Then** below the banner the main
   column shows the technical capabilities and the sidebar shows the list of all services.
2. **Given** the sidebar, **When** the visitor reads it, **Then** every published service appears
   once, in the same order as on the services page, and the current service is visibly highlighted
   and announced as the current page to assistive technology.
3. **Given** the sidebar, **When** the visitor chooses another service by pointer or keyboard,
   **Then** that service's page opens.
4. **Given** a long main column on a desktop screen tall enough to show the whole sidebar, **When** the visitor scrolls, **Then** the sidebar
   stays in view until the end of the two-column area, so other services stay one click away.
6. **Given** the sidebar, **When** the visitor reads below the services list, **Then** a contact box
   shows the company's phone and email and a "Request a Consultation" button; choosing the button
   opens the contact page with the current service pre-selected.
5. **Given** a phone or narrow tablet, **When** the visitor reads the page, **Then** the columns
   stack: the main content first and the services list after it, with no horizontal page overflow.

---

### User Story 2 - See relevant projects beneath the capabilities (Priority: P2)

After reading what a service covers, the visitor sees cards for the company's projects in that
service, directly beneath the capabilities in the main column, and opens one for details.

**Why this priority**: Projects prove the capabilities; the owner asked for them in this position.

**Independent Test**: Open a service that has published projects (for example HVAC). Check the
project cards sit beneath the capabilities inside the main column and that a card opens its project
page. Open a service with no published projects and check the projects block is absent with no
gap or empty heading.

**Acceptance Scenarios**:

1. **Given** a service with published projects, **When** the visitor reaches the end of the
   capabilities, **Then** the project cards follow directly beneath them in the main column.
2. **Given** a project card, **When** the visitor chooses it, **Then** the project's page opens.
3. **Given** a service with no published projects, **When** the page loads, **Then** no projects
   heading or empty space is shown.

---

### Edge Cases

- A service with no published projects: the projects block is omitted (true today for several
  services).
- A service with many capability groups: the main column grows; the sidebar stays in view at desktop
  width without covering the footer or the closing call to action.
- A long service name in the sidebar wraps onto a second line rather than being cut.
- A service is unpublished: it disappears from every sidebar.
- A service with no FAQs or with FAQs added later: no FAQ block appears (removed by FR-006).
- JavaScript off: the layout, sidebar links and project cards all work (plain links, no script).
- Very narrow screen (320px) and very wide screen (1920px): no horizontal page overflow; the
  two-column area stays within the site's content width.
- The old Solar Energy Systems address still redirects to Renewable Energy, whose sidebar entry is
  marked as current.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each service page MUST show, between the banner and the closing call to action, a
  two-column area: a main column and a sidebar.
- **FR-002**: The sidebar MUST list every published service, in the services page order, each
  linking to its service page, with the current service visibly highlighted and marked as the
  current page.
- **FR-003**: The sidebar MUST have a visible heading and be a labelled navigation region distinct
  from the site's main menu.
- **FR-004**: The main column MUST show the service's technical capabilities, grouped as today.
- **FR-005**: When the service has published projects, the main column MUST show their cards
  directly beneath the technical capabilities, each linking to its project page; otherwise the
  projects block MUST be omitted.
- **FR-006**: The service overview text, the "Our approach" steps and the FAQ block MUST be
  removed from service pages; the main column holds only the technical capabilities and, when
  present, the relevant projects.
- **FR-007**: The "Why Choose Tardigrade" section MUST be removed from service pages (the owner
  asked for this earlier; it remains on the home page brief only as reference text).
- **FR-008**: Below the services list, the sidebar MUST show a contact box with the company's
  published phone number(s) and email address as tap-to-call and email links, and a "Request a
  Consultation" button linking to the contact page with the current service pre-selected.
- **FR-009**: At desktop widths, when the screen is tall enough to show the whole sidebar, it MUST
  stay in view while the main column scrolls, within the two-column area only; on shorter screens
  it MUST scroll with the page so every link stays reachable. On phones and narrow tablets the
  columns MUST stack with the main content first.
- **FR-010**: The banner and the closing call to action ("Let's Discuss Your {Service} Requirements."
  linking to the contact page with the service pre-selected) MUST stay as they are.
- **FR-011**: The page MUST meet the site's accessibility rules: headings in order, a visible focus
  outline on every link, readable contrast and a correct reading order when stacked.
- **FR-012**: The page MUST use the design system's colours, type and components; any new value
  MUST be a proposed token documented as a design system proposal (constitution II).
- **FR-013**: The brief (`notes.md`, Page 04) MUST describe the new structure.

### Key Entities *(include if feature involves data)*

- **Service** (existing): title, short description, capability groups, order, publication status.
- **Project** (existing): published projects linked to a service through its category.

No new data is needed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From any service page, a visitor reaches any other service in one click or one key
  press, without scrolling back up on desktop screens tall enough to show the whole sidebar (and
  within one scroll on shorter screens).
- **SC-002**: The owner confirms the restructured page looks more appealing than the current page in
  a side-by-side comparison of the before and after screenshots at desktop and phone widths.
- **SC-003**: All seven service pages render the new layout with no horizontal page overflow at
  320px, 768px, 1280px and 1920px widths.
- **SC-004**: An automated accessibility check reports no serious or critical issues on the service
  pages.
- **SC-005**: Service page loading stays within the existing performance budgets: no added layout
  shift and no new script.

## Assumptions

- **Breakpoint**: two columns from desktop width (about 1024px); stacked below that. The sidebar
  takes roughly a third of the width or less.
- **Sidebar heading**: "All Services" (the footer's services list is already named "Our Services"; a
  different name keeps the two navigation regions distinct for screen-reader users, FR-003).
- **Stacked order**: on phones the services list comes after the main content, so a visitor reads
  the service first; the banner's breadcrumb still leads back to the services overview.
- **Sticky behaviour** is plain layout (no script) and is dropped when the sidebar is taller than the
  screen, so its links never become unreachable.
- **Project cards** reuse the site's existing project card; in the narrower main column they show
  two per row on desktop and one per row on phones.
- **Contact box**: uses the same phone numbers and email already shown in the site footer and
  contact page; heading "Need Help?" with one supporting line. No new contact details.
- **Overview text**: each service's longer description stays in the content files but is no longer
  shown; the banner's one-line description introduces the service. Search descriptions are
  unchanged.
- **Content**: no wording, service or project content changes; the capability text stays pending
  the company's sign-off as before.
- **Scope**: only the seven service detail pages change; the services overview page (spec 009) and
  the home page are unchanged. The earlier, uncommitted "Why Choose" removal for these pages is
  folded into this feature.
