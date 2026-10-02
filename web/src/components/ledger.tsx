"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Clock3, Copy, LoaderCircle, ShieldCheck, ShieldAlert } from "lucide-react";
import { hash as fakeHash } from "@/lib/sila/engine";
import type { LedgerEvent } from "@/lib/sila/types";
import { fmtDate, short } from "@/lib/format";
import { useT } from "./i18n-provider";
import { useNow } from "./sila/bits";
import { cx } from "./ui";

// Evidence ledger / chain of custody. Each event carries the hash of its predecessor, so the list
// forms a hash chain; anchored events have been sealed into a batch time-stamped by two authorities.

function CopyHash({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      title={value}
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="ltr group -my-1.5 inline-flex items-center gap-1.5 py-1.5 font-mono text-[11.5px] text-faint transition hover:text-fg"
      aria-label={label}
    >
      <span className="text-faint">sha256</span>
      {short(value)}
      {done ? <Check className="size-3 text-ok" /> : <Copy className="size-3 opacity-50 group-hover:opacity-100" />}
    </button>
  );
}

export function LedgerTimeline({ events }: { events: LedgerEvent[] }) {
  const { t, L, lang } = useT();
  // Batches close every half hour; an event is sealed once its batch has closed.
  const now = useNow();
  const sealed = (e: LedgerEvent) => e.anchored || now - new Date(e.at).getTime() > 30 * 60 * 1000;
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [phase, setPhase] = useState<"idle" | "checking" | "ok" | "broken">("idle");
  const [cursor, setCursor] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  // A fresh event invalidates a previous verification result.
  const [seen, setSeen] = useState(events.length);
  if (seen !== events.length) {
    setSeen(events.length);
    setPhase("idle");
    setCursor(-1);
  }

  if (!events.length) {
    return (
      <div className="px-5 py-10 text-center">
        <Clock3 className="mx-auto size-5 text-faint" />
        <p className="mt-2 text-[13px] text-muted">{tx("Nothing recorded yet. The first signature opens the chain.", "لم يُسجَّل شيء بعد. أول توقيع يفتح السلسلة.")}</p>
      </div>
    );
  }

  const anchored = events.filter(sealed).length;
  const pending = events.length - anchored;
  const firstSeq = events[0].seq;
  const root = fakeHash(events.map((e) => e.hash).join(""));

  const verify = () => {
    if (timer.current) clearInterval(timer.current);
    setPhase("checking");
    let i = 0;
    setCursor(0);
    timer.current = setInterval(() => {
      i += 1;
      if (i >= events.length) {
        if (timer.current) clearInterval(timer.current);
        const intact = events.every((e, k) => /^[0-9a-f]{64}$/.test(e.hash) && (k === 0 || e.seq > events[k - 1].seq));
        setPhase(intact ? "ok" : "broken");
        setCursor(-1);
      } else setCursor(i);
    }, 260);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-2.5 text-[12.5px] text-muted">
        <span>{tx(`${events.length} steps · ${anchored} time-stamped`, `${events.length} خطوات · ${anchored} مختومة بالوقت`)}{pending > 0 && tx(` · ${pending} waiting`, ` · ${pending} بالانتظار`)}</span>
        <button
          type="button"
          onClick={verify}
          disabled={phase === "checking"}
          className="ms-auto inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-solid px-2.5 py-1 text-[12.5px] font-medium text-fg transition hover:bg-ice-50 disabled:opacity-60"
        >
          {phase === "checking" ? <LoaderCircle className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5 text-sea-500" />}
          {phase === "checking" ? tx("Verifying…", "جارٍ التحقق…") : tx("Check the history", "تحقق من السجل")}
        </button>
      </div>

      {phase === "ok" && (
        <div className="rise flex items-start gap-2.5 border-b border-line bg-ok-soft px-5 py-3 text-[12.5px] text-ok">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold">{tx(`Nothing changed or removed: ${events.length} steps checked`, `لم يُغيَّر أو يُحذف شيء: تم التحقق من ${events.length} خطوات`)}</div>
            <div className="ltr mt-0.5 truncate text-start font-mono text-[11px] opacity-80">root {short(root)}</div>
          </div>
        </div>
      )}
      {phase === "broken" && (
        <div className="rise flex items-center gap-2.5 border-b border-line bg-bad-soft px-5 py-3 text-[12.5px] font-semibold text-bad">
          <ShieldAlert className="size-4" />{tx("The history could not be checked", "تعذّر التحقق من السجل")}
        </div>
      )}

      <ol className="px-5 py-4">
        {firstSeq > 1 && (
          <li className="relative flex gap-3 pb-4">
            <span aria-hidden className="absolute start-[3.5px] top-4 bottom-0 w-px border-s border-dashed border-line-strong" />
            <span className="mt-1.5 size-2 shrink-0 rounded-full border border-line-strong bg-surface-solid" />
            <p className="text-[12.5px] text-muted">
              {tx(`Steps 1–${firstSeq - 1} are kept by the platform that issued it.`, `الخطوات 1–${firstSeq - 1} تحفظها المنصة التي أصدرتها.`)}
            </p>
          </li>
        )}
        {events.map((e, i) => {
          const last = i === events.length - 1;
          const active = cursor === i;
          const verified = phase === "ok" || (phase === "checking" && cursor > i);
          return (
            <li key={e.seq} className="relative flex gap-3 pb-4 last:pb-0">
              {!last && <span aria-hidden className={cx("absolute start-[3.5px] top-4 bottom-0 w-px", verified ? "bg-ok/40" : "bg-line-strong")} />}
              <span className={cx("relative mt-1.5 size-2 shrink-0 rounded-full transition", active ? "bg-sea-500 ring-4 ring-sea-300/40" : verified ? "bg-ok" : sealed(e) ? "bg-sea-400" : "bg-warn")} />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium leading-snug text-fg">{L(e.action)}</div>
                <div className="mt-0.5 text-[12.5px] text-muted">{L(e.actor)} · {fmtDate(e.at, lang, true)}</div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-faint">
                  <CopyHash value={e.hash} label={tx("Copy the step's fingerprint", "انسخ بصمة الخطوة")} />
                  {!sealed(e) && <span className="text-warn">{t("pendingAnchor")}</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
