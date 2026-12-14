import Link from "next/link";
import { NavLink } from "./NavLink";

/**
 * Services link plus a disclosure button listing the four services (research.md G5). Without JS
 * the button stays hidden and "Services" is a plain link to /services; MenuEnhancer reveals it.
 */
export function ServicesMenu({ services }: { services: { slug: string; title: string }[] }) {
  return (
    <li className="nav-services" data-disclosure>
      <NavLink href="/services">Services</NavLink>
      <button type="button" className="nav-disclosure" aria-expanded="false" aria-controls="services-menu" hidden>
        <span className="visually-hidden">Show services</span>
        <span className="tg-i tg-i--chevron-down" aria-hidden="true" />
      </button>
      <ul id="services-menu" className="nav-menu" hidden>
        {services.map((s) => (
          <li key={s.slug}>
            <NavLink href={`/services/${s.slug}`} className="nav-menu__link">
              {s.title}
            </NavLink>
          </li>
        ))}
        <li>
          <Link className="nav-menu__link nav-menu__all" href="/services">
            All Services
          </Link>
        </li>
      </ul>
    </li>
  );
}
