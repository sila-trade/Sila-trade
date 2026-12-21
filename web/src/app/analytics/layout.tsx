import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics", description: "Foreign trade analytics for the state and business, built from the data of every shipment." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
