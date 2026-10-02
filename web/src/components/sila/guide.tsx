"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight, Circle, CircleCheck, CircleDot } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { availableFrom, isLater, isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { STEP, stepsOf, type Step } from "@/lib/sila/process";
import { BANK_STATE } from "@/lib/sila/bank";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, CardHeader, cx } from "../ui";
import { ItemBadge, useNow, useTx } from "./bits";

/**
 * The import, step by step, for this file: what has happened, what is happening now and what comes next, who does
 * each part and when. Each document opens its sheet, so the process explains itself as you go.
 */
export function Guide({ s, me, onOpen }: { s: Shipment; me: Me; onOpen: (key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const steps = stepsOf(s, now);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const d = s.declaration;
  const who = (st: Step) => st.who.map((o) => (o === me.org.id ? tx("you", "أنت") : L(me.st.orgs[o]?.short ?? { en: o, ar: o }))).join(lang === "ar" ? "، " : ", ");
  const title = (st: Step) => L(STEP[st.key][s.mode] ?? STEP[st.key].title);
  const status = (st: Step): string | null => {
    if (st.key === "declaration") return d.state === "draft" ? tx("Prepared, waiting for the licensed broker's approval", "مُعدّ، بانتظار اعتماد المخلّص المرخّص") : d.state === "approved" ? tx("Approved, being filed in MicroClear", "معتمد، قيد التقديم في مايكروكلير") : d.tempNo ? tx(`Filed as ${d.tempNo}`, `قُدّم برقم ${d.tempNo}`) : null;
    if (st.key === "payment") return st.state === "done" && d.duty?.amount === 0 ? tx("No duty to pay", "لا رسوم مستحقة")
      : st.state !== "now" ? null
      : s.importer === me.org.id ? tx("Approve the payment request and pay on the customs eServices", "اعتمد طلب الدفع وادفع في الخدمات الإلكترونية للجمارك")
      : tx(`Waiting for ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })} to approve and pay on the customs eServices`, `بانتظار اعتماد ${L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" })} والدفع في الخدمات الإلكترونية للجمارك`);
    if (st.key === "bank" && s.bank) return st.state === "upcoming" ? null : `${L(BANK_STATE[s.bank.state])} · ${s.bank.ref}`;
    if (st.key === "release") return d.state === "released" ? tx(`Released ${fmtDate(d.releasedAt!, "en")}`, `أُفرج عنها ${fmtDate(d.releasedAt!, "ar")}`) : d.state === "audited" ? tx(`Audited as ${d.finalNo}`, `دُقّق برقم ${d.finalNo}`) : null;
    return null;
  };
  return (
    <Card>
      <CardHeader title={tx("How this import goes", "كيف تسير هذه الشحنة")} sub={tx("Every step in order; the ones under way are open. Tap a document to see exactly what it needs.", "كل خطوة بترتيبها، والجارية منها مفتوحة. اضغط على أي مستند لترى ما يحتاجه بالضبط.")} />
      <ol className="divide-y divide-line">
        {steps.map((st) => {
          const Icon = st.state === "done" ? CircleCheck : st.state === "now" ? CircleDot : Circle;
          const line = status(st);
          // only the steps under way stay open: finished and later ones fold to a line, and open on a tap
          const folded = st.state !== "now" && !shown[st.key];
          const toggle = () => setShown({ ...shown, [st.key]: !shown[st.key] });
          return (
            <li key={st.key} className={cx("px-5 py-4", st.state === "now" && "bg-sea-300/[0.06]")}>
              <div className="flex items-start gap-3">
                <Icon className={cx("mt-0.5 size-5 shrink-0", st.state === "done" ? "text-ok" : st.state === "now" ? "text-sea-600" : "text-faint")} strokeWidth={1.9} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h3 className={cx("text-[14px] font-semibold", st.state === "upcoming" ? "text-muted" : "text-fg")}>{title(st)}</h3>
                    {st.when && <span className="text-[12px] text-faint">{fmtDate(st.when, lang)}</span>}
                  </div>
                  {st.who.length > 0 && <div className="mt-0.5 text-[12.5px] text-muted">{tx("By", "بواسطة")} {who(st)}</div>}
                  {st.state !== "done" && !folded && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{L(STEP[st.key].detailBy?.[s.mode] ?? STEP[st.key].detail)}</p>}
                  {line && <p className="mt-1.5 text-[13px] font-medium text-fg">{line}</p>}
                  {st.state === "done" && st.items.length > 0 && (
                    <button onClick={toggle} aria-expanded={!folded} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                      {tx(`${st.items.length} document${st.items.length === 1 ? "" : "s"}, all in`, `${st.items.length} مستندات، كلها مقدّمة`)}<ChevronDown className={cx("size-4 transition", !folded && "rotate-180")} />
                    </button>
                  )}
                  {st.state === "upcoming" && (
                    <button onClick={toggle} aria-expanded={!folded} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">
                      {st.items.length ? tx(`What happens, ${st.items.length} document${st.items.length === 1 ? "" : "s"}`, `ما يحدث، ${st.items.length} مستندات`) : tx("What happens", "ما يحدث")}<ChevronDown className={cx("size-4 transition", !folded && "rotate-180")} />
                    </button>
                  )}
                  {st.items.length > 0 && !folded && (
                    <ul className="mt-2.5 overflow-hidden rounded-xl border border-line bg-white">
                      {st.items.map((it) => {
                        const wait = isLater(it, s, now), from = availableFrom(it, s);
                        return (
                          <li key={it.key} className="border-b border-line last:border-b-0">
                            <button onClick={() => onOpen(it.key)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-start hover:bg-surface-2">
                              <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-medium leading-snug text-fg">{L(it.label)}</span>
                                <span className="block truncate text-[12px] text-muted">
                                  {it.owner === me.org.id ? tx("From you", "منك") : L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })}
                                  {isOpen(it) && <> · {wait && from ? tx(`from ${fmtDate(from, "en")}`, `من ${fmtDate(from, "ar")}`) : tx(`due ${fmtDate(it.dueAt, "en")}`, `الموعد ${fmtDate(it.dueAt, "ar")}`)}</>}
                                </span>
                              </span>
                              {wait ? <span className="shrink-0 text-[12px] text-faint">{tx("Later", "لاحقاً")}</span> : <ItemBadge it={it} />}
                              <ChevronRight className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
