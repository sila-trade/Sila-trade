import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pricing", description: "What a shipment file costs in Sila, and who pays." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
