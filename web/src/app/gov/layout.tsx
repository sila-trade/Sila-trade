import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Shell } from "@/components/shell";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.ws !== "gov") redirect("/workspaces");
  return <Shell ws="gov" user={s.user}>{children}</Shell>;
}
