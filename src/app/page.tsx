import { HeroSlider } from "@/components/home/HeroSlider";
import { Clients, FeaturedProjects, IntroSplit, QualitySafety, WhyChoose } from "@/components/home/HomeSections";
import { ServiceCards } from "@/components/home/ServiceCards";
import { CtaBand } from "@/components/shared/CtaBand";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getHome } from "@/db/queries/home";
import { buildMetadata } from "@/lib/seo/metadata";
import { POSITIONING, SITE_NAME } from "@/lib/site";

export const metadata = buildMetadata({
  title: `${SITE_NAME} | HVAC, Mechanical, Electrical and Solar Engineering in Nigeria`,
  absoluteTitle: true,
  description:
    "Lagos-based engineering contractor since 2015: HVAC, mechanical, electrical and solar inverter installation, commissioning and maintenance for commercial and industrial clients.",
  path: "/",
});

export default async function HomePage() {
  const { settings, slides, services, projects, clients } = await getHome();
  return (
    <>
      <h1 className="visually-hidden">
        {SITE_NAME}: {POSITIONING}
      </h1>
      <HeroSlider slides={slides} />
      <IntroSplit heading={settings.introHeading} body={settings.introBody} />
      <section className="section container" aria-labelledby="services-title">
        <SectionHeader
          eyebrow="Our services"
          title="Comprehensive Engineering Solutions"
          id="services-title"
          lead="We provide integrated engineering services designed to meet the operational requirements of modern buildings, commercial facilities, and industrial environments."
        />
        <ServiceCards services={services} />
      </section>
      <WhyChoose items={settings.whyChoose} />
      <FeaturedProjects projects={projects} />
      <Clients clients={clients} />
      <QualitySafety heading={settings.qualityHeading} body={settings.qualityBody} />
      <CtaBand heading={settings.finalCtaHeading} body={settings.finalCtaBody} cta={{ label: "Discuss Your Project", href: "/contact" }} id="final-cta" />
    </>
  );
}
