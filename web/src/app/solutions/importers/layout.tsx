import type { Metadata } from "next";

export const metadata: Metadata = { title: "For importers", description: "Every shipment complete before it lands: the Kuwait import checklist, checked documents and your broker in the same file." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
