import Image from "next/image";
import type { ReactNode } from "react";
import type { MediaInfo } from "@/db/queries/shared";

type Props = {
  image?: MediaInfo;
  sizes: string;
  priority?: boolean;
  fill?: boolean;
  className?: string;
  light?: boolean;
  /** Overlay inside the frame, e.g. a design-system tg-notch (spec 004 service cards). */
  children?: ReactNode;
};

/**
 * next/image wrapper (research.md R10): explicit dimensions (no CLS), responsive sizes, lazy below
 * the fold, priority only for the first hero slide. Without an image it renders the design system's
 * neutral tg-media placeholder, never unrelated stock (FR-036).
 */
export function Media({ image, sizes, priority, fill, className = "", light, children }: Props) {
  if (!image) {
    return (
      <span className={`tg-media ${light ? "tg-media--light" : ""} ${className}`.trim()} data-placeholder="true">
        <span className="tg-media__glyph" aria-hidden="true">
          <span className="tg-i tg-i--plus" />
        </span>
        {children}
      </span>
    );
  }
  return fill ? (
    <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className={className} />
  ) : (
    <span className={`tg-media ${className}`.trim()}>
      <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} priority={priority} />
      {children}
    </span>
  );
}
