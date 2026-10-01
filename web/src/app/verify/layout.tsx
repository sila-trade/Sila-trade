import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verify a document", description: "Verify any Sila document by its number: whether it is registered, who submitted and signed it, and when. Verify the file itself to confirm it has not changed." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
