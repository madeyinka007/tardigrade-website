# Contract: Services Page (`/services`)

Supersedes the `/services` section structure in `specs/001-corporate-website/contracts/routes.md`.

## Structure (server-rendered HTML, in order)

```html
<PageHero>  <h1>Our Services</h1> … breadcrumbs …
<section class="section container" aria-label="Our services">
  <ServiceCards headingLevel=2>  seven cards (titles are h2), each a link to /services/{slug}
</section>
<CtaBand>  "Looking for the Right Engineering Solution?" + "Request a Consultation" → /contact
```

Nothing else in `main`: no "What we do" label or heading, no introductory text, no per-service sections, no "Learn More" buttons, no "Our engineering
approach" section.

## Unchanged

- Page title and meta description.
- `/services/{slug}` detail pages (description, capabilities, process, projects, FAQs, CTA).
