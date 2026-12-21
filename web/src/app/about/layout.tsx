import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Sila", description: "Sila means connection: the digital ecosystem of foreign trade, where business, banks and the state work with the same verified data." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
