import type { Metadata } from "next";

export const metadata: Metadata = { title: "For importers", description: "Requirements known before you buy, duty worked out by the tariff code, documents checked before the goods arrive." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
