import type { Metadata } from "next";

export const metadata: Metadata = { title: "Questions and answers", description: "Straight answers about Sila for importers, exporters, brokers, forwarders and customs." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
