# Content guide for the website team

There is no administrator dashboard in this release. The company sends approved changes in writing;
the website team edits files in `content/`, opens a pull request, and merges it. Every merge is a
release that can be undone. Target: live within one working day of the request (SC-008).
Rules: constitution Principle I (verified content only) and contracts/content-release.md.

## Workflow

1. Receive the company's written request (email). Note its subject and date.
2. `git switch -c content/<short-description>`.
3. Edit the files below. Run `pnpm content:validate` until it passes.
4. Preview locally: `pnpm content:sync && pnpm dev`.
5. Open a pull request; complete the template (request reference, source of each new fact, approvals).
6. A reviewer checks the content gate and approves; merge. The `release` workflow publishes it.

## Files

| File | What it controls |
|---|---|
| `content/company.yaml` | Name, description, address, phones, email, technical contact, vision, mission, values, HSE commitments. Phones and email appear everywhere from here only. |
| `content/home.yaml` | Hero slides (exactly 3), introduction, five strengths (kept for reference, not shown), quality section, final CTA, and the four commitments of the "Our Clients" section (spec 006: `title` ≤ 3 words; `description` one sentence, ≤ 12 words and ≤ 72 characters; `icon` one of `quality`, `compliance`, `delivery`, `cost-saving`, each used once), with optional `commitmentsCopyStatus` |
| `content/services/<slug>.md` | One file per service (exactly seven, spec 004). Front-matter: `order`, `icon`, `cardSummary` (home card: ≤ 12 words and ≤ 48 characters, one sentence), capabilities, FAQs, SEO, optional `copyStatus`. Body: full description. Since spec 010 the page shows only the capabilities (and relevant projects); the body, `processSteps` and `faqs` are kept but not displayed. |
| `content/service-categories.yaml` | Project filter categories, one per service. |
| `content/projects/<slug>.md` | One file per project. Body sections `# Overview`, `# Scope`, `# Execution` (each optional). |
| `content/articles/<slug>.md` | Blog articles. |
| `content/pages/privacy-policy.md` | Privacy Policy. |
| `content/clients.yaml` | Client names and logos with approval flags. |
| `content/testimonials.yaml` | Home testimonials (spec 007): `quote` (≤ 40 words, ≤ 200 characters), `personName`, `personRole` (≤ 6 words), optional `client` (a client with an approved name), optional `photo` with `photoApproved`, `rating` (must be 5), and either `approvedBy` + `approvedAt` (the client's written approval) or `sample: true`. File order is display order. |
| `content/media.yaml` + `content/media/` | Photographs (Git LFS) with alt text and source. |

## Wording awaiting sign-off

Set `copyStatus: pending-signoff` in a service file whose wording the company has not yet confirmed
(for the home commitments, `commitmentsCopyStatus: pending-signoff` in `content/home.yaml`).
`pnpm content:validate` then warns, and `pnpm content:validate --strict` (used for releases once the
site is launched) fails, so drafted wording cannot reach the launched site unconfirmed. Remove the
line when the company confirms the wording in writing, and tick the item in
`docs/content-review-checklist.md`.

## Adding a project

```markdown
---
title: Chiller Installation
client: four-points-hotel        # optional; must exist in clients.yaml
location: Ekot Ekpene
categories: [hvac]               # hvac, mechanical, electrical, solar (one or more)
projectType: Installation        # optional
summary: One or two factual sentences (max 240 characters).
featuredMedia: projects/chiller-01.jpg   # optional; must be in media.yaml
gallery:
  - { media: projects/chiller-02.jpg, caption: Chiller during commissioning }
completionDate: 2025-06-30       # only with the next line, and only if the company confirmed it
completionDateVerified: true
featuredOnHome: false            # at most 6 projects
sourceNote: Company email 12 Jan 2027 (subject "Project list update").
status: published                # draft keeps it off the site
---
# Overview

Factual paragraph(s).

# Scope

- What Tardigrade did.
```

Never add budgets, durations, performance figures or other details the company has not confirmed.
Leave a section out rather than filling it with general text.

## Photographs

1. Put the file in `content/media/<folder>/<name>.jpg` (JPEG/PNG/WebP, at least 2000 px wide for heroes).
2. Add an entry to `content/media.yaml`:
   `- { key: projects/chiller-01.jpg, alt: "Technician commissioning a water-cooled chiller", source: company_profile }`
3. Alt text describes what the photo shows. Use `decorative: true` only for purely decorative images.
4. Only engineering photography (no residential construction or generic office stock).

## Testimonials

Only publish a client's words with their written permission. Send
[`docs/testimonial-request-email.md`](testimonial-request-email.md), keep the reply, and record
`approvedBy` (their name and role) and `approvedAt` (date). Replace one sample entry at a time:
remove `sample: true`, put in the real quote, name and role, and add the approval fields. A photo
needs `photoApproved: true` and its own consent; without it the card shows initials. Samples are
allowed only before launch: `pnpm content:validate --strict` fails while any remain.

## Client names and logos

Set `nameApproved: true` (and `logoApproved: true` for the logo) only after the company confirms in
writing that the client agreed. Record who approved and when in `approvalNote`.

## Articles

Draft with `status: draft`. Publish only after the company approves: add `approvedBy`, `publishedAt`
and set `status: published`. Images use `![alt](media:<key> "Caption")`; headings `##` to `####`;
pull quotes with `>`; tables in GitHub style. Raw HTML is not allowed.

## Undoing a change

Revert the merge commit with a new pull request (see docs/operations.md "Rollback").
