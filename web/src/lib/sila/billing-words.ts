import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";
import type { FileFee } from "./billing";
import type { Charge, State } from "./types";
import type { SilaEntity } from "./entity";
import { A_BILLING_UI } from "./billing-ui";
import { fmtDate } from "../format";

// What the billing card and the new file's last step say about the company's account: each a catalogue message, its
// amounts in dinars to the fils (amounts are kept in fils: billing.ts).

const kwd = (fils: number) => ({ money: fils / 1000, fils: true as const });

/** The company's balance with Sila. */
export const balanceWords = (fils: number): Bi => renderBi(msg("billing.balance", { amount: kwd(fils) }));
/** The fee per file, and the free files the company has left. */
export const feeWords = (fee: number, left: number): Bi => renderBi(left ? msg("billing.feeFree", { fee: kwd(fee), n: { n: left } }) : msg("billing.fee", { fee: kwd(fee) }));
/** What setting up this file takes, said on the new file's last step. */
export function fileFeeWords(f: FileFee): Bi | undefined {
  switch (f.kind) {
    case "off": return undefined;
    case "free": return renderBi(msg("billing.fileFree", { nth: { n: f.nth }, of: { n: f.of } }));
    case "fee": return renderBi(msg("billing.fileFee", { fee: kwd(f.fee), balance: kwd(f.balance) }));
    case "short": return renderBi(msg("billing.short", { fee: kwd(f.fee), balance: kwd(f.balance) }));
    case "code": return renderBi(msg("billing.fileCode"));
  }
}
/** A line of the statement: a free file, a file's fee, a payment received, or one taken back. */
export function chargeWords(st: Pick<State, "orgs">, c: { kind: Charge["kind"]; shipment?: string; for?: string; pay?: { method: "knet" | "card"; ref: string; gateway?: string } }): Bi {
  if (c.kind === "forgone") return renderBi(msg("billing.forgone"));
  if (c.kind === "refund" || c.kind === "chargeback") return renderBi(msg(c.kind === "refund" ? "billing.refunded" : "billing.chargedBack", { ref: { code: c.pay?.ref ?? "" } }));
  // (a payment made in the simulation moved no money: said so, never "Paid by KNET"; readiness audit ws2-12)
  if (c.kind === "topup" && c.pay?.gateway === "sim") return renderBi(msg("billing.paidSim", { ref: { code: c.pay.ref } }));
  if (c.kind === "topup") return renderBi(msg(c.pay?.method === "knet" ? "billing.paidKnet" : "billing.paidCard", { ref: { code: c.pay?.ref ?? "" } }));
  const line = msg(c.kind === "free" ? "billing.lineFree" : c.kind === "code" ? "billing.lineCode" : "billing.lineFee", { file: { code: c.shipment ?? "" } });
  // (a broker's file for its client: whom it paid for; audit 228 KBS-06)
  return renderBi(c.for ? msg("billing.lineFor", { line: { msg: line }, client: { org: c.for } }) : line, { st });
}
/** The company's ask for its balance back, while Sila hasn't refunded it (audit 228 KBS-05). */
export const refundAskedWords = (at: string): Bi => renderBi(msg("billing.refundAsked", { at: { date: at } }));
/** The amount a top-up is for. */
export const payWords = (fils: number): Bi => renderBi(msg("billing.pay", { amount: kwd(fils) }));
/** An amount due, alone: the fee beside what it is for. */
export const amountWords = (fils: number): Bi => renderBi(msg("billing.amount", { amount: kwd(fils) }));
/** A file a broker opens for its client on Sila: the client pays, from its own account (never its numbers to the broker). */
export const clientPaysWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("billing.clientPays", { org: { org } }), { st });

/**
 * The receipt for a payment to the company's balance (audit 228 KBS-04): who received it (the seller, from the server's
 * settings), from whom, when, how much, how it was paid and its reference. None for a test payment, where no money moved.
 */
export function paymentReceipt(st: Pick<State, "orgs">, c: Charge, seller: SilaEntity): { title: Bi; fields: { label: Bi; value: Bi; mono?: boolean }[] } | null {
  if (c.kind !== "topup" || !c.pay || c.pay.gateway === "sim") return null;
  const o = st.orgs[c.org], same = (s: string): Bi => ({ en: s, ar: s });
  return { title: A_BILLING_UI.receipt, fields: [
    { label: A_BILLING_UI.receiptNumber, value: same(c.pay.ref), mono: true },
    { label: A_BILLING_UI.receiptDate, value: { en: fmtDate(c.at, "en"), ar: fmtDate(c.at, "ar") } },
    { label: A_BILLING_UI.receivedBy, value: seller.name },
    { label: A_BILLING_UI.sellerAddress, value: seller.address },
    { label: A_BILLING_UI.sellerCountry, value: seller.country },
    { label: A_BILLING_UI.sellerRegistration, value: same(seller.registration), mono: true },
    ...(seller.tax ? [{ label: A_BILLING_UI.sellerTax, value: same(seller.tax), mono: true }] : []),
    { label: A_BILLING_UI.receivedFrom, value: o?.name ?? same(c.org) },
    ...(o?.ids.cr ? [{ label: A_BILLING_UI.buyerRegistration, value: same(o.ids.cr), mono: true }] : []),
    { label: A_BILLING_UI.receiptAmount, value: amountWords(c.amount) },
    { label: A_BILLING_UI.payBy, value: c.pay.method === "knet" ? A_BILLING_UI.knet : A_BILLING_UI.card },
    { label: A_BILLING_UI.receiptFor, value: A_BILLING_UI.receiptForBalance },
  ] };
}

/** What the payment gateway shows a payment to the company's balance as, in the payer's language (audit 228 KBS-13). */
export const payDescription = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("billing.payDescription", { company: { org } }), { st });

/** The amounts a payment into the balance may be, said where what is entered isn't one (audit 228 KBS-13). */
export const amountRangeWords = (least: number, most: number): Bi => renderBi(msg("billing.amountRange", { least: kwd(least), most: kwd(most) }));
