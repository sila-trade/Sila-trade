import type { Metadata } from "next";

export const metadata: Metadata = { title: "For customs brokers", description: "Your clients' documents, collected and checked, with a declaration sheet ready to key in. Free for licensed brokers." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
