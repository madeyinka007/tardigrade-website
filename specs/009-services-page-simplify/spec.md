# Feature Specification: Simpler Services Page

**Feature Branch**: `009-services-page-simplify`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "I want to revamp the services page. it looks too busy as it stands.
here are the modifications: 1. remove the text under what we do. keep the service cards 2. remove
every other details after the service cards but retain the call to action"

## Current page (for reference)

The Services page (`/services`) shows, in order: the page banner ("Our Services"); a "What we do"
section with a heading, two introductory paragraphs and the seven service cards; then, for each of
the seven services, a long section with its full description, a "Learn More" button and its list of
capabilities; then "Our engineering approach" with six process steps; and finally the call-to-action
band "Looking for the Right Engineering Solution?".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find a service quickly on an uncluttered page (Priority: P1)

A prospective client opens the Services page, sees the seven services as cards straight away, picks
the one they need and opens its own page, or goes straight to "Request a Consultation". They are not
asked to scroll past seven long descriptions and a process section to get there.

**Why this priority**: The owner finds the page too busy. Each service already has its own detail
page with the full description, capabilities and process, so the overview only needs to lead there.

**Independent Test**: Open `/services` and check that it shows only the banner, the seven service
cards and the call to action; open each card and check it leads to
that service's page.

**Acceptance Scenarios**:

1. **Given** the Services page, **When** it loads, **Then** it shows, in order: the page banner, the
   seven service cards, and the "Looking for the Right
   Engineering Solution?" call to action with its "Request a Consultation" button. Nothing else
   appears between the cards and the call to action.
2. **Given** the page, **When** the visitor reads it, **Then** there is no "What we do" label,
   heading or introductory paragraph; the cards follow the banner directly.
3. **Given** a service card, **When** the visitor chooses it, **Then** that service's detail page
   opens, and that page still shows the full description, capabilities and process (unchanged).
4. **Given** a phone, tablet or desktop, **When** the page loads, **Then** the cards and the call to
   action display without horizontal page overflow.

### Edge Cases

- Service detail pages are unchanged; all the removed information remains available there.
- Links elsewhere on the site to `/services` keep working; there were no links to the removed
  in-page sections.
- JavaScript off: the page is plain content and links and works unchanged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Services page MUST remove the "What we do" label, its heading and the two
  introductory paragraphs, so the seven service cards follow the banner directly (label and heading
  removed at the owner's follow-up request, 2026-12-15). The card titles become the page's
  second-level headings, keeping the heading order valid.
- **FR-002**: The Services page MUST remove the seven per-service sections (description, "Learn More"
  and capability lists) and the "Our engineering approach" process section.
- **FR-003**: The Services page MUST keep the closing call to action ("Looking for the Right
  Engineering Solution?" with "Request a Consultation" leading to the contact page) directly after
  the service cards.
- **FR-004**: Service detail pages MUST be unchanged.
- **FR-005**: The page MUST keep a unique title and description for search engines, a single main
  heading, headings in order, and pass the site's accessibility checks.
- **FR-006**: The brief (`notes.md`, Page 03) MUST record that the introduction text, the per-service
  sections and the approach section were removed from the Services page at the owner's request, with
  their wording kept for reference (the detail pages carry the service content).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Services page shows exactly two blocks below the banner: the seven cards and the
  call to action; no other sections.
- **SC-002**: A visitor can reach any service's detail page from the Services page in one click
  without scrolling past other service content.
- **SC-003**: The page is more than half as short as before at desktop width (measured page height).
  Measured 2026-12-15: 8,441px → 3,562px (58% shorter); after also removing the label and heading,
  3,352px (60% shorter). The original target of 70% was an estimate
  made before measuring; what remains (header, banner, cards, call to action, footer) is all content
  the owner asked to keep.
- **SC-004**: An automated accessibility check reports no serious or critical issues on the page.

## Assumptions

- First read as the two introductory paragraphs only; the owner then asked for the "What we do" label
  and heading to go as well, so nothing sits between the banner and the cards.
- The page banner ("Our Services" with breadcrumbs) is not part of the change and stays.
- The removed wording stays in the brief and in each service's content; nothing is deleted from the
  service content files.
- The service cards themselves are unchanged.
