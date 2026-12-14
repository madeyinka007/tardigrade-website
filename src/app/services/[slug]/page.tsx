import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WhyChoose } from "@/components/home/HomeSections";
import { JsonLd } from "@/components/layout/JsonLd";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CapabilityGroups, DEFAULT_PROCESS, FaqList, ProcessSteps } from "@/components/services/ServiceParts";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getHome } from "@/db/queries/home";
import { getService, listServices } from "@/db/queries/services";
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

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getService((await params).slug);
  if (!s) notFound();
  const { settings } = await getHome();
  return (
    <>
      <PageHero title={s.title} lead={s.shortDescription} image={s.image} crumbs={[{ name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }]} />
      <JsonLd data={serviceLd(s)} />
      <section className="section container" aria-labelledby="overview-title">
        <div className="split">
          <SectionHeader eyebrow="Service overview" title={s.title} id="overview-title" />
          <Prose source={s.fullDescription} className="lead" />
        </div>
      </section>
      <section className="section container" aria-labelledby="cap-title">
        <SectionHeader eyebrow="Technical capabilities" title="What We Deliver" id="cap-title" />
        <CapabilityGroups groups={s.capabilityGroups} />
      </section>
      <section className="section container" aria-labelledby="approach-title">
        <SectionHeader eyebrow="Our approach" title="How We Plan, Execute and Support" id="approach-title" />
        <ProcessSteps steps={s.processSteps?.length ? s.processSteps : DEFAULT_PROCESS} />
      </section>
      {s.projects.length > 0 && (
        <section className="section container" aria-labelledby="projects-title" data-testid="relevant-projects">
          <SectionHeader eyebrow="Relevant projects" title={`${s.title} Projects`} id="projects-title" />
          <div className="grid grid--3">
            {s.projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}
      <WhyChoose items={settings.whyChoose} title="Why Choose Tardigrade" />
      {s.faqs && s.faqs.length > 0 && (
        <section className="section container" aria-label="Frequently asked questions">
          <FaqList faqs={s.faqs} title="Frequently Asked Questions" />
        </section>
      )}
      <CtaBand
        heading={`Let's Discuss Your ${s.title} Requirements.`}
        body="Share your project details and our technical team will respond."
        cta={{ label: "Request a Consultation", href: `/contact?service=${s.slug}` }}
      />
    </>
  );
}
