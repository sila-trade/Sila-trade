"use client";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from "lucide-react";
import { FILING_STATUS, MODE } from "@/lib/labels";
import { OFFICER, type Filing } from "@/lib/mock";
import { useStore } from "@/lib/store";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Empty, Flag, Td, Th, cx } from "@/components/ui";
import { awaitingFiler, decisionMs, fmtDur, portCode, relDay, responseIn, useNow } from "./desk-data";
import { ModeGlyph, RiskCell, SlaTimer } from "./desk-ui";
import { placeLabel } from "./review-data";

// The customs desk's filing table. Columns are chosen per view; every row opens the review desk at
// /gov/filing/?id=… (a query parameter, so filings created at runtime open in the static export).

export type GovCol = "ref" | "parties" | "route" | "eta" | "value" | "risk" | "status" | "stage" | "sla" | "submitted" | "decision" | "open";
export type SortKey = "ref" | "submitted" | "eta" | "value" | "risk";
export type SortState = { key: SortKey; dir: "asc" | "desc" };

const SORTABLE: Partial<Record<GovCol, SortKey>> = { ref: "ref", submitted: "submitted", eta: "eta", value: "value", risk: "risk" };
const WIDTH: Record<GovCol, number> = { ref: 230, parties: 220, route: 170, eta: 120, value: 120, risk: 170, status: 170, stage: 230, sla: 130, submitted: 130, decision: 170, open: 120 };
const DEFAULT: GovCol[] = ["ref", "parties", "route", "eta", "value", "risk", "status", "open"];

export const reviewHref = (id: string) => `/gov/filing/?id=${encodeURIComponent(id)}`;

export function sortFilings(rows: Filing[], s: SortState) {
  const k = s.dir === "asc" ? 1 : -1;
  const val = (f: Filing): string | number =>
    s.key === "ref" ? f.id : s.key === "submitted" ? f.submitted : s.key === "eta" ? f.eta : s.key === "value" ? f.valueKwd : f.riskScore;
  return [...rows].sort((a, b) => {
    const x = val(a), y = val(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * k;
  });
}

export function GovFilingsTable({ rows, cols = DEFAULT, actions, sort, onSort, empty, className, highlight }: {
  rows: Filing[];
  cols?: GovCol[];
  actions?: (f: Filing) => React.ReactNode;
  sort?: SortState;
  onSort?: (s: SortState) => void;
  empty?: React.ReactNode;
  className?: string;
  highlight?: (f: Filing) => boolean;
}) {
  const s = useStore();
  const now = useNow();
  const { t, L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const name = (id: string) => (s.companies[id] ? L(s.companies[id].name) : id);

  if (!rows.length) return <>{empty ?? <Empty icon="queue" title={tx("No filings", "لا توجد بيانات")} />}</>;

  const head: Record<GovCol, string> = {
    ref: t("reference"), parties: tx("Importer · exporter", "المستورد · المصدّر"), route: t("port"), eta: t("eta"), value: t("value"), risk: t("risk"),
    status: t("status"), stage: tx("Stage", "المرحلة"), sla: tx("SLA clock", "مهلة الخدمة"), submitted: tx("Submitted", "تاريخ التقديم"),
    decision: t("decision"), open: "",
  };

  const header = (c: GovCol) => {
    const key = SORTABLE[c];
    if (!key || !onSort || !sort) return head[c];
    const active = sort.key === key;
    const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
    const next = (): SortState => (active ? { key, dir: sort.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "ref" || key === "eta" ? "asc" : "desc" });
    return (
      <button onClick={() => onSort(next())} className={cx("inline-flex items-center gap-1 uppercase transition hover:text-fg", active && "text-fg")}>
        {head[c]}<Icon className={cx("size-3", !active && "opacity-50")} />
      </button>
    );
  };

  const stage = (f: Filing) => {
    const st = FILING_STATUS[f.status];
    let line: React.ReactNode = f.assignee ? (f.assignee === OFFICER ? tx("Assigned to you", "مسند إليك") : f.assignee) : tx("Unassigned", "غير مسند");
    if (awaitingFiler(f) && f.rfi) {
      line = <>{tx("Requested", "المطلوب")}: <span className="ltr font-mono">{f.rfi.requested.join(", ") || "—"}</span> · {fmtDur(now - Date.parse(f.rfi.at), lang)} {tx("ago", "مضت")}</>;
    } else if (responseIn(f) && f.rfi?.response) {
      const n = f.rfi.response.docs.length;
      line = <>{tx("Response received", "وصل الرد")} {fmtDur(now - Date.parse(f.rfi.response.at), lang)} {tx("ago", "مضت")} · {lang === "ar" ? `${n} مستند` : `${n} doc${n === 1 ? "" : "s"}`}</>;
    } else if (f.status === "inspection" && f.inspection) {
      const type = { documentary: tx("Documentary", "مستندي"), physical: tx("Physical", "مادي"), xray: tx("X-ray", "أشعة سينية") }[f.inspection.type];
      line = <>{type} · {L(placeLabel(f.inspection.location))}</>;
    } else if (f.decision) {
      line = <>{fmtDate(f.decision.at, lang, true)}</>;
    }
    return (
      <div className="min-w-0">
        <Badge tone={responseIn(f) ? "info" : st.tone}>{responseIn(f) ? tx("Response received", "رد مستلم") : L(st.label)}</Badge>
        <div className="mt-1.5 max-w-[240px] truncate text-[11.5px] text-muted">{line}</div>
      </div>
    );
  };

  const render = (c: GovCol, f: Filing): React.ReactNode => {
    const exp = s.companies[f.exporter];
    switch (c) {
      case "ref":
        return (
          <div className="flex items-center gap-3">
            <ModeGlyph mode={f.mode} />
            <div className="min-w-0">
              <Link href={reviewHref(f.id)} className="ltr block font-mono text-[13px] font-semibold text-navy-800 hover:text-sea-600 hover:underline">{f.id}</Link>
              <div className="max-w-[200px] truncate text-[12px] text-muted">{L(f.goods)}</div>
            </div>
          </div>
        );
      case "parties":
        return (
          <div className="min-w-0 max-w-[240px]">
            <div className="truncate font-medium">{name(f.importer)}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted">
              {exp && <Flag cc={exp.country} />}<span className="truncate">{name(f.exporter)}</span>
            </div>
          </div>
        );
      case "route":
        return (
          <div className="whitespace-nowrap">
            <div>{L(f.port)}</div>
            <div className="mt-0.5 text-[12px] text-muted">{L(MODE[f.mode])} · <span className="ltr font-mono text-[11px]">{portCode(f.port)}</span></div>
          </div>
        );
      case "eta":
        return (
          <div className="whitespace-nowrap">
            <div>{fmtDate(f.eta, lang)}</div>
            <div className="mt-0.5 text-[12px] text-muted">{relDay(f.eta, now, lang)}</div>
          </div>
        );
      case "value":
        return (
          <div className="whitespace-nowrap">
            <div className="tabular-nums">{fmtKwd(f.valueKwd, lang)}</div>
            <div className="ltr mt-0.5 font-mono text-[11px] text-faint">{f.hs.join(" · ")}</div>
          </div>
        );
      case "risk":
        return <RiskCell f={f} />;
      case "status":
        return (
          <div>
            <Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge>
            <div className="mt-1.5 text-[11.5px] text-muted">{f.assignee ? (f.assignee === OFFICER ? tx("Assigned to you", "مسند إليك") : f.assignee) : tx("Unassigned", "غير مسند")}</div>
          </div>
        );
      case "stage":
        return stage(f);
      case "sla":
        return <SlaTimer f={f} now={now} />;
      case "submitted":
        return <div className="whitespace-nowrap text-muted">{fmtDate(f.submitted, lang, true)}</div>;
      case "decision": {
        if (!f.decision) return <span className="text-faint">—</span>;
        const ms = decisionMs(f) ?? 0;
        return (
          <div className="whitespace-nowrap">
            <Badge tone={FILING_STATUS[f.decision.type].tone}>{L(FILING_STATUS[f.decision.type].label)}</Badge>
            <div className="mt-1.5 text-[11.5px] text-muted">{fmtDate(f.decision.at, lang, true)} · {tx("in", "خلال")} {fmtDur(ms, lang)}</div>
          </div>
        );
      }
      case "open":
        return (
          <div className="flex items-center justify-end gap-1.5">
            {actions?.(f)}
            <Link href={reviewHref(f.id)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-accent-text transition hover:bg-accent-soft hover:text-navy-800">
              {t("open")}<ChevronRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
          </div>
        );
    }
  };

  const minW = cols.reduce((a, c) => a + WIDTH[c], 0);
  return (
    <div className={cx("overflow-x-auto", className)}>
      <table className="w-full" style={{ minWidth: minW }}>
        <thead className="border-b border-line">
          <tr>{cols.map((c) => <Th key={c} className={c === "open" ? "text-end" : undefined}>{header(c)}</Th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((f) => (
            <tr key={f.id} className={cx("transition hover:bg-white/45", highlight?.(f) && "bg-sea-200/15")}>
              {cols.map((c) => <Td key={c} className={c === "open" ? "text-end" : undefined}>{render(c, f)}</Td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
