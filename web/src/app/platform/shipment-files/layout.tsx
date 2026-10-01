import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipment files", description: "One file per shipment, with its import checklist (Kuwait's rules today). Every party submits into it, and every document is checked as it is submitted." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
