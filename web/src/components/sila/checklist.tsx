"use client";
import { useState } from "react";
import { BellRing, Eye, FileUp, Info, RotateCcw, ShieldQuestion, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, GOODS, LAYER, MILESTONE, MILESTONES } from "@/lib/sila/catalog";
import { isOpen, isOverdue } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, Tabs } from "../ui";
import { ItemBadge, OrgLine, Progress, rel, useNow, useTx } from "./bits";

type Props = {
  s: Shipment;
  me: Me;
  onSubmit?: (key: string) => void;
  onReturn?: (key: string) => void;
  onRemind?: (owner: string, keys: string[]) => void;
  onView: (docId: string) => void;
  readOnly?: boolean;
  /** "open" starts on the documents still needed, with a switch to every item. */
  initial?: "open" | "all";
};

/** The submission checklist: Kuwait's rules for this shipment, who owes each document, by when, and its state (07 §5.2). */
export function Checklist({ s, me, onSubmit, onReturn, onRemind, onView, readOnly, initial = "all" }: Props) {
  const { L, lang } = useT();
  const tx = useTx();
  const [view, setView] = useState<"open" | "all">(initial);
  const rules = me.st.rules;
  const open = s.checklist.filter(isOpen);
  const byOwner = new Map<string, string[]>();
  for (const it of open) if (it.owner !== me.org.id) byOwner.set(it.owner, [...(byOwner.get(it.owner) ?? []), it.key]);
  const mine = open.filter((i) => i.owner === me.org.id).length;
  const canRemind = !readOnly && !!onRemind && (me.ws === "broker" || me.org.id === s.importer);

  return (
    <Card>
      <div className="border-b border-line px-5 py-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold">{tx("Submission checklist", "قائمة التقديم")}</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              <span className={cx("font-medium", mine > 0 ? "text-navy-800" : "text-fg")}>{mine > 0 ? tx(`You owe ${mine} document${mine > 1 ? "s" : ""}`, `عليك ${mine} مستند`) : open.length ? tx(`${open.length} still to come`, `${open.length} بانتظار التقديم`) : tx("Complete", "مكتملة")}</span>
              {" · "}{tx("Kuwait's rules for", "قواعد الكويت لـ")} {L(GOODS[s.category].name).toLowerCase()}
            </p>
          </div>
          <Progress s={s} className="w-40" />
        </div>
        {canRemind && byOwner.size > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...byOwner].map(([owner, keys]) => (
              <button key={owner} onClick={() => onRemind!(owner, keys)} className={cx(btn.secondary, "px-2.5 py-1.5 text-[12.5px]")}>
                <BellRing className="size-3.5" />{tx("Remind", "تذكير")} {L(me.st.orgs[owner]?.short ?? { en: owner, ar: owner })} ({keys.length})
              </button>
            ))}
          </div>
        )}
      </div>

      {(() => { const done = s.checklist.length - open.length; return done > 0 && open.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5">
          <Tabs value={view} onChange={setView} items={[{ value: "open", label: tx("Still needed", "ما زال مطلوباً"), count: open.length }, { value: "all", label: tx("All", "الكل"), count: s.checklist.length }]} />
          {view === "open" && <span className="text-[12px] text-faint">{tx(`${done} done`, `${done} مكتملة`)}</span>}
        </div>
      ); })()}
      {MILESTONES.map((m) => {
        const items = s.checklist.filter((i) => i.due === m && (view === "all" || !open.length || isOpen(i)));
        if (!items.length) return null;
        return (
          <section key={m}>
            <div className="flex flex-wrap items-baseline gap-x-2 border-b border-line bg-surface-2 px-5 py-2">
              <span className="text-[12.5px] font-semibold text-fg">{L(MILESTONE[m].label)}</span>
              <span className="text-[12px] text-faint">{L(MILESTONE[m].hint)}</span>
            </div>
            <ul className="divide-y divide-line">
              {items.map((it) => <Row key={it.key} it={it} s={s} me={me} rule={rules.find((r) => r.id === it.rule)} onSubmit={onSubmit} onReturn={onReturn} onView={onView} readOnly={readOnly} lang={lang} />)}
            </ul>
          </section>
        );
      })}
    </Card>
  );
}

function Row({ it, s, me, rule, onSubmit, onReturn, onView, readOnly, lang }: {
  it: ChecklistItem; s: Shipment; me: Me; rule?: Me["st"]["rules"][number]; onSubmit?: (k: string) => void; onReturn?: (k: string) => void; onView: (d: string) => void; readOnly?: boolean; lang: "en" | "ar";
}) {
  const { L } = useT();
  const tx = useTx();
  const mine = it.owner === me.org.id;
  const overdue = isOverdue(it, useNow());
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  const layer = it.layer === "goods" ? L(GOODS[s.category].name) : it.layer ? L(LAYER[it.layer]) : "";
  return (
    <li className={cx("px-5 py-3.5", mine && isOpen(it) && "bg-sea-300/[0.07]")}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13.5px] font-semibold text-fg">{L(it.label)}</span>
            {it.addedBy === "customs" && <Badge tone="mark">{tx("Customs question", "سؤال الجمارك")}</Badge>}
            {rule && <span title={`${layer ? `${tx("Rule", "القاعدة")}: ${layer}\n` : ""}${L(rule.note)}\n${L(rule.source)}`} className="text-faint"><Info className="size-3.5" /></span>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1">{mine ? <span className="font-medium text-navy-800">{tx("You", "أنت")}</span> : <OrgLine org={me.st.orgs[it.owner]} />}</span>
            {doc && !isOpen(it) ? <span>{tx("Submitted", "قُدّم")} {fmtDate(doc.at, lang)}</span> : <span className={cx(overdue && "font-medium text-warn")}>{tx("Due", "الموعد")} {fmtDate(it.dueAt, lang)} · {rel(it.dueAt, lang)}</span>}
            {doc && <span className="ltr font-mono text-[11px] text-faint">{doc.number}{doc.version > 1 ? ` · v${doc.version}` : ""}</span>}
            {doc?.ebl && <span className="font-medium text-sea-600">{doc.ebl.state === "active" ? tx(`eBL · title held by ${doc.ebl.holder === me.org.id ? "you" : L(me.st.orgs[doc.ebl.holder]?.short ?? { en: "", ar: "" })}`, `بوليصة إلكترونية · الملكية لدى ${doc.ebl.holder === me.org.id ? "كم" : L(me.st.orgs[doc.ebl.holder]?.short ?? { en: "", ar: "" })}`) : doc.ebl.state === "surrendered" ? tx("eBL · surrendered for delivery", "بوليصة إلكترونية · سُلّمت لاستلام البضاعة") : tx("eBL · switched to paper", "بوليصة إلكترونية · حُوّلت إلى ورقية")}</span>}
            {it.fromPapers && <span className="text-faint">{tx("from company papers", "من أوراق الشركة")}</span>}
          </div>
          {rule && isOpen(it) && <div className="mt-0.5 text-[12px] text-faint">{L(rule.note)}</div>}
          {it.reason && (it.state === "needs_correction" || it.addedBy === "customs") && (
            <div className={cx("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px]", it.addedBy === "customs" ? "bg-mark-soft text-mark" : "bg-bad-soft text-bad")}>
              {it.addedBy === "customs" ? <ShieldQuestion className="mt-px size-3.5 shrink-0" /> : <Wrench className="mt-px size-3.5 shrink-0" />}
              <span>{L(it.reason)}</span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ItemBadge it={it} />
          {doc && <button onClick={() => onView(doc.id)} className={cx(btn.ghost, "px-2.5 py-1.5")} aria-label={tx("View", "عرض")}><Eye className="size-4" /><span className="hidden sm:inline">{tx("View", "عرض")}</span></button>}
          {!readOnly && mine && isOpen(it) && onSubmit && (
            <button onClick={() => onSubmit(it.key)} className={cx(btn.primary, "px-3 py-1.5")}>
              <FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Submit", "تقديم")}
            </button>
          )}
          {!readOnly && me.ws === "broker" && onReturn && it.state === "checked" && !it.fromPapers && it.type !== "MANDATE" && it.owner !== me.org.id && (
            <button onClick={() => onReturn(it.key)} className={cx(btn.ghost, "px-2.5 py-1.5")} title={tx("Return for correction", "إعادة للتصحيح")}><RotateCcw className="size-4" /></button>
          )}
        </div>
      </div>
    </li>
  );
}

export function docName(t: keyof typeof DOC) { return DOC[t].name; }
