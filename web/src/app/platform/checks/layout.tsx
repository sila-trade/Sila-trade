import type { Metadata } from "next";

export const metadata: Metadata = { title: "Document checks", description: "Nine checks on every shipment file: weights, tariff codes, arithmetic, licence, reused invoices, what the file declares, origin, the export declaration and verified senders." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
