# Feature Specification: Header Navigation and "Get Quote" Call to Action

**Feature Branch**: `002-header-nav-quote-cta`

**Created**: 2026-12-14

**Status**: Draft

## Clarifications

### Session 2026-12-14

- Q: Should "Get Quote" also replace other enquiry calls to action across the site? → A: No, header only; all other CTAs keep their wording (FR-010).

**Input**: User description: "the navigation should be home | about us | services | projects | Blog | Contact and the call to action should be \"Get Quote\""

**Builds on**: `specs/001-corporate-website` (implemented). Today the header shows five links (Home,
About Us, Services, Projects, Blog) plus a "Contact Us" button; this feature changes that.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find the main sections from any page (Priority: P1)

A visitor on any page scans the header and sees six clearly labelled destinations in a fixed
order: Home, About Us, Services, Projects, Blog, Contact. They choose one and arrive at that
section; the section they are in is visibly marked.

**Why this priority**: The header is the main route around the site on every page; making Contact
a first-class destination puts the company's details one step away everywhere.

**Independent Test**: On desktop and mobile, open several pages and confirm the header shows exactly
those six items in that order, each leads to the right page, and the current section is marked.

**Acceptance Scenarios**:

1. **Given** any page on a desktop screen, **When** the visitor looks at the header, **Then** they see
   Home, About Us, Services, Projects, Blog and Contact, in that order, and no other navigation links.
2. **Given** the header, **When** the visitor selects Contact, **Then** the contact page opens.
3. **Given** the visitor is on a page within a section (e.g. a project page), **When** they look at the
   header, **Then** that section's item is marked as current and no other item is.
4. **Given** a phone-sized screen, **When** the visitor opens the menu, **Then** it lists the same six
   items in the same order with the same labels.
5. **Given** the header, **When** the visitor opens the Services item's list, **Then** the four individual
   services are still offered, as today.

---

### User Story 2 - Ask for a quote from anywhere (Priority: P1)

A facility manager who already knows what they need wants a price. A prominent "Get Quote" button in
the header takes them straight to the enquiry form, ready to describe the work.

**Why this priority**: Requesting a quote is the clearest buying signal; a single, consistent action in
the header shortens the path to a qualified enquiry.

**Independent Test**: From several pages, select "Get Quote" and confirm the enquiry form opens with the
request identified as a quote request, and that submitting it works exactly like any other enquiry.

**Acceptance Scenarios**:

1. **Given** any page, **When** the visitor looks at the header, **Then** a single prominent "Get Quote"
   button is shown, visually distinct from the six navigation links.
2. **Given** the visitor selects "Get Quote", **When** the enquiry form opens, **Then** its Subject is
   already filled with "Quote request", every other field is empty, and the visitor can change the Subject.
3. **Given** the visitor selected "Get Quote" from a service page, **When** the form opens, **Then** the
   Service of Interest is also pre-selected for that service.
4. **Given** a quote request is submitted, **When** the company receives it, **Then** it is recorded and
   notified exactly like other enquiries, with "Quote request" visible as its subject.
5. **Given** a phone-sized screen, **When** the visitor looks at the header, **Then** "Get Quote" remains
   reachable without opening the menu.

---

### Edge Cases

- **Visitor arrives via "Get Quote", then edits the subject**: their text is kept; no quote wording is
  forced back in, including after a validation error.
- **Visitor arrives at the contact page by the "Contact" link**: the form opens with an empty Subject.
- **Both a service and a quote are requested** (from a service page): both are pre-filled; an unknown
  service value is ignored as today.
- **JavaScript unavailable**: all six links, the services list route and "Get Quote" still work.
- **Narrow screens (320px)**: the header must not overflow or truncate labels; "Get Quote" and the menu
  control both remain visible and usable.
- **Contact page itself**: "Get Quote" still appears in the header and opens the form in quote mode.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The header navigation MUST show exactly six items, in this order and with these labels:
  Home, About Us, Services, Projects, Blog, Contact.
- **FR-002**: Each item MUST lead to its section: Home → home page, About Us → about page, Services →
  services overview, Projects → projects listing, Blog → blog, Contact → contact page.
- **FR-003**: The item for the section the visitor is in MUST be marked as current (for both sighted and
  assistive-technology users); pages within a section (service, project, article and category pages)
  count as part of it.
- **FR-004**: The Services item MUST continue to offer the four individual services, as today.
- **FR-005**: The header's call to action MUST read "Get Quote", replace the current "Contact Us" button,
  and appear once in the header on every page.
- **FR-006**: "Get Quote" MUST open the enquiry form with Subject pre-filled as "Quote request"; the
  visitor MUST be able to edit or clear it.
- **FR-007**: When "Get Quote" is selected on a service page, the Service of Interest MUST also be
  pre-selected for that service.
- **FR-008**: The mobile menu MUST list the same six items, labels and order as the desktop header, and
  "Get Quote" MUST be available on phone-sized screens without opening the menu.
- **FR-009**: Navigation and "Get Quote" MUST work without JavaScript and by keyboard alone, and meet the
  site's accessibility standard (WCAG 2.2 AA), including touch-target size on mobile.
- **FR-010**: "Get Quote" MUST apply to the header only. All other enquiry calls to action across the
  site (e.g. "Discuss Your Project", "Request a Consultation", "Contact Our Team") MUST keep their
  current wording and destinations.
- **FR-011**: The footer's Quick Links MUST use the same labels as the header (the "Contact Us" link
  becomes "Contact").
- **FR-012**: Enquiries started from "Get Quote" MUST be stored and notified like any other enquiry; no
  new fields are collected (constitution Principle VII).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every page type, at 320px, 768px, 1280px and 1920px, the header shows the six items
  in the specified order and one "Get Quote" button, with no overflow or truncated labels.
- **SC-002**: From any page, a visitor reaches a quote-ready enquiry form in 1 click/tap.
- **SC-003**: In a test with 5 representative visitors, at least 4 find how to request a quote within
  10 seconds of landing on any page.
- **SC-004**: Accessibility audits of the changed header report zero serious or critical issues, and the
  whole header can be operated by keyboard alone.
- **SC-005**: 100% of test quote requests are recorded and notified with "Quote request" as the subject.

## Assumptions

- **Labels are exactly as given**: "About Us" keeps "Us"; the contact item reads "Contact" (not "Contact
  Us"); casing follows the existing title case ("Home", "Blog").
- **Quote requests use the existing enquiry form** on the contact page, with no separate quote form and
  no new fields. "Get Quote" signals intent only; it does not imply published prices, calculators or
  instant quotes (those remain out of scope from spec 001).
- **Design-system navigation limit**: the design system's NavBar guidance allows at most five links. Six
  links is a deliberate owner decision, to be recorded as a justified deviation in the plan (constitution
  Principle II) and proposed to the design system.
- **Brief alignment**: the brief (`notes.md`) lists "Contact Us" as both a nav item and the header CTA, and
  its global CTA set does not include "Get Quote". The owner's instruction here supersedes those two
  points; the brief should be updated so constitution Principle VII ("the brief's CTA set") stays
  consistent.
- **Unchanged**: page content, the contact page itself, enquiry handling, footer structure (other than
  the label in FR-011), and all other calls to action (FR-010).
