import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verify a document", description: "Check any Sila document by its number: whether it is registered and unchanged, who submitted and signed it, and when." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
