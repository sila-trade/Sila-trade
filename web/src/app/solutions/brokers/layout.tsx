import type { Metadata } from "next";

export const metadata: Metadata = { title: "For customs brokers", description: "Documents arrive checked and corrected by the sender: declarations without rework, and the same team serves more clients." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
