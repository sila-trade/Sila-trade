"use client";
import { useState } from "react";
import { fmtDate, kwDay } from "@/lib/format";
import { owns } from "@/lib/i18n";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { canConfirmPayment } from "@/lib/sila/policy";
import { confirmPayment } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, cx, field, label } from "../ui";
import { useTx } from "./bits";

/**
 * Paid in advance, the seller's side: it makes and ships once the importer's payment is in its account, and says so
 * here with the day it arrived (the importer's transfer confirmation shows the transfer was sent, not that it arrived).
 * Once confirmed, one line.
 */
export function AdvancePayment({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  const today = kwDay(clock());
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(today);
  if (s.payment !== "advance" || me.org.id !== s.exporter) return null;
  const imp = L(st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  if (s.advanceReceived) return (
    <Card id="payment" className="mt-6 px-5 py-3 text-[13.5px]">
      {tx(`You confirmed ${owns(imp)} payment arrived on ${fmtDate(s.advanceReceived.on, "en")}.`, `أكّدتم وصول دفعة ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}.`)}
    </Card>
  );
  if (!canConfirmPayment(st, s, me.actor)) return null;
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // (the importer pays against the proforma: until it is in, that is what the seller sends first)
  if (!sent && s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)) return null;
  const d = sent ? st.docs[sent.doc!] : undefined;
  const min = kwDay(s.createdAt);
  return (
    <Card id="payment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`${owns(imp)} payment`, `دفعة ${imp}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{d
        ? tx(`${imp} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} on ${fmtDate(d.at, "en")}. Confirm once the money is in your account: you are then asked for your shipping documents.`, `أرسلت ${imp} تأكيد التحويل من بنكها${d.number ? ` ${d.number}` : ""} في ${fmtDate(d.at, "ar")}. أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.`)
        : tx(`${imp} pays against your proforma invoice, through its bank. Confirm once the money is in your account: you are then asked for your shipping documents.`, `تدفع ${imp} بموجب فاتورتكم المبدئية عبر بنكها. أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.`)}</p>
      {open && <div className="mt-3 max-w-xs"><label className={label} htmlFor="paid-on">{tx("Arrived on", "تاريخ الوصول")}</label>
        <input id="paid-on" type="date" value={on} min={min} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {open ? <>
          <button disabled={!on || on > today || on < min} onClick={() => { confirmPayment(me.actor, s.id, new Date(`${on}T12:00:00Z`).toISOString()); setOpen(false); }} className={btn.primary}>{tx("Confirm", "تأكيد")}</button>
          <button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </> : <button onClick={() => setOpen(true)} className={btn.primary}>{tx("Confirm the payment arrived", "أكّدوا وصول الدفعة")}</button>}
      </div>
    </Card>
  );
}
