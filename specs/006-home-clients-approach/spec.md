# Feature Specification: Home Clients Section with Four Commitments

**Feature Branch**: `006-home-clients-approach`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "the "our clients" section on the landing page needs revamping. I want to
make the section follow the attached image [reference image] replace the 4 titles in these 01.
Quality 02. Compliance 03. Delivery 04. Cost Saving."

**Reference layout (owner-supplied image, saved as `reference.png`)**: a light section. At the top
left, a small outlined pill label above a two-line heading. At the top right, two round outlined
previous/next buttons. Below, a row of four items along a thin horizontal line that runs the full
width of the page. Each item has a round white icon disc above the line, a small dot on the line, a
numbered title ("01/ Strategic") and a two-line description. One disc is shown in the brand colour
(the highlighted item) and its dot is in the brand colour too. Below the row, a grid of client logos
(5 per row, 2 rows) inside a rounded outline, with thin dividing lines between the cells and the
logos in light grey. Only the layout and behaviour are adopted. The placeholder text, icons and
logos in the image are not.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See what the company commits to on every project (Priority: P1)

A prospective client scrolls the home page and reaches the clients section. They see four numbered
commitments, "01. Quality", "02. Compliance", "03. Delivery" and "04. Cost Saving", each with an icon
and a short description, laid out along a line like the reference. In a few seconds they understand
what working with the company gives them.

**Why this priority**: The four commitments are the content the owner asked for. They show even
before any client approves the use of their name, so this story delivers value on its own today.

**Independent Test**: Open the home page at desktop width and compare the section with the
reference image. Then check that the four titles appear in order with their numbers, icons and
descriptions.

**Acceptance Scenarios**:

1. **Given** the home page at desktop width, **When** the visitor reaches the section, **Then** they
   see the pill label and heading at the top left, previous/next buttons at the top right (when the row scrolls),
   and the four commitments in one row along a full-width line, each with an icon disc above the line, a dot
   on the line, the numbered title and a description of at most two lines.
2. **Given** the section, **When** the visitor reads the titles, **Then** they read exactly
   "01. Quality", "02. Compliance", "03. Delivery" and "04. Cost Saving", in that order.
3. **Given** a pointer over a commitment, **When** it is highlighted, **Then** its icon disc and dot
   change to the brand colour like the reference's highlighted item. The commitments are not
   interactive, so they take no keyboard focus; keyboard users reach the scrollable row and the
   buttons instead.
4. **Given** a tablet or phone, **When** the visitor reaches the section, **Then** the commitments
   can be moved through with the previous/next buttons or by swiping, with no horizontal page
   overflow, and the buttons are disabled at the first and last positions.
5. **Given** a desktop where all four commitments fit, **When** the visitor views the section,
   **Then** the previous/next buttons are hidden or disabled, because there is nothing to scroll.

---

### User Story 2 - See which organisations the company has worked for (Priority: P2)

A prospective client sees a grid of client logos below the commitments, like the reference. This
shows the company's experience with recognised organisations.

**Why this priority**: Client logos build trust, but they can only be shown once each client has
approved it in writing. Today no client is approved, so this part is hidden until approvals arrive.

**Independent Test**: Approve the name and logo of some test clients, open the home page, and check
the grid. Then remove all approvals and check that the grid disappears and the commitments remain.

**Acceptance Scenarios**:

1. **Given** clients whose name and logo are approved, **When** the visitor reaches the section,
   **Then** the logos appear in a grid inside a rounded outline with thin dividing lines between
   cells: 5 per row on desktop, fewer on smaller screens; blank cells complete the last row so the
   dividers line up.
2. **Given** a client whose name is approved but whose logo is not, **When** the grid is shown,
   **Then** that client appears as their name in text in a cell of the same size.
3. **Given** no client with an approved name, **When** the visitor reaches the section, **Then** the
   grid is not shown, and the commitments are still shown.
4. **Given** the logos, **When** they are shown, **Then** they appear in muted grey like the
   reference and in full colour on hover (pointer devices; logos are not interactive), and each one has the client's name as its text
   alternative.

---

### Edge Cases

- A description is longer than two lines at desktop width: the content check rejects it. Each
  description has a word and character limit.
- A number of clients that does not fill the last row: blank cells complete the row, so the grid
  keeps straight outer edges and every divider lines up with the columns above (changed at the
  owner's request, 2026-12-14: stretched last-row cells looked misaligned).
- More than 10 approved clients: all are shown, in rows of 5 on desktop.
- JavaScript is off: all four commitments are readable (they wrap or can be scrolled by hand), and
  the previous/next buttons are not shown.
- Reduced motion preference: scrolling with the buttons happens without animation.
- Very narrow screen (320px): no horizontal page overflow; titles and descriptions stay readable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page "Our Clients" section MUST follow the reference layout: a pill label and
  heading at the top left, previous/next buttons at the top right, a row of four commitments along a
  full-width line, and a client logo grid below.
- **FR-002**: The four commitments MUST be, in order: "01. Quality", "02. Compliance",
  "03. Delivery" and "04. Cost Saving". Each MUST have an icon, its number and title, and a
  description of at most two lines at desktop width. (The database briefly allows an empty list
  between a migration and the next content sync; the content rules always require four.)
- **FR-003**: The descriptions and icons MUST be drafted to fit the brief's tone (corporate,
  technically informed, no unsupported claims) and marked as awaiting company sign-off before
  launch, like the drafted service wording in spec 004.
- **FR-004**: The commitments MUST be stored as editable content, not written into the page layout
  (constitution V).
- **FR-005**: Hovering over a commitment MUST change its icon disc and dot to the brand colour. The
  highlight is decorative and carries no information, so commitments MUST NOT become extra keyboard
  tab stops; when the row scrolls, the row itself and the buttons MUST be reachable by keyboard.
- **FR-006**: When not all four commitments fit the width, the visitor MUST be able to move through
  them with previous/next buttons, swiping and the keyboard. The buttons MUST be disabled at the
  first and last positions and hidden when everything fits or JavaScript is off.
- **FR-007**: The logo grid MUST show only clients whose name is approved; a logo MUST be shown only
  when the logo is approved too; otherwise the client's name MUST be shown as text (constitution I).
- **FR-008**: The logo grid MUST be hidden when no client name is approved, while the rest of the
  section stays visible.
- **FR-009**: The logo grid MUST show 5 cells per row on desktop and fewer on smaller screens, with
  every row complete (blank cells fill the last row) so the dividers line up across rows.
- **FR-010**: The section MUST meet the site's accessibility rules: a labelled section, headings in
  order, readable contrast for all text, buttons with accessible names, and logos with the client
  name as text alternative.
- **FR-011**: The section MUST use the design system's colours, type and components; any new value
  MUST be a proposed token documented as a design system proposal (constitution II).
- **FR-012**: The brief (`notes.md` Home Section 6) MUST be updated to describe the new layout and
  the four commitments.

### Key Entities *(include if feature involves data)*

- **Commitment**: one of the four numbered points shown in the section. It has a number (01–04), a
  title, a short description, an icon from the site's icon set and a sign-off status.
- **Client** (existing): an organisation the company has worked for. It has a name, an optional logo
  and separate approvals for showing the name and the logo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The owner confirms in a side-by-side comparison with the reference image that the
  section matches the reference layout.
- **SC-002**: All four commitment titles and descriptions are readable without scrolling the page
  sideways at 320px, 768px, 1280px and 1920px widths.
- **SC-003**: Each description fits in at most two lines at 1280px width.
- **SC-004**: An automated accessibility check reports no serious or critical issues for the section.
- **SC-005**: Home page loading stays within the existing performance budgets: no added layout
  shift, and the page's script stays within its budget.
- **SC-006**: When no client is approved, the section still appears with its four commitments and no
  empty grid.

## Assumptions

- **Wording**: The user supplied the four titles. The pill is "Our Clients" and the heading is the
  brief's approved "Trusted Across Different Industries" (research.md R5). Only the four
  descriptions are drafted, marked for company sign-off, as the owner asked in spec 004 ("generate
  relevant content for now").
- **Number format**: Titles use the user's form, "01. Quality", rather than the reference's "01/".
- **Highlight**: The reference shows one highlighted item. On the site the highlight follows the
  pointer; no item is highlighted when idle (updated during planning, research.md R4).
- **Client approvals**: No client name or logo is approved today, so the logo grid stays hidden
  until the company gives written approval (constitution I, existing rule FR-032). The section is no
  longer hidden entirely when no client is approved, because the commitments do not depend on
  approvals.
- **Logo colour**: Logos are shown in muted grey to match the reference, which keeps different
  brands' colours from clashing.
- **Quality and Safety section**: The separate "Quality and Safety at Every Stage" section (Home
  Section 7) stays as it is.
- **Scope**: Only the home page changes. Other pages that list clients are unchanged.
