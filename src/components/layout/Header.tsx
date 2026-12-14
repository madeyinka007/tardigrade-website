import Link from "next/link";
import { getServiceMenu } from "@/db/queries/shared";
import { Disc } from "../shared/Icon";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { ServicesMenu } from "./ServicesMenu";

/** Same header on every page (FR-002): wordmark (no logo yet, FR-037), five links, Contact Us pill. */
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
          </ul>
        </nav>
        <div className="tg-nav__end">
          <Link className="tg-btn header-cta" href="/contact">
            Contact Us <Disc />
          </Link>
          <MobileNav services={services} />
        </div>
      </div>
    </header>
  );
}
