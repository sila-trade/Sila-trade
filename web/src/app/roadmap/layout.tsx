import type { Metadata } from "next";

export const metadata: Metadata = { title: "Roadmap", description: "From shipment documents to one front door for trade, starting in Kuwait." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
