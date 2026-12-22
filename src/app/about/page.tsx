import Link from "next/link";
import type { ReactNode } from "react";
import { AboutTabsEnhancer } from "@/components/enhance/AboutTabsEnhancer";
import { ClientLogoGrid } from "@/components/home/ClientsSection";
import { Disc, Icon } from "@/components/shared/Icon";
import { Media } from "@/components/shared/Media";
import { PageHero } from "@/components/shared/PageHero";
import { Prose } from "@/components/shared/Prose";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { listApprovedClients } from "@/db/queries/home";
import { listProjects } from "@/db/queries/projects";
import { listServices } from "@/db/queries/services";
import { getCompanyInfo, getMediaByKey } from "@/db/queries/shared";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "About Us",
  description:
    "Established in 2015, Tardigrade Integrated Technology Limited delivers HVAC, mechanical, electrical and solar engineering. Our background, vision, mission, values and HSE commitments.",
  path: "/about",
});

/** Media library key for the "Who We Are" photo (content/media.yaml); the neutral placeholder shows until it is added. */
const PHOTO_KEY = "about-company";
/** Optional background photo behind the core values card; a plain dark band until added. */
const VALUES_PHOTO_KEY = "about-values";
/** Optional photos beside the company figures. */
const STATS_PHOTO_KEYS = ["about-stats-main", "about-stats-side"];
const TABS = "about-tabs";

/**
 * About page (revamped 2026-12-19/20): "Who We Are" with a photo, founding-year badge and History /
 * Vision / Mission tabs, facts band, values grid, HSE commitments, CTA. All wording comes from
 * content/company.yaml.
 */
export default async function AboutPage() {
  const [c, photo, valuesPhoto, services, projects, clients, ...statsPhotos] = await Promise.all([
    getCompanyInfo(),
    getMediaByKey(PHOTO_KEY),
    getMediaByKey(VALUES_PHOTO_KEY),
    listServices(),
    listProjects(),
    listApprovedClients(),
    ...STATS_PHOTO_KEYS.map((k) => getMediaByKey(k)),
  ]);
  const [opening, ...rest] = c.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const tabs: { id: string; label: string; body: ReactNode }[] = [
    { id: "history", label: "Our History", body: <Prose source={rest.join("\n\n")} /> },
    { id: "vision", label: "Our Vision", body: <Prose source={c.vision} /> },
    { id: "mission", label: "Our Mission", body: <Prose source={c.mission} /> },
  ];
  if (c.objectives.length)
    tabs.push({
      id: "objectives",
      label: "Our Objectives",
      body: (
        <ul className="tg-checklist about-tabs__list-items">
          {c.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      ),
    });
  // Figures derived from published content only (constitution I): no unverified totals.
  const stats: [string, string][] = [
    [String(new Date().getFullYear() - c.establishedYear), "Years in operation"],
    [String(services.length), "Engineering services"],
    [String(projects.length), "Project case studies"],
  ];
  return (
    <>
      <PageHero
        title="About Us"
        lead="Building dependable engineering solutions through experience, technical expertise, and a commitment to quality."
        crumbs={[{ name: "About Us", path: "/about" }]}
      />
      <section className="section container about-story" aria-labelledby="who-title">
        <div className="about-story__media">
          <Media image={photo} sizes="(min-width: 1024px) 45vw, 100vw" light={!photo} className="about-story__photo">
            <span className="tg-notch about-story__notch">
              <span className="tg-badge-stat">
                <span className="tg-stat__num">{c.establishedYear}</span>
                <span className="tg-stat__label">Year established</span>
              </span>
            </span>
          </Media>
        </div>
        <div className="about-story__body">
          <SectionHeader eyebrow="Company background" title="Who We Are" id="who-title" lead={<p>{opening}</p>} />
          <div className="about-tabs" id={TABS}>
            <div className="tg-tabs about-tabs__list" data-tablist hidden>
              {tabs.map((t) => (
                <button key={t.id} type="button" className="tg-tab" id={`${TABS}-tab-${t.id}`} data-tab={t.id}>
                  {t.label}
                </button>
              ))}
            </div>
            {tabs.map((t) => (
              <div key={t.id} className="about-tabs__panel" id={`${TABS}-panel-${t.id}`}>
                <h3 className="about-tabs__heading">{t.label}</h3>
                {t.body}
              </div>
            ))}
          </div>
          <Link className="tg-btn" href="/services">
            Explore Our Services <Disc />
          </Link>
          <AboutTabsEnhancer id={TABS} />
        </div>
      </section>
      <section className="section container about-stats" aria-labelledby="glance-title">
        <Media image={statsPhotos[0]} sizes="(min-width: 1024px) 28vw, 100vw" light={!statsPhotos[0]} className="about-stats__photo about-stats__photo--main" />
        <div className="about-stats__body">
          <SectionHeader eyebrow="At a glance" title="Key Company Information" id="glance-title" lead={<p>{c.shortDescription}</p>} />
          <p className="tg-meta about-stats__where">
            <span>
              <Icon name="map-pin" />
              {c.operatingLocation}. Coverage: {c.serviceCoverage}.
            </span>
          </p>
          <Link className="tg-btn" href="/projects">
            View Our Projects <Disc />
          </Link>
        </div>
        <Media image={statsPhotos[1]} sizes="(min-width: 1024px) 24vw, 100vw" light={!statsPhotos[1]} className="about-stats__photo about-stats__photo--side" />
        <dl className="about-stats__figures">
          {stats.map(([n, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="section about-values-band" aria-labelledby="values-title">
        {valuesPhoto && <Media image={valuesPhoto} sizes="100vw" fill className="about-values-band__img" />}
        <div className="container about-values-band__inner">
          <div className="about-values-card">
            <SectionHeader eyebrow="What guides us" title="Our Core Values" id="values-title" />
            <ul className="tg-checklist about-values">
              {c.coreValues.map((v) => (
                <li key={v.title}>
                  <div>
                    <h3>{v.title}</h3>
                    <p>{v.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {clients.length > 0 && (
        <section className="section container about-clients" aria-label="Our clients">
          <ClientLogoGrid clients={clients} />
        </section>
      )}
      <section className="section container" aria-labelledby="standards-title" id="standards">
        <div className="tg-card about-hse">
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
    </>
  );
}
