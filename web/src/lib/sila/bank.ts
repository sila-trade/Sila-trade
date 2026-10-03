import type { Bi } from "../i18n";
import { DOC } from "./catalog";
import { docOf } from "./engine";
import type { BankCase, ChecklistItem, DocType, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });
const TRANSPORT: DocType[] = ["BL", "EBL", "AWB", "CMR"];

/** The documents a letter of credit or a collection usually calls for: the commercial set and the transport document. */
export function bankDocsFor(s: Pick<Shipment, "mode" | "incoterm" | "origin">): DocType[] {
  const transport: DocType = s.mode === "sea" ? "BL" : s.mode === "air" ? "AWB" : "CMR";
  return ["INV", "PL", "COO", transport, ...(/^(CIF|CIP)/i.test(s.incoterm) ? ["INSCERT" as DocType] : [])];
}

/** Each document the bank's case calls for, with the checklist item that carries it (an eBL stands for the bill). */
export function bankItems(s: Shipment): { type: DocType; item?: ChecklistItem }[] {
  return (s.bank?.docs ?? []).map((type) => ({ type, item: s.checklist.find((i) => i.type === type || (type === "BL" && i.type === "EBL")) }));
}

/** Every document the case calls for has been presented: it is in the file (the bank examines it, whatever Sila found). */
export const bankDocsReady = (s: Shipment) => !!s.bank && bankItems(s).every((x) => !!x.item?.doc);

export const bankKind = (s: Pick<Shipment, "payment">) => (s.payment === "lc" ? b("Letter of credit", "اعتماد مستندي") : b("Documentary collection", "تحصيل مستندي"));

/** Where the bank's case stands, in the terms of its rules: a credit's examination, or a collection's presentation. */
export function bankStatus(s: Pick<Shipment, "payment" | "bank">): Bi {
  const k = s.bank;
  if (!k) return b("", "");
  if (k.state === "waiting") return b("Waiting for the documents", "بانتظار المستندات");
  if (k.state === "examining") return b("Documents with the bank to examine", "المستندات لدى البنك للفحص");
  if (k.state === "discrepant") return k.waived ? b("Discrepancies waived by the importer; with the bank to accept", "تنازل المستورد عن الاختلافات؛ للبنك أن يقبل") : b("Discrepancies found", "توجد اختلافات");
  if (k.state === "payable") return s.payment !== "lc" ? b("Presented for payment", "مقدّمة للدفع")
    : k.waived ? b("Waiver accepted; waiting for payment", "قُبل التنازل؛ بانتظار الدفع") : b("Documents comply; waiting for payment", "المستندات مطابقة؛ بانتظار الدفع");
  return b("Paid; documents released", "دُفع وأُفرج عن المستندات");
}

/**
 * The documents against the case's terms, as a bank examiner reads them: the amount, the shipment and presentation
 * dates (a letter of credit), the buyer named on the transport document, and whether the documents agree with each
 * other. `ok` is null while a document is missing.
 */
export type TermRow = { label: Bi; ok: boolean | null; detail: Bi; docs: string[] };
export function againstTerms(st: Pick<State, "docs">, s: Shipment): TermRow[] {
  const k = s.bank;
  if (!k) return [];
  const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kuwait" });
  const dayAr = (iso: string) => new Date(iso).toLocaleDateString("ar-KW", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuwait", numberingSystem: "latn" });
  const inv = docOf(st, s, "INV");
  const tr = TRANSPORT.map((t) => docOf(st, s, t)).find(Boolean);
  const rows: TermRow[] = [];
  const lc = s.payment === "lc";
  // the amount: an invoice may not exceed a credit; a collection is for the invoice's amount
  rows.push(inv
    ? { label: b("Amount", "المبلغ"), ok: lc ? (inv.total ?? 0) <= k.amount + 0.005 : Math.abs((inv.total ?? 0) - k.amount) < 0.5,
      detail: b(`Invoice ${s.currency} ${fmt(inv.total ?? 0)}; ${lc ? "credit" : "collection"} ${s.currency} ${fmt(k.amount)}`, `الفاتورة ${s.currency} ${fmt(inv.total ?? 0)}؛ ${lc ? "الاعتماد" : "التحصيل"} ${s.currency} ${fmt(k.amount)}`), docs: [inv.id] }
    : { label: b("Amount", "المبلغ"), ok: null, detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  if (lc && k.latestShipment) rows.push(tr
    ? { label: b("Shipped in time", "الشحن في موعده"), ok: tr.date <= k.latestShipment, detail: b(`${DOC[tr.type].short.en} dated ${day(tr.date)}; latest shipment ${day(k.latestShipment)}`, `${DOC[tr.type].short.ar} بتاريخ ${dayAr(tr.date)}؛ آخر موعد للشحن ${dayAr(k.latestShipment)}`), docs: [tr.id] }
    : { label: b("Shipped in time", "الشحن في موعده"), ok: null, detail: b(`Latest shipment ${day(k.latestShipment)}; waiting for the transport document`, `آخر موعد للشحن ${dayAr(k.latestShipment)}؛ بانتظار مستند النقل`), docs: [] });
  if (lc && k.expiry) rows.push(k.readyAt
    ? { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: k.readyAt <= k.expiry, detail: b(`Complete on ${day(k.readyAt)}; the credit expires ${day(k.expiry)}`, `اكتملت في ${dayAr(k.readyAt)}؛ ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] }
    : { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: null, detail: b(`The credit expires ${day(k.expiry)}`, `ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] });
  // the buyer must be the consignee (or notify party) on the transport document
  const consignee = s.checks.find((c) => c.key === "consignee");
  rows.push({ label: b("Buyer on the transport document", "المشتري في مستند النقل"), ok: consignee ? (consignee.state === "pending" ? null : consignee.state === "pass") : null, detail: consignee?.detail ?? b("Waiting for the transport document", "بانتظار مستند النقل"), docs: consignee?.docs ?? [] });
  // the documents agree with one another: Sila's own checks
  const fails = s.checks.filter((c) => c.state === "fail" && c.key !== "consignee");
  const pending = s.checks.some((c) => c.state === "pending");
  rows.push({ label: b("Documents agree with each other", "اتساق المستندات فيما بينها"), ok: fails.length ? false : pending ? null : true,
    detail: fails.length ? { en: fails.map((c) => c.label.en).join("; "), ar: fails.map((c) => c.label.ar).join("؛ ") } : pending ? b("Some checks wait for documents", "بعض الفحوصات بانتظار مستندات") : b("Weights, packages, codes and arithmetic agree", "الأوزان والطرود والرموز والحسابات متطابقة"),
    docs: [...new Set((fails.length ? fails : s.checks.filter((c) => c.key === "weights" || c.key === "math")).flatMap((c) => c.docs))] });
  return rows;
}
