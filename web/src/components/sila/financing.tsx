"use client";
import { useState } from "react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, label } from "../ui";
import { useTx } from "./bits";
import { fmtDate } from "@/lib/format";
import { canAnswerFinancing, canAskFinancing, canRecordSale, financeable } from "@/lib/sila/policy";
import { answerFinancing, askFinancing, recordMurabahaSale } from "@/lib/sila/store";
import type { Me } from "@/lib/sila/me";
import type { Financing, Shipment } from "@/lib/sila/types";

/**
 * The bank's financing of the goods (types.ts FINANCING): the importer asks for it, changes or withdraws it; the bank
 * grants it under its reference, with the day it is repaid, or declines it, and under Murabaha records its sale of the
 * goods to the importer before releasing the documents. The importer records the bank's decision and sale from its
 * letters where the bank doesn't work on Sila.
 */
export function FinancingCard({ s, me, className }: { s: Shipment; me: Me; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const [asking, setAsking] = useState(false);
  const [deciding, setDeciding] = useState<"" | "grant" | "decline">("");
  const [ref, setRef] = useState("");
  const [due, setDue] = useState("");
  const [why, setWhy] = useState("");
  const [sale, setSale] = useState("");
  const f = s.financing, bankOrg = s.bank ? me.st.orgs[s.bank] : undefined;
  const bank = L(bankOrg?.short ?? { en: "your bank", ar: "بنككم" });
  const isBank = me.org.id === s.bank;
  if (!financeable(s) || (!f && !canAskFinancing(me.st, s, me.actor))) return null;
  const kinds: [Financing, string][] = [["trust_receipt", tx("Import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة")], ["murabaha", tx("Murabaha", "مرابحة")]];
  const name = (k: Financing) => kinds.find(([x]) => x === k)![1];
  const a = f?.answer;
  return (
    <Card id="financing" className={className}>
      <CardHeader title={tx("Financing", "التمويل")} sub={!f ? tx("Not financed", "دون تمويل") : name(f.kind)} />
      <div className="space-y-3 px-5 pb-4 text-[12.5px]">
        {/* where it stands, said once */}
        {f && <p className="text-muted">{!a
          // (no bank named yet: nobody has been asked; it goes to the bank once named)
          ? !s.bank ? tx(`Asked on ${fmtDate(f.at, "en")}: it goes to your bank once you name it.`, `طُلب في ${fmtDate(f.at, "ar")}، ويصل إلى بنككم عند تسميته.`)
          : tx(`Asked of ${bank} on ${fmtDate(f.at, "en")}.`, `طُلب من ${bank} في ${fmtDate(f.at, "ar")}.`)
          : a.granted
            ? tx(`Granted by ${bank}, reference ${a.ref}${a.due ? `, ${f.kind === "murabaha" ? "its price payable by" : "repaid by"} ${fmtDate(a.due, "en")}` : ""}.${f.sold ? ` Sold to ${L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" })} under contract ${f.sold.ref} on ${fmtDate(f.sold.at, "en")}.` : ""}`,
              `منحه ${bank}، المرجع ${a.ref}${a.due ? `، ${f.kind === "murabaha" ? "وثمنها مستحق بحلول" : "ويُسدَّد بحلول"} ${fmtDate(a.due, "ar")}` : ""}.${f.sold ? ` بِيعت البضاعة بموجب العقد ${f.sold.ref} في ${fmtDate(f.sold.at, "ar")}.` : ""}`)
            : tx(`Declined by ${bank}: ${a.reason ?? ""}.`, `اعتذر ${bank}: ${a.reason ?? ""}.`)}</p>}
        {/* the importer: ask, change or withdraw, while the bank hasn't granted it */}
        {!isBank && canAskFinancing(me.st, s, me.actor) && (asking || !f
          ? <div className="flex flex-wrap gap-2">
              {kinds.filter(([k]) => k !== f?.kind || !!a).map(([k, n]) => <button key={k} onClick={() => { askFinancing(me.actor, s.id, k); setAsking(false); }} className={cx(btn.secondary, "px-3 py-1.5")}>{n}</button>)}
              {f && <button onClick={() => { askFinancing(me.actor, s.id, null); setAsking(false); }} className={cx(btn.ghost, "px-3 py-1.5")}>{tx("Not financed", "دون تمويل")}</button>}
            </div>
          : <button onClick={() => setAsking(true)} className="font-medium text-accent-text">{a ? tx("Ask again", "اطلبوه مجدداً") : tx("Change it", "غيّروه")}</button>)}
        {/* the bank's decision: by the bank, or by the importer from the bank's letter */}
        {canAnswerFinancing(me.st, s, me.actor) && (
          <div className="space-y-2 border-t border-line pt-3">
            {!isBank && <p className="text-muted">{tx(`Has ${bank} decided? Record it from its letter, under its reference.`, `هل قرّر ${bank}؟ سجّلوا قراره من خطابه بمرجعه.`)}</p>}
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setDeciding("grant")} className={cx(deciding === "grant" ? btn.primary : btn.secondary, "px-3 py-1.5")}>{isBank ? tx("Grant it", "امنحوه") : tx("Granted", "مُنح")}</button>
              <button onClick={() => setDeciding("decline")} className={cx(deciding === "decline" ? btn.primary : btn.secondary, "px-3 py-1.5")}>{isBank ? tx("Decline it", "اعتذروا عنه") : tx("Declined", "اعتذر عنه")}</button>
            </div>
            {deciding === "grant" && <div className="flex flex-wrap items-end gap-3">
              <div className="w-48"><label htmlFor="fin-ref" className={label}>{tx("Bank's reference", "مرجع البنك")}</label><input id="fin-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={field} /></div>
              <div className="w-44"><label htmlFor="fin-due" className={label}>{f?.kind === "murabaha" ? tx("Price payable by (optional)", "الثمن مستحق بحلول (اختياري)") : tx("Repaid by (optional)", "يُسدَّد بحلول (اختياري)")}</label><input id="fin-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={field} /></div>
              <button disabled={!ref.trim()} onClick={() => { answerFinancing(me.actor, s.id, true, ref, due || undefined); setDeciding(""); }} className={btn.primary}>{tx("Record it", "سجّلوه")}</button>
            </div>}
            {deciding === "decline" && <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-0 flex-1 basis-64"><label htmlFor="fin-why" className={label}>{tx("Reason", "السبب")}</label><input id="fin-why" value={why} onChange={(e) => setWhy(e.target.value)} maxLength={300} className={field} /></div>
              <div className="w-48"><label htmlFor="fin-ref2" className={label}>{tx("Bank's reference (optional)", "مرجع البنك (اختياري)")}</label><input id="fin-ref2" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={80} className={field} /></div>
              <button disabled={!why.trim()} onClick={() => { answerFinancing(me.actor, s.id, false, ref, undefined, why); setDeciding(""); }} className={btn.primary}>{tx("Record it", "سجّلوه")}</button>
            </div>}
          </div>
        )}
        {/* under Murabaha: the sale of the goods to the importer, before the documents are released */}
        {canRecordSale(me.st, s, me.actor) && (
          <div className="space-y-2 border-t border-line pt-3">
            <p className="text-muted">{isBank ? tx("Record your sale of the goods to the importer under the Murabaha contract: you release the documents once sold.", "سجّلوا بيعكم البضاعة إلى المستورد بموجب عقد المرابحة: تفرجون عن المستندات بعد بيعها.")
              : tx(`Has ${bank} sold you the goods under its Murabaha contract? Record it from the contract.`, `هل باعكم ${bank} البضاعة بموجب عقد المرابحة؟ سجّلوا ذلك من العقد.`)}</p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-48"><label htmlFor="fin-sale" className={label}>{tx("Contract reference", "مرجع العقد")}</label><input id="fin-sale" value={sale} onChange={(e) => setSale(e.target.value)} maxLength={80} className={field} /></div>
              <button disabled={!sale.trim()} onClick={() => recordMurabahaSale(me.actor, s.id, sale)} className={btn.primary}>{tx("Record the sale", "سجّلوا البيع")}</button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
