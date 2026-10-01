import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verify a document", description: "Check a document that went through Sila: is it real, who sent it, and is your copy unchanged. Free, with no account." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
