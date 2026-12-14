import { CtaBand } from "@/components/shared/CtaBand";
import { Media } from "@/components/shared/Media";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getCompanyInfo } from "@/db/queries/shared";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "About Us",
  description:
    "Established in 2015, Tardigrade Integrated Technology Limited delivers HVAC, mechanical, electrical and solar engineering. Our background, vision, mission, values and HSE commitments.",
  path: "/about",
});

export default async function AboutPage() {
  const c = await getCompanyInfo();
  const glance: [string, string][] = [
    ["Established", String(c.establishedYear)],
    ["Industry", c.industry],
    ["Core Expertise", c.coreExpertise],
    ["Operating Location", c.operatingLocation],
    ["Service Coverage", c.serviceCoverage],
  ];
  return (
    <>
      <PageHero
        title="About Tardigrade Integrated Technology"
        lead="Building dependable engineering solutions through experience, technical expertise, and a commitment to quality."
        crumbs={[{ name: "About Us", path: "/about" }]}
      />
      <section className="section container split" aria-labelledby="who-title">
        <Media sizes="(min-width: 1024px) 50vw, 100vw" />
        <div className="stack">
          <SectionHeader eyebrow="Company background" title="Who We Are" id="who-title" />
          <Prose source={c.description} className="muted" />
        </div>
      </section>
      <section className="section container" aria-labelledby="glance-title">
        <SectionHeader eyebrow="Company at a glance" title="Key Company Information" id="glance-title" />
        <dl className="glance">
          {glance.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="section container" aria-label="Vision and mission">
        <div className="grid grid--2">
          <div className="tg-card tg-card--night tg-on-night stack">
            <h2 className="h3">Our Vision</h2>
            <p className="body-lg">{c.vision}</p>
          </div>
          <div className="tg-card stack">
            <h2 className="h3">Our Mission</h2>
            <p className="body-lg muted">{c.mission}</p>
          </div>
        </div>
      </section>
      <section className="section container" aria-labelledby="values-title">
        <SectionHeader eyebrow="What guides us" title="Our Core Values" id="values-title" />
        <ol className="numbered grid grid--3">
          {c.coreValues.map((v) => (
            <li key={v.title}>
              <h3>{v.title}</h3>
              <p>{v.description}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="section container" aria-labelledby="standards-title" id="standards">
        <div className="tg-card split">
          <SectionHeader
            eyebrow="HSE and quality policy"
            title="Our Commitment to Health, Safety and Quality"
            id="standards-title"
            lead="We maintain high standards of health, safety, environmental protection, and quality in all operations."
          />
          <ul className="tg-checklist">
            {c.hseCommitments.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand
        heading="Let's Build Something That Works."
        body="Engage our team for engineering consultation, project execution, and technical support."
        cta={{ label: "Contact Our Team", href: "/contact" }}
      />
    </>
  );
}
