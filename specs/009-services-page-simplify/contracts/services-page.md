# Contract: Services Page (`/services`)

Supersedes the `/services` section structure in `specs/001-corporate-website/contracts/routes.md`.

## Structure (server-rendered HTML, in order)

```html
<PageHero>  <h1>Our Services</h1> … breadcrumbs …
<section class="section container" aria-labelledby="intro-title">
  <div class="tg-head">
    <span class="tg-eyebrow">What we do</span>
    <h2 id="intro-title">Engineering Services for Modern Infrastructure</h2>
    <!-- no lead paragraphs -->
  </div>
  <ServiceCards>  seven cards, each a link to /services/{slug}
</section>
<CtaBand>  "Looking for the Right Engineering Solution?" + "Request a Consultation" → /contact
```

Nothing else in `main`: no per-service sections, no "Learn More" buttons, no "Our engineering
approach" section.

## Unchanged

- Page title and meta description.
- `/services/{slug}` detail pages (description, capabilities, process, projects, FAQs, CTA).
