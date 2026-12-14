"use client";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Primary nav link with aria-current for the active section (rendered on the server too). */
export function NavLink({ href, children, className = "tg-nav__link" }: { href: string; children: React.ReactNode; className?: string }) {
  const path = usePathname() ?? "/";
  const active = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
  return (
    <Link href={href as Route} className={className} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}
