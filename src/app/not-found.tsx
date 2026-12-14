import Link from "next/link";
import { Disc } from "@/components/shared/Icon";

export const metadata = { title: "Page Not Found | Tardigrade Integrated Technology", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section container stack not-found">
      <span className="tg-eyebrow">Error 404</span>
      <h1 className="h1">We couldn&apos;t find that page.</h1>
      <p className="lead">The page may have moved or is no longer available. These links will help you continue.</p>
      <ul className="tg-tabs plain-list">
        <li><Link className="tg-btn" href="/">Home <Disc /></Link></li>
        <li><Link className="tg-btn" href="/services">Our Services <Disc /></Link></li>
        <li><Link className="tg-btn tg-btn--solid" href="/contact">Contact Us <Disc /></Link></li>
      </ul>
    </section>
  );
}
