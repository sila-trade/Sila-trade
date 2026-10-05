import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  // each use case's page title also ends in the brand
  title: { absolute: `Use cases · ${BRAND.name.en}`, template: `%s · ${BRAND.name.en}` },
  description: "What each party on a shipment does in Sila: importers, exporters, forwarders, brokers, banks and customs, by sea, air and land.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
