import type { Metadata } from "next";

export const metadata: Metadata = { title: "For forwarders and shipping agents", description: "Transport documents in each client's file, bills of lading on paper or as eBLs, and the delivery order in the same file." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
