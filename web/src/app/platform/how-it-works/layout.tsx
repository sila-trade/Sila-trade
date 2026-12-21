import type { Metadata } from "next";

export const metadata: Metadata = { title: "How Sila works", description: "How one shipment file carries a deal from the order to release: who does what at each step." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
