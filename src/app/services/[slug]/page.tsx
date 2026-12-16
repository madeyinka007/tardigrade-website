import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/layout/JsonLd";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CapabilityGroups } from "@/components/services/ServiceParts";
import { ServiceSidebar } from "@/components/services/ServiceSidebar";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getService, listServices } from "@/db/queries/services";
import { getCompanyInfo } from "@/db/queries/shared";
import { serviceLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getService((await params).slug);
  if (!s) return {};
  return buildMetadata({ title: s.seoTitle ?? s.title, description: s.seoDescription ?? s.shortDescription, path: `/services/${s.slug}`, image: s.image?.src });
}

/** Project images fill half the main column (two per row from 768px; the column is two thirds of the page from 1024px). */
const PROJECT_SIZES = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

/**
 * Service detail (spec 010, contracts/service-detail-page.md): banner, then a two-column area with the
 * capabilities and relevant projects in the main column and the services sidebar beside it, then the CTA.
 * The overview text, process steps, FAQ and "Why Choose" were removed at the owner's request.
 */
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getService((await params).slug);
  if (!s) notFound();
  const [services, company] = await Promise.all([listServices(), getCompanyInfo()]);
  return (
    <>
      <PageHero title={s.title} lead={s.shortDescription} image={s.image} crumbs={[{ name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }]} />
      <JsonLd data={serviceLd(s)} />
      <div className="section container detail-layout service-layout">
        <div className="service-main">
          <section aria-labelledby="cap-title">
            <SectionHeader eyebrow="Technical capabilities" title="What We Deliver" id="cap-title" />
            <CapabilityGroups groups={s.capabilityGroups} />
          </section>
          {s.projects.length > 0 && (
            <section aria-labelledby="projects-title" data-testid="relevant-projects">
              <SectionHeader eyebrow="Relevant projects" title={`${s.title} Projects`} id="projects-title" />
              <div className="grid grid--2">
                {s.projects.map((p) => (
                  <ProjectCard key={p.slug} project={p} sizes={PROJECT_SIZES} />
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="service-aside">
          <ServiceSidebar services={services} current={s} company={company} />
        </aside>
      </div>
      <CtaBand
        heading={`Let's Discuss Your ${s.title} Requirements.`}
        body="Share your project details and our technical team will respond."
        cta={{ label: "Request a Consultation", href: `/contact?service=${s.slug}` }}
      />
    </>
  );
}
