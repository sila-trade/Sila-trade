import type { Metadata } from "next";

export const metadata: Metadata = { title: "Use cases", description: "Seven shipments, each told from one side of the file: importers, exporters, forwarders, brokers, customs and banks, by sea, air and land." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
