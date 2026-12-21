import type { Metadata } from "next";

export const metadata: Metadata = { title: "For agencies", description: "The law's requirements for each regulated product, with the act, seen before the goods arrive; certificates checked and sampling planned in advance." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
