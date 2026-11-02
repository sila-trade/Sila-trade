"use client";
import { useState } from "react";
import { fmtDate, kwDay } from "@/lib/format";
import { owns } from "@/lib/i18n";
import { BALANCE } from "@/lib/sila/engine";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { canConfirmBalance, canConfirmPayment, canMarkBalancePaid, canMarkPaid } from "@/lib/sila/policy";
import { confirmBalance, confirmPayment, markPaid } from "@/lib/sila/store";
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
 * transfer confirmation is in or not. It says then whether that settles what it asked or part of the price is still
 * owed; paid in part, the balance the same way once the goods have shipped, and the title goes on it. Once confirmed,
 * one line.
 */
export function AdvancePayment({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const st = me.st;
  const today = kwDay(clock());
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(today);
  const ask = (min: string, done: (on: string) => void, cta: { en: string; ar: string }, settles?: { en: string; ar: string }) => {
    const day = () => new Date(`${on}T12:00:00Z`).toISOString();
    const bad = !on || on > today || on < min;
    return <>
      {open && <div className="mt-3 max-w-xs"><label className={label} htmlFor="paid-on">{settles ? tx("Arrived on", "تاريخ الوصول") : tx("Paid on", "تاريخ السداد")}</label>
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
  if (s.payment !== "advance") return null;
  // ---------------------------------------------------------------- the buyer: it says it has paid, with the day
  if (me.org.id === s.importer) {
    const seller = L(st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" });
    const balance = !!s.balanceDue && !s.balanceReceived;
    const said = balance ? s.balanceSent : s.advanceSent;
    const can = balance ? canMarkBalancePaid(st, s, me.actor) : canMarkPaid(st, s, me.actor);
    // (once the seller has confirmed what reached it, the file has moved on: its own card and the history carry it)
    if ((!balance && s.advanceReceived) || (!said && !can)) return null;
    const id = balance ? "balance" : "payment";
    if (said) return <Card id={id} className="mt-6 px-5 py-3 text-[13.5px]">
      {tx(`You said you paid${balance ? " the balance" : ""} on ${fmtDate(said.on, "en")}. ${seller} confirms it here once the money reaches its account.`,
        `ذكرتم أنكم دفعتم${balance ? " الرصيد" : ""} في ${fmtDate(said.on, "ar")}. ويؤكّد المورد ${seller} ذلك هنا بعد وصول المبلغ إلى حسابه.`)}</Card>;
    return (
      <Card id={id} className="mt-6 px-5 py-4">
        <h2 className="text-[15px] font-semibold">{balance ? tx("The balance", "الرصيد") : tx("Your payment", "دفعتكم")}</h2>
        <p className="mt-1 text-[13px] text-muted">{tx(
          `You pay at your bank, outside Sila. Upload your bank's transfer confirmation (MT103), which ${seller} traces the payment with, or say here that you have paid: either way ${seller} confirms once the money is in its account.`,
          `تدفعون عبر بنككم خارج صلة. ارفعوا تأكيد التحويل من بنككم (MT103) الذي تتتبّع به ${seller} الدفعة، أو اذكروا هنا أنكم دفعتم: وفي الحالين يؤكّد المورد ${seller} بعد وصول المبلغ إلى حسابه.`)}</p>
        {ask(kwDay(s.createdAt), (x) => markPaid(me.actor, s.id, x, balance), { en: "I have paid", ar: "دفعتُ" })}
      </Card>
    );
  }
  if (me.org.id !== s.exporter) return null;
  const imp = L(st.orgs[s.importer]?.short ?? { en: "the importer", ar: "المستورد" });
  if (s.advanceReceived) {
    const paid = s.balanceDue ? tx(`You confirmed ${owns(imp)} deposit arrived on ${fmtDate(s.advanceReceived.on, "en")}`, `أكّدتم وصول عربون ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}`)
      : tx(`You confirmed ${owns(imp)} payment arrived on ${fmtDate(s.advanceReceived.on, "en")}.`, `أكّدتم وصول دفعة ${imp} في ${fmtDate(s.advanceReceived.on, "ar")}.`);
    if (!s.balanceDue) return <Card id="payment" className="mt-6 px-5 py-3 text-[13.5px]">{paid}</Card>;
    if (s.balanceReceived) return <Card id="balance" className="mt-6 px-5 py-3 text-[13.5px]">{paid}{tx(`, and the balance on ${fmtDate(s.balanceReceived.on, "en")}.`, `، والرصيد في ${fmtDate(s.balanceReceived.on, "ar")}.`)}</Card>;
    // the balance, paid against a copy of the transport document: confirmed once the money is in the seller's account
    const sent = s.checklist.find((i) => i.key === BALANCE && !!i.doc), d = sent ? st.docs[sent.doc!] : undefined;
    const says = s.balanceSent ? tx(`${imp} says it paid the balance on ${fmtDate(s.balanceSent.on, "en")}.`, `يذكر المستورد ${imp} أنه دفع الرصيد في ${fmtDate(s.balanceSent.on, "ar")}.`) : "";
    return (
      <Card id="balance" className="mt-6 px-5 py-4">
        <h2 className="text-[15px] font-semibold">{tx(`${owns(imp)} balance`, `رصيد ${imp}`)}</h2>
        <p className="mt-1 text-[13px] text-muted">{d
          ? tx(`${imp} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} for the balance on ${fmtDate(d.at, "en")}. Confirm once the money is in your account.`, `أرسل المستورد ${imp} تأكيد التحويل من بنكه${d.number ? ` ${d.number}` : ""} للرصيد في ${fmtDate(d.at, "ar")}. أكّدوا بعد وصول المبلغ إلى حسابكم.`)
          : says ? tx(`${says} Confirm once the money is in your account.`, `${says} أكّدوا بعد وصول المبلغ إلى حسابكم.`)
          : tx(`${paid}. ${imp} pays the balance against a copy of the transport document: confirm once the money is in your account.`, `${paid}. ويدفع المستورد ${imp} الرصيد مقابل نسخة من مستند النقل: أكّدوا بعد وصول المبلغ إلى حسابكم.`)}</p>
        {canConfirmBalance(st, s, me.actor) && ask(kwDay(s.advanceReceived.on), (x) => confirmBalance(me.actor, s.id, x), { en: "Confirm the balance arrived", ar: "أكّدوا وصول الرصيد" })}
      </Card>
    );
  }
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
      {ask(kwDay(s.createdAt), (x) => confirmPayment(me.actor, s.id, x), { en: "Confirm the payment arrived", ar: "أكّدوا وصول الدفعة" },
        { en: "Does this settle what you asked before shipment, or is part of the price still owed against a copy of the transport document?",
          ar: "هل يسدّد هذا ما طلبتموه قبل الشحن، أم ما زال جزء من الثمن مستحقاً مقابل نسخة من مستند النقل؟" })}
    </Card>
  );
}
