import type { Metadata } from "next";

export const metadata: Metadata = { title: "For exporters and suppliers", description: "Documents straight into the buyer's file, checked as they are sent, not corrected at the border." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
