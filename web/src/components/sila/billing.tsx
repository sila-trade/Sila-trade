"use client";
import { useState } from "react";
import { CreditCard } from "lucide-react";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx, field, Pair, Select, tap } from "../ui";
import { useSay } from "./bits";
import type { Me } from "@/lib/sila/me";
import { accountOf, billing, freeLeft, PAY_BACK, PAY_LEAST, PAY_MOST, type PayBack, paymentsOff, refundAsked } from "@/lib/sila/billing";
import { amountRangeWords, balanceWords, chargeWords, feeWords, payWords, paymentReceipt, refundAskedWords } from "@/lib/sila/billing-words";
import { SILA_ENTITY } from "@/lib/sila/entity";
import type { Charge } from "@/lib/sila/types";
import { PrintDocs } from "./paper";
import { A_BILLING_UI } from "@/lib/sila/billing-ui";
import { awaitsVerification, canAskRefund, canTopUp, paysForFiles } from "@/lib/sila/policy";
import { askBalanceRefund } from "@/lib/sila/store";
import { api, ApiError } from "@/lib/live/api";
import { filsTyped, fmtDate, fmtFils } from "@/lib/format";
import { NumberField } from "./number-field";

// What an importer pays Sila (billing.ts; OD-42): its balance, the free files it has left and the fee after them, a
// payment through the payment gateway (KNET or a card), and its statement. Shown only where Sila charges.

/** How a payment came back from the gateway's page (`?payment=` on the page it started from). */
export function usePaymentReturn(): "paid" | "pending" | "failed" | null {
  const [back] = useState<"paid" | "pending" | "failed" | null>(() => {
    const v = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("payment");
    return v === "paid" || v === "pending" || v === "failed" ? v : null;
  });
  return back;
}

/** A payment's outcome, as the payer comes back. */
export function PaymentBack({ state }: { state: "paid" | "pending" | "failed" | null }) {
  const say = useSay();
  if (!state) return null;
  return <p role="status" className={cx("rounded-xl border px-4 py-3 text-[13px]", state === "paid" ? "border-sea-200 bg-white text-sea-600" : state === "pending" ? "border-line bg-surface-solid" : "border-warn/30 bg-warn/5 text-warn")}>
    {say(state === "paid" ? A_BILLING_UI.paid : state === "pending" ? A_BILLING_UI.pending : A_BILLING_UI.failed)}</p>;
}

/** Start a payment: the payer goes to the gateway's page, and comes back to `back`. */
export async function pay(amount: number, method: "knet" | "card", back: PayBack): Promise<string | null> {
  try { const r = await api<{ url: string }>("POST", "/api/pay/start", { amount, method, back, lang: document.documentElement.lang === "ar" ? "ar" : "en" }); window.location.assign(r.url); return null; }
  catch (e) { return e instanceof ApiError ? e.code : "error"; }
}

/** The payment's method and a button to pay `amount` (fils), coming back to `back`. */
export function PayButton({ amount, back, className }: { amount: number; back: PayBack; className?: string }) {
  const say = useSay();
  const [method, setMethod] = useState<"knet" | "card">("knet");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <span className={cx("flex flex-wrap items-center gap-2", className)}>
      <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as "knet" | "card")} aria-label={say(A_BILLING_UI.payBy)} className={cx(field, "w-auto py-1.5 text-[13px]")}>
        <option value="knet">{say(A_BILLING_UI.knet)}</option>
        <option value="card">{say(A_BILLING_UI.card)}</option>
      </Select>
      <button type="button" disabled={busy} onClick={async () => { setBusy(true); setFailed(false); const err = await pay(amount, method, back); if (err) { setFailed(true); setBusy(false); } }} className={btn.primary}>
        <CreditCard className="size-4" />{say(payWords(amount))}</button>
      {failed && <span role="alert" className="text-[12.5px] text-warn">{say(A_BILLING_UI.couldNotStart)}</span>}
    </span>
  );
}

export function BillingCard({ me }: { me: Me }) {
  const { lang, L } = useT();
  const say = useSay();
  const back = usePaymentReturn();
  const b = billing();
  const [kd, setKd] = useState(() => String((b?.fee ?? 0) / 1000));
  const [receipt, setReceipt] = useState<Charge | null>(null);
  if (!b || !paysForFiles(me.st, me.actor)) return null;
  const acc = accountOf(me.org), left = freeLeft(me.st, me.org.id), own = paysForFiles(me.st, me.actor), may = canTopUp(me.st, me.actor) && !paymentsOff(me.org);
  // (typed in any digits, a dinar to 3 decimals: format.ts filsTyped, the one reader of an amount in dinars)
  const fils = filsTyped(kd), ok = fils !== undefined && fils >= PAY_LEAST && fils <= PAY_MOST;
  const lines = (me.st.charges ?? []).filter((c) => c.org === me.org.id);
  // (a payment's receipt, printed on its own page: audit 228 KBS-04)
  const seller = SILA_ENTITY, shown = receipt && seller ? paymentReceipt(me.st, receipt, seller) : null;
  return (
    <Card id="billing">
      <CardHeader title={say(A_BILLING_UI.title)} sub={say(paymentsOff(me.org) ? A_BILLING_UI.off : feeWords(b.fee, left))} />
      <div className="space-y-4 px-5 pb-5 text-[13px]">
        <PaymentBack state={back} />
        <p className="text-[15px] font-semibold">{say(balanceWords(acc.balance))}</p>
        {own && awaitsVerification(me.st, me.org.id) && !paymentsOff(me.org) && <p className="text-muted">{say(A_BILLING_UI.afterVerified)}</p>}
        {may && <div className="grid gap-2">
          <label htmlFor="pay-amount" className="text-muted">{say(A_BILLING_UI.amount)}</label>
          <span className="flex flex-wrap items-center gap-2">
            <NumberField id="pay-amount" value={kd} onValue={(_, t) => setKd(t)} className={cx(field, "ltr w-32 py-1.5 text-[13px]")} />
            {ok ? <PayButton amount={fils!} back={me.ws === "broker" ? PAY_BACK.brokerBilling : PAY_BACK.billing} /> : <span role="status" className="text-[12.5px] text-muted">{say(amountRangeWords(PAY_LEAST, PAY_MOST))}</span>}
          </span>
        </div>}
        {refundAsked(me.org) ? <p className="text-muted">{say(refundAskedWords(refundAsked(me.org)!.at))}</p>
          : canAskRefund(me.st, me.actor) && <button type="button" onClick={() => askBalanceRefund(me.actor)} className={cx(btn.secondary, "justify-self-start")}>{say(A_BILLING_UI.askRefund)}</button>}
        {lines.length > 0 && <div>
          <h3 className="mb-1 font-semibold">{say(A_BILLING_UI.statement)}</h3>
          <ul className="divide-y divide-line">
            {lines.map((c) => <li key={c.id} className="grid grid-cols-[6rem_minmax(0,1fr)_auto] gap-3 py-2">
              <span className="text-muted">{fmtDate(c.at, lang)}</span>
              <span className="min-w-0 break-words">{say(chargeWords(me.st, c))}{seller && paymentReceipt(me.st, c, seller) && <button type="button" onClick={() => setReceipt(c)} className={cx(tap, "ms-2 text-[12.5px] font-medium text-accent-text hover:underline")}>{say(A_BILLING_UI.printReceipt)}</button>}</span>
              <bdi className={cx("tabular-nums whitespace-nowrap", c.amount > 0 ? "text-sea-600" : "")}>{c.amount ? fmtFils(c.amount / 1000, lang) : "—"}</bdi>
            </li>)}
          </ul>
        </div>}
      </div>
      {shown && <PrintDocs ids={[]} st={me.st} onDone={() => setReceipt(null)} cover={<div className="p-10 text-[13px]">
        <h1 className="text-[20px] font-semibold">{say(shown.title)}</h1>
        <dl className="mt-6 space-y-2">
          {shown.fields.map((f) => <Pair key={L(f.label)} label={say(f.label)} valueClass={f.mono ? "ltr font-mono" : undefined}>{say(f.value)}</Pair>)}
        </dl>
      </div>} />}
    </Card>
  );
}
