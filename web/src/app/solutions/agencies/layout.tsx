import type { Metadata } from "next";

export const metadata: Metadata = { title: "For agencies", description: "Approving agencies see the files with goods they regulate before arrival, with the certificates already checked." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
