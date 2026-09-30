"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, type Workspace } from "@/lib/auth";
import { Shell } from "./shell";

export function WorkspaceGuard({ ws, children }: { ws: Workspace; children: React.ReactNode }) {
  const s = useSession();
  const router = useRouter();
  const ok = s && s.ws === ws;
  useEffect(() => {
    if (s === undefined) return;
    if (!s) router.replace("/login/");
    else if (s.ws !== ws) router.replace("/workspaces/");
  }, [s, ws, router]);
  if (!ok) return <div className="min-h-screen bg-canvas" />;
  return <Shell ws={ws} user={s.user}>{children}</Shell>;
}
