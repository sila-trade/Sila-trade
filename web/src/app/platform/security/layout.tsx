import type { Metadata } from "next";

export const metadata: Metadata = { title: "Security and trust", description: "Trade records no one can rewrite: every document fingerprinted when signed, and every action chained to the one before." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
