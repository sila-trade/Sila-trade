import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms", description: "The terms for using Sila." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
