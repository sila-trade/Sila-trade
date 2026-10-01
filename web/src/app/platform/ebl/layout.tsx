import type { Metadata } from "next";

export const metadata: Metadata = { title: "Electronic bills of lading", description: "eBLs in the shipment file: holder, endorsement and surrender for delivery, through to the delivery order." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
