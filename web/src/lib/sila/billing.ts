import type { Charge, Org, State } from "./types";
import { billingCodeSet, billingSet } from "./env";
import { latinDigits } from "./paper-number";

// What an importer pays Sila (OD-42; the owner, 6 December): a fee per shipment file, charged once as the file is set up,
// however often it changes after; the first files of a company free; no refund when a file is closed or deleted. Paid
// from the company's balance, topped up through the payment gateway (Tap: KNET or a card). Off unless the deployment
// sets it (the server's PAYMENTS): until then every file is free and nothing is recorded.
//
// Amounts are in fils, the dinar's thousandth, as whole numbers (audit CR1-004: money in the currency's smallest unit).

/** The fee and the free files, where the deployment charges; none: nothing is charged. */
export const billing = () => billingSet();

/** A company's account with Sila: the files it has set up since charging began, and its balance in fils. */
export const accountOf = (o: Pick<Org, "billing"> | undefined) => ({ files: o?.billing?.files ?? 0, balance: o?.billing?.balance ?? 0 });
/** Payments switched off for the company by Sila's admin: its files are free and not counted (the owner, 24 December). */
/** The pages of Sila's a payer comes back to from the gateway, a fixed list (audit 228 KBS-01): the company's billing,
 * at its desk, and the new-file form it paid from. The first is where any other address leads. */
export const PAY_BACK = { billing: "/trade/settings/", brokerBilling: "/broker/team/", newFile: "/trade/new/", brokerNewFile: "/broker/new/" } as const;
export type PayBack = (typeof PAY_BACK)[keyof typeof PAY_BACK];
export const payBackOf = (back: unknown): PayBack => (Object.values(PAY_BACK) as unknown[]).includes(back) ? back as PayBack : PAY_BACK.billing;
/** A company that opens files and pays for them, one rule for who pays (payerOf) and who sees its billing (policy.ts
 * paysForFiles; audit 228 KBS-06): an importer or a brokerage on Sila. */
export const opensAndPays = (o: Pick<Org, "member" | "kind" | "profile"> | undefined) => !!o?.member && (o.kind === "broker" || (o.kind === "trading" && o.profile === "importer"));
/** The company's ask to have what is left of its balance given back, while Sila hasn't yet (audit 228 KBS-05). */
export const refundAsked = (o: Pick<Org, "billing"> | undefined) => o?.billing?.refund;
/** The company asks for its balance back: kept until the balance is refunded to nothing. */
export function markRefundAsked(st: State, org: string, at: string, by: string) {
  const o = st.orgs[org], acc = accountOf(o);
  st.orgs[org] = { ...o, billing: { ...o.billing, ...acc, refund: { at, by } } };
}
/** The balance given up as the company closes, by its choice (audit 228 KBS-05): a line taking it to nothing (only with
 * a balance left: actions.ts closeCompany). */
export function forgoBalance(st: State, org: string, at: string, by: string) {
  const o = st.orgs[org], acc = accountOf(o);
  st.orgs[org] = { ...o, billing: { ...o.billing, ...acc, balance: 0 } };
  addCharge(st, { id: `FORGONE-${org}`, org, at, kind: "forgone", amount: -acc.balance, balance: 0, by });
}
export const paymentsOff = (o: Pick<Org, "billing"> | undefined) => o?.billing?.off;
/** Whether a code given at the last step opens the file without its fee: checked against the server's code; a browser,
 * which never holds it, lets the server decide (env.ts billingCode). */
// (typed in any digits: an Arabic keyboard's "١٣٧٧" is the code 1377, audit run 2 t2-10)
export const codeOpens = (code?: string) => { const c = latinDigits((code ?? "").normalize("NFKC")).trim(); if (!c) return false; const real = billingCodeSet(); return real === undefined ? true : c === real; };

/** What setting up one more file takes from the company: nothing (charging is off), a free file (the nth of the free
 * ones), or the fee from its balance; "short" where its balance doesn't cover the fee. */
export type FileFee = { kind: "off" } | { kind: "free"; nth: number; of: number } | { kind: "fee"; fee: number; balance: number } | { kind: "short"; fee: number; balance: number }
  | { kind: "code"; fee: number };

/** The least a payment adds to a balance, KWD 1, and the most, KD 5,000 (fils; audit 228 KBS-05: the minimum lowered from
 * the file's fee to a technical one). */
export const PAY_LEAST = 1_000, PAY_MOST = 5_000_000;
/** What a payment for one more file is: the fee, or, short of it, only what the balance lacks (at least PAY_LEAST). */
export const toPay = (f: FileFee) => f.kind === "short" ? Math.min(PAY_MOST, Math.max(PAY_LEAST, f.fee - f.balance)) : f.kind === "fee" ? f.fee : 0;

export function fileFee(st: Pick<State, "orgs">, org: string | undefined, code?: string): FileFee {
  const b = billing();
  if (!b || !org || paymentsOff(st.orgs[org])) return { kind: "off" };
  const { files, balance } = accountOf(st.orgs[org]);
  if (files < b.free) return { kind: "free", nth: files + 1, of: b.free };
  if (codeOpens(code)) return { kind: "code", fee: b.fee };
  return balance >= b.fee ? { kind: "fee", fee: b.fee, balance } : { kind: "short", fee: b.fee, balance };
}

/** The free files a company has left, where charging is on. */
export const freeLeft = (st: Pick<State, "orgs">, org: string) => { const b = billing(); return b ? Math.max(0, b.free - accountOf(st.orgs[org]).files) : 0; };

/** Who pays for a file: the company that opens it, the importer or its broker (the owner, 22 December: "whoever opens the
 * shipment file pays whether it's a broker or the importer"; decision 2, 21 December: a broker never opens a file on its
 * client's money). Each has its own free files and balance; a company not on Sila pays nothing. */
export const payerOf = (st: Pick<State, "orgs">, importer: string, opener?: string): string | undefined => {
  const by = opener ?? importer;
  return opensAndPays(st.orgs[by]) ? by : undefined;
};

/** Take a new file's fee (or one of the free files) from the payer's account, and record it on its statement. */
export function chargeFile(st: State, payer: string | undefined, file: string, at: string, by?: string, code?: string) {
  const f = fileFee(st, payer, code);
  // (a file opened while Sila has payments off for the payer: on its statement as a free file, never counted; SIM-S1-208)
  if (payer && f.kind === "off" && billing() && paymentsOff(st.orgs[payer])) {
    const acc = accountOf(st.orgs[payer]);
    const client = st.shipments.find((s) => s.id === file)?.importer;
    addCharge(st, { id: `FEE-${file}`, org: payer, at, kind: "free", amount: 0, balance: acc.balance, shipment: file, ...(client && client !== payer ? { for: client } : {}), ...(by ? { by } : {}) });
    return;
  }
  if (!payer || f.kind === "off" || f.kind === "short") return;
  const o = st.orgs[payer], acc = accountOf(o);
  const amount = f.kind === "fee" ? -f.fee : 0, balance = acc.balance + amount;
  st.orgs[payer] = { ...o, billing: { ...o.billing, files: acc.files + 1, balance } };
  // (a broker's file for its client: the client it paid for, on the line: audit 228 KBS-06)
  const client = st.shipments.find((s) => s.id === file)?.importer;
  addCharge(st, { id: `FEE-${file}`, org: payer, at, kind: f.kind === "fee" ? "file" : f.kind === "code" ? "code" : "free", amount, balance, shipment: file, ...(client && client !== payer ? { for: client } : {}), ...(by ? { by } : {}) });
}

/** Sila's admin switches payments off for a company, or on again: off, its files open free and uncounted. */
export function setPaymentsOff(st: State, org: string, off: boolean, at: string, by: string) {
  const o = st.orgs[org], acc = accountOf(o);
  st.orgs[org] = { ...o, billing: { files: acc.files, balance: acc.balance, ...(off ? { off: { at, by } } : {}) } };
}

/** A payment received through the gateway, added to the company's balance; once per payment (its reference). A payment
 *  made in the payment simulation (Test only; its reference `SIM_…`) is recorded as the simulation's, never as Tap's. */
export function topUp(st: State, org: string, p: { ref: string; amount: number; method: "knet" | "card"; receipt?: string; by?: string }, at: string) {
  const id = `PAY-${p.ref}`;
  if ((st.charges ?? []).some((c) => c.id === id)) return false;
  const o = st.orgs[org], acc = accountOf(o), balance = acc.balance + p.amount;
  st.orgs[org] = { ...o, billing: { ...o.billing, files: acc.files, balance } };
  addCharge(st, { id, org, at, kind: "topup", amount: p.amount, balance, pay: { gateway: p.ref.startsWith("SIM_") ? "sim" : "tap", ref: p.ref, method: p.method, ...(p.receipt ? { receipt: p.receipt } : {}) }, ...(p.by ? { by: p.by } : {}) });
  return true;
}

/**
 * A payment taken back, as a line with a negative amount (audit 228 KBS-02): a refund Sila made through the gateway, or a
 * chargeback the payer's bank made. Once per reference; together they never take back more than the payment. A refund
 * comes from what is left of the balance; a chargeback is the bank's decision and may leave the balance below zero.
 */
export function reversePayment(st: State, org: string, p: { kind: "refund" | "chargeback"; payment: string; ref: string; amount: number; by?: string }, at: string) {
  const id = `REV-${p.ref}`;
  if ((st.charges ?? []).some((c) => c.id === id)) return "done" as const;
  const paid = (st.charges ?? []).find((c) => c.id === `PAY-${p.payment}` && c.org === org);
  if (!paid) return "no_payment" as const;
  const back = (st.charges ?? []).filter((c) => c.of === p.payment).reduce((n, c) => n - c.amount, 0);
  if (back + p.amount > paid.amount) return "too_much" as const;
  const o = st.orgs[org], acc = accountOf(o);
  if (p.kind === "refund" && p.amount > acc.balance) return "beyond_balance" as const;
  const balance = acc.balance - p.amount;
  // (an ask for the balance back is answered once the refunds leave nothing: audit 228 KBS-05)
  const { refund, ...kept } = o.billing ?? { files: 0, balance: 0 };
  st.orgs[org] = { ...o, billing: { ...kept, files: acc.files, balance, ...(refund && balance > 0 ? { refund } : {}) } };
  addCharge(st, { id, org, at, kind: p.kind, amount: -p.amount, balance, of: p.payment, pay: { ...paid.pay!, ref: p.ref }, ...(p.by ? { by: p.by } : {}) });
  return "taken" as const;
}

function addCharge(st: State, c: Charge) { (st.charges ??= []).unshift(c); }
