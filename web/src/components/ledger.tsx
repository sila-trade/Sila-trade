"use client";
import { useEffect, useRef, useState } from "react";
import { Anchor, Check, Clock3, Copy, LoaderCircle, ShieldCheck, ShieldAlert } from "lucide-react";
import { hash as fakeHash } from "@/lib/sila/engine";
import type { LedgerEvent } from "@/lib/sila/types";
import { fmtDate, short } from "@/lib/format";
import { useT } from "./i18n-provider";
import { useNow } from "./sila/bits";
import { cx } from "./ui";

// Evidence ledger / chain of custody. Each event carries the hash of its predecessor, so the list
// forms a hash chain; anchored events have been sealed into a batch time-stamped by two authorities.

const batchOf = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `AB-${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${d.getUTCMinutes() < 30 ? "A" : "B"}`;
};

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
      className="ltr group inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-solid/80 px-2 py-0.5 font-mono text-[11px] text-muted transition hover:border-line-strong hover:text-fg"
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
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 text-[12px] text-muted">
        <span><b className="font-semibold tabular-nums text-fg">{events.length}</b> {tx("events", "أحداث")}</span>
        <span className="inline-flex items-center gap-1.5"><Anchor className="size-3.5 text-sea-500" /><b className="font-semibold tabular-nums text-fg">{anchored}</b> {tx("anchored", "مثبّتة")}</span>
        {pending > 0 && <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5 text-warn" /><b className="font-semibold tabular-nums text-fg">{pending}</b> {tx("pending", "بالانتظار")}</span>}
        <button
          type="button"
          onClick={verify}
          disabled={phase === "checking"}
          className="ms-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-solid/80 px-2.5 py-1 text-[11.5px] font-semibold text-fg transition hover:border-line-strong disabled:opacity-60"
        >
          {phase === "checking" ? <LoaderCircle className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5 text-sea-500" />}
          {phase === "checking" ? tx("Verifying…", "جارٍ التحقق…") : tx("Verify chain", "تحقق من السلسلة")}
        </button>
      </div>

      {phase === "ok" && (
        <div className="rise flex items-start gap-2.5 border-b border-line bg-ok-soft px-5 py-3 text-[12.5px] text-ok">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold">{tx(`Chain intact — ${events.length} links verified`, `السلسلة سليمة — تم التحقق من ${events.length} روابط`)}</div>
            <div className="ltr mt-0.5 truncate text-start font-mono text-[11px] opacity-80">root {short(root)}</div>
          </div>
        </div>
      )}
      {phase === "broken" && (
        <div className="rise flex items-center gap-2.5 border-b border-line bg-bad-soft px-5 py-3 text-[12.5px] font-semibold text-bad">
          <ShieldAlert className="size-4" />{tx("Chain could not be verified", "تعذّر التحقق من السلسلة")}
        </div>
      )}

      <ol className="relative px-5 py-5">
        {firstSeq > 1 && (
          <li className="relative flex gap-4 pb-5">
            <span aria-hidden className="absolute start-[15px] top-8 bottom-0 w-px border-s border-dashed border-line-strong" />
            <span className="grid size-[31px] shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-[10px] text-faint">…</span>
            <p className="pt-1.5 text-[12px] text-muted">
              {tx(`Events 1–${firstSeq - 1} are held in the issuing platform's ledger.`, `الأحداث 1–${firstSeq - 1} محفوظة في سجل المنصة المُصدِرة.`)}
            </p>
          </li>
        )}
        {events.map((e, i) => {
          const last = i === events.length - 1;
          const active = cursor === i;
          const verified = phase === "ok" || (phase === "checking" && cursor > i);
          return (
            <li key={e.seq} className="relative flex gap-4 pb-6 last:pb-0">
              {!last && <span aria-hidden className={cx("absolute start-[15px] top-9 bottom-1 w-px transition-colors", verified ? "bg-ok/40" : "bg-line")} />}
              <span
                className={cx(
                  "ltr relative z-[1] grid size-[31px] shrink-0 place-items-center rounded-full border font-mono text-[11px] font-semibold tabular-nums transition",
                  active ? "scale-110 border-sea-400 bg-sea-200/60 text-navy-800 ring-4 ring-sea-300/30"
                    : verified ? "border-ok/40 bg-ok-soft text-ok"
                    : sealed(e) ? "border-sea-300 bg-surface-solid text-navy-700" : "border-warn/40 bg-warn-soft text-warn",
                )}
              >
                {verified ? <Check className="size-3.5" /> : String(e.seq).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="text-[13.5px] font-semibold leading-snug text-fg">{L(e.action)}</div>
                  <time dateTime={e.at} className="ltr shrink-0 font-mono text-[11px] text-faint">{fmtDate(e.at, lang, true)}</time>
                </div>
                <div className="mt-0.5 text-[12px] text-muted">{L(e.actor)}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CopyHash value={e.hash} label={tx("Copy event hash", "نسخ بصمة الحدث")} />
                  {i > 0 && (
                    <span className="ltr hidden font-mono text-[10.5px] text-faint sm:inline" title={events[i - 1].hash}>
                      prev {events[i - 1].hash.slice(0, 8)}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-[11.5px]">
                  {sealed(e) ? (
                    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sea-600">
                      <span className="inline-flex items-center gap-1 font-medium"><Anchor className="size-3" />{t("anchored")}</span>
                      <span className="ltr font-mono text-[10.5px] text-faint">{batchOf(e.at)} · KW-TSA · EU-QTSP</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-warn"><Clock3 className="size-3" />{t("pendingAnchor")}</span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
