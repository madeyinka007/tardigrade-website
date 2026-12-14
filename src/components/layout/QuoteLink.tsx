"use client";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Disc } from "../shared/Icon";

/**
 * Header "Get Quote" CTA (spec 002 FR-005–FR-007). Opens the enquiry form in quote mode and, on a
 * service page, pre-selects that service (contracts/contact-prefill.md). Rendered on the server too,
 * so the right href is in the HTML without JavaScript.
 */
export function QuoteLink() {
  const path = usePathname() ?? "/";
  const service = path.match(/^\/services\/([a-z0-9-]+)$/)?.[1];
  const href = `/contact?intent=quote${service ? `&service=${service}` : ""}`;
  return (
    <Link className="tg-btn header-cta" href={href as Route}>
      Get Quote <Disc />
    </Link>
  );
}
