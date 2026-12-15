# Data Model: Home Latest Articles Section

No schema, content or migration change.

## Article (existing; read only)

Read through the published-articles view (`v_published_articles`: `status = 'published'` and
`published_at <= now()`; publishing requires `approvedBy` and `publishedAt` in content).

| Field used | Source | Use |
|---|---|---|
| `slug` | articles.slug | Link `/blog/{slug}` |
| `title` | articles.title | Card title (clamped to 3 lines visually) |
| `category` | article_categories.title | Label in the photo notch |
| `publishedAt` | articles.published_at | Date in the meta line; sort key (newest first) |
| `authorName` | articles.author_name (optional) | "By {author}"; omitted when absent |
| `image` | articles.featured_media_id (optional) | Photo, else the neutral placeholder |

## Read model (`latestArticles(limit = 3)`)

```text
ArticleCard[]   // the existing card shape, newest first (published_at desc, id desc), at most 3
```
