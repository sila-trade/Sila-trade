import type { Metadata } from "next";

export const metadata: Metadata = { title: "Document checks", description: "Six free checks on every shipment file: weights, HS codes, arithmetic, licence, reused invoices and verified senders." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
