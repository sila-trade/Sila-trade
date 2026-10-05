import type { Metadata } from "next";

export const metadata: Metadata = { title: "For banks", description: "Letter of credit presentations and documentary collections from the shipment file: every document signed by its sender and checked against the credit's terms, with the examination and the payment left to the bank." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
