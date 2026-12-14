import { NavLink } from "./NavLink";

/** Mobile navigation on <details>: works without JS; MenuEnhancer adds Esc/focus handling. */
export function MobileNav({ services }: { services: { slug: string; title: string }[] }) {
  return (
    <details className="mobile-nav" data-mobile-nav>
      <summary className="tg-disc tg-disc--light tg-disc--lg mobile-nav__toggle" aria-label="Menu">
        <span className="tg-i tg-i--menu" aria-hidden="true" />
      </summary>
      <nav className="mobile-nav__panel" aria-label="Mobile">
        <ul>
          <li><NavLink href="/">Home</NavLink></li>
          <li><NavLink href="/about">About Us</NavLink></li>
          <li>
            <NavLink href="/services">Services</NavLink>
            <ul className="mobile-nav__sub">
              {services.map((s) => (
                <li key={s.slug}><NavLink href={`/services/${s.slug}`}>{s.title}</NavLink></li>
              ))}
            </ul>
          </li>
          <li><NavLink href="/projects">Projects</NavLink></li>
          <li><NavLink href="/blog">Blog</NavLink></li>
          <li><NavLink href="/contact">Contact Us</NavLink></li>
        </ul>
      </nav>
    </details>
  );
}
