"use client";
import { useState } from "react";
import { fmtDate, kwDay } from "@/lib/format";
import { owns } from "@/lib/i18n";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { canConfirmPayment, canMarkPaid } from "@/lib/sila/policy";
import { confirmPayment, markPaid } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, cx, field, label } from "../ui";
import { useTx } from "./bits";

/**
 * Paid in advance, the two sides of the money, each saying only what it knows.
 *
 * The buyer pays at its bank, outside Sila. Its bank's transfer confirmation (MT103) is worth having — the seller
 * traces the payment with it, and Sila checks the account and the currency on it against the proforma — but the sale
 * never waits on a document for money already sent: the buyer may simply say it has paid, with the day (the owner,
 * 1 November). Sila asks for no figure: how much, and when, are the sale's own terms.
 *
 * The seller makes and ships once the money is in its account, and says so here with the day it arrived — whether the
 * transfer confirmation is in or not. That is all Sila asks: whether the sale has more to pay, and when, is the
 * parties' own business (the owner, 5 November). Once confirmed, one line.
 */
export function AdvancePayment({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  const today = kwDay(clock());
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(today);
  const ask = (min: string, done: (on: string) => void, cta: { en: string; ar: string }, arrived?: boolean) => {
    const day = () => new Date(`${on}T12:00:00Z`).toISOString();
    const bad = !on || on > today || on < min;
    return <>
      {open && <div className="mt-3 max-w-xs"><label className={label} htmlFor="paid-on">{arrived ? tx("Arrived on", "تاريخ الوصول") : tx("Paid on", "تاريخ السداد")}</label>
        <input id="paid-on" type="date" value={on} min={min} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {open ? <>
          <button disabled={bad} onClick={() => { done(day()); setOpen(false); }} className={btn.primary}>{tx("Confirm", "تأكيد")}</button>
          <button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </> : <button onClick={() => setOpen(true)} className={btn.primary}>{tx(cta.en, cta.ar)}</button>}
      </div>
    </>;
  };
  if (s.payment !== "advance") return null;
  // ---------------------------------------------------------------- the buyer: it says it has paid, with the day
  if (me.org.id === s.importer) {
    const seller = L(st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" });
    // (once the seller has confirmed what reached it, the file has moved on: its own card and the history carry it)
    // (said paid, the file's next step says so and what waits on it: this card only takes the day)
    if (s.advanceReceived || s.advanceSent || !canMarkPaid(st, s, me.actor)) return null;
    return (
      <Card id="payment" className="mb-5 px-5 py-4">
        <h2 className="text-[15px] font-semibold">{tx("Your payment", "دفعتكم")}</h2>
        <p className="mt-1 text-[13px] text-muted">{tx(`Give the day you paid. ${seller} confirms here once the money is in its account.`,
          `اذكروا تاريخ السداد. ويؤكّد المورد ${seller} ذلك هنا بعد وصول المبلغ إلى حسابه.`)}</p>
        {ask(kwDay(s.createdAt), (x) => markPaid(me.actor, s.id, x), { en: "I have paid", ar: "دفعتُ" })}
      </Card>
    );
  }
  if (me.org.id !== s.exporter) return null;
  const imp = L(st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  if (s.advanceReceived) return <Card id="payment" className="mt-6 px-5 py-3 text-[13.5px]">{tx(`You confirmed ${owns(imp)} payment arrived on ${fmtDate(s.advanceReceived.on, "en")}.`, `أكّدتم وصول دفعة ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}.`)}</Card>;
  if (!canConfirmPayment(st, s, me.actor)) return null;
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // (the importer pays against the proforma: until it is in, that is what the seller sends first)
  if (!sent && s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)) return null;
  const d = sent ? st.docs[sent.doc!] : undefined;
  const after = tx("Confirm once the money is in your account: you are then asked for your shipping documents.", "أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.");
  return (
    <Card id="payment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{tx(`${owns(imp)} payment`, `دفعة ${imp}`)}</h2>
      <p className="mt-1 text-[13px] text-muted">{d
        ? tx(`${imp} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} on ${fmtDate(d.at, "en")}. ${after}`, `أرسل المستورد ${imp} تأكيد التحويل من بنكه${d.number ? ` ${d.number}` : ""} في ${fmtDate(d.at, "ar")}. ${after}`)
        : s.advanceSent ? tx(`${imp} says it paid on ${fmtDate(s.advanceSent.on, "en")}. ${after}`, `يذكر المستورد ${imp} أنه دفع في ${fmtDate(s.advanceSent.on, "ar")}. ${after}`)
        : after}</p>
      {ask(kwDay(s.createdAt), (x) => confirmPayment(me.actor, s.id, x), { en: "Confirm the payment arrived", ar: "أكّدوا وصول الدفعة" }, true)}
    </Card>
  );
}
