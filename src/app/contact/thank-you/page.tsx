import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({ title: "Thank You", description: "Your enquiry has been sent to Tardigrade Integrated Technology.", path: "/contact/thank-you", noindex: true });

export default function ThankYouPage() {
  return (
    <>
      <PageHero title="Thank You" lead="Your enquiry has been sent." crumbs={[{ name: "Contact Us", path: "/contact" }, { name: "Thank You", path: "/contact/thank-you" }]} />
      <section className="section container stack" aria-labelledby="next-title">
        <h2 className="h2" id="next-title">What happens next</h2>
        <p className="lead">Our team will review your enquiry and respond using the contact details you provided.</p>
        <p>
          <Link className="tg-btn" href="/services">Explore Our Services</Link>{" "}
          <Link className="tg-btn" href="/projects">View Our Projects</Link>
        </p>
      </section>
    </>
  );
}
