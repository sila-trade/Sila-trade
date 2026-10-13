import { type Bi, arDaysOf, enDays } from "../i18n";
import { DOC, PAPER_TYPES } from "./catalog";
import { addDays, bankDocsFor, creditBank, creditDoc, docOf, isDeclared } from "./engine";
import type { BankActKind, BankSet, Doc, DocType, Shipment, State } from "./types";
import { kwDay, kwDays } from "../format";
import { bankConfirmed } from "./banks";
import { fabricating } from "./env";
import { PERIODS } from "./periods";
import { HOME } from "./home";

const b = (en: string, ar: string): Bi => ({ en, ar });
/** The transport documents a file's carriage is shown by, any of which a credit's call for one accepts (UCP 600, Art. 19–25). */
const TRANSPORT: DocType[] = ["BL", "EBL", "SWB", "HBL", "FBL", "AWB", "HAWB", "CMR", "CIM"];

export { bankDocsFor, creditBank };

/** What a bank issues, and so what the importer may ask its bank for: never an agency's approval or a carrier's paper. */
export const BANK_DOCS: DocType[] = ["LC", "GUARANTEE", "REMIT", "SETTLE", "DCA"];


/**
 * The letter of credit on the file: the importer's copy, as it was stated when it went in. Its number, amount and
 * currency, the latest shipment date, the expiry, the documents it calls for and the bank that issued it.
 */
export type Credit = { doc: string; ref: string; amount?: number; currency: string; latestShipment?: string; expiry?: string; calls?: DocType[]; bank?: Bi; availableWith?: string };
export function creditOf(st: Pick<State, "docs">, s: Shipment): Credit | undefined {
  if (s.payment !== "lc") return undefined;
  const d = creditDoc(st, s);
  if (!d) return undefined;
  return { doc: d.id, ref: d.number, amount: d.total, currency: d.currency?.trim().toUpperCase() || s.currency, latestShipment: d.latestShipment, expiry: d.validUntil,
    calls: d.calls?.length ? d.calls : undefined, bank: d.issuingBody, availableWith: d.availableWith };
}

/**
 * Whether the credit counts: it came from a bank Sila confirmed (its own domain, or verified), or it is the importer's
 * own signed copy. Until then the supplier isn't asked, and nothing is checked against it.
 */
export function creditConfirmed(st: Pick<State, "docs" | "orgs">, s: Shipment): boolean {
  const k = creditOf(st, s);
  if (!k) return false;
  if (fabricating()) return true;
  const by = st.orgs[st.docs[k.doc]?.submittedBy ?? ""];
  return by?.kind !== "bank" || bankConfirmed(by);
}

/**
 * Under a credit that doesn't count yet, what the supplier ships and presents under it isn't asked of it: only its
 * proforma, which the importer applies for the credit with (P4.1, P4.6); nor is the importer's forwarder asked for the
 * transport document, whose consignee, ports and latest shipment date the credit sets (S5, P4.2). (A file opened before
 * the proforma came first, with no proforma on it, was asked for everything at once.)
 */
export const heldForCredit = (st: Pick<State, "docs" | "orgs">, s: Shipment, i: { owner: string; type: string }) =>
  ((i.owner === s.exporter && i.type !== "PROFORMA") || (!!s.forwarder && i.owner === s.forwarder)) && creditPending(st, s);
/** Whether the file waits for its credit to count (in a view without the credit, as worked out where it is seen). */
export const creditPending = (st: Pick<State, "docs" | "orgs">, s: Shipment) => s.creditPending
  ?? (s.payment === "lc" && !isDeclared(s) && s.checklist.some((x) => x.type === "PROFORMA" || x.rule === "P-PROFORMA") && !creditConfirmed(st, s));

/** The bank a credit names to take the documents, where it names one ("Any bank" names none). */
export const creditNames = (k?: Credit) => (k?.availableWith?.trim() && !/^(any|all) banks?\b/i.test(k.availableWith.trim()) ? k.availableWith.trim() : undefined);

/** The currency an invoice under the credit is made out in: the credit's, or the file's until the credit is in. */
export const creditCurrency = (st: Pick<State, "docs">, s: Shipment) => creditOf(st, s)?.currency ?? s.currency;

/**
 * The documents a credit or a collection may call for: the commercial invoice, the transport and insurance documents
 * (UCP 600 Art. 18–28), and the other documents credits commonly name (origin, packing, weight, inspection and health
 * certificates, the KUCAS technical inspection report the supplier obtains, the draft).
 */
export const BANK_TYPES: DocType[] = ["INV", "PL", "WEIGHT", "COO", "BL", "EBL", "HBL", "FBL", "SWB", "AWB", "HAWB", "CMR", "CIM", "INSCERT", "INSPOL", "BOE",
  "INSPECTION", "KTIR", "COA", "COC", "HEALTH", "PHYTO", "VET", "HALAL", "FUMIGATION", "FREESALE"];
/** Never sent to a bank: the broker's appointment, and a company's own papers (the bank knows its customer itself). */
export const notForBank = (d: Pick<Doc, "type" | "source">) => d.type === "MANDATE" || PAPER_TYPES.includes(d.type) || d.source === "papers";
const fits = (t: DocType, d: Pick<Doc, "type">) => answers(t, d.type);
/** Transport documents, any of which answers a credit's call for one; and the insurance papers, either of which answers its call for insurance. */
const COVER: DocType[] = ["INSCERT", "INSPOL"];
const answers = (t: DocType, have: DocType) => have === t || (TRANSPORT.includes(t) && TRANSPORT.includes(have)) || (COVER.includes(t) && COVER.includes(have));

/**
 * What the credit calls for that the file's checklist doesn't hold: the seller presents it to the bank to be paid, so
 * it goes on the seller's list (the transport document, the invoice and the packing list are on the checklist already;
 * an insurance certificate under CIP, an inspection certificate or a draft often aren't).
 */
export function creditAsks(st: Pick<State, "docs">, s: Shipment): DocType[] {
  const calls = creditOf(st, s)?.calls ?? [];
  return [...new Set(calls)].filter((t) => !TRANSPORT.includes(t) && !s.checklist.some((i) => i.addedBy !== "credit" && answers(t, i.type)));
}

/**
 * The last day the seller presents under the credit: 21 days after the goods were shipped (the transport document's
 * date; before it, the day the file says they ship, else the credit's latest shipment date) and never after the credit
 * expires (UCP 600 Art. 14 c, 6 d). A ship date that moves moves it.
 */
export function presentBy(st: Pick<State, "docs">, s: Shipment): string | undefined {
  const k = creditOf(st, s);
  if (!k) return undefined;
  const planned = s.etd && (!k.latestShipment || kwDay(s.etd) <= kwDay(k.latestShipment)) ? s.etd : undefined;
  const shipped = TRANSPORT.map((t) => docOf(st, s, t)).find(Boolean)?.date ?? planned ?? k.latestShipment;
  const by = shipped ? addDays(shipped, PERIODS.presentationDays) : undefined;
  return by && k.expiry ? (kwDay(by) < kwDay(k.expiry) ? by : k.expiry) : by ?? k.expiry;
}

/** What a set for the bank calls for: the credit's list, or what a credit or a collection usually lists. */
export const bankCalls = (st: Pick<State, "docs">, s: Shipment) => creditOf(st, s)?.calls ?? bankDocsFor(s);

/** The documents on the file that can go to a bank, each at its current version, those called for first. */
export function bankSetDocs(st: Pick<State, "docs">, s: Shipment): Doc[] {
  const all = Object.values(st.docs);
  const calls = bankCalls(st, s);
  const rank = (d: Doc) => { const i = calls.findIndex((t) => fits(t, d)); return i < 0 ? calls.length + BANK_TYPES.indexOf(d.type) : i; };
  return [...new Set([...s.checklist.map((i) => i.doc), ...s.docs])].map((id) => (id ? st.docs[id] : undefined))
    .filter((d): d is Doc => !!d && BANK_TYPES.includes(d.type) && !all.some((x) => x.supersedes === d.id))
    .sort((x, y) => rank(x) - rank(y) || x.at.localeCompare(y.at));
}
/** Picked to begin with: the documents called for. */
export const bankSetDefault = (st: Pick<State, "docs">, s: Shipment) => bankSetDocs(st, s).filter((d) => bankCalls(st, s).some((t) => fits(t, d))).map((d) => d.id);
/** What is called for and not among these documents. */
export const notIn = (st: Pick<State, "docs">, s: Shipment, ids: string[]) => bankCalls(st, s).filter((t) => !ids.some((id) => st.docs[id] && fits(t, st.docs[id])));

export const bankKind = (s: Pick<Shipment, "payment">) => (s.payment === "lc" ? b("Letter of credit", "اعتماد مستندي") : b("Documentary collection", "تحصيل مستندي"));

/**
 * The documents against the credit's terms, as a bank examiner reads them: the amount, the shipment and presentation
 * dates (by the expiry, and within 21 days of shipment, UCP 600 Art. 14 c), the buyer named on the transport document,
 * and whether the documents agree with each other; under a collection, the documents it lists and the last two. `ok`
 * is null while a document is missing. Over a set for the bank (`set`), only its documents count, and it is presented
 * on the day it was made. A check for the parties before they present: the bank examines the documents itself.
 */
export type TermRow = { label: Bi; ok: boolean | null; detail: Bi; docs: string[] };
export function againstTerms(st: Pick<State, "docs">, s: Shipment, set?: { docs: string[]; at: string }): TermRow[] {
  const k = creditOf(st, s);
  if (!k && !set) return [];
  const fmt = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  const day = (iso: string) => new Date(iso).toLocaleDateString(HOME.locale.en, { day: "numeric", month: "short", year: "numeric", timeZone: HOME.timeZone });
  const dayAr = (iso: string) => new Date(iso).toLocaleDateString(HOME.locale.ar, { day: "numeric", month: "long", year: "numeric", timeZone: HOME.timeZone });
  const pick = (t: DocType) => (set ? set.docs.map((id) => st.docs[id]).find((d) => d?.type === t) : docOf(st, s, t));
  const inv = pick("INV");
  const tr = TRANSPORT.map(pick).find(Boolean);
  const rows: TermRow[] = [];
  const lc = s.payment === "lc";
  const presented = set?.at;
  const when = (iso: string) => b(`Set made ${day(iso)}`, `أُعدّت المجموعة في ${dayAr(iso)}`);
  // everything the credit calls for (or a credit or a collection usually lists) is in the set
  if (set) {
    const gone = notIn(st, s, set.docs), n = bankCalls(st, s).length;
    rows.push({ label: b("Documents called for", "المستندات المطلوبة"), ok: !gone.length,
      detail: gone.length ? b(`Not in this set: ${gone.map((t) => DOC[t].name.en).join(", ")}`, `ليست في هذه المجموعة: ${gone.map((t) => DOC[t].name.ar).join("، ")}`)
        : k?.calls ? b(`All ${n} that ${k.ref} calls for`, `كل المستندات التي يطلبها ${k.ref} (${n})`) : b(`All ${n} usually called for`, `كل المستندات المطلوبة عادةً (${n})`), docs: [] });
  }
  // the amount: an invoice may not exceed the credit, and is made out in its currency (UCP 600 Art. 18 a)
  const ic = inv?.currency?.trim().toUpperCase() || s.currency;
  if (k?.amount !== undefined) rows.push(!inv
    ? { label: b("Amount", "المبلغ"), ok: null, detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] }
    : ic !== k.currency
      ? { label: b("Amount", "المبلغ"), ok: false, detail: b(`Invoice ${ic} ${fmt(inv.total ?? 0)}; the credit is in ${k.currency}, the currency an invoice under it is made out in`, `الفاتورة ${ic} ${fmt(inv.total ?? 0)}؛ الاعتماد بعملة ${k.currency}، وبها تُحرَّر الفاتورة بموجبه`), docs: [inv.id, k.doc] }
      : { label: b("Amount", "المبلغ"), ok: (inv.total ?? 0) <= k.amount + 0.005, detail: b(`Invoice ${ic} ${fmt(inv.total ?? 0)}; credit ${k.currency} ${fmt(k.amount)}`, `الفاتورة ${ic} ${fmt(inv.total ?? 0)}؛ الاعتماد ${k.currency} ${fmt(k.amount)}`), docs: [inv.id, k.doc] });
  if (lc && k?.latestShipment) rows.push(tr
    ? { label: b("Shipped in time", "الشحن في موعده"), ok: kwDay(tr.date) <= kwDay(k.latestShipment), detail: b(`${DOC[tr.type].short.en} dated ${day(tr.date)}; latest shipment ${day(k.latestShipment)}`, `${DOC[tr.type].short.ar} بتاريخ ${dayAr(tr.date)}؛ آخر موعد للشحن ${dayAr(k.latestShipment)}`), docs: [tr.id] }
    : { label: b("Shipped in time", "الشحن في موعده"), ok: null, detail: b(`Latest shipment ${day(k.latestShipment)}; waiting for the transport document`, `آخر موعد للشحن ${dayAr(k.latestShipment)}؛ بانتظار مستند النقل`), docs: [] });
  if (lc && k?.expiry) rows.push(presented
    ? { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: kwDay(presented) <= kwDay(k.expiry), detail: b(`${when(presented).en}; the credit expires ${day(k.expiry)}`, `${when(presented).ar}؛ ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] }
    : { label: b("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), ok: null, detail: b(`The credit expires ${day(k.expiry)}`, `ينتهي الاعتماد في ${dayAr(k.expiry)}`), docs: [] });
  // UCP 600 Art. 14 c: original transport documents are presented within 21 days of shipment, unless the credit sets another period
  if (lc && k && tr && presented) {
    const days = kwDays(presented, tr.date);
    rows.push({ label: b("Within 21 days of shipment", "خلال 21 يوماً من الشحن"), ok: days <= 21,
      detail: b(`${DOC[tr.type].short.en} dated ${day(tr.date)}; ${enDays(days)} later${days > 21 ? ", unless the credit allows longer" : ""}`, `${DOC[tr.type].short.ar} بتاريخ ${dayAr(tr.date)}؛ بعد ${arDaysOf(days)}${days > 21 ? "، ما لم يسمح الاعتماد بمدة أطول" : ""}`), docs: [tr.id] });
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
    detail: fails.length ? { en: fails.map((c) => c.detail.en).join("; "), ar: fails.map((c) => c.detail.ar).join("؛ ") } : pending ? b("Some checks wait for documents", "بعض الفحوصات بانتظار مستندات") : b("Weights, packages, codes and arithmetic agree", "الأوزان والطرود والرموز والحسابات متطابقة"),
    docs: [...new Set((fails.length ? fails : s.checks.filter((c) => c.key === "weights" || c.key === "math")).flatMap((c) => c.docs))] });
  return rows;
}

/** What a bank records on a set presented to it, by what the file is paid under (the decision is the bank's). */
export const BANK_ACT: Record<BankActKind, { name: Bi; lc?: Bi; cad?: Bi; da?: Bi }> = {
  complying: { name: b("Complying presentation, honoured", "تقديم مطابق، يُسدَّد") },
  discrepant: { name: b("Discrepant, refused", "غير مطابق، مرفوض") },
  presented: { name: b("Presented to the importer for payment", "قُدّمت إلى المستورد للسداد"), da: b("Presented to the importer for acceptance", "قُدّمت إلى المستورد للقبول") },
  released: { name: b("Documents released to the importer", "أُفرج عن المستندات للمستورد"), cad: b("Paid, documents released to the importer", "سُدّدت وأُفرج عن المستندات للمستورد") },
  accepted: { name: b("Draft accepted, documents released to the importer", "قُبلت الكمبيالة وأُفرج عن المستندات للمستورد") },
  unpaid: { name: b("Not paid by the importer", "لم يسدّد المستورد"), da: b("Draft not accepted by the importer", "لم يقبل المستورد الكمبيالة") },
};
export const actName = (s: Pick<Shipment, "payment" | "collection">, k: BankActKind): Bi => (s.payment === "cad" ? (s.collection === "da" ? BANK_ACT[k].da : undefined) ?? BANK_ACT[k].cad : BANK_ACT[k].lc) ?? BANK_ACT[k].name;

/**
 * What the bank a set was presented to may record next. A credit's documents are examined, then released to the
 * applicant (after a refusal, once the applicant waives the discrepancies, at the bank's discretion); a collection's
 * are presented to the drawee, then released against payment or recorded unpaid. Nothing follows a release, and
 * nothing is recorded on a set the seller replaced with a corrected one.
 */
export function nextActs(s: Pick<Shipment, "payment" | "collection">, set: Pick<BankSet, "id" | "shipment" | "to" | "acts" | "replacedBy" | "presentedAt">, all: Pick<BankSet, "id" | "shipment" | "to" | "presentedAt">[] = []): BankActKind[] {
  // a set a later one was presented in place of is closed (sets presented before `replacedBy` was kept, too)
  const later = all.some((x) => x.id !== set.id && x.shipment === set.shipment && x.to === set.to && (x.presentedAt ?? "") > (set.presentedAt ?? ""));
  if (!set.to || set.replacedBy || later) return [];
  const done = (set.acts ?? []).map((x) => x.kind);
  if (done.includes("released") || done.includes("accepted")) return [];
  if (s.payment === "lc") return done.length ? ["released"] : ["complying", "discrepant"];
  // against acceptance, the documents are released when the importer accepts the draft (paid at its maturity, outside Sila)
  if (s.payment === "cad") return !done.length ? ["presented"] : [s.collection === "da" ? "accepted" as const : "released" as const, ...(done.includes("unpaid") ? [] : ["unpaid" as const])];
  return [];
}
