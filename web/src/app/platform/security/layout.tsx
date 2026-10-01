import type { Metadata } from "next";

export const metadata: Metadata = { title: "Security and trust", description: "Every document signed by the company that sent it, nothing changed without it showing, and each party sees only what it is meant to see." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
