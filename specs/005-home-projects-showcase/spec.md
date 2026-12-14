# Feature Specification: Home Projects Showcase

**Feature Branch**: `005-home-projects-showcase`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "The projects section of the landing page looks awful. [reference image]
use the layout in the attached image as the standard. create a nice project layout using this image"

**Reference layout (owner-supplied image)**: a light section with a faint line-drawing background; a
small outlined pill label ("OUR PROJECT") above a centred heading; a row of pill-shaped filter
buttons, the selected one filled in the brand colour; below, a mosaic ("bento") grid of rounded photo
tiles of different sizes (small squares stacked in pairs, a tall tile, a wide tile above two small
ones, and a tall tile at the end), all aligned to the same overall height; hovering a tile covers it
with the brand colour and shows a round arrow button in the centre. Only the layout and behaviour are
adopted; the sample photos, the label wording and the "Completed / Ongoing" filter labels in the
image are not, unless confirmed below.

## Clarifications

### Session 2026-12-14

- Q: Should tiles be photo-only or always show the project name? → A: Photo-only like the reference;
  name and location revealed on hover/focus and always shown on touch screens (option A).
- Q: Which filter buttons? → A: Service categories with featured projects: All, Electrical,
  Mechanical, HVAC (option A).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A projects showcase that looks like the reference (Priority: P1)

A prospective client scrolls to the projects section of the home page and sees the company's
featured projects as an attractive mosaic of photo tiles under a centred label and heading, matching
the owner's reference.

**Why this priority**: The owner says the current section "looks awful"; the visual revamp is the
core of the request.

**Independent Test**: Compare screenshots of the section at phone, tablet and desktop widths with the
reference description above.

**Acceptance Scenarios**:

1. **Given** the home page, **When** the visitor reaches the projects section, **Then** they see a
   pill label, the heading, and the featured projects as rounded tiles in a mosaic of mixed tile
   sizes, all inside one block with straight top and bottom edges.
2. **Given** a desktop screen, **When** the section is shown, **Then** all featured projects are
   visible at once without scrolling sideways.
3. **Given** a phone screen, **When** the section is shown, **Then** the tiles are arranged in a
   simpler layout (one or two columns) with no horizontal page scrolling, and each tile is large
   enough to recognise.
4. **Given** a project without an approved photograph, **When** its tile is shown, **Then** it shows
   the design system's neutral placeholder at the same size, never an unrelated stock photo.

---

### User Story 2 - Open a project from its tile (Priority: P1)

The visitor points at, taps or tabs to a tile and understands which project it is, then opens the
project's page.

**Why this priority**: Tiles that only show photos must still say what they are and lead somewhere.

**Independent Test**: Hover, tab to and tap each tile; confirm the project name is shown and the
correct project page opens.

**Acceptance Scenarios**:

1. **Given** a pointer over a tile, **When** it hovers, **Then** the tile is covered in the brand
   colour with a centred arrow button, as in the reference, and the project name is shown.
2. **Given** keyboard focus on a tile, **When** it is focused, **Then** it shows exactly the same
   state as hover, with a clearly visible focus outline.
3. **Given** any tile, **When** it is selected, **Then** the visitor goes to that project's page.
4. **Given** a screen reader, **When** a tile is reached, **Then** it is announced as a link with the
   project's name and location.
5. **Given** the section, **When** the visitor selects "Explore Our Projects", **Then** they go to the
   Projects page.

---

### User Story 3 - Filter the featured projects (Priority: P2)

The visitor uses the pill buttons under the heading to narrow the tiles, as in the reference.

**Why this priority**: Part of the reference layout, but the section is useful without it.

**Independent Test**: Select each filter and confirm the tiles shown match it; confirm it works
without JavaScript.

**Acceptance Scenarios**:

1. **Given** the filter pills, **When** the visitor selects one, **Then** only matching featured
   projects remain, the selected pill is filled in the brand colour, and the mosaic re-forms without
   gaps.
2. **Given** "All", **When** selected, **Then** every featured project is shown.
3. **Given** a filter, **When** it would match no featured project, **Then** that pill is not shown.
4. **Given** JavaScript is unavailable, **When** the visitor selects a pill, **Then** they still reach
   the matching projects (for example on the Projects page filtered the same way).

---

### Edge Cases

- Fewer than six featured projects (for example while photos or approvals are pending): the mosaic
  uses a layout for that count with no empty holes; with none, the section is hidden (as today).
- No project has a photograph yet: every tile shows the neutral placeholder plus the project name, so
  the section still makes sense.
- Unapproved client names stay hidden on tiles (constitution I).
- Long project names wrap within the tile without overflowing.
- 320px screens: no horizontal page overflow; targets at least 24px.
- Reduced motion: the overlay appears without animation.
- Touch screens (no hover): the project name is visible without hovering.

## Requirements *(mandatory)*

### Functional Requirements

**Layout and look**

- **FR-001**: The home projects section MUST show a pill label, the heading "Engineering Experience in
  Action" (from the brief), the brief's introduction, the featured projects as a mosaic of rounded
  tiles, and one "Explore Our Projects" button to the Projects page.
- **FR-002**: The mosaic MUST use mixed tile sizes as in the reference (small, tall and wide tiles)
  arranged in a block with straight outer edges and equal gaps, at 1024px and wider showing all
  featured projects at once.
- **FR-003**: Below 1024px the mosaic MUST simplify (two columns on tablets, one or two on phones)
  with no horizontal page overflow at 320px.
- **FR-004**: The section MUST use only the design system's colours, type, spacing, radii and
  components (new values only as proposed tokens); the decorative background drawing is optional and
  hidden from assistive technology.
- **FR-005**: Tiles MUST show the project's approved photograph, or the neutral placeholder when none
  exists; no stock or unrelated imagery.

**Tiles**

- **FR-006**: Each tile MUST be one link to its project page, with an accessible name of the project
  title and location.
- **FR-007**: On hover and on keyboard focus each tile MUST show the brand overlay and centred arrow
  of the reference; focus MUST also show a visible outline. Text on the overlay MUST meet WCAG 2.2 AA
  contrast.
- **FR-008**: Tiles MUST be photo-only, as in the reference: the project name and location appear on
  the brand overlay on hover and keyboard focus, and are always visible on touch screens (no hover).
  While a project has no photograph, its tile shows the neutral placeholder.

**Filters**

- **FR-009**: The filter pills MUST be "All" followed by the service categories that have at least one
  featured project, in the services' display order (currently All, Electrical, Mechanical, HVAC); a
  project in several categories appears under each. "Completed / Ongoing" from the reference is not
  used, because the site records no project status.
- **FR-010**: Filters MUST work without JavaScript (falling back to the Projects page with the same
  filter) and MUST NOT leave gaps in the mosaic.

**Data and quality**

- **FR-011**: The section MUST keep showing the up-to-six projects marked as featured on the home
  page, newest first, with unapproved client names hidden.
- **FR-012**: The section MUST NOT cause layout shift as it loads, and tile photos MUST load only when
  needed.
- **FR-013**: Automated accessibility checks MUST report no serious or critical issues for the
  section.

### Key Entities

- **Featured project**: an existing published project marked for the home page; has title, location,
  service categories, optional approved client name and optional photograph.
- **Project filter**: "All" or a service category with at least one featured project, and the
  featured projects it matches.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a side-by-side review, the owner confirms the section matches the reference layout at
  desktop and phone widths.
- **SC-002**: Every featured project tile opens the correct project page (6 of 6), by pointer, touch
  and keyboard.
- **SC-003**: At 1024px and wider, all featured projects are visible without sideways scrolling; at
  320px there is no horizontal page overflow.
- **SC-004**: The home page keeps its loading quality: no measurable layout shift from the section and
  no increase in time to show the main content on a mid-range phone.
- **SC-005**: Automated accessibility checks report 0 serious or critical issues on the home page.

## Assumptions

- Six featured projects (the existing maximum) rather than the seven tiles in the image; the mosaic
  pattern is designed for six and degrades for fewer.
- The label is "Our Projects" (the reference's "Our Project" is treated as sample wording); the
  heading and introduction stay as the brief's.
- The design system's image tile (brand overlay with a centred arrow disc on hover) and pill label are
  used; filter pills use the system's selected-pill style.
- Only the home section changes; the Projects page keeps its current layout.
- The hover overlay uses the design system's darker brand shade (`brand-text`) rather than the bright
  brand colour, so the white project name meets AA contrast.
- Photos come from the company; until then placeholders are shown (launch gate already requires
  photos).
