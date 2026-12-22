import Image from "next/image";
import type { MediaInfo } from "@/db/queries/shared";
import type { Commitment } from "@/db/schema/types";
import { CarouselEnhancer } from "../enhance/CarouselEnhancer";
import { Icon } from "../shared/Icon";

export type Client = { name: string; logo?: MediaInfo };

const ID = "clients-section";

/**
 * Blank cells that complete the last grid row at each width (2, 3 or 5 columns), so every divider
 * lines up with the columns above (spec 006 research.md R8). Each blank carries the column counts
 * it is needed for; CSS shows only the ones for the current width.
 */
function fillers(n: number): string[] {
  const need = (cols: number) => (cols - (n % cols)) % cols;
  const [f2, f3, f5] = [need(2), need(3), need(5)];
  return Array.from({ length: Math.max(f2, f3, f5) }, (_, i) =>
    ["logo-grid__fill", i < f2 && "fill-2", i < f3 && "fill-3", i < f5 && "fill-5"].filter(Boolean).join(" "),
  );
}

/** Approved client logos (or names) in the bordered grid; also used on the About page. */
export function ClientLogoGrid({ clients }: { clients: Client[] }) {
  return (
    <ul className="logo-grid plain-list" data-count={clients.length}>
      {clients.map((c) => (
        <li key={c.name}>
          {c.logo ? (
            <Image src={c.logo.src} alt={c.name} width={c.logo.width} height={c.logo.height} sizes="240px" loading="lazy" />
          ) : (
            <span className="logo-grid__name">{c.name}</span>
          )}
        </li>
      ))}
      {fillers(clients.length).map((cls, i) => (
        <li key={`fill-${i}`} className={cls} aria-hidden="true" />
      ))}
    </ul>
  );
}

/**
 * Home "Our Clients" section (spec 006, contracts/clients-section.md): the owner's four commitments
 * along a full-width line, then the approved client logos. The commitments row is a native
 * scroll-snap viewport; CarouselEnhancer only adds the previous/next buttons when it overflows.
 * Client display rules are applied by getHome() (data-model.md Client.nameApproved, Client.logoApproved).
 */
export function ClientsSection({ commitments, clients }: { commitments: Commitment[]; clients: Client[] }) {
  if (!commitments.length && !clients.length) return null;
  return (
    <section className="section clients-section" id={ID} aria-labelledby="clients-title">
      <div className="container tg-carousel-head">
        <div className="tg-head">
          <span className="tg-pretitle tg-pretitle--light">Our Clients</span>
          <h2 className="tg-head__title" id="clients-title">
            Trusted Across Different Industries
          </h2>
        </div>
        {commitments.length > 0 && (
          <div className="tg-carousel-head__nav">
            <button className="tg-disc tg-disc--outline carousel-btn" type="button" data-prev aria-label="Previous commitments" hidden>
              <Icon name="arrow-left" />
            </button>
            <button className="tg-disc tg-disc--outline carousel-btn" type="button" data-next aria-label="Next commitments" hidden>
              <Icon name="arrow-right" />
            </button>
          </div>
        )}
      </div>

      {commitments.length > 0 && (
        <div className="commitments">
          <ol className="container tg-carousel__viewport commitments__row plain-list" tabIndex={0} aria-label="Our commitments">
            {commitments.map((c, i) => (
              <li key={c.title} className="commitment">
                <span className="tg-disc commitment__disc" aria-hidden="true">
                  <span className={`tg-i tg-i--commit-${c.icon}`} />
                </span>
                <span className="commitment__dot" aria-hidden="true" />
                <h3 className="commitment__title">
                  {String(i + 1).padStart(2, "0")}. {c.title}
                </h3>
                <p className="commitment__text">{c.description}</p>
              </li>
            ))}
          </ol>
          <CarouselEnhancer id={ID} item=".commitment" />
        </div>
      )}

      {clients.length > 0 && (
        <div className="container">
          <ClientLogoGrid clients={clients} />
        </div>
      )}
    </section>
  );
}
