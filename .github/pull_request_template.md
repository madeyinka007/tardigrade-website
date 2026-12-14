## Change

<!-- What changed and why. Content changes: one company request per PR where possible. -->

## Company request (content changes)

- Request reference (email subject and date):
- Requested by:

## Content gate (constitution I)

- [ ] Every new or changed fact is traced to the company profile, the brief (notes.md) or the written request above
- [ ] Source of each new fact recorded (`sourceNote` on projects)
- [ ] Client names/logos shown only with written approval (`nameApproved` / `logoApproved` + `approvalNote`)
- [ ] Articles published only with `approvedBy` and `publishedAt`
- [ ] New photographs have alt text and a `source` in `content/media.yaml`

## Checks

- [ ] `pnpm content:validate` passes locally
- [ ] Preview reviewed (CI reports attached by the `pr` workflow)
