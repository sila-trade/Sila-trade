import type { Metadata } from "next";

export const metadata: Metadata = { title: "For banks", description: "Documents under credits and collections from the shipment file, checked against each other, and title in step with payment." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
