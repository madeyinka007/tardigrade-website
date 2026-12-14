# Data Model: Home Clients Section with Four Commitments

## Commitment (new; stored in `home_settings.commitments`, source `content/home.yaml` `commitments`)

| Field | Type | Rules |
|---|---|---|
| `title` | text | Required, at most 3 words. Launch values: Quality, Compliance, Delivery, Cost Saving (owner-supplied) |
| `description` | text | Required, one sentence, at most 12 words and 72 characters (fits two lines at 1280px; research.md R5) |
| `icon` | enum `COMMITMENT_ICONS` | `quality`, `compliance`, `delivery`, `cost-saving`; unique within the list |

- **List rules**: exactly 4 items in content (Zod `length(4)`); the DB CHECK allows 0 or 4
  (0 only between migration and sync, research.md R6). Order in the list is display order.
- **Number**: derived from the position ("01." … "04."), not stored.
- **Sign-off**: `commitmentsCopyStatus: pending-signoff` in `content/home.yaml` (not stored). The
  content check gives a launch warning (an error with `--strict`) while it is present.

## Home settings (existing, `home_settings`)

- New column `commitments jsonb NOT NULL DEFAULT '[]'`, CHECK
  `jsonb_array_length(commitments) IN (0, 4)`. Migration `drizzle/0003_home_commitments.sql`.
- `whyChoose` stays unchanged (not shown on the site since PR #7 and the service-page removal).

## Client (existing, `clients`; unchanged)

| Field | Use in this feature |
|---|---|
| `name` | Shown as text, or as the logo's `alt` |
| `nameApproved` | Client appears in the grid only when true |
| `logoApproved`, `logoMediaId` | Logo shown only when approved; otherwise the name as text |

Ordered by `name`. Grid omitted when no client has `nameApproved`.

## Read model (`getHome()`)

```text
settings.commitments: { title, description, icon }[]   // 0 or 4
clients: { name, logo?: MediaInfo }[]                  // unchanged
```
