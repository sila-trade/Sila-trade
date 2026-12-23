"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CircleAlert, LoaderCircle, X } from "lucide-react";
import { LIVE } from "@/lib/mode";
import { ensureState, linkEnded, stateReady, subscribeEnded, subscribeReady } from "@/lib/live/state";
import { ApiError, setLink } from "@/lib/live/api";
import { reloadOnNewBuild } from "@/lib/live/fresh";
import { PROBLEM } from "@/lib/problems";
import type { Bi } from "@/lib/i18n";
import { useT } from "./i18n-provider";
import { cx, reach } from "./ui";
import { UI } from "@/lib/sila/ui-words";

/** Live mode: the viewer's slice has arrived from the server (always true in the demo). */
export function useLiveReady() {
  return useSyncExternalStore(LIVE ? subscribeReady : noop, () => !LIVE || stateReady(), () => !LIVE);
}
const noop = () => () => {};

/** While the slice loads; and, given why it hasn't yet (`problem`: Sila can't be reached, and is being tried again), says
 * so under it, rather than "Loading…" for as long as Sila doesn't answer (audit r2 FF-117: 25 s and more). */
export function Loading({ problem }: { problem?: Bi | null }) {
  const { lang } = useT();
  return (
    <div className="grid min-h-screen place-items-center bg-ice text-muted">
      <div className="flex flex-col items-center gap-2 px-4 text-center">
        <span className="inline-flex items-center gap-2 text-[13px]"><LoaderCircle className="size-4 animate-spin" />{UI.loading[lang]}</span>
        {problem && <p role="status" className="max-w-sm text-[12.5px] text-muted">{problem[lang]}</p>}
      </div>
    </div>
  );
}

/** A change that didn't go through, and why (a step the rules refused, the connection lost), shown until dismissed. */
export function LiveErrors() {
  const [problem, setProblem] = useState<string | Bi | null>(null);
  const { lang } = useT();
  useEffect(() => {
    if (LIVE) reloadOnNewBuild();
    const on = (e: Event) => setProblem((e as CustomEvent<string | Bi>).detail);
    window.addEventListener(PROBLEM, on);
    return () => window.removeEventListener(PROBLEM, on);
  }, []);
  if (!problem) return null;
  const msg = typeof problem === "string" ? problem : problem[lang];
  return (
    <div role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-[560px] items-start gap-3 rounded-xl border border-bad/30 bg-white px-4 py-3 text-[13px] shadow-2xl">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" />
      <span className="min-w-0 flex-1">{UI.notDone[lang]}{msg}</span>
      <button onClick={() => setProblem(null)} aria-label={UI.close[lang]} className={cx(reach, "text-faint hover:text-fg")}><X className="size-4" /></button>
    </div>
  );
}

/** Live mode on a request link's page: the link's one file, loaded as that party. True once it is here. `null`: the
 * page is worked from a signed-in seat, no link; an empty token is a link cut short, said as such (audit 4 PS-10: the
 * link pages stayed on "Loading…" for good when a mail client cut off the link's `?t=`). */
export function useLinkState(token: string | null) {
  const ready = useLiveReady();
  // why the link opened nothing: the server's code (a link that ended, a cancelled shipment), or "failed"
  const [failed, setFailed] = useState<string | false>(false);
  // (and what the server said of it, where it says more than its code: a cancelled file's who, when and why)
  const [why, setWhy] = useState<Bi | undefined>(undefined);
  useEffect(() => {
    if (!LIVE || !token) return;
    setLink(token);
    void ensureState().catch((e: unknown) => { setFailed(e instanceof ApiError ? e.code : "failed"); setWhy(e instanceof ApiError ? e.reason : undefined); });
  }, [token]);
  // (a link that ends while open, by the act just taken on it: said as on opening it)
  useEffect(() => subscribeEnded(() => { const x = linkEnded(); if (x) { setFailed(x.code); setWhy(x.reason); } }), []);
  return { ready: !LIVE || ready, failed: LIVE && token === "" ? "link_incomplete" : failed, why };
}
