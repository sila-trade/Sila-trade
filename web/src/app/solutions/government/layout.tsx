import type { Metadata } from "next";

export const metadata: Metadata = { title: "For customs authorities", description: "Sila for Customs: tools for officers, with nothing to integrate. The customs decision stays in your own system." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
