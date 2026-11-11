"use client";
import { useState } from "react";
import type { Me } from "@/lib/sila/me";
import { canConfirmPayment, canMarkPaid } from "@/lib/sila/policy";
import { confirmPayment, markPaid } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { btn, Card } from "../ui";
import { useNow, useSay, useTx } from "./bits";
import { advanceWords } from "@/lib/sila/acts-words";
import { planFor } from "@/lib/sila/plan";
import { useT } from "../i18n-provider";

/**
 * Paid in advance, the two sides of the money, each saying only what it knows.
 *
 * The buyer pays at its bank, outside Sila. Its bank's transfer confirmation (MT103) is worth having — the seller
 * traces the payment with it, and Sila checks the account and the currency on it against the proforma — but the sale
 * never waits on a document for money already sent: the buyer may simply say it has paid (the owner, 1 November); the
 * day it says so is the day recorded (6 November). Sila asks for no figure: how much, and when, are the sale's own terms.
 *
 * The seller makes and ships once the money is in its account, and says so here, whether the
 * transfer confirmation is in or not. That is all Sila asks: whether the sale has more to pay, and when, is the
 * parties' own business (the owner, 5 November). Once confirmed, one line.
 */
export function AdvancePayment({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx(), say = useSay(), { L, lang } = useT(), now = useNow();
  const st = me.st, aw = advanceWords(me.st, s);
  // the file's next step says it, with its confirm, when it is the thing to do now: this card would only repeat it
  const inStep = () => { const p = planFor(s, me, now, { L, lang, tx }); return [p.primary, p.secondary].some((a) => a?.kind === "payment"); };
  const [open, setOpen] = useState(false);
  // (no day to give: the day it is said is the day recorded; the owner, 6 November)
  // (the confirm says what it confirms and what follows: advanceWords askPaid, askReceived)
  const ask = (done: () => void, cta: { en: string; ar: string }, q: { en: string; ar: string }) => (<>
    {open && <p className="mt-3 text-[13px] text-fg">{say(q)}</p>}
    <div className="mt-3 flex flex-wrap gap-2">
      {open ? <>
        <button onClick={() => { done(); setOpen(false); }} className={btn.primary}>{tx("Confirm", "تأكيد")}</button>
        <button onClick={() => setOpen(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
      </> : <button onClick={() => setOpen(true)} className={btn.primary}>{tx(cta.en, cta.ar)}</button>}
    </div>
  </>);
  if (s.payment !== "advance") return null;
  // ---------------------------------------------------------------- the buyer: it says it has paid, with the day
  if (me.org.id === s.importer) {
    // (once the seller has confirmed what reached it, the file has moved on: its own card and the history carry it)
    // (said paid, the file's next step says so and what waits on it: this card only takes the day)
    if (s.advanceReceived || s.advanceSent || !canMarkPaid(st, s, me.actor) || inStep()) return null;
    return (
      <Card id="payment" className="mb-5 px-5 py-4">
        <h2 className="text-[15px] font-semibold">{tx("Your payment", "دفعتكم")}</h2>
        <p className="mt-1 text-[13px] text-muted">{say(aw.paid)}</p>
        {ask(() => markPaid(me.actor, s.id), { en: "I have paid", ar: "دفعتُ" }, aw.askPaid)}
      </Card>
    );
  }
  if (me.org.id !== s.exporter) return null;
  if (s.advanceReceived) return <Card id="payment" className="mt-6 px-5 py-3 text-[13.5px]">{say(aw.confirmed)}</Card>;
  if (!canConfirmPayment(st, s, me.actor) || inStep()) return null;
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // (the importer pays against the proforma: until it is in, that is what the seller sends first)
  if (!sent && s.checklist.some((i) => i.rule === "P-PROFORMA" && !i.doc)) return null;
  return (
    <Card id="payment" className="mt-6 px-5 py-4">
      <h2 className="text-[15px] font-semibold">{say(aw.title)}</h2>
      <p className="mt-1 text-[13px] text-muted">{say(aw.where)}</p>
      {ask(() => confirmPayment(me.actor, s.id), { en: "Confirm the payment arrived", ar: "أكّدوا وصول الدفعة" }, aw.askReceived)}
    </Card>
  );
}
