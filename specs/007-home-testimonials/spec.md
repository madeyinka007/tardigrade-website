# Feature Specification: Home Testimonials Section

**Feature Branch**: `007-home-testimonials`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "create a testimonial layer using beneath the clients layer using the
attached image for layout [reference image]"

**Reference layout (owner-supplied image, saved as `reference.png`)**: a light section. A small
outlined pill label "Testimonial" is centred above a centred heading. Below, a row of three white
cards with rounded corners, with round outlined previous/next buttons at the left and right edges.
Each card has a row of five yellow stars at the top left, a large pale quotation mark at the top
right, a quotation of about four lines, and the person's name in bold followed by "/Role" in
lighter text. A round photo of the person sits in a notch cut into the card's lower-right corner.
Only the layout and behaviour are adopted. The sample quotations, names, photos and the "BuildBes"
company name in the image are not.

## Clarifications

### Session 2026-12-15

- Q: Should cards show star ratings? → A: Yes, five stars on every card.
- Q: Do approved testimonials exist today? → A: The owner asked for generated testimonials to be
  displayed. Invented testimonials presented as real are not allowed (constitution I, and they would
  mislead buyers), so the agreed approach is: build the section now with clearly marked **sample**
  testimonials (generic attributions such as "Sample Client", a visible "Sample" tag on each card),
  shown on local and preview builds and blocked from the launched site by the launch check. Real,
  approved testimonials replace them as the company collects them; a request email for past clients
  is drafted in `docs/testimonial-request-email.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read what clients say about the company (Priority: P1)

A prospective client scrolls the home page past the clients section and reaches a testimonials
section. They read short quotations from real clients, each with the person's name and role, and
move through them with previous/next buttons, swiping or the keyboard. This shows them how other
organisations found working with the company.

**Why this priority**: The owner asked for this section. It adds first-hand proof to the company's
claims, which matters for the corporate and institutional buyers the site targets.

**Independent Test**: With approved testimonials in the content, open the home page at desktop width
and compare the section with the reference image. Then move through the cards with the buttons and
check every quotation can be read.

**Acceptance Scenarios**:

1. **Given** approved testimonials and the home page at desktop width, **When** the visitor reaches
   the section below "Our Clients", **Then** they see the centred pill label and heading, three
   cards in a row, and previous/next buttons at the sides.
2. **Given** a card, **When** the visitor reads it, **Then** it shows the quotation, the person's
   name and role, the decorative quotation mark and, when approved, the person's photo in the
   notch at the lower-right corner.
3. **Given** more testimonials than fit the width, **When** the visitor presses next or previous,
   swipes, or tabs through, **Then** the row moves by one card, and the buttons are disabled at the
   first and last positions.
4. **Given** a tablet or phone, **When** the visitor reaches the section, **Then** two cards
   (tablet) or one card plus the edge of the next (phone) are visible, with the buttons below the
   row on phones and no horizontal page overflow.
5. **Given** all testimonials fit the width, **When** the visitor views the section, **Then** the
   buttons are hidden.

---

### User Story 2 - Only genuine, approved testimonials are shown (Priority: P1)

The company adds a testimonial only when the client has agreed in writing to be quoted. Until at
least one testimonial exists, the section does not appear at all. Before launch, clearly marked
sample testimonials stand in and carry a visible "Sample" tag; the launch check blocks them.

**Why this priority**: The constitution forbids invented or unauthorised content. A fabricated or
unapproved quotation would damage the credibility the site exists to build, and could expose the
company legally.

**Independent Test**: With no approved testimonials, the home page shows no testimonials section.
Add one approved testimonial and the section appears with one card. A testimonial without a written
approval record is rejected by the content check.

**Acceptance Scenarios**:

1. **Given** no testimonials (approved, or samples before launch), **When** the home page loads,
   **Then** the section is not shown and the page goes from the clients section to the closing section.
2. **Given** a testimonial without a recorded approval (who approved and when) that is not marked
   as a sample, **When** the content is checked, **Then** the check fails and names it.
3. **Given** any sample testimonial, **When** the launch check runs, **Then** it fails, and each
   sample card shows a visible "Sample" tag.
4. **Given** a testimonial whose person's photo has no approval, **When** it is shown, **Then** the
   notch shows the person's initials instead of a photo.
5. **Given** a testimonial that names the client's organisation, **When** that organisation's name is
   not approved for display, **Then** the content check fails, so an unapproved organisation is never
   shown.

---

### Edge Cases

- Exactly one approved testimonial: one card is shown, centred, with no buttons.
- A very long quotation: the content check rejects quotations over the length limit, so cards stay
  even in height (all cards in a row are the same height).
- JavaScript is off: all cards are readable by scrolling the row; the buttons are not shown.
- Reduced motion: the row moves without animation.
- Very narrow screen (320px): no horizontal page overflow; quotation text stays readable.
- Star ratings: five stars on every card (FR-005); a real testimonial is accepted only with the
  client's five-star rating.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST show a testimonials section directly below the "Our Clients"
  section and above the closing "Have an Engineering Project in Mind?" section.
- **FR-002**: The section MUST follow the reference layout: a centred pill label and heading, a row
  of cards (3 on desktop, 2 on tablets, 1 plus the edge of the next on phones), and previous/next
  buttons at the sides (below the row on phones).
- **FR-003**: Each card MUST show the quotation, the person's name and their role, and a decorative
  quotation mark. The person's photo MUST appear in the notch at the card's lower-right corner only
  when the photo is approved; otherwise the notch shows the person's initials.
- **FR-004**: A testimonial MUST only be published with a recorded written approval from the client
  (who approved it and when). Testimonials MUST NOT be drafted, paraphrased or generated by the
  website team (constitution I).
- **FR-005**: Every card MUST show five stars. For a real testimonial, the content records the
  client's rating, and only five-star testimonials are accepted, so the stars always reflect what the
  client gave (constitution I).
- **FR-005a**: Sample testimonials MUST be marked as samples in the content, MUST use generic
  attributions (no real person, organisation or client name), MUST show a visible "Sample" tag on the
  card, and MUST make the launch check fail while any sample remains, so samples never reach the
  launched site.
- **FR-006**: The section MUST be hidden when there is no testimonial to show (approved, or a
  sample before launch).
- **FR-007**: An organisation name shown with a testimonial MUST belong to a client whose name is
  approved for display, using the existing client approval rules.
- **FR-008**: Visitors MUST be able to move through the cards with the buttons, swiping and the
  keyboard. The buttons MUST be disabled at the ends and hidden when everything fits or JavaScript
  is off. There is no automatic rotation.
- **FR-009**: Testimonials MUST be stored as editable content, in the order the company chooses, and
  not written into the page layout (constitution V).
- **FR-010**: The section MUST meet the site's accessibility rules: a labelled section, headings in
  order, each quotation marked up as a quotation with its attribution, readable contrast for all
  text, named buttons and a text alternative for each photo.
- **FR-011**: The section MUST use the design system's colours, type and components; any new value
  MUST be a proposed token documented as a design system proposal (constitution II).
- **FR-012**: The brief (`notes.md`) MUST describe the new home section, its layout and the approval
  rule.

### Key Entities *(include if feature involves data)*

- **Testimonial**: a client's quotation about the company. It has the quotation, the person's name,
  their role, an optional client organisation (one of the existing clients), an optional photo with
  its own approval, the approval record (who approved and when), a display order and, depending on
  a rating (five), or a sample flag instead of an approval record.
- **Client** (existing): an organisation the company has worked for, with separate approvals for
  showing its name and logo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The owner confirms, in a side-by-side comparison with the reference image (using test
  testimonials), that the section matches the reference layout.
- **SC-002**: Every quotation can be read in full without scrolling the page sideways at 320px,
  768px, 1280px and 1920px widths, and all cards in a row are the same height.
- **SC-003**: 100% of real (non-sample) testimonials have a recorded written approval, and no sample
  appears on the launched site; the content check blocks any that break this.
- **SC-004**: An automated accessibility check reports no serious or critical issues for the section.
- **SC-005**: Home page loading stays within the existing performance budgets: no added layout shift,
  and no new script beyond the shared carousel behaviour.

## Assumptions

- **Testimonials available today**: none. Five sample testimonials are written for now (enough to
  exercise the carousel: three visible on desktop plus two more), each marked as a sample; see
  Clarifications.
- **Heading and label**: the pill reads "Testimonials" and the heading "What Our Clients Say" (the
  reference's "What our client's say" with the grammar corrected). This is section wording, not a
  claim about the company.
- **Quotation length**: at most about 45 words, so four to five lines fit on a desktop card like the
  reference; the exact limit is set in planning.
- **Photos**: a person's photo needs its own written consent; without it, initials are shown.
- **Before launch**: releases made before `LAUNCHED` is set sync the samples to the production
  database, so the deployed site shows them, each tagged "Sample", exactly as it shows the drafted
  service and commitment wording today. After launch they cannot appear: the strict check rejects
  them, and the page leaves them out.
- **Test data**: automated tests use the sample testimonials and, for approval rules, separate
  test-only testimonials that are never synced to the live site.
- **Scope**: only the home page changes; no separate testimonials page.
