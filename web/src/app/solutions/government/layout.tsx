import type { Metadata } from "next";

export const metadata: Metadata = { title: "For customs", description: "The shipment file before the goods arrive: documents from those who issued them, signs of undervaluation and the possible duty shortfall." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
