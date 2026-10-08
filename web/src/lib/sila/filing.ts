import { fmtDate, fmtFils, fmtNum } from "../format";
import type { Bi, Lang } from "../i18n";
import { COUNTRY, MODE, POSTS } from "./catalog";
import { docOf, hash } from "./engine";
import { CUSTOMS, govNeeds } from "./gov";
import type { Doc, Org, Shipment, State } from "./types";
import { customsValue, type ValuePart } from "./value";

/** One value of the declaration, with the checked document it comes from. `id` marks real identifiers (set in mono). */
export type SheetRow = { k: string; v: string; from?: Doc; id?: boolean };

type Words = { L: (b: Bi) => string; tx: (en: string, ar: string) => string; lang: Lang };

/** The check report's number: the file and the last step of its history, so any later change gives a new number. */
export const reportIdOf = (s: Shipment) =>
  `SCR-${s.id.slice(3)}-${hash(s.id + (s.events[s.events.length - 1]?.hash ?? "")).slice(-6).toUpperCase()}`;

/** The declaration header, in the order the broker keys it into MicroClear, each value from a checked document. */
export function sheetRows(st: State, s: Shipment, broker: Org, { L, tx, lang }: Words): SheetRow[] {
  const imp = st.orgs[s.importer];
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL"), coo = docOf(st, s, "COO"), il = docOf(st, s, "IL");
  const tr = (["BL", "AWB", "CMR"] as const).map((t) => docOf(st, s, t)).find(Boolean);
  const dO = docOf(st, s, "DO"), pre = docOf(st, s, "PRE");
  const n = (x: number) => fmtNum(x, lang);
  // the value customs charges duty on: the invoice, with the freight and insurance its terms leave out (value.ts)
  const v = customsValue(st, s);
  const part = (p: ValuePart): SheetRow => p.state === "in" ? { k: "", v: `${p.currency} ${n(p.amount ?? 0)}`, from: p.doc }
    : { k: "", v: p.state === "included" ? tx(`In the ${v.rule} price`, `ضمن سعر ${v.rule}`) : p.state === "owed" ? tx("Waiting for the freight invoice", "بانتظار فاتورة الشحن")
      : p.doc ? tx("Not stated on the insurance document", "غير مذكور في مستند التأمين") : tx("None on the file", "لا يوجد في الملف"), from: p.doc };
  return [
    { k: tx("Declaration type", "نوع البيان"), v: tx("Import for home use", "استيراد للاستهلاك المحلي") },
    { k: tx("Customs post", "المركز الجمركي"), v: L(POSTS[s.post].name) },
    { k: tx("Importer", "المستورد"), v: L(imp.name) },
    { k: tx("Commercial registration", "السجل التجاري"), v: imp.ids.cr ?? "—", id: true },
    { k: tx("Import licence", "رخصة الاستيراد"), v: il?.number ?? imp.ids.importLicence ?? "—", from: il, id: true },
    { k: tx("Customs broker", "المخلّص الجمركي"), v: L(broker.name) },
    { k: tx("Broker licence", "رخصة المخلّص"), v: broker.ids.brokerLicence ?? "—", id: true },
    { k: `${tx("Transport document", "مستند النقل")} (${L(MODE[s.mode])})`, v: tr?.number ?? "—", from: tr, id: true },
    s.mode === "land"
      ? { k: tx("Pre-clearance reference", "مرجع التخليص المسبق"), v: pre?.number ?? "—", from: pre, id: true }
      : { k: tx("Delivery order", "إذن التسليم"), v: dO?.number ?? "—", from: dO, id: true },
    ...(s.mode === "air" ? [] : [{ k: s.mode === "land" ? tx("Truck plate", "لوحة الشاحنة") : tx("Containers", "الحاويات"), v: (s.mode === "land" ? tr?.plate : tr?.container) ?? "—", from: tr, id: true }]),
    { k: tx("Country of origin", "بلد المنشأ"), v: L(COUNTRY[s.origin.country] ?? { en: s.origin.country, ar: s.origin.country }), from: coo },
    { k: tx("Invoice number", "رقم الفاتورة"), v: inv?.number ?? "—", from: inv, id: true },
    { k: tx("Invoice date", "تاريخ الفاتورة"), v: inv ? fmtDate(inv.date, lang) : "—", from: inv },
    { k: tx("Terms · currency", "الشروط · العملة"), v: inv ? `${inv.incoterm} · ${inv.currency}` : "—", from: inv },
    { k: tx("Invoice value", "قيمة الفاتورة"), v: v.invoice ? `${v.invoice.currency} ${n(v.invoice.amount)}` : "—", from: inv },
    { ...part(v.freight), k: tx("Freight", "أجور الشحن") },
    { ...part(v.insurance), k: tx("Insurance", "التأمين") },
    { k: tx("Customs value (CIF), approximate", "القيمة الجمركية (CIF)، تقريبية"), v: v.invoice && v.rated ? `${fmtFils(v.kwd, lang)}${v.complete ? "" : tx(" without the freight", " دون أجور الشحن")}` : "—" },
    { k: tx("Packages · gross · net", "الطرود · القائم · الصافي"), v: pl ? `${n(pl.packages ?? 0)} · ${n(pl.grossKg ?? 0)} kg · ${n(pl.netKg ?? 0)} kg` : "—", from: pl },
    // in the declaration's remarks: any officer gets from the declaration back to the file and its checked documents
    { k: tx("Sila reference (remarks)", "مرجع صلة (الملاحظات)"), v: s.id, id: true },
  ];
}

/** The cross-checks the filing package reports: those that read only documents customs uses (not the credit's terms). */
export const filingChecks = (st: State, s: Shipment) => s.checks.filter((c) => c.docs.every((id) => govNeeds(st, s, CUSTOMS, id)));

/**
 * The signed documents attached to the declaration, in checklist order: the ones customs uses (gov.ts), never the
 * credit, the bank's papers or the agent's charges; a certificate sent again in answer to a question in place of the one
 * it replaces.
 */
export function filingDocs(st: State, s: Shipment): Doc[] {
  const seen = new Set<string>();
  const out: Doc[] = [];
  for (const i of s.checklist) {
    const d = i.doc ? st.docs[i.doc] : undefined;
    if (!d || seen.has(d.id) || d.type === "DECL" || d.type === "CHECKREP" || !govNeeds(st, s, CUSTOMS, d.id)) continue;
    const newest = !i.question ? docOf(st, s, d.type) : undefined;
    if (newest && newest.id !== d.id && s.checklist.some((x) => x.question && x.doc === newest.id)) continue;
    seen.add(d.id);
    out.push(d);
  }
  // and what the declared value rests on beyond the checklist: the freight invoice, the insurance certificate (value.ts)
  const v = customsValue(st, s);
  for (const d of [v.freight.doc, v.insurance.doc]) if (d && !seen.has(d.id) && govNeeds(st, s, CUSTOMS, d.id)) { seen.add(d.id); out.push(d); }
  return out;
}
