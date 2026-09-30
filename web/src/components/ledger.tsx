"use client";
import { Anchor, Clock3 } from "lucide-react";
import type { LedgerEvent } from "@/lib/mock";
import { fmtDate, short } from "@/lib/format";
import { useT } from "./i18n-provider";

export function LedgerTimeline({ events }: { events: LedgerEvent[] }) {
  const { t, L, lang } = useT();
  if (!events.length) return <p className="px-5 py-6 text-sm text-muted">—</p>;
  return (
    <ol className="relative space-y-5 px-5 py-5">
      {events.map((e, i) => (
        <li key={e.seq} className="relative ps-7">
          {i < events.length - 1 && <span className="absolute start-[7px] top-5 h-[calc(100%+0.5rem)] w-px bg-line" />}
          <span className={`absolute start-0 top-1 size-[15px] rounded-full border-2 ${e.anchored ? "border-brand-600 bg-brand-100" : "border-amber-500 bg-amber-50"}`} />
          <div className="text-sm font-medium">{L(e.action)}</div>
          <div className="text-xs text-muted">{L(e.actor)} · {fmtDate(e.at, lang, true)}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <span className="ltr rounded bg-canvas px-1.5 py-0.5 font-mono">#{e.seq} sha256 {short(e.hash)}</span>
            {e.anchored ? (
              <span className="inline-flex items-center gap-1 text-brand-700"><Anchor className="size-3" />{t("anchored")}</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700"><Clock3 className="size-3" />{t("pendingAnchor")}</span>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
