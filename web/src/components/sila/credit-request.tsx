"use client";
import { useState } from "react";
import { CircleCheck, Plus } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { BANK_ASKS, creditDetails } from "@/lib/sila/credit";
import { isOpen } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import { canAskImporter } from "@/lib/sila/policy";
import { askImporter } from "@/lib/sila/store";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * The credit asked for, as the file states it (what the applicant writes on its bank's form, and the bank keys in), and
 * what the bank asked the importer for: the bank asks from its link, the importer's uploads come to it. Before the
 * credit is in; under a collection, only the bank's asks.
 */
export function CreditRequest({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<DocType[]>([]);
  const bank = me.org.kind === "bank";
  const lc = s.checklist.find((i) => i.type === "LC");
  const before = s.payment === "lc" && !!lc && isOpen(lc);
  const rows = before ? creditDetails(me.st, s) : [];
  const asked = s.checklist.filter((i) => !!i.askedBy && (bank ? i.askedBy === me.org.id : true));
  const canAsk = bank && canAskImporter(me.st, s, me.actor);
  const left = BANK_ASKS.filter((t) => !asked.some((i) => i.type === t && isOpen(i)));
  if (!rows.length && !canAsk && !asked.length) return null;
  const imp = L(me.st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  const ask = () => { askImporter(me.actor, s.id, pick); setPick([]); setOpen(false); };
  return (
    <Card className="mt-6">
      <CardHeader title={rows.length ? tx("The credit asked for", "الاعتماد المطلوب") : tx(`Documents from ${imp}`, `مستندات من ${imp}`)}
        sub={rows.length ? (bank ? tx("As the file states it, for your application.", "كما يذكره الملف، لطلب الاعتماد.") : tx("As the file states it, for your bank's application form.", "كما يذكره الملف، لنموذج طلب الاعتماد لدى بنكك.")) : undefined}
        action={canAsk && left.length > 0 ? <button onClick={() => setOpen(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}><Plus className="size-4" />{tx(`Ask ${imp} for documents`, `اطلب مستندات من ${imp}`)}</button> : undefined} />
      {rows.length > 0 && (
        <dl className="divide-y divide-line">
          {rows.map((r, i) => (
            <div key={i} className="grid gap-x-4 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[170px_1fr]">
              <dt className="text-[12.5px] text-muted">{L(r.k)}</dt>
              <dd className="text-[13.5px]">{L(r.v)}</dd>
            </div>
          ))}
        </dl>
      )}
      {asked.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {asked.map((i) => {
            const d = i.doc ? me.st.docs[i.doc] : undefined;
            return (
              <li key={i.key} className="flex items-center justify-between gap-3 px-5 py-3 text-[13.5px]">
                <span className="min-w-0">
                  <span className="block font-medium">{L(DOC[i.type].name)}</span>
                  <span className="block text-[12px] text-muted">{bank
                    ? (isOpen(i) ? tx(`Asked of ${imp}`, `مطلوب من ${imp}`) : tx(`Sent ${d ? fmtDate(d.at, "en") : ""}${d?.number ? ` · ${d.number}` : ""}`, `أُرسل ${d ? fmtDate(d.at, "ar") : ""}${d?.number ? ` · ${d.number}` : ""}`))
                    : tx(`Asked by ${L(me.st.orgs[i.askedBy!]?.short ?? { en: "your bank", ar: "بنكك" })}`, `بطلب من ${L(me.st.orgs[i.askedBy!]?.short ?? { en: "", ar: "بنكك" })}`)}</span>
                </span>
                {!isOpen(i) && <CircleCheck className="size-5 shrink-0 text-ok" />}
              </li>
            );
          })}
        </ul>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={tx(`Ask ${imp} for documents`, `اطلب مستندات من ${imp}`)}
        footer={<>
          <button onClick={() => setOpen(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
          <button disabled={!pick.length} onClick={ask} className={btn.primary}>{pick.length > 1 ? tx(`Ask for ${pick.length}`, `اطلب ${pick.length}`) : tx("Ask", "اطلب")}</button>
        </>}>
        <p className="mb-3 text-[13px] text-muted">{tx(`${imp} is told, and each document comes to you here as it is uploaded.`, `تُبلَّغ ${imp}، ويصلكم كل مستند هنا فور رفعه.`)}</p>
        <div className="space-y-2">
          {left.map((t) => (
            <label key={t} className="flex items-center gap-2.5 text-[13.5px]">
              <input type="checkbox" checked={pick.includes(t)} onChange={(e) => setPick(e.target.checked ? [...pick, t] : pick.filter((x) => x !== t))} />
              <span>{L(DOC[t].name)}</span>
            </label>
          ))}
        </div>
      </Modal>
    </Card>
  );
}
