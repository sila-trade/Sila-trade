import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  // each use case's page title also ends in the brand
  title: { absolute: `Use cases · ${BRAND.name.en}`, template: `%s · ${BRAND.name.en}` },
  description: "Four workflows in Sila, step by step on the product's own screens: an import from order to release, customs before arrival, an electronic bill of lading, and verifying a document.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
