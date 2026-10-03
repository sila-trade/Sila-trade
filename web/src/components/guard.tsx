"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HOME, useSession } from "@/lib/auth";
import { useMe } from "@/lib/sila/me";
import type { Ws } from "@/lib/sila/types";
import { Shell } from "./shell";
import { LIVE } from "@/lib/mode";
import { ensureState } from "@/lib/live/state";
import { setLink } from "@/lib/live/api";
import { LiveErrors, Loading, useLiveReady } from "./live";

export function WorkspaceGuard({ ws, children }: { ws: Ws; children: React.ReactNode }) {
  const s = useSession();
  const me = useMe();
  const router = useRouter();
  const ready = useLiveReady();
  const ok = ready && me && me.ws === ws && (!s?.scope || s.scope === ws);
  // live mode: the viewer's slice comes from the server once the seat is known
  useEffect(() => {
    if (!LIVE || !s?.org || s.ws !== ws) return;
    setLink("");
    void ensureState().catch(() => router.replace("/login/"));
  }, [s?.org, s?.ws, ws, router]);
  useEffect(() => {
    if (s === undefined) return;
    if (!s) router.replace("/login/");
    // an account for one workspace goes back to it
    else if (s.scope && s.scope !== ws) router.replace(s.ws === s.scope && s.org ? HOME[s.scope] : "/workspaces/");
    else if (s.ws !== ws || !s.org) router.replace("/workspaces/");
  }, [s, ws, router]);
  if (!ok) return LIVE ? <Loading /> : <div className="min-h-screen bg-ice" />;
  return <Shell me={me}>{children}<LiveErrors /></Shell>;
}
