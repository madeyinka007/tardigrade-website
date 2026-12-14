# Phase 0 Research: Header Navigation and "Get Quote" CTA

**Feature**: `002-header-nav-quote-cta` | **Date**: 2026-12-14 | **Plan**: [plan.md](plan.md)

The stack and architecture are unchanged from `specs/001-corporate-website` (Next.js App Router,
Server Components, vendored Tardigrade design system). No unknowns remained in Technical Context;
the items below record the design decisions.

## R1. How "Get Quote" pre-fills the enquiry form

**Decision**: "Get Quote" links to `/contact?intent=quote`. On a service detail page it links to
`/contact?intent=quote&service={slug}`. The contact page (already rendered on request) reads `intent`:
when it equals `quote`, the Subject field's default value is "Quote request". Unknown `intent` values
are ignored. After a validation error the form keeps whatever the visitor typed (including an emptied
Subject), because submitted values take precedence over defaults.

**Rationale**: Reuses the existing form and the existing `?service=` pre-selection (FR-006, FR-007,
FR-012). A query parameter works without JavaScript and is bookmarkable. No new fields are collected
(constitution VII).

**Alternatives considered**: a separate `/quote` page or form (duplicates the form, new route, scope
creep); a hidden "intent" field stored with the enquiry (new data collected; not needed because the
Subject carries the intent and is visible to the visitor).

## R2. Knowing the current service page from the header

**Decision**: a small client component `QuoteLink` (like the existing `NavLink`) uses the current
pathname; when it matches `/services/{slug}` it appends `&service={slug}`. It renders on the server
during static generation too, so the correct link is in the HTML without JavaScript.

**Rationale**: The header lives in the root layout, which does not receive route params; `NavLink`
already uses the same technique for `aria-current`.

**Alternatives considered**: passing the slug through layout props (not possible across App Router
layouts); always linking without the service (fails FR-007).

## R3. Six navigation links vs. the design system's five-link NavBar guidance

**Decision**: render six links (Home, About Us, Services, Projects, Blog, Contact) using the existing
`tg-nav__links` / `tg-nav__link` classes, and record a justified deviation (plan Complexity Tracking).
Propose to the design system that the NavBar allow up to six links when one is "Contact".

**Rationale**: Owner decision (spec Assumptions). Measured width at the 1024px breakpoint: wordmark
≈ 150px + six links with `space-6` gaps ≈ 530px + CTA ≈ 170px ≈ 850px of the available 960px, so it
fits without changing link styles.

**Alternatives considered**: dropping a link or moving Contact into the CTA (contradicts the owner's
instruction).

## R4. "Get Quote" visible on phones without opening the menu (FR-008, SC-001 at 320px)

**Decision**: show the header CTA at all widths. Below 768px use the design system's small button
(`tg-btn--sm`) without the arrow disc, and reduce the wordmark size via a proposed mobile token
(`--type-wordmark-m: 22px`). Budget at 320px (288px content width): wordmark ≈ 105px + gap 12px +
"Get Quote" ≈ 105px + gap 12px + menu disc 44px ≈ 278px.

**Rationale**: Keeps the CTA one tap away on mobile (SC-002) without overflow; uses existing
components and spacing tokens.

**Alternatives considered**: CTA only inside the mobile menu (fails FR-008); a floating action button
(new component, covers content).

## R5. CTA styling and the "one solid CTA per view" rule

**Decision**: keep the header CTA in the current outline style (`tg-btn` with the brand arrow disc on
tablet/desktop). The solid brand button remains reserved for each page's own primary action band.

**Rationale**: Constitution II / design-system rule of a single solid primary per view; the header is
visible on every view, so a solid header button would compete with each page's primary action.

## R6. Brief and documentation alignment

**Decision**: update `notes.md` (Primary Navigation, Header, Footer Quick Links, Global Calls to
Action) and `specs/001-corporate-website/contracts/routes.md` ("Global page chrome") so the governing
documents match the new header.

**Rationale**: Constitution VII requires CTAs from "the brief's CTA set" and the constitution names
`notes.md` as governing page structure; leaving it stale would make the new header non-compliant.
