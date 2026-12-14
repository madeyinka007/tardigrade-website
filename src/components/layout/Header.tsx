import Link from "next/link";
import { getServiceMenu } from "@/db/queries/shared";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { QuoteLink } from "./QuoteLink";
import { ServicesMenu } from "./ServicesMenu";

/** Same header on every page (001 FR-002; 002 FR-001): wordmark (no logo yet), six links, header CTA. */
export async function Header() {
  const services = await getServiceMenu();
  return (
    <header className="site-header">
      <div className="tg-nav container">
        <Link className="tg-wordmark" href="/" aria-label="Tardigrade Integrated Technology, home">
          tardigrade
        </Link>
        <nav aria-label="Primary" className="primary-nav">
          <ul className="tg-nav__links">
            <li><NavLink href="/">Home</NavLink></li>
            <li><NavLink href="/about">About Us</NavLink></li>
            <ServicesMenu services={services} />
            <li><NavLink href="/projects">Projects</NavLink></li>
            <li><NavLink href="/blog">Blog</NavLink></li>
            <li><NavLink href="/contact">Contact</NavLink></li>
          </ul>
        </nav>
        <div className="tg-nav__end">
          <QuoteLink />
          <MobileNav services={services} />
        </div>
      </div>
    </header>
  );
}
