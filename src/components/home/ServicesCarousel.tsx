import Link from "next/link";
import type { MediaInfo } from "@/db/queries/shared";
import { ServicesCarouselEnhancer } from "../enhance/ServicesCarouselEnhancer";
import { Disc, Icon } from "../shared/Icon";
import { Media } from "../shared/Media";

type Service = { slug: string; title: string; cardSummary: string | null; icon: string | null; image?: MediaInfo };

const ID = "services-carousel";

/**
 * Home "Our Services" band (spec 004, contracts/services-carousel.md): the design system's tg-band,
 * tg-carousel and tg-shot image cards. The viewport is a native scroll-snap row, so swipe, keyboard
 * focus and the no-JS fallback work without script; ServicesCarouselEnhancer only adds the
 * previous/next buttons (research.md R2).
 */
export function ServicesCarousel({ services, lead }: { services: Service[]; lead: string }) {
  return (
    <div className="container section">
      <section className="services-band tg-band tg-on-night" aria-labelledby="services-title">
        <div className="tg-head tg-head--center">
          <span className="tg-pretitle">Our Services</span>
          <h2 className="tg-head__title" id="services-title">
            Comprehensive Engineering Solutions
          </h2>
          <p className="tg-head__lead">{lead}</p>
        </div>
        <div className="tg-carousel" id={ID} data-services-carousel>
          <button className="tg-disc tg-disc--light carousel-btn carousel-btn--prev" type="button" data-prev aria-label="Previous services" hidden>
            <Icon name="arrow-left" />
          </button>
          <div className="tg-carousel__viewport">
            <ul className="tg-carousel__track plain-list">
              {services.map((s) => (
                <li key={s.slug} className="tg-shot">
                  <Media image={s.image} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 85vw" light>
                    <span className="tg-notch">
                      <span className="tg-shot__icon">
                        <span className={`tg-i tg-i--svc-${s.icon ?? "maintenance"}`} aria-hidden="true" />
                      </span>
                    </span>
                  </Media>
                  <h3 className="tg-shot__title">
                    <Link className="card-link" href={`/services/${s.slug}`}>
                      {s.title}
                    </Link>
                  </h3>
                  <p className="tg-shot__text">{s.cardSummary}</p>
                  <span className="tg-notch" aria-hidden="true">
                    <Disc variant="tg-disc--light shot-arrow" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <button className="tg-disc tg-disc--light carousel-btn carousel-btn--next" type="button" data-next aria-label="Next services" hidden>
            <Icon name="arrow-right" />
          </button>
        </div>
        <div className="tg-carousel__foot">
          <Link className="tg-btn tg-btn--on-night" href="/services">
            View All Services <Disc />
          </Link>
        </div>
        <ServicesCarouselEnhancer id={ID} />
      </section>
    </div>
  );
}
