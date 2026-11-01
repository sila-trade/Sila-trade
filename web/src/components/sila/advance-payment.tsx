"use client";
import { useState } from "react";
import { fmtDate, kwDay } from "@/lib/format";
import { owns } from "@/lib/i18n";
import { BALANCE } from "@/lib/sila/engine";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { canConfirmBalance, canConfirmPayment } from "@/lib/sila/policy";
import { confirmBalance, confirmPayment } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, cx, field, label } from "../ui";
import { useTx } from "./bits";

/**
 * Paid in advance, the seller's side: it makes and ships once the importer's payment is in its account, and says so
 * here with the day it arrived (the importer's transfer confirmation shows the transfer was sent, not that it arrived).
 * It says then whether that settles what it asked before shipment or part of the price is still owed: the terms are
 * the sale's own and Sila asks for no figure (the owner, 1 November). Paid in part, the balance likewise, once the
 * goods have shipped: the title goes on it. Once confirmed, one line.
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
  const ask = (min: string, done: (on: string) => void, cta: { en: string; ar: string }, settles?: { en: string; ar: string }) => {
    const day = () => new Date(`${on}T12:00:00Z`).toISOString();
    const bad = !on || on > today || on < min;
    return <>
      {open && <div className="mt-3 max-w-xs"><label className={label} htmlFor="paid-on">{tx("Arrived on", "تاريخ الوصول")}</label>
        <input id="paid-on" type="date" value={on} min={min} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>}
      {open && settles && <p className="mt-3 text-[13px] text-muted">{tx(settles.en, settles.ar)}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {open ? <>
          <button disabled={bad} onClick={() => { done(day()); setOpen(false); }} className={btn.primary}>{settles ? tx("It settles what I asked", "يسدّد ما طلبته") : tx("Confirm", "تأكيد")}</button>
          {settles && <button disabled={bad} onClick={() => { confirmPayment(me.actor, s.id, day(), true); setOpen(false); }} className={btn.ghost}>{tx("Part of the price is still owed", "ما زال جزء من الثمن مستحقاً")}</button>}
          <button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </> : <button onClick={() => setOpen(true)} className={btn.primary}>{tx(cta.en, cta.ar)}</button>}
      </div>
    </>;
  };
  if (s.advanceReceived) {
    const paid = s.balanceDue ? tx(`You confirmed ${owns(imp)} deposit arrived on ${fmtDate(s.advanceReceived.on, "en")}`, `أكّدتم وصول عربون ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}`)
      : tx(`You confirmed ${owns(imp)} payment arrived on ${fmtDate(s.advanceReceived.on, "en")}.`, `أكّدتم وصول دفعة ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}.`);
    if (!s.balanceDue) return <Card id="payment" className="mt-6 px-5 py-3 text-[13.5px]">{paid}</Card>;
    if (s.balanceReceived) return <Card id="balance" className="mt-6 px-5 py-3 text-[13.5px]">{paid}{tx(`, and the balance on ${fmtDate(s.balanceReceived.on, "en")}.`, `، والرصيد في ${fmtDate(s.balanceReceived.on, "ar")}.`)}</Card>;
    // the balance, paid against a copy of the transport document: confirmed once the money is in the seller's account
    const sent = s.checklist.find((i) => i.key === BALANCE && !!i.doc), d = sent ? st.docs[sent.doc!] : undefined;
    return (
      <Card id="balance" className="mt-6 px-5 py-4">
        <h2 className="text-[15px] font-semibold">{tx(`${owns(imp)} balance`, `رصيد ${imp}`)}</h2>
        <p className="mt-1 text-[13px] text-muted">{d
          ? tx(`${imp} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} for the balance on ${fmtDate(d.at, "en")}. Confirm once the money is in your account.`, `أرسلت ${imp} تأكيد التحويل من بنكها${d.number ? ` ${d.number}` : ""} للرصيد في ${fmtDate(d.at, "ar")}. أكّدوا بعد وصول المبلغ إلى حسابكم.`)
          : tx(`${paid}. ${imp} pays the balance against a copy of the transport document: confirm once the money is in your account.`, `${paid}. وتدفع ${imp} الرصيد مقابل نسخة من مستند النقل: أكّدوا بعد وصول المبلغ إلى حسابكم.`)}</p>
        {canConfirmBalance(st, s, me.actor) && ask(kwDay(s.advanceReceived.on), (x) => confirmBalance(me.actor, s.id, x), { en: "Confirm the balance arrived", ar: "أكّدوا وصول الرصيد" })}
      </Card>
    );
  }
  if (!canConfirmPayment(st, s, me.actor)) return null;
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // (the importer pays against the proforma: until it is in, that is what the seller sends first)
  if (!sent && s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)) return null;
  const d = sent ? st.docs[sent.doc!] : undefined;
  return (
    <Card id="payment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`${owns(imp)} payment`, `دفعة ${imp}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{d
        ? tx(`${imp} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} on ${fmtDate(d.at, "en")}. Confirm once the money is in your account: you are then asked for your shipping documents.`, `أرسلت ${imp} تأكيد التحويل من بنكها${d.number ? ` ${d.number}` : ""} في ${fmtDate(d.at, "ar")}. أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.`)
        : tx("Confirm once the money is in your account: you are then asked for your shipping documents.", "أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.")}</p>
      {ask(kwDay(s.createdAt), (x) => confirmPayment(me.actor, s.id, x), { en: "Confirm the payment arrived", ar: "أكّدوا وصول الدفعة" },
        { en: "Does this settle what you asked before shipment, or is part of the price still owed against a copy of the transport document?",
          ar: "هل يسدّد هذا ما طلبتموه قبل الشحن، أم ما زال جزء من الثمن مستحقاً مقابل نسخة من مستند النقل؟" })}
    </Card>
  );
}
