"use client";
import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { Problem, problemText } from "@/components/live/auth";
import { useT } from "../i18n-provider";
import { btn, Card, cx, Empty, PageHeader } from "../ui";
import { useTx } from "./bits";
import { SearchBox } from "./search";

// The company's activity log, for its admins (server: routes/company.ts): who did what and when, sign-ins and changes to
// its security included, 50 at a time, searchable, and downloaded as a spreadsheet (CSV), as CargoX's audit log.

type Row = { at: string; who: Bi; what: Bi };

export function ActivityLog() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [more, setMore] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const admin = !!me?.admin;
  const load = useCallback(async (before?: string) => {
    const p = new URLSearchParams({ ...(before ? { before } : {}), ...(q.trim() ? { q: q.trim() } : {}) });
    try {
      const r = await api<{ rows: Row[]; more: boolean }>("GET", `/api/company/activity?${p}`);
      setRows((was) => (before ? [...was, ...r.rows] : r.rows)); setMore(r.more); setProblem(null);
    } catch (e) { setProblem(problemText(e, tx)); }
  }, [q, tx]);
  // (searching waits for the typing to stop)
  useEffect(() => { if (!admin) return; const t = setTimeout(() => void load(), 250); return () => clearTimeout(t); }, [load, admin]);
  if (!me) return null;
  // the log is the admins' to read, as the company's security is theirs to set
  if (!admin) return (
    <>
      <PageHeader title={tx("Activity log", "سجل النشاط")} />
      <Card><Empty icon="verify" title={tx("Only the company's admins read its activity log", "لا يطّلع على سجل النشاط إلا مسؤولو الشركة")} /></Card>
    </>
  );
  return (
    <>
      <PageHeader title={tx("Activity log", "سجل النشاط")} sub={tx("Who did what at the company, sign-ins included.", "من فعل ماذا في الشركة، بما في ذلك تسجيلات الدخول.")}
        actions={<a href={`/api/company/activity.csv?lang=${lang}`} className={btn.secondary}><Download className="size-4" />{tx("Download (CSV)", "تنزيل (CSV)")}</a>} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} placeholder={tx("Search by person, file number or address", "ابحثوا بالشخص أو رقم الملف أو العنوان")} /></div>
      <Problem text={problem} />
      <Card className="overflow-hidden">
        {!rows.length && !problem && <Empty icon="verify" title={tx("Nothing found", "لم يُعثر على شيء")} />}
        <ul className="divide-y divide-line">
          {rows.map((a, i) => (
            <li key={`${a.at}-${i}`} className="px-5 py-3">
              <div className="text-[13px]">{L(a.what)}</div>
              <div className="mt-0.5 text-[12px] text-muted">{L(a.who)} · {fmtDate(a.at, lang, true)}</div>
            </li>
          ))}
        </ul>
        {more && <div className="border-t border-line px-5 py-3"><button onClick={() => void load(rows[rows.length - 1]?.at)} className={cx(btn.ghost, "px-2 py-1 text-[13px]")}>{tx("Show older", "اعرضوا الأقدم")}</button></div>}
      </Card>
    </>
  );
}
