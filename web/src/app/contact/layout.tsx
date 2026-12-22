import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "Talk to the Sila team." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
