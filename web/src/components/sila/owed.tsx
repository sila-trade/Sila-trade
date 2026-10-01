"use client";
import Link from "next/link";
import { useState } from "react";
import { FileUp, Wrench } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { btn, Card, CardHeader, cx, Empty } from "@/components/ui";
import { isOpen, isOverdue } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { rel, useNow, useTx } from "./bits";
import { SubmitModal } from "./submit";

/** Every checklist item this company owes, overdue first. */
export function Owed({ me, limit }: { me: Me; limit?: number }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [sel, setSel] = useState<{ s: Shipment; key: string } | null>(null);
  const now = useNow();
  const rows: { s: Shipment; it: ChecklistItem }[] = me.st.shipments.flatMap((s) => s.checklist.filter((i) => i.owner === me.org.id && isOpen(i)).map((it) => ({ s, it })));
  rows.sort((a, b) => Number(isOverdue(b.it, now)) - Number(isOverdue(a.it, now)) || Number(b.it.state === "needs_correction") - Number(a.it.state === "needs_correction") || a.it.dueAt.localeCompare(b.it.dueAt));
  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <Card>
      <CardHeader eyebrow={tx("Your checklist items", "بنودك في القوائم")} title={rows.length ? tx(`You owe ${rows.length} document${rows.length > 1 ? "s" : ""}`, `عليك ${rows.length} مستند`) : tx("Nothing owed", "لا شيء مستحق")}
        sub={tx("Across every shipment you are on. Submit straight from here.", "في كل الشحنات التي تشارك فيها. قدّم من هنا مباشرة.")} />
      {rows.length === 0 ? <Empty icon="documents" title={tx("All caught up", "لا شيء متأخر")} sub={tx("New requests appear here the moment a file needs something from you.", "تظهر الطلبات الجديدة هنا فور حاجة أي ملف إليك.")} /> : (
        <ul className="divide-y divide-line">
          {shown.map(({ s, it }) => {
            const overdue = isOverdue(it, now);
            return (
              <li key={s.id + it.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold">{L(it.label)}</span>
                    {it.state === "needs_correction" && <span className="inline-flex items-center gap-1 rounded-md bg-bad-soft px-1.5 py-0.5 text-[10.5px] font-medium text-bad"><Wrench className="size-3" />{tx("Needs correction", "يحتاج تصحيحاً")}</span>}
                    {it.addedBy === "customs" && <span className="rounded-md bg-mark-soft px-1.5 py-0.5 text-[10.5px] font-medium text-mark">{tx("Customs question", "سؤال الجمارك")}</span>}
                  </div>
                  <div className="mt-0.5 text-[12px] text-muted">
                    <Link href={`/${me.ws}/${me.ws === "broker" ? "file" : "shipment"}/?id=${s.id}`} className="ltr font-mono text-[11.5px] text-accent-text hover:underline">{s.id}</Link> · {L(s.goods)} · {tx("for", "لصالح")} {L(me.st.orgs[s.importer].short)}
                  </div>
                  {it.reason && it.state === "needs_correction" && <div className="mt-1 text-[12px] text-bad">{L(it.reason)}</div>}
                </div>
                <span className={cx("text-[12px]", overdue ? "font-semibold text-warn" : "text-muted")}>{overdue ? tx("Overdue", "متأخر") + " · " : ""}{tx("due", "الموعد")} {rel(it.dueAt, lang)}</span>
                <button onClick={() => setSel({ s, key: it.key })} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{it.state === "needs_correction" ? tx("Fix", "تصحيح") : tx("Submit", "تقديم")}</button>
              </li>
            );
          })}
        </ul>
      )}
      {limit && rows.length > limit && <div className="border-t border-line px-5 py-3 text-[12.5px] text-muted">{tx(`+${rows.length - limit} more on your shipments`, `+${rows.length - limit} أخرى في شحناتك`)}</div>}
      {sel && <SubmitModal key={sel.s.id + sel.key} s={me.st.shipments.find((x) => x.id === sel.s.id)!} itemKey={sel.key} me={me} onClose={() => setSel(null)} />}
    </Card>
  );
}

