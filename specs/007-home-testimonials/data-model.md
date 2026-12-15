# Data Model: Home Testimonials Section

## Testimonial (new table `testimonials`; source `content/testimonials.yaml`)

| Field | Column | Type | Rules |
|---|---|---|---|
| `slug` | `slug` | text, unique | Lower-case words joined by hyphens |
| `quote` | `quote` | text | Required; at most 40 words and 200 characters (research.md R3, measured); DB CHECK at 220 as an outer backstop |
| `personName` | `person_name` | text | Required; for a sample, starts with "Sample" |
| `personRole` | `person_role` | text | Required; at most 6 words |
| `client` | `client_id` | FK → clients, nullable | Optional; the client must have `nameApproved: true`; not allowed on a sample |
| `photo` | `photo_media_id` | FK → media, nullable | Optional; must be listed in `media.yaml`; not allowed on a sample |
| `photoApproved` | `photo_approved` | boolean, default false | Photo shown only when true; requires `photo` |
| `rating` | `rating` | smallint | Must be 5 (owner's choice, research.md R4); DB CHECK |
| `sample` | `sample` | boolean, default false | Sample testimonials: launch blocker (research.md R5) |
| `approvedBy` | `approved_by` | text, nullable | Required unless `sample`; not allowed on a sample |
| `approvedAt` | `approved_at` | date, nullable | Required unless `sample`; not allowed on a sample |
| (file order) | `sort_order` | integer | Display order |

DB CHECKs: `rating = 5`; `char_length(quote) <= 220`; `sample OR (approved_by IS NOT NULL AND
approved_at IS NOT NULL)`; `NOT photo_approved OR photo_media_id IS NOT NULL`;
`NOT sample OR (client_id IS NULL AND photo_media_id IS NULL)`;
`NOT sample OR (approved_by IS NULL AND approved_at IS NULL)`.

Grant: `SELECT` to `tg_reader` (no status column; like `clients`).

## Client (existing; unchanged)

Used only through `Client.nameApproved`: an organisation is shown with a testimonial only when true
(content rule rejects others).

## Read model (`listTestimonials()`)

```text
{ slug, quote, personName, personRole, organisation?: string, photo?: MediaInfo,
  initials: string, sample: boolean }[]   // ordered by sort_order
```

`organisation` only when the client's name is approved; `photo` only when `photoApproved`;
`initials` from the first letters of the first two words of `personName`. Rows with `sample = true`
are dropped when the `LAUNCHED` environment variable is `true` (research.md R5).
