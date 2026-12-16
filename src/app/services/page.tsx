import { ServiceCards } from "@/components/home/ServiceCards";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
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
      {/* Spec 009: the cards follow the banner directly (no label, heading or introduction; removed at the
          owner's request). Card titles are h2 under the banner's h1. Per-service detail, capabilities and
          the engineering approach live on the service detail pages. */}
      <section className="section container" aria-label="Our services">
        <ServiceCards services={services} headingLevel={2} />
      </section>
      <CtaBand
        heading="Looking for the Right Engineering Solution?"
        body="Tell us about your technical requirements and we will recommend an appropriate solution."
        cta={{ label: "Request a Consultation", href: "/contact" }}
      />
    </>
  );
}
