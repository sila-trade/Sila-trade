import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics", description: "Trade statistics for the state, built from the confirmed data of the files, in aggregate only." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
