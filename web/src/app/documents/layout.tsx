import type { Metadata } from "next";

export const metadata: Metadata = { title: "Document library", description: "85 document types in eight families, and how Sila handles each one." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
