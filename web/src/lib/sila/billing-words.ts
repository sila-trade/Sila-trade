import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";
import type { FileFee } from "./billing";
import type { Charge, State } from "./types";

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
