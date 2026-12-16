import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy", description: "How Sila handles personal data." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
