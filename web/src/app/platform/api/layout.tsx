import type { Metadata } from "next";

export const metadata: Metadata = { title: "API and integrations", description: "Sila works in the browser and by e-mail link today. An API and webhooks come next." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
