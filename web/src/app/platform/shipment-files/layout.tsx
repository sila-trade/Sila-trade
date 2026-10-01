import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipment files", description: "One file per import, with the Kuwait import checklist. Every party submits into it, and every document is checked as it is submitted." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
