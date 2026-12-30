"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { arPath, pathLang } from "@/lib/site-pages";

/** A page of the public site, linked from an Arabic one: its Arabic address, the rest of the link kept. */
const inArabic = (href: string) => {
  const at = href.search(/[?#]/), path = at < 0 ? href : href.slice(0, at), rest = at < 0 ? "" : href.slice(at);
  return path.startsWith("/") && pathLang(path) === "en" ? arPath(path) + rest : href;
};

/**
 * A link on a page of the public site: to another of its pages at the address in this page's language, so an Arabic
 * page's links stay Arabic (lib/site-pages.ts; audit 228 KBS-11). Any other link as it is.
 */
export default function SiteLink({ href, ...rest }: ComponentProps<typeof Link>) {
  const arabic = pathLang(usePathname()) === "ar";
  return <Link href={arabic && typeof href === "string" ? inArabic(href) : href} {...rest} />;
}
