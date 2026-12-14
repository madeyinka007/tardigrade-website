"use client";
import { useState } from "react";
import { Icon } from "../shared/Icon";

/** Address as text plus a click-to-load map; no map script until asked (constitution IV, R11). */
export function LocationCard({ address, mapUrl }: { address: string; mapUrl?: string | null }) {
  const [show, setShow] = useState(false);
  const embed = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  return (
    <div className="tg-card location-card" aria-labelledby="location-title">
      <h2 className="h3" id="location-title">Our Office</h2>
      <p className="contact-list"><Icon name="map-pin" /> {address}</p>
      {show ? (
        <iframe className="map-frame" src={embed} title={`Map showing ${address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <button type="button" className="tg-btn" onClick={() => setShow(true)}>
          Show Map
        </button>
      )}
      {mapUrl && (
        <a className="tg-more" href={mapUrl} target="_blank" rel="noopener">
          Get Directions <span className="tg-disc tg-disc--sm"><span className="tg-i tg-i--arrow-up-right" aria-hidden="true" /></span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}
