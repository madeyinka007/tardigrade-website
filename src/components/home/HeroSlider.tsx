import type { Route } from "next";
import Link from "next/link";
import type { MediaInfo } from "@/db/queries/shared";
import type { HeroSlide } from "@/db/schema";
import { HeroSliderEnhancer } from "../enhance/HeroSliderEnhancer";
import { Disc, Icon } from "../shared/Icon";
import { Media } from "../shared/Media";

/** Design-system HeroSlider: short label/headline/line and one button per slide (spec 003). */
export function HeroSlider({ slides }: { slides: (HeroSlide & { image?: MediaInfo })[] }) {
  const id = "home-slider";
  return (
    <div className="container home-hero">
      <section id={id} className="tg-slider" data-tg-slider data-interval="0" data-state="paused" aria-roledescription="carousel" aria-label="Tardigrade engineering services">
        <div className="tg-slider__track">
          {slides.map((s, i) => (
            <div className="tg-slide" key={s.headline} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
              <Media image={s.image} sizes="100vw" fill priority={i === 0} />
              <div className="tg-slide__body">
                <span className="tg-pretitle">{s.eyebrow}</span>
                <h2 className="tg-slide__title">{s.headline}</h2>
                <p className="tg-slide__lead">{s.copy}</p>
                <div className="tg-slide__actions">
                  <Link className="tg-btn tg-btn--surface" href={s.primaryCta.href as Route}>
                    {s.primaryCta.label} <Disc />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="slider-controls">
          <button type="button" className="tg-disc tg-disc--outline" data-prev aria-label="Previous slide">
            <Icon name="arrow-left" />
          </button>
          <span className="tg-dots tg-dots--bar" aria-label="Choose slide" />
          <span className="slider-counter" aria-hidden="true" data-slide-counter>
            01 / {String(slides.length).padStart(2, "0")}
          </span>
          <button type="button" className="tg-disc tg-disc--outline" data-next aria-label="Next slide">
            <Icon name="arrow-right" />
          </button>
          <button type="button" className="tg-disc tg-disc--ink" data-pause aria-label="Pause slideshow" aria-pressed="false" hidden>
            <Icon name="pause" />
          </button>
        </div>
        <p className="visually-hidden" aria-live="polite" data-slide-status />
      </section>
      <HeroSliderEnhancer id={id} interval={7000} />
    </div>
  );
}
