# Feature Specification: Home Latest Articles Section

**Feature Branch**: `008-home-latest-articles`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "let's have a latest articles feature beneath the testimonials layer.
use the attached screenshot to design this layer. [reference image]"

**Reference layout (owner-supplied image, saved as `reference.png`)**: a light section. A small
outlined pill label "Latest Articles" is centred above a centred heading. Below, a row of three white
cards with rounded corners. Each card has a photo with rounded corners and the article's category in
a label notched into the photo's lower-right corner; under the photo a meta line with a calendar
icon and date and a person icon with "By {author}"; the article title (two lines); and "Read More"
with a small round arrow, dark at rest and in the brand colour on the hovered card. Only the layout
and behaviour are adopted. The sample photos, titles, dates, author and "Architect" category in the
image are not.

## Clarifications

### Session 2026-12-15

- Q: The three existing articles are drafts awaiting approval; publish them now or keep the section
  hidden? → A: Keep it hidden until the company approves and publishes articles (option A). Build
  and test with test articles.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See and open the latest articles from the home page (Priority: P1)

A prospective client scrolling the home page reaches a "Latest Articles" section below the
testimonials. They see the three most recent published articles, each with a photo, category, date,
author and title, and open one by choosing its card. This shows that the company shares useful
engineering knowledge and leads visitors into the blog.

**Why this priority**: The owner asked for this section; it is the only home section that leads to
the blog.

**Independent Test**: With at least three published articles, open the home page at desktop width
and compare the section with the reference. Choose a card and check it opens that article.

**Acceptance Scenarios**:

1. **Given** at least three published articles and the home page at desktop width, **When** the
   visitor reaches the section below the testimonials, **Then** they see the centred pill label and
   heading and three cards in a row, newest first.
2. **Given** a card, **When** the visitor reads it, **Then** it shows the article's photo (or the
   neutral placeholder), its category in the notch on the photo, the publication date, "By
   {author}" when the article has an author, the title, and "Read More" with an arrow.
3. **Given** a card, **When** the visitor clicks anywhere on it or tabs to it and presses Enter,
   **Then** that article's page opens; the whole card is one link named by the article title.
4. **Given** pointer hover or keyboard focus on a card, **When** it is highlighted, **Then** its
   arrow turns the brand colour, the same for pointer and keyboard.
5. **Given** a tablet or phone, **When** the visitor reaches the section, **Then** the cards show
   two per row (tablet, with the third below) or one per row (phone), with no horizontal page
   overflow.

---

### Edge Cases

- No published article: the section is not shown; the page goes from the testimonials to the closing
  section.
- One or two published articles: only those cards are shown, centred.
- An article without an author: the meta line shows the date only.
- An article without a photo: the card shows the neutral placeholder, like the blog.
- A long title: at most three lines on desktop; longer titles are cut with an ellipsis, and the full
  title remains the link's name.
- JavaScript off: everything works (plain links).
- Very narrow screen (320px): no horizontal page overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST show a "Latest Articles" section directly below the testimonials
  section and above the closing "Have an Engineering Project in Mind?" section.
- **FR-002**: The section MUST follow the reference layout: a centred pill label and heading and up
  to three article cards in a row on desktop, two per row on tablets and one per row on phones.
- **FR-003**: The section MUST show the three most recently published articles, newest first, using
  only articles already published on the blog (with the company's approval and a publication date).
- **FR-004**: Each card MUST show the photo or placeholder, the category label in a notch on the
  photo, the publication date, "By {author}" when an author is recorded, the title and "Read More"
  with an arrow; the whole card MUST be a single link to the article.
- **FR-005**: Hovering or focusing a card MUST change its arrow to the brand colour, identically for
  pointer and keyboard.
- **FR-006**: The section MUST be hidden when no article is published.
- **FR-007**: The section MUST stay hidden on the live site until the company approves and publishes
  at least one article; the three drafted articles are not published by this feature. The section
  is built and checked with test articles.
- **FR-008**: The section MUST meet the site's accessibility rules: a labelled section, headings in
  order, one named link per card, readable contrast, and a visible focus outline.
- **FR-009**: The section MUST use the design system's colours, type and components, matching the
  blog's article cards; any new value MUST be a proposed token documented as a design system
  proposal (constitution II).
- **FR-010**: The brief (`notes.md`) MUST describe the new home section.

### Key Entities *(include if feature involves data)*

- **Article** (existing): a blog article with a title, category, optional author, photo, publication
  date and approval. Only published articles appear.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The owner confirms in a side-by-side comparison with the reference image (using test
  articles) that the section matches the reference layout.
- **SC-002**: A visitor can open any of the three latest articles from the home page in one click or
  one key press.
- **SC-003**: All cards in a row are the same height, and every title and meta line is readable
  without scrolling sideways at 320px, 768px, 1280px and 1920px widths.
- **SC-004**: An automated accessibility check reports no serious or critical issues for the
  section.
- **SC-005**: Home page loading stays within the existing performance budgets: no added layout
  shift and no new script.

## Assumptions

- **Heading and label**: the pill reads "Latest Articles" and the heading "Read Our Latest News", as
  in the reference with capitalisation matching the other home headings.
- **No carousel**: the reference shows three cards with no previous/next buttons, so the section is
  a fixed row of the three latest articles.
- **No "View all" button**: the reference has none; the blog is reached from the main menu and from
  each card. (Can be added later.)
- **No excerpt or reading time** on these cards, unlike the blog listing, to match the reference.
- **Test data**: layout and tests use the existing published test articles, never synced to the live
  site.
- **Scope**: only the home page changes; the blog's own cards are unchanged.
