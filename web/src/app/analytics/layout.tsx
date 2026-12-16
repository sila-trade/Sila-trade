import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics", description: "Analytics built from every shipment, for the state, for customs and the agencies, and for business." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
