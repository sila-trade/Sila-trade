import type { Charge, Org, State } from "./types";
import { billingSet } from "./env";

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

/** What setting up one more file takes from the company: nothing (charging is off), a free file (the nth of the free
 * ones), or the fee from its balance; "short" where its balance doesn't cover the fee. */
export type FileFee = { kind: "off" } | { kind: "free"; nth: number; of: number } | { kind: "fee"; fee: number; balance: number } | { kind: "short"; fee: number; balance: number };

export function fileFee(st: Pick<State, "orgs">, org: string | undefined): FileFee {
  const b = billing();
  if (!b || !org) return { kind: "off" };
  const { files, balance } = accountOf(st.orgs[org]);
  if (files < b.free) return { kind: "free", nth: files + 1, of: b.free };
  return balance >= b.fee ? { kind: "fee", fee: b.fee, balance } : { kind: "short", fee: b.fee, balance };
}

/** The free files a company has left, where charging is on. */
export const freeLeft = (st: Pick<State, "orgs">, org: string) => { const b = billing(); return b ? Math.max(0, b.free - accountOf(st.orgs[org]).files) : 0; };

/** Who pays for a file: its importer, where it is on Sila and opens the file itself. Importers pay (OD-42) and brokers
 * use Sila free (05 North Star, stage 1): a file a broker opens, for a client on Sila or not, is charged to no one, never
 * to the client's balance (the owner, 21 December, decision 2: "a broker never opens a file on a client's money"; before,
 * a broker's file for a client on Sila took the client's fee, and was refused when the client's balance was short). */
export const payerOf = (st: Pick<State, "orgs">, importer: string, opener?: string): string | undefined =>
  (st.orgs[importer]?.member && (!opener || opener === importer) ? importer : undefined);

/** Take a new file's fee (or one of the free files) from the payer's account, and record it on its statement. */
export function chargeFile(st: State, payer: string | undefined, file: string, at: string, by?: string) {
  const f = fileFee(st, payer);
  if (!payer || f.kind === "off" || f.kind === "short") return;
  const o = st.orgs[payer], acc = accountOf(o);
  const amount = f.kind === "fee" ? -f.fee : 0, balance = acc.balance + amount;
  st.orgs[payer] = { ...o, billing: { files: acc.files + 1, balance } };
  addCharge(st, { id: `FEE-${file}`, org: payer, at, kind: f.kind === "fee" ? "file" : "free", amount, balance, shipment: file, ...(by ? { by } : {}) });
}

/** A payment received through the gateway, added to the company's balance; once per payment (its reference). A payment
 *  made in the payment simulation (Test only; its reference `SIM_…`) is recorded as the simulation's, never as Tap's. */
export function topUp(st: State, org: string, p: { ref: string; amount: number; method: "knet" | "card"; receipt?: string; by?: string }, at: string) {
  const id = `PAY-${p.ref}`;
  if ((st.charges ?? []).some((c) => c.id === id)) return false;
  const o = st.orgs[org], acc = accountOf(o), balance = acc.balance + p.amount;
  st.orgs[org] = { ...o, billing: { files: acc.files, balance } };
  addCharge(st, { id, org, at, kind: "topup", amount: p.amount, balance, pay: { gateway: p.ref.startsWith("SIM_") ? "sim" : "tap", ref: p.ref, method: p.method, ...(p.receipt ? { receipt: p.receipt } : {}) }, ...(p.by ? { by: p.by } : {}) });
  return true;
}

function addCharge(st: State, c: Charge) { (st.charges ??= []).unshift(c); }
