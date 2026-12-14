# Feature Specification: Simpler, Consistent Home Hero Slider

**Feature Branch**: `003-hero-slider-refresh`

**Created**: 2026-12-14

**Status**: Draft

## Clarifications

### Session 2026-12-14

- Q: One call to action per slide, or keep the primary + secondary pair? → A: One button per slide, leading to the related service (FR-005).
- Q: Use the proposed short wording? → A: Yes, as written in FR-002.

**Input**: User description: "the caption text is too long keep it short and simple. the font size is too big as well. make the slider look cool and simple and consistent."

**Builds on**: `specs/001-corporate-website` (home hero slider, FR-007) and `specs/002-header-nav-quote-cta`.
Today each slide has a 9–12 word headline shown very large (up to five lines before a fix, two lines
now on desktop) and a 25–35 word paragraph.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand each slide at a glance (Priority: P1)

A visitor lands on the home page and, within a few seconds, reads the whole slide (a short label, a
short headline and one short line of supporting text) without scrolling or squinting, on a phone or a
large screen.

**Why this priority**: The hero is the first thing every visitor sees; long, oversized text slows
understanding and pushes the calls to action down.

**Independent Test**: View each of the three slides at 320px, 768px, 1280px and 1920px; time how long
representative visitors take to say what the slide offers; check text length and line counts.

**Acceptance Scenarios**:

1. **Given** any slide, **When** it is shown, **Then** its headline has at most 6 words and its supporting
   line at most 15 words.
2. **Given** any screen width from 320px to 1920px, **When** a slide is shown, **Then** the headline takes
   no more than 2 lines and the supporting line no more than 3 lines.
3. **Given** a large desktop screen, **When** a slide is shown, **Then** the headline is clearly smaller than
   today (about half the current size) while still being the most prominent text on the page.
4. **Given** a phone, **When** the page loads, **Then** the headline, supporting line and the slide's button
   are all visible on the first screen without scrolling.

---

### User Story 2 - A slider that feels polished and consistent (Priority: P1)

As the slides change, every slide looks like part of one set: the same layout, text position, sizes,
button placement and image treatment. Changes feel smooth and modern but calm, and the visitor can
always see which slide they are on and how many there are.

**Why this priority**: Inconsistent slides look unfinished and undermine the company's precision
positioning; a calm, polished slider builds credibility.

**Independent Test**: Step through all three slides by each control and on autoplay at several widths;
compare positions and sizes; check motion with reduced-motion turned on.

**Acceptance Scenarios**:

1. **Given** the three slides, **When** compared side by side, **Then** the label, headline, supporting line
   and buttons sit in the same position with the same sizes and spacing on every slide.
2. **Given** a slide change, **When** the next slide appears, **Then** its text eases in after the image
   transition, without bouncing, flashing or large movement.
3. **Given** autoplay is running, **When** the visitor looks at the slide indicators, **Then** the current
   indicator shows how long until the next slide, and a counter shows the position (e.g. "02 / 03").
4. **Given** the visitor's device asks for reduced motion, **When** slides change, **Then** there is no
   animated movement or progress animation, and autoplay stays off (as today).
5. **Given** the slider, **When** the visitor uses previous/next, the indicators, keyboard arrows, swipe or
   pause, **Then** all controls behave as today (001 FR-007).

---

### Edge Cases

- **Photographs not yet supplied**: slides keep the neutral placeholder; the text stays readable and
  the layout is the same as with photos.
- **Very bright or busy photographs** (when supplied): text remains readable (sufficient contrast) on
  every slide.
- **JavaScript unavailable**: all three slides' text and buttons remain reachable, as today; the
  progress indicator and text animation are simply absent.
- **Paused slider**: the progress indicator stops and shows that the slider is paused.
- **320px screens**: the single button fits without overflowing; nothing is cut off.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each slide MUST have a short label (at most 3 words), a headline of at most 6 words and a
  supporting line of at most 15 words (one sentence).
- **FR-002**: The slide wording MUST stay factual and tied to the company's documented services (HVAC;
  electrical and power systems; consultation, installation, repairs and maintenance), with no new
  claims (constitution Principle I). Approved by the owner 2026-12-14 (company sign-off before launch):

  | Slide | Label | Headline | Supporting line |
  |---|---|---|---|
  | 1 | HVAC | Comfortable Spaces, Reliable HVAC | We design, install and maintain HVAC for offices, hotels and industry. |
  | 2 | Electrical | Power Systems You Can Rely On | Electrical installations, power distribution, generators, UPS and solar inverters. |
  | 3 | Engineering | Engineering Support, End to End | Consultation, installation, repairs and maintenance from one experienced team. |

- **FR-003**: The headline MUST be displayed at a smaller size than today: on large screens about half
  the current size, scaling down on tablets and phones, and never more than 2 lines at any width from
  320px to 1920px.
- **FR-004**: All slides MUST share one layout: the same text alignment and position, the same sizes and
  spacing, the same button placement, and the same image darkening so text contrast is consistent.
- **FR-005**: Each slide MUST offer exactly one call to action, leading to the related service:
  slide 1 "Explore HVAC Solutions" → HVAC Solutions page; slide 2 "Explore Electrical Solutions" →
  Electrical Engineering page; slide 3 "Discover Our Services" → Services overview. The secondary
  buttons ("Discuss Your Project", "Talk to Our Team", "Start a Conversation") are removed; enquiries
  remain one click away through the header "Get Quote" button (spec 002). This supersedes the
  "primary and secondary CTA on every slide" part of 001 FR-007 for this slider.
- **FR-006**: When a slide appears, its text MUST ease in gently after the image changes (a short,
  subtle fade or rise); no bounce, flash or large motion.
- **FR-007**: During autoplay the active indicator MUST show progress toward the next slide, and a
  position counter (e.g. "01 / 03") MUST be visible; both stop when paused.
- **FR-008**: Under reduced-motion preferences there MUST be no animation (text easing, progress or slide
  movement) and no autoplay.
- **FR-009**: All existing slider behaviour and accessibility MUST be kept (001 FR-007, constitution
  Principle III): three slides, visible indicators, previous/next, keyboard and swipe navigation, a pause
  control, at least 6 seconds per slide, pause on hover/focus, hidden slides not focusable, and all
  slides reachable without JavaScript.
- **FR-010**: The brief (`notes.md`, Home Section 1) MUST be updated to the approved wording and the
  single call to action per slide, so the governing content and the site match.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a 5-second test, at least 8 of 10 representative visitors can say what a slide offers.
- **SC-002**: At 320px, 768px, 1280px and 1920px, every slide's headline fits in at most 2 lines and
  the headline, supporting line and the slide's button are visible without scrolling.
- **SC-003**: Measured side by side, every slide's text block and buttons sit within 4px of the same
  position and use identical sizes.
- **SC-004**: Accessibility audits of the home page report zero serious or critical issues; all slider
  controls work by keyboard alone.
- **SC-005**: The home page still meets the site's speed targets (main content visible within 2.5
  seconds on mobile, no visible layout shift).

## Assumptions

- **Scope**: only the home page hero slider changes. Page heroes on inner pages, other sections and
  the header are unchanged.
- **Approval**: the owner approved the FR-002 wording on 2026-12-14; the company signs it off before
  launch. Shortening the brief's copy is allowed (spec 001: copy "lightly edited for length"), and the
  brief is updated to match (FR-010).
- **Visual source**: styling stays within the Tardigrade design system; any new size or motion values
  are proposed to the design system first (constitution Principle II).
- **Slide count**: three slides, unchanged.
- **Photography**: still to be supplied by the company; the design must work with and without photos.
