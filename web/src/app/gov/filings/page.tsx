"use client";
import { useMemo, useState } from "react";
import { Download, FilterX } from "lucide-react";
import { GOV_BY_PORT, type Filing, type FilingStatus, type Risk } from "@/lib/mock";
import { FILING_STATUS, MODE, RISK } from "@/lib/labels";
import { useStore } from "@/lib/store";
import { fmtKwd, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Card, Empty, PageHeader, btn } from "@/components/ui";
import { GovFilingsTable, sortFilings, type SortState } from "@/components/gov/filings-table";
import { decisionMs, downloadCsv, fmtStamp, isOpen, portCode, toCsv, useNow } from "@/components/gov/desk-data";
import { SearchField, Select, useToast } from "@/components/gov/desk-ui";

type Opt<T extends string> = T | "all";
const STATUSES: FilingStatus[] = ["submitted", "review", "rfi", "inspection", "accepted", "rejected"];
const RISKS: Risk[] = ["high", "medium", "low"];
const MODES: Filing["mode"][] = ["sea", "air", "land"];

export default function AllFilings() {
  const s = useStore();
  const now = useNow();
  const { t, L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Opt<FilingStatus> | "open">("all");
  const [risk, setRisk] = useState<Opt<Risk>>("all");
  const [mode, setMode] = useState<Opt<Filing["mode"]>>("all");
  const [port, setPort] = useState<string>("all");
  const [sort, setSort] = useState<SortState>({ key: "submitted", dir: "desc" });
  const [toast, flash] = useToast();

  const all = useMemo(() => s.filings.filter((f) => f.status !== "draft"), [s.filings]);
  const ports = useMemo(() => {
    const list: Bi[] = GOV_BY_PORT.map((p) => p.port);
    for (const f of all) if (!list.some((p) => p.en === f.port.en)) list.push(f.port);
    return list;
  }, [all]);

  const co = (id: string) => (s.companies[id] ? `${s.companies[id].name.en} ${s.companies[id].name.ar}` : id);
  const needle = q.trim().toLowerCase();
  const rows = sortFilings(all.filter((f) =>
    (status === "all" || (status === "open" ? isOpen(f) : f.status === status)) &&
    (risk === "all" || f.risk === risk) &&
    (mode === "all" || f.mode === mode) &&
    (port === "all" || f.port.en === port) &&
    (!needle || [f.id, f.transportRef, f.goods.en, f.goods.ar, co(f.importer), co(f.exporter), co(f.broker), ...f.hs, ...f.docs.map((d) => d.number)].join(" ").toLowerCase().includes(needle)),
  ), sort);

  const filtered = q || status !== "all" || risk !== "all" || mode !== "all" || port !== "all";
  const clear = () => { setQ(""); setStatus("all"); setRisk("all"); setMode("all"); setPort("all"); };
  const value = rows.reduce((a, f) => a + f.valueKwd, 0);
  const high = rows.filter((f) => f.risk === "high").length;
  const openN = rows.filter(isOpen).length;

  const exportCsv = () => {
    const name = (id: string) => (s.companies[id] ? L(s.companies[id].name) : id);
    const head = lang === "ar"
      ? ["المرجع", "الحالة", "المخاطر", "درجة المخاطر", "النقل", "منفذ الدخول", "رمز المنفذ", "المستورد", "المصدّر", "بلد المصدّر", "المخلّص", "البضائع", "رموز النظام المنسق", "القيمة (د.ك)", "الوزن - الفاتورة (كغ)", "الوزن - قائمة التعبئة (كغ)", "الوزن - مستند النقل (كغ)", "الطرود", "مرجع النقل", "تاريخ التقديم", "موعد الوصول", "المراجع", "القرار", "تاريخ القرار", "زمن القرار (ساعة)", "ملاحظة القرار"]
      : ["Reference", "Status", "Risk", "Risk score", "Mode", "Port of entry", "Port code", "Importer", "Exporter", "Exporter country", "Broker", "Goods", "HS codes", "Value (KWD)", "Weight invoice (kg)", "Weight packing list (kg)", "Weight transport doc (kg)", "Packages", "Transport ref", "Submitted (UTC)", "ETA", "Assignee", "Decision", "Decided at (UTC)", "Time to decision (h)", "Decision note"];
    const body = rows.map((f) => {
      const ms = decisionMs(f);
      return [
        f.id, L(FILING_STATUS[f.status].label), L(RISK[f.risk].label), f.riskScore, L(MODE[f.mode]), L(f.port), portCode(f.port),
        name(f.importer), name(f.exporter), s.companies[f.exporter]?.country ?? "", name(f.broker), L(f.goods), f.hs.join(" "), f.valueKwd,
        f.weightKg.invoice, f.weightKg.packing, f.weightKg.transport, f.packages.invoice, f.transportRef, f.submitted, f.eta,
        f.assignee ?? "", f.decision ? L(FILING_STATUS[f.decision.type].label) : "", f.decision?.at ?? "",
        ms === undefined ? "" : Math.round((ms / 3_600_000) * 10) / 10, f.decision?.note ?? "",
      ];
    });
    downloadCsv(`kgac-preclearance-filings-${fmtStamp(now)}.csv`, toCsv([head, ...body]));
    flash(tx(`Exported ${rows.length} filing${rows.length === 1 ? "" : "s"} to CSV.`, `تم تصدير ${rows.length} بيان إلى ملف CSV.`));
  };

  const optAll = { value: "all" as const, label: tx("All", "الكل") };

  return (
    <>
      <PageHeader
        eyebrow={tx("Pre-clearance · register", "التخليص المسبق · السجل")}
        title={lang === "ar" ? <>جميع <em>البيانات</em></> : <>All <em>filings</em></>}
        sub={tx("Every pre-arrival filing received by Kuwait Customs through Sila. Search, filter and export the register for audit or reporting.",
          "كل البيانات المسبقة التي استلمتها الجمارك عبر صلة. ابحث وصفِّ وصدّر السجل للتدقيق أو التقارير.")}
        icon="documents"
        actions={<button onClick={exportCsv} disabled={!rows.length} className={btn.primary}><Download className="size-4" />{tx("Export CSV", "تصدير CSV")}<span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-medium tabular-nums">{rows.length}</span></button>}
      />

      <Card className="mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))_auto]">
          <SearchField value={q} onChange={setQ} placeholder={tx("Reference, company, goods, HS, document no.…", "المرجع، الشركة، البضائع، الرمز، رقم المستند…")} className="sm:col-span-2 lg:col-span-1" />
          <Select label={t("status")} value={status} onChange={setStatus} options={[
            { value: "all", label: tx("All statuses", "كل الحالات") },
            { value: "open", label: tx("Open (not decided)", "مفتوحة (بلا قرار)") },
            ...STATUSES.map((x) => ({ value: x, label: L(FILING_STATUS[x].label) })),
          ]} />
          <Select label={t("risk")} value={risk} onChange={setRisk} options={[{ ...optAll, label: tx("All risk levels", "كل مستويات المخاطر") }, ...RISKS.map((x) => ({ value: x, label: `${t("risk")}: ${L(RISK[x].label)}` }))]} />
          <Select label={tx("Mode", "النقل")} value={mode} onChange={setMode} options={[{ ...optAll, label: tx("All modes", "كل وسائل النقل") }, ...MODES.map((x) => ({ value: x, label: L(MODE[x]) }))]} />
          <Select label={t("port")} value={port} onChange={setPort} options={[{ value: "all", label: tx("All ports", "كل المنافذ") }, ...ports.map((p) => ({ value: p.en, label: L(p) }))]} />
          <button onClick={clear} disabled={!filtered} className={btn.ghost}><FilterX className="size-4" />{tx("Clear", "مسح")}</button>
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 px-1 text-[12.5px] text-muted">
        <span><b className="font-semibold tabular-nums text-fg">{fmtNum(rows.length, lang)}</b> {tx(`of ${all.length} filings`, `من ${all.length} بيان`)}</span>
        <span className="h-3 w-px bg-line" />
        <span>{tx("Declared value", "القيمة المصرّح بها")} <b className="font-semibold tabular-nums text-fg">{fmtKwd(value, lang)}</b></span>
        <span className="h-3 w-px bg-line" />
        <span>{tx("Open", "مفتوحة")} <b className="font-semibold tabular-nums text-fg">{openN}</b></span>
        <span className="h-3 w-px bg-line" />
        <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-bad" />{tx("High risk", "مرتفعة المخاطر")} <b className="font-semibold tabular-nums text-fg">{high}</b></span>
      </div>

      <Card>
        <GovFilingsTable rows={rows} sort={sort} onSort={setSort}
          cols={["ref", "parties", "route", "submitted", "eta", "value", "risk", "status", "open"]}
          empty={<Empty icon="documents" title={tx("No filings match", "لا توجد بيانات مطابقة")} sub={tx("Adjust the search or clear the filters.", "عدّل البحث أو امسح عوامل التصفية.")} />} />
      </Card>
      {toast}
    </>
  );
}
