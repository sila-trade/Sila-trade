"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HOME, useSession } from "@/lib/auth";
import { useMe } from "@/lib/sila/me";
import type { Ws } from "@/lib/sila/types";
import { Shell } from "./shell";

export function WorkspaceGuard({ ws, children }: { ws: Ws; children: React.ReactNode }) {
  const s = useSession();
  const me = useMe();
  const router = useRouter();
  const ok = me && me.ws === ws && (!s?.scope || s.scope === ws);
  useEffect(() => {
    if (s === undefined) return;
    if (!s) router.replace("/login/");
    // an account for one workspace goes back to it
    else if (s.scope && s.scope !== ws) router.replace(s.ws === s.scope && s.org ? HOME[s.scope] : "/workspaces/");
    else if (s.ws !== ws || !s.org) router.replace("/workspaces/");
  }, [s, ws, router]);
  if (!ok) return <div className="min-h-screen bg-ice" />;
  return <Shell me={me}>{children}</Shell>;
}
