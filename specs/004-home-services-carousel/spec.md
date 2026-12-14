# Feature Specification: Home Services Carousel and Seven-Service Catalogue

**Feature Branch**: `004-home-services-carousel`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "the services card on the landing page needs revamp. first, the services
offered are: Electrical Engineering | Mechanical Engineering | HVAC | CCTV & Surveillance | Smart Home
Automations | Renewable Energy | Maintenance & Consultations. [reference image] use this layout and
carousel to present the services on the homepage."

**Reference layout (owner-supplied image)**: a full-width dark panel with a faint line-drawing
background; a small outlined pill label "OUR SERVICES" above a centred heading; a row of three white
cards with round previous/next buttons on the left and right edges; each card has a photo with rounded
corners, a round service icon overlapping the photo's lower-right corner, the service name, a thin
divider, a two-line description, and a round arrow button sitting in a notch cut into the card's
lower-right corner; the active or hovered card shows its icon and arrow in the brand colour; a single
outlined "View All Services" pill button with an arrow disc below the row. Only the layout and
behaviour are adopted; the placeholder photos and text in the image are not.

## Clarifications

### Session 2026-12-14

- Q: Should the seven services replace the site-wide service list or only the home page cards? → A:
  Site-wide: seven service pages, menus, contact form, project filters (option A).
- Q: Where does the wording for the new services come from? → A: Generate relevant content for now;
  it is a draft that the company signs off before launch.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See every service the company offers from the home page (Priority: P1)

A prospective client lands on the home page and scrolls to the services section. They see the
company's seven services, each as a card with a photo, an icon, its name and one short line, and can
move through them with previous/next buttons, swiping or the keyboard. Choosing a card opens that
service's page.

**Why this priority**: The services section is the main route from the home page to the services; it
currently shows four services and the owner says the company offers seven.

**Independent Test**: Open the home page at phone, tablet and desktop widths; confirm the seven
services appear in the owner's order, that every card can be reached with the controls and that each
card opens the matching service page.

**Acceptance Scenarios**:

1. **Given** the home page, **When** a visitor reaches the services section, **Then** they see the
   label "Our Services", a heading, and cards for Electrical Engineering, Mechanical Engineering,
   HVAC, CCTV & Surveillance, Smart Home Automations, Renewable Energy and Maintenance &
   Consultations, in that order.
2. **Given** a desktop screen, **When** the section loads, **Then** three cards are fully visible, and
   pressing Next shows the following card(s) until the seventh card is visible.
3. **Given** a phone screen, **When** the section loads, **Then** one card is fully visible with the
   edge of the next card hinting that there are more, and the visitor can swipe or use the buttons.
4. **Given** any card, **When** the visitor selects its name, photo or arrow button, **Then** they go
   to that service's page.
5. **Given** the last card is visible, **When** the visitor looks at the Next button, **Then** it is
   shown as unavailable (and Previous likewise on the first card); the carousel does not loop.
6. **Given** the section, **When** the visitor selects "View All Services", **Then** they go to the
   Services page.

---

### User Story 2 - A services section that looks like the reference (Priority: P1)

The owner wants the section to match the supplied layout: dark panel, centred pill label and heading,
white cards with the overlapping icon, divider and notched arrow corner, side buttons, and one "View
All Services" button.

**Why this priority**: The owner asked for this layout explicitly; it is what makes the revamp visible.

**Independent Test**: Compare screenshots at 360, 768, 1280 and 1920px against the reference
description above.

**Acceptance Scenarios**:

1. **Given** the home page, **When** the section is displayed, **Then** it sits on a dark panel with
   light heading text, and every card shows photo, icon over the photo's lower-right corner, name,
   divider, description and an arrow button in a notch at the card's lower-right corner.
2. **Given** a pointer or keyboard focus on a card, **When** it is hovered or focused, **Then** its
   icon and arrow change to the brand colour; other cards keep the neutral style.
3. **Given** any service, **When** its card is shown, **Then** the name is at most two lines and the
   description at most two lines at every width, so all cards are the same height.
4. **Given** a visitor who prefers reduced motion, **When** they move the carousel, **Then** it moves
   without animated sliding.

---

### User Story 3 - The seven services are the site's service list (Priority: P2)

Wherever the site lists services (header Services menu, mobile menu, Services page, footer, contact
form "service of interest", project filters and the "Get Quote" pre-selection), visitors see the same
seven services with the same names, and each has its own service page.

**Why this priority**: Cards must lead somewhere real, and showing seven services on the home page but
four elsewhere would contradict itself (single source of truth).

**Independent Test**: Visit each listed place and compare the services and their order with the home
carousel; open each service page.

**Acceptance Scenarios**:

1. **Given** the header Services menu, the Services page, the footer and the contact form,
   **When** a visitor views them, **Then** each lists the same seven services in the same order.
2. **Given** an old service address (for example the previous solar page), **When** it is visited,
   **Then** the visitor is sent permanently to the matching new service page.
3. **Given** existing projects, **When** a visitor filters projects, **Then** every project still
   appears under a service category.

---

### Edge Cases

- A service has no approved photo yet: the card shows the design system's neutral image placeholder
  and keeps the same size.
- Fewer than three services are published (for example while new pages await approval): the carousel
  hides the previous/next buttons when every card fits, and cards keep their size.
- JavaScript unavailable: cards remain a horizontally scrollable row (touch and trackpad scrolling)
  and every card link works; the previous/next buttons are not shown.
- 320px screens: one card fits with no horizontal page overflow; buttons remain at least 24px targets.
- Keyboard users: tabbing to a card that is out of view brings it into view.
- A service name longer than one line at a narrow width (for example "Maintenance & Consultations"):
  the name may wrap to two lines while all cards stay the same height.
- Window resized: the number of visible cards updates and no card is left partly hidden behind a
  button.

## Requirements *(mandatory)*

### Functional Requirements

**Home services section**

- **FR-001**: The home page services section MUST show the label "Our Services", a heading and one
  card per published service, in this order: Electrical Engineering, Mechanical Engineering, HVAC,
  CCTV & Surveillance, Smart Home Automations, Renewable Energy, Maintenance & Consultations.
- **FR-002**: Each card MUST show a photo (or the neutral placeholder), a service icon overlapping the
  photo's lower-right corner, the service name, a divider, a card summary of at most 12 words (two lines), and an
  arrow button in a notch at the card's lower-right corner; the whole card MUST act as one link to the
  service page with the service name as its accessible name.
- **FR-003**: Cards MUST be presented in a carousel that shows 3 cards at 1024px and wider, 2 at 768–1023px
  and 1 (with the edge of the next) below 768px, moving by one card per previous/next press.
- **FR-004**: The carousel MUST be operable by previous/next buttons, by swipe or scroll, and by
  keyboard (Tab moves through cards; the buttons are reachable and labelled "Previous services" and
  "Next services"); it MUST NOT loop or move on its own.
- **FR-005**: The previous/next buttons MUST appear unavailable at the start and end, and MUST be
  hidden when all cards fit.
- **FR-006**: The section MUST end with one "View All Services" button linking to the Services page;
  the per-card "Learn More" text is replaced by the arrow button.
- **FR-007**: The section MUST use a dark panel with a subtle background drawing, light heading text,
  white cards, and the brand colour for the hovered/focused card's icon and arrow, as in the reference,
  using only the design system's colours, type, spacing, radii and icons (new values only as proposed
  tokens).
- **FR-008**: Text and controls MUST meet WCAG 2.2 AA contrast on the dark panel and on the cards;
  hover and focus states MUST look the same; focus MUST be clearly visible on the dark panel.
- **FR-009**: Without JavaScript, all cards and links MUST remain reachable (scrollable row), and with
  reduced motion the carousel MUST move without animation.
- **FR-010**: The section MUST not cause layout shift as it loads, and card photos below the first view
  MUST load only when needed.

**Service catalogue**

- **FR-011**: The site's service list MUST be the seven services in FR-001, each with its own service
  page containing at least a short description, an overview and a list of capabilities, and an icon.
- **FR-012**: Every place that lists services (header and mobile Services menus, Services page, footer,
  contact form "service of interest", "Get Quote" pre-selection, project category filters, sitemap)
  MUST use the same seven services and order.
- **FR-013**: The existing service pages MUST keep working: HVAC Solutions becomes "HVAC", Solar
  Energy Systems becomes "Renewable Energy"; any page address that changes MUST redirect permanently
  to its new address.
- **FR-014**: Every existing project MUST remain assigned to one of the seven services, keeping its
  current category where it still exists.
- **FR-015**: Wording for the new services (CCTV & Surveillance, Smart Home Automations, Maintenance &
  Consultations) and the renamed Renewable Energy service MUST be drafted only from capabilities
  documented in the brief, plus the owner's written instruction of 2026-12-14 naming the seven
  services (recorded in the brief); no FAQs or other generated sections; each drafted item flagged
  "pending sign-off" and confirmed by the company before launch (constitution I).
- **FR-016**: The seven services MUST replace the site-wide service list (service pages, menus,
  contact form, project filters and sitemap), as FR-011–FR-014 describe; the change is not limited to
  the home page.
- **FR-017**: The brief (`notes.md`) MUST be updated to list the seven services and the new home
  services layout, since it is the governing content document.

### Key Entities

- **Service**: one of the seven offerings; has a name, address (slug), display order, short
  description (≤ 220 characters), card summary (≤ 12 words), overview, capabilities, icon, photo
  and publication status.
- **Service category**: the grouping used to filter projects; one per service.
- **Home services section**: label, heading, optional introduction and the "View All Services" link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All seven services can be reached from the home page in at most 4 presses of Next on
  desktop and 6 on a phone, and every card opens the correct service page (7 of 7).
- **SC-002**: The services shown in the header menu, Services page, footer, contact form and home
  carousel are identical in names and order (5 of 5 places).
- **SC-003**: Every previous service address still resolves (directly or by one permanent redirect),
  with 0 broken internal links.
- **SC-004**: The home page keeps its current loading quality: no measurable layout shift from the
  section and no increase in time to show the main content on a mid-range phone.
- **SC-005**: Automated accessibility checks report 0 serious or critical issues on the home page and
  the new service pages; the carousel can be fully used with the keyboard alone.
- **SC-006**: In a side-by-side review, the owner confirms the section matches the reference layout at
  desktop and phone widths.

## Assumptions

- "HVAC" replaces the label "HVAC Solutions"; the page content stays the same.
- "Renewable Energy" replaces "Solar Energy Systems"; its capabilities remain the three documented
  solar works (inverter installation, associated electrical integration, power distribution and
  connection works), per constitution I.
- Drafted wording for the four new or renamed services traces to the brief or the owner's recorded
  instruction and is flagged for company sign-off before launch, like the hero slide wording in
  spec 003.
- The section heading is the brief's "Comprehensive Engineering Solutions" unless the owner prefers the
  reference image's wording; the introduction line stays as today.
- Service icons come from the design system's icon set; where no fitting icon exists, a new icon is
  proposed to the design system (not drawn ad hoc).
- Photos: existing approved service photos are reused; services without one show the placeholder until
  photos are supplied.
- The background drawing is decorative (hidden from assistive technology) and uses design-system
  colours.
- Only the home services section changes visually; the Services page keeps its current card grid,
  listing seven services.
- Carousel behaviour follows the home hero conventions from spec 003 (no autoplay is needed here, so
  no pause control).
- Content changes follow the constitution's interim rules (written request, reviewed release, company
  sign-off before launch).
