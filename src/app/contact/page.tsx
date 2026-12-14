import { ContactDetails } from "@/components/contact/ContactDetails";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { LocationCard } from "@/components/contact/LocationCard";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { formatAddress, getCompanyInfo } from "@/db/queries/shared";
import { SERVICE_OPTIONS } from "@/lib/enquiry/schema";
import { issueFormTicket } from "@/lib/enquiry/ticket";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact Tardigrade Integrated Technology Limited in Akoka, Lagos about HVAC, mechanical, electrical or solar engineering projects. Call, email or send an enquiry.",
  path: "/contact",
});

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string; intent?: string }> }) {
  const { service, intent } = await searchParams;
  const preselect = SERVICE_OPTIONS.some((o) => o.value === service) ? service : undefined; // unknown → none
  const c = await getCompanyInfo();
  const ticket = issueFormTicket();
  return (
    <>
      <PageHero
        title="Contact Us"
        lead="Let's Discuss Your Engineering Requirements."
        crumbs={[{ name: "Contact Us", path: "/contact" }]}
      />
      <section className="section container" aria-label="Contact">
        <p className="lead section-intro">
          Have a project in mind or need professional engineering support? Get in touch with {c.name}. Our team is available to understand your requirements and discuss suitable engineering solutions.
        </p>
        <div className="detail-layout">
          <EnquiryForm
            preselect={preselect}
            defaultSubject={intent === "quote" ? "Quote request" : undefined} // contracts/contact-prefill.md
            formToken={ticket.formToken}
            startedAt={ticket.startedAt}
            turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
            phones={c.phones}
            email={c.email}
          />
          <div className="stack">
            <ContactDetails c={c} />
            <LocationCard address={formatAddress(c)} mapUrl={c.mapUrl} />
          </div>
        </div>
      </section>
      <CtaBand
        heading="Start a Conversation with Our Engineering Team."
        body="Prefer to talk? Call us directly to discuss your project or arrange a technical consultation."
        cta={{ label: "Call Our Team", href: `tel:${c.phones[0]?.replace(/[^+0-9]/g, "")}` }}
      />
    </>
  );
}
