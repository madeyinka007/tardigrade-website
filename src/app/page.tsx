import { HeroSlider } from "@/components/home/HeroSlider";
import { LatestArticles } from "@/components/home/LatestArticles";
import { ClientsSection } from "@/components/home/ClientsSection";
import { IntroSplit } from "@/components/home/HomeSections";
import { ProjectsShowcase } from "@/components/home/ProjectsShowcase";
import { ServicesCarousel } from "@/components/home/ServicesCarousel";
import { Testimonials } from "@/components/home/Testimonials";
import { CtaBand } from "@/components/shared/CtaBand";
import { latestArticles } from "@/db/queries/articles";
import { getHome } from "@/db/queries/home";
import { listTestimonials } from "@/db/queries/testimonials";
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
  const { settings, slides, services, projects, featuredFilters, clients } = await getHome();
  const testimonials = await listTestimonials();
  const articles = await latestArticles();
  return (
    <>
      <h1 className="visually-hidden">
        {SITE_NAME}: {POSITIONING}
      </h1>
      <HeroSlider slides={slides} />
      <IntroSplit heading={settings.introHeading} body={settings.introBody} />
      <ServicesCarousel
        services={services}
        lead="We provide integrated engineering services designed to meet the operational requirements of modern buildings, commercial facilities, and industrial environments."
      />
      <ProjectsShowcase projects={projects} filters={featuredFilters} />
      <ClientsSection commitments={settings.commitments} clients={clients} />
      <Testimonials items={testimonials} />
      <LatestArticles articles={articles} />
      <CtaBand heading={settings.finalCtaHeading} body={settings.finalCtaBody} cta={{ label: "Discuss Your Project", href: "/contact" }} id="final-cta" />
    </>
  );
}
