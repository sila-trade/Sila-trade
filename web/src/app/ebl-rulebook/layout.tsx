import type { Metadata } from "next";

export const metadata: Metadata = { title: "eBL Rulebook", description: "The rules for electronic bills of lading issued and passed on in Sila." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
