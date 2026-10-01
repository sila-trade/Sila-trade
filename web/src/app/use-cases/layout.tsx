import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  // each use case's page title also ends in the brand
  title: { absolute: `Use cases · ${BRAND.name.en}`, template: `%s · ${BRAND.name.en}` },
  description: "Seven shipments, each told from one side of the file: importers, exporters, forwarders, brokers, customs and banks, by sea, air and land.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
