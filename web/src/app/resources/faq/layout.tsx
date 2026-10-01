import type { Metadata } from "next";

export const metadata: Metadata = { title: "Questions and answers", description: "Straight answers about Sila for importers, exporters, brokers, forwarders, customs and banks." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
