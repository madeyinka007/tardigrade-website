import Image from "next/image";
import type { Testimonial } from "@/db/queries/testimonials";
import { CarouselEnhancer } from "../enhance/CarouselEnhancer";
import { Icon } from "../shared/Icon";

const ID = "testimonials";

/**
 * Home testimonials (spec 007, contracts/testimonials-section.md): the design system's tg-quote
 * cards in the shared scroll-snap carousel. Sample testimonials (pre-launch only) carry a visible
 * "Sample" tag. No review structured data is emitted (plan.md, constitution VI).
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="section container testimonials" id={ID} aria-labelledby="testimonials-title" data-count={items.length}>
      <div className="tg-head tg-head--center">
        <span className="tg-pretitle tg-pretitle--light">Testimonials</span>
        <h2 className="tg-head__title" id="testimonials-title">
          What Our Clients Say
        </h2>
      </div>
      <div className="tg-carousel testimonials__carousel">
        <button className="tg-disc tg-disc--outline carousel-btn carousel-btn--prev" type="button" data-prev aria-label="Previous testimonials" hidden>
          <Icon name="arrow-left" />
        </button>
        <div className="tg-carousel__viewport" tabIndex={0} aria-label="Client testimonials">
          <ul className="tg-carousel__track plain-list">
            {items.map((t) => (
              <li key={t.slug} className="testimonial" data-sample={t.sample ? "" : undefined}>
                <figure className="tg-quote">
                  <div className="testimonial__top">
                    <span className="tg-stars" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span key={i} className="tg-i tg-i--star" />
                      ))}
                    </span>
                    <span className="visually-hidden">Rated 5 out of 5</span>
                    {t.sample && <span className="testimonial__sample">Sample</span>}
                  </div>
                  <span className="tg-quote__mark" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                  <blockquote className="tg-quote__text">
                    <p>{t.quote}</p>
                  </blockquote>
                  <figcaption className="tg-quote__who">
                    {t.personName} <small>/{t.personRole}{t.organisation ? `, ${t.organisation}` : ""}</small>
                  </figcaption>
                  <span className="tg-notch">
                    {t.photo ? (
                      <span className="tg-avatar">
                        <Image src={t.photo.src} alt={t.personName} width={44} height={44} sizes="44px" loading="lazy" />
                      </span>
                    ) : (
                      <span className="tg-avatar" aria-hidden="true">
                        {t.initials}
                      </span>
                    )}
                  </span>
                </figure>
              </li>
            ))}
          </ul>
        </div>
        <button className="tg-disc tg-disc--outline carousel-btn carousel-btn--next" type="button" data-next aria-label="Next testimonials" hidden>
          <Icon name="arrow-right" />
        </button>
      </div>
      <CarouselEnhancer id={ID} item=".testimonial" />
    </section>
  );
}
