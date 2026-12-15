import { ServiceCards } from "@/components/home/ServiceCards";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { listServices } from "@/db/queries/services";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Engineering Services",
  description:
    "HVAC, mechanical, electrical and solar inverter engineering services in Nigeria: design, installation, commissioning, maintenance and technical support for buildings and industry.",
  path: "/services",
});

export default async function ServicesPage() {
  const services = await listServices();
  return (
    <>
      <PageHero
        title="Our Services"
        lead="Engineering Services for Modern Infrastructure"
        crumbs={[{ name: "Services", path: "/services" }]}
      />
      <section className="section container" aria-labelledby="intro-title">
        {/* Spec 009: no introductory text; the cards follow the heading. Per-service detail, capabilities
            and the engineering approach live on the service detail pages. */}
        <SectionHeader eyebrow="What we do" title="Engineering Services for Modern Infrastructure" id="intro-title" />
        <ServiceCards services={services} />
      </section>
      <CtaBand
        heading="Looking for the Right Engineering Solution?"
        body="Tell us about your technical requirements and we will recommend an appropriate solution."
        cta={{ label: "Request a Consultation", href: "/contact" }}
      />
    </>
  );
}
