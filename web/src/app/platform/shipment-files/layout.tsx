import type { Metadata } from "next";
import { siteMetadata } from "@/lib/site-pages";

// (its title, description and addresses in both languages: lib/site-pages.ts; audit 228 KBS-11)
export const metadata: Metadata = siteMetadata("/platform/shipment-files/", "en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
