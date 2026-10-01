import type { Metadata } from "next";

export const metadata: Metadata = { title: "Roadmap", description: "From shipment documents to one front door for Kuwait's trade." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
