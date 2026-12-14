import { ServiceCards } from "@/components/home/ServiceCards";
import { CapabilityGroups, DEFAULT_PROCESS, ProcessSteps } from "@/components/services/ServiceParts";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { listServices } from "@/db/queries/services";
import { buildMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { Disc } from "@/components/shared/Icon";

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
        <SectionHeader
          eyebrow="What we do"
          title="Engineering Services for Modern Infrastructure"
          id="intro-title"
          lead={
            <>
              <p>Tardigrade Integrated Technology delivers integrated engineering solutions across electrical, mechanical and HVAC systems, CCTV and surveillance, smart home automation, renewable energy, and maintenance and consultation.</p>
              <p>From system design and installation to maintenance and technical support, we provide practical solutions that meet the operational requirements of commercial buildings and industrial facilities.</p>
            </>
          }
        />
        <ServiceCards services={services} />
      </section>
      {services.map((s, i) => (
        <section key={s.slug} className="section container" aria-labelledby={`svc-${s.slug}`}>
          <div className="split">
            <div className="stack">
              <SectionHeader eyebrow={`0${i + 1}`} title={s.title} id={`svc-${s.slug}`} lead={s.fullDescription} />
              <Link className="tg-btn" href={`/services/${s.slug}`}>
                Learn More <Disc />
              </Link>
            </div>
            <CapabilityGroups groups={s.capabilityGroups} />
          </div>
        </section>
      ))}
      <section className="section container" aria-labelledby="approach-title">
        <SectionHeader eyebrow="Our engineering approach" title="From Technical Planning to Project Delivery" id="approach-title" />
        <ProcessSteps steps={DEFAULT_PROCESS} />
      </section>
      <CtaBand
        heading="Looking for the Right Engineering Solution?"
        body="Tell us about your technical requirements and we will recommend an appropriate solution."
        cta={{ label: "Request a Consultation", href: "/contact" }}
      />
    </>
  );
}
