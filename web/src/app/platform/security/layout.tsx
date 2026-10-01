import type { Metadata } from "next";

export const metadata: Metadata = { title: "Security and trust", description: "Every document signed by its sender and fingerprinted, with the company's verification status shown; every action on a hash-chained record; customs sees only what you share." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
