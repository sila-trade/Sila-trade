import type { Bi } from "../i18n";
import { DOC } from "./catalog";
import { docOf } from "./engine";
import type { ChecklistItem, Doc, DocType, Shipment, State } from "./types";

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

/** The currency of the case's amount: the file's, unless the case says otherwise. */
export const caseCurrency = (s: Pick<Shipment, "bank" | "currency">) => s.bank?.currency ?? s.currency;

/** Every document the case calls for has been presented: it is in the file (the bank examines it, whatever Sila found). */
export const bankDocsReady = (s: Shipment) => !!s.bank && bankItems(s).every((x) => !!x.item?.doc);

/**
 * The documents a credit or a collection may call for: the commercial invoice, the transport and insurance documents
 * (UCP 600 Art. 18–28), and the other documents credits commonly name (origin, packing, weight, inspection and health
 * certificates, the draft).
 */
export const BANK_TYPES: DocType[] = ["INV", "PL", "WEIGHT", "COO", "BL", "EBL", "HBL", "FBL", "SWB", "AWB", "HAWB", "CMR", "CIM", "INSCERT", "INSPOL", "BOE",
  "INSPECTION", "COA", "COC", "HEALTH", "PHYTO", "VET", "HALAL", "FUMIGATION", "FREESALE"];
const fits = (t: DocType, d: Pick<Doc, "type">) => d.type === t || (t === "BL" && d.type === "EBL");
/** What a set for the bank calls for: the credit's or the collection's list, or what one usually lists. */
export const bankCalls = (s: Shipment) => s.bank?.docs ?? bankDocsFor(s);

/** The documents on the file that can go to a bank, each at its current version, those called for first. */
export function bankSetDocs(st: Pick<State, "docs">, s: Shipment): Doc[] {
  const all = Object.values(st.docs);
  const calls = bankCalls(s);
  const rank = (d: Doc) => { const i = calls.findIndex((t) => fits(t, d)); return i < 0 ? calls.length + BANK_TYPES.indexOf(d.type) : i; };
  return [...new Set([...s.checklist.map((i) => i.doc), ...s.docs])].map((id) => (id ? st.docs[id] : undefined))
    .filter((d): d is Doc => !!d && BANK_TYPES.includes(d.type) && !all.some((x) => x.supersedes === d.id))
    .sort((x, y) => rank(x) - rank(y) || x.at.localeCompare(y.at));
}
/** Picked to begin with: the documents called for. */
export const bankSetDefault = (st: Pick<State, "docs">, s: Shipment) => bankSetDocs(st, s).filter((d) => bankCalls(s).some((t) => fits(t, d))).map((d) => d.id);
/** What is called for and not among these documents. */
export const notIn = (st: Pick<State, "docs">, s: Shipment, ids: string[]) => bankCalls(s).filter((t) => !ids.some((id) => st.docs[id] && fits(t, st.docs[id])));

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
 * dates (a letter of credit: by the expiry, and within 21 days of shipment, UCP 600 Art. 14 c), the buyer named on the
 * transport document, and whether the documents agree with each other. `ok` is null while a document is missing.
 * Over a set for the bank (`set`), only its documents count, and it is presented on the day it was made.
 */
export type TermRow = { label: Bi; ok: boolean | null; detail: Bi; docs: string[] };
export function againstTerms(st: Pick<State, "docs">, s: Shipment, set?: { docs: string[]; at: string }): TermRow[] {
  const k = s.bank;
  if (!k && !set) return [];
  const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kuwait" });
  const dayAr = (iso: string) => new Date(iso).toLocaleDateString("ar-KW", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuwait", numberingSystem: "latn" });
  const pick = (t: DocType) => (set ? set.docs.map((id) => st.docs[id]).find((d) => d?.type === t) : docOf(st, s, t));
  const inv = pick("INV");
  const tr = TRANSPORT.map(pick).find(Boolean);
  const rows: TermRow[] = [];
  const lc = s.payment === "lc";
  const presented = set?.at ?? k?.readyAt;
  const when = (iso: string) => (set ? b(`Set made ${day(iso)}`, `أُعدّت المجموعة في ${dayAr(iso)}`) : b(`Complete on ${day(iso)}`, `اكتملت في ${dayAr(iso)}`));
  // everything the case calls for is in the set
  if (set && k) {
    const gone = notIn(st, s, set.docs);
    rows.push({ label: b("Documents called for", "المستندات المطلوبة"), ok: !gone.length,
      detail: gone.length ? b(`Not in this set: ${gone.map((t) => DOC[t].name.en).join(", ")}`, `ليست في هذه المجموعة: ${gone.map((t) => DOC[t].name.ar).join("، ")}`) : b(`All ${k.docs.length} that ${k.ref} calls for`, `كل المستندات الـ${k.docs.length} التي يطلبها ${k.ref}`), docs: [] });
  }
  // the amount: an invoice may not exceed a credit, and is made out in its currency (UCP 600 Art. 18 a); a collection is
  // for the invoice's amount, in its currency. The credit is in the file's currency, the invoice in its own.
  const ic = inv?.currency?.trim().toUpperCase() || s.currency, kc = caseCurrency(s);
  // a collection opened before the invoice was in is for the invoice's amount
  if (k && inv && !lc && !k.amount) rows.push({ label: b("Amount", "المبلغ"), ok: true, detail: b(`For the invoice's amount, ${ic} ${fmt(inv.total ?? 0)}`, `بمبلغ الفاتورة، ${ic} ${fmt(inv.total ?? 0)}`), docs: [inv.id] });
  else if (k && inv && ic !== kc) rows.push({ label: b("Amount", "المبلغ"), ok: false,
    detail: lc ? b(`Invoice ${ic} ${fmt(inv.total ?? 0)}; the credit is in ${s.currency}, the currency an invoice under it is made out in`, `الفاتورة ${ic} ${fmt(inv.total ?? 0)}؛ الاعتماد بعملة ${s.currency}، وبها تُحرَّر الفاتورة بموجبه`)
      : b(`Invoice ${ic} ${fmt(inv.total ?? 0)}; collection ${kc} ${fmt(k.amount)}`, `الفاتورة ${ic} ${fmt(inv.total ?? 0)}؛ التحصيل ${kc} ${fmt(k.amount)}`), docs: [inv.id] });
  else if (k) rows.push(inv
    ? { label: b("Amount", "المبلغ"), ok: lc ? (inv.total ?? 0) <= k.amount + 0.005 : Math.abs((inv.total ?? 0) - k.amount) < 0.5,
      detail: b(`Invoice ${ic} ${fmt(inv.total ?? 0)}; ${lc ? "credit" : "collection"} ${kc} ${fmt(k.amount)}`, `الفاتورة ${ic} ${fmt(inv.total ?? 0)}؛ ${lc ? "الاعتماد" : "التحصيل"} ${kc} ${fmt(k.amount)}`), docs: [inv.id] }
    : { label: b("Amount", "المبلغ"), ok: null, detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  if (lc && k?.latestShipment) rows.push(tr
    ? { label: b("Shipped in time", "الشحن في موعده"), ok: tr.date <= k.latestShipment, detail: b(`${DOC[tr.type].short.en} dated ${day(tr.date)}; latest shipment ${day(k.latestShipment)}`, `${DOC[tr.type].short.ar} بتاريخ ${dayAr(tr.date)}؛ آخر موعد للشحن ${dayAr(k.latestShipment)}`), docs: [tr.id] }
    : { label: b("Shipped in time", "الشحن في موعده"), ok: null, detail: b(`Latest shipment ${day(k.latestShipment)}; waiting for the transport document`, `آخر موعد للشحن ${dayAr(k.latestShipment)}؛ بانتظار مستند النقل`), docs: [] });
  if (lc && k?.expiry) rows.push(presented
    ? { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: presented <= k.expiry, detail: b(`${when(presented).en}; the credit expires ${day(k.expiry)}`, `${when(presented).ar}؛ ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] }
    : { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: null, detail: b(`The credit expires ${day(k.expiry)}`, `ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] });
  // UCP 600 Art. 14 c: original transport documents are presented within 21 days of shipment, unless the credit sets another period
  if (lc && k && tr && presented) {
    const days = Math.floor((new Date(presented).getTime() - new Date(tr.date).getTime()) / 864e5);
    rows.push({ label: b("Within 21 days of shipment", "خلال 21 يوماً من الشحن"), ok: days <= 21,
      detail: b(`${DOC[tr.type].short.en} dated ${day(tr.date)}; ${days} days later${days > 21 ? ", unless the credit allows longer" : ""}`, `${DOC[tr.type].short.ar} بتاريخ ${dayAr(tr.date)}؛ بعد ${days} يوماً${days > 21 ? "، ما لم يسمح الاعتماد بمدة أطول" : ""}`), docs: [tr.id] });
  }
  // the buyer must be the consignee (or notify party) on the transport document
  const consignee = s.checks.find((c) => c.key === "consignee");
  rows.push(set && !tr
    ? { label: b("Buyer on the transport document", "المشتري في مستند النقل"), ok: null, detail: b("No transport document in this set", "لا مستند نقل في هذه المجموعة"), docs: [] }
    : { label: b("Buyer on the transport document", "المشتري في مستند النقل"), ok: consignee ? (consignee.state === "pending" ? null : consignee.state === "pass") : null, detail: consignee?.detail ?? b("Waiting for the transport document", "بانتظار مستند النقل"), docs: consignee?.docs ?? [] });
  // the documents agree with one another: Sila's own checks (over a set, those that touch its documents)
  const touches = (docs: string[]) => !set || docs.some((id) => set.docs.includes(id));
  const fails = s.checks.filter((c) => c.state === "fail" && c.key !== "consignee" && touches(c.docs));
  const pending = s.checks.some((c) => c.state === "pending");
  rows.push({ label: b("Documents agree with each other", "اتساق المستندات فيما بينها"), ok: fails.length ? false : pending ? null : true,
    detail: fails.length ? { en: fails.map((c) => c.label.en).join("; "), ar: fails.map((c) => c.label.ar).join("؛ ") } : pending ? b("Some checks wait for documents", "بعض الفحوصات بانتظار مستندات") : b("Weights, packages, codes and arithmetic agree", "الأوزان والطرود والرموز والحسابات متطابقة"),
    docs: [...new Set((fails.length ? fails : s.checks.filter((c) => c.key === "weights" || c.key === "math")).flatMap((c) => c.docs))] });
  return rows;
}
