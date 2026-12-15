# Content review checklist (constitution gate 1)

Use for every content pull request and before launch (T128).

- [ ] Every statement traces to the company profile, `notes.md` or a written company request (cite it in the PR).
- [ ] No invented clients, projects, certifications, awards, partnerships, statistics, budgets, dates, durations, warranties or performance figures.
- [ ] Client names/logos appear only with `nameApproved`/`logoApproved` and an `approvalNote`.
- [ ] Projects have a `sourceNote`; `completionDate` only when verified.
- [ ] Solar content limited to inverter installation, electrical integration, power distribution/connection works.
- [ ] Articles published only with `approvedBy`; suggested topics stay drafts until written and approved.
- [ ] No design-system sample copy, numbers ("15+", "89k"), prices or sample imagery.
- [ ] Photographs are authentic engineering imagery with alt text and a recorded source.
- [ ] British English; corporate, technically informed tone; no superlatives or unsupported leadership claims.
- [ ] Contact details match `content/company.yaml` exactly.

## Open items found during implementation (2026-12-14)

- "Consultation and Repair – Flour Mills Nigeria Plc, Agbara": service category not documented → kept as **draft**.
- Graphic Packaging International and Mandilas engagements: location not documented → shown as "Nigeria" until confirmed.
- All 12 client names: awaiting written approval → hidden.
- Service FAQs: none written, because answers need company confirmation → section omitted.
- Photographs, Privacy Policy text and approved articles: not yet supplied.

## Drafted service wording awaiting company sign-off (spec 004, 2026-12-14)

Source: the owner's written instruction of 2026-12-14 naming seven services, plus the brief. Each file
below carries `copyStatus: pending-signoff`; `pnpm content:validate --strict` (the launch gate) fails
until the company confirms the wording and the line is removed.

- [ ] Card summaries for all seven services (`cardSummary` in `content/services/*.md`, listed in `notes.md` Home Section 3).
- [ ] `content/services/renewable-energy.md`: name change from Solar Energy Systems; capabilities unchanged (three solar works only).
- [ ] `content/services/cctv-and-surveillance.md`: drawn from the Electrical Engineering list (CCTV, security, public address, cabling).
- [ ] `content/services/smart-home-automations.md`: owner's instruction only; the company to supply scope.
- [ ] `content/services/maintenance-and-consultations.md`: drawn from the brief's consultation, maintenance and support wording.
- [ ] Photographs for all seven services (cards show the neutral placeholder until supplied).

## Drafted commitment wording awaiting company sign-off (spec 006, 2026-12-14)

Source: the owner's written instruction of 2026-12-14 naming the four titles (Quality, Compliance,
Delivery, Cost Saving). `content/home.yaml` carries `commitmentsCopyStatus: pending-signoff`;
`pnpm content:validate --strict` fails until the company confirms the descriptions and the line is
removed.

- [ ] Descriptions of the four commitments (`commitments` in `content/home.yaml`, listed in `notes.md` Home Section 6).
- [ ] Client names and logos for the logo grid (written approval per client; the grid stays hidden until at least one is approved).

## Sample testimonials to replace (spec 007, 2026-12-15)

`content/testimonials.yaml` holds five sample testimonials (`sample: true`), shown before launch with
a "Sample" tag. `pnpm content:validate --strict` fails until every one is replaced by a real
testimonial with written approval (collect them with
[`docs/testimonial-request-email.md`](testimonial-request-email.md)).

- [ ] Replace or remove all five samples (`sample-facility-manager`, `sample-operations-director`, `sample-property-manager`, `sample-maintenance-lead`, `sample-procurement-officer`).
- [ ] At launch, set `LAUNCHED=true` in the app's build and runtime environment as well as the GitHub repository variable; otherwise the runtime safeguard that hides samples does nothing (the strict check still blocks them).
