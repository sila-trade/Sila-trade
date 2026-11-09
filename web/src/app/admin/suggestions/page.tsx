"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useSay, useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Empty, PageHeader } from "@/components/ui";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { LIVE } from "@/lib/mode";
import { useMe } from "@/lib/sila/me";
import { handledByWords } from "@/lib/sila/admin-words";

/** One suggestion as the server lists it (routes/suggestions.ts). */
type Row = { id: number; text: string; page: string; org: string; viaLink: boolean; file: string | null; at: string; handledAt: string | null; orgName: Bi | null; personName: Bi | null; handledBy: Bi | null };

/**
 * What people send from the corner of their screens as they work (components/sila/suggestions.tsx): what is still to
 * handle first, newest first; what was handled collapses to one line each.
 */
export default function Page() {
  const me = useMe();
  const tx = useTx(), say = useSay();
  const { L, lang } = useT();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const load = useCallback(() => { api<Row[]>("GET", "/api/admin/suggestions").then((r) => { setRows(r); setFailed(false); }, () => setFailed(true)); }, []);
  useEffect(() => { if (LIVE) load(); }, [load]);
  if (!me || !LIVE) return null;
  const mark = async (id: number, handled: boolean) => { await api("POST", `/api/admin/suggestions/${id}`, { handled }).catch(() => setFailed(true)); load(); };
  const who = (r: Row) => [r.personName ? L(r.personName) : "", r.orgName ? L(r.orgName) : r.org, r.viaLink ? tx("on its link", "عبر رابطها") : ""].filter(Boolean).join(" · ");
  const open = (rows ?? []).filter((r) => !r.handledAt), done = (rows ?? []).filter((r) => r.handledAt);
  return (
    <>
      <PageHeader title={tx("Suggestions", "الاقتراحات")} sub={tx("Sent by people as they work in Sila, with the page they were on.", "يرسلها المستخدمون أثناء عملهم في صلة، مع الصفحة التي كانوا فيها.")} />
      {failed && <p className="mb-4 text-[13px] text-bad">{tx("Suggestions couldn't be loaded. Try again.", "تعذّر تحميل الاقتراحات. حاولوا مجدداً.")}</p>}
      <Card>
        <CardHeader title={tx("To handle", "للمعالجة")} count={open.length} />
        {rows && !open.length ? <Empty icon="inbox" title={tx("Nothing waiting", "لا شيء بالانتظار")} /> : (
          <ul className="divide-y divide-line">
            {open.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-wrap break-words text-[13.5px] text-fg" dir="auto">{r.text}</p>
                  <div className="mt-1.5 text-[12px] text-muted">{who(r)} · {fmtDate(r.at, lang, true)}</div>
                  <div className="ltr mt-0.5 truncate font-mono text-[12px] text-faint">{r.page}{r.file && !r.page.includes(r.file) ? ` · ${r.file}` : ""}</div>
                </div>
                <button onClick={() => mark(r.id, true)} className={cx(btn.secondary, "shrink-0 px-3 py-1.5 text-[12.5px]")}>{tx("Mark handled", "تمت المعالجة")}</button>
              </li>
            ))}
          </ul>
        )}
        {done.length > 0 && (
          <section className="border-t border-line">
            <button onClick={() => setShowDone(!showDone)} className="flex w-full items-center justify-between gap-3 bg-surface-2 px-5 py-2 text-start">
              <span className="text-[12.5px] font-semibold text-fg">{tx("Handled", "تمت معالجتها")} <span className="font-normal text-faint">{done.length}</span></span>
              <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{showDone ? tx("Hide", "إخفاء") : tx("Show", "عرض")}<ChevronDown className={cx("size-4 transition", showDone && "rotate-180")} /></span>
            </button>
            {showDone && (
              <ul className="divide-y divide-line">
                {done.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 px-5 py-2.5 text-[12.5px]">
                    <span className="min-w-0 flex-1 truncate text-muted" dir="auto"><span className="text-fg">{r.text}</span> · {who(r)} · {say(handledByWords(r.handledBy ? L(r.handledBy) : undefined))} {fmtDate(r.handledAt!, lang)}</span>
                    <button onClick={() => mark(r.id, false)} className="shrink-0 font-medium text-accent-text">{tx("Reopen", "إعادة فتح")}</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </Card>
    </>
  );
}
