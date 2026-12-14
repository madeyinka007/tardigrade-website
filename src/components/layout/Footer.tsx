import Link from "next/link";
import { formatAddress, getCompanyInfo, getServiceMenu } from "@/db/queries/shared";
import { telHref } from "@/lib/site";

/** Same footer on every page (FR-002); contact details from company_info only (FR-029). No social links (FR-005). */
export async function Footer() {
  const [c, services] = await Promise.all([getCompanyInfo(), getServiceMenu()]);
  return (
    <div className="container footer-wrap">
      <footer className="tg-footer" aria-labelledby="footer-title">
        <h2 id="footer-title" className="visually-hidden">Site footer</h2>
        <div className="tg-footer__cols">
          <div>
            <Link className="tg-wordmark" href="/">tardigrade</Link>
            <p>{c.shortDescription}</p>
          </div>
          <nav aria-labelledby="footer-quick">
            <h3 id="footer-quick" className="footer-h">Quick Links</h3>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/projects">Projects</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-services">
            <h3 id="footer-services" className="footer-h">Our Services</h3>
            <ul>
              {services.map((s) => (
                <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className="footer-h">Contact Information</h3>
            <address>
              <ul>
                <li>{formatAddress(c)}</li>
                {c.phones.map((p) => (
                  <li key={p}><a href={telHref(p)}>{p}</a></li>
                ))}
                <li><a href={`mailto:${c.email}`}>{c.email}</a></li>
              </ul>
            </address>
          </div>
        </div>
        <div className="tg-footer__bottom">
          <span>© {new Date().getFullYear()} {c.name}. All rights reserved.</span>
          <Link href="/privacy-policy">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}
