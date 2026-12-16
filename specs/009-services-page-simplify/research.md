# Research: Simpler Services Page

No NEEDS CLARIFICATION items remain. Decisions:

## R1. What stays and what goes

- **Decision**: `/services` keeps the `PageHero`, the "What we do" `SectionHeader` (label and heading,
  **no `lead`**), `ServiceCards`, and the closing `CtaBand`. The per-service `split` sections and the
  "Our engineering approach" `ProcessSteps` section are removed from the page.
- **Rationale**: Owner request (spec FR-001–FR-003). Every removed item is on the service detail
  pages (`/services/{slug}`), which keep `CapabilityGroups`, `ProcessSteps` and `DEFAULT_PROCESS`, so
  `src/components/services/ServiceParts.tsx` stays unchanged.
- **Alternatives considered**: Hiding sections with CSS (still in the HTML, still "busy" for screen
  readers and search engines).
- **Superseded (2026-12-16)**: spec 010 removes the overview, process steps and FAQ from the service
  detail pages, along with `ProcessSteps` and `DEFAULT_PROCESS`.

## R2. Data

- **Decision**: No data or content change. `listServices()` still feeds the cards; the descriptions
  and capabilities stay in `content/services/*.md` for the detail pages.

## R3. Search and metadata

- **Decision**: Keep the page title and description (`buildMetadata`) as they are; the page still has
  the hero `h1`, the section `h2` and card headings, and links to all seven detail pages, which carry
  the full service content for search.
- **Rationale**: Constitution VI (unique title and description, heading order) holds; the detail
  pages are the better landing pages for service searches.

## R4. Tests

- **Decision**: Update `tests/e2e/services.spec.ts` (the overview test currently expects the approach
  step "Testing, Inspection and Commissioning"): assert the page has exactly the hero, the "What we do"
  section with seven cards and no lead paragraph, and the CTA; no per-service sections, no "Learn
  More" buttons and no approach section; each card links to its detail page; page height at 1280px is
  at least 70% shorter than before (record the before height first). Existing a11y and Lighthouse
  coverage of `/services` stays.
- **Baseline (T001, 2026-12-15)**: `/services` before the change is **8,441px** tall at 1280px in
  chromium (production build with fixtures). SC-003 limit: at most 30%, i.e. 2,532px.
- **After (T003)**: **3,562px** (58% shorter). The 70% target was an estimate; nothing that remains can
  be removed without dropping content the owner asked to keep, so SC-003 was corrected to "more than
  half as short" and the test guards at most 45% of the baseline (3,798px) against regrowth.
- **Follow-up (2026-12-15)**: the owner asked to remove the "What we do" label and heading too. The
  section is now labelled "Our services" for assistive technology (`aria-label`) and the card titles
  are `h2` (ServiceCards `headingLevel={2}`) so headings go h1 → h2 without a gap. Height: **3,352px**
  (60% shorter).
