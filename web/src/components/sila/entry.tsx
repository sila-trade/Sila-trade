"use client";
import { PERIODS } from "@/lib/sila/periods";
import { createContext, useContext, useState } from "react";
import { CircleCheck, CircleDashed, Plus, Trash2 } from "lucide-react";
import { homeAt, kwDay } from "@/lib/format";
import type { Entered } from "@/lib/sila/actions";
import { APPROVED_BODIES } from "@/lib/sila/agency";
import { BANK_TYPES, financedBy } from "@/lib/sila/bank";
import { CARRIAGE_TYPES, countriesBy, COUNTRY, DOC, DOC_GROUPS, GCC, INCOTERMS, incotermOf, onList, originGroup, PACKAGE_KINDS, POSTS, TRANSPORT_ITEMS, VEHICLES } from "@/lib/sila/catalog";
import { asksBank, creditCallsFor, detailedInvoice, isAsk, packingKept, statesOrigin } from "@/lib/sila/engine";
import { clock } from "@/lib/sila/env";
import { validIban } from "@/lib/sila/parties";
import { currencies, lineName, lineOf, tariffReady } from "@/lib/sila/tariff";
import { lowerFirst, type Bi } from "@/lib/i18n";
import { overLimit } from "@/lib/sila/limits";
import { ENTERED_MAX, LINE_MAX, type Doc, type DocType, type Line, type Mode, type Payment, type Shipment, type State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label } from "../ui";
import { useTx } from "./bits";
import { PortPicker } from "./place-picker";
import { HOME } from "@/lib/sila/home";
import { TermHelp } from "./explain";
import { isFoodBy } from "@/lib/sila/law";

// Live mode: the sender states what the document says (docs/adr/0007). Each document's form starts empty: nothing is
// taken from the file or from another document, so a check comparing two documents never compares one with a copy of
// the other. Sila's reader fills the form from the document's own file when the sender asks (Autofill), and the sender
// confirms every field.

const { commercial: COMMERCIAL, packing: PACKING, sea: SEA, air: AIR, road: ROAD, certificate: CERTIFICATE, paper: PAPER, coversGoods: COVERS_GOODS, charges: CHARGES } = DOC_GROUPS as Record<string, DocType[]>;
const TRANSPORT = [...SEA, ...AIR, ...ROAD];

type Kind = "invoice" | "packing" | "origin";
const kindOf = (t: DocType): Kind | undefined => (COMMERCIAL.includes(t) || t === "EXPORTDECL" ? "invoice" : PACKING.includes(t) ? "packing" : t === "COO" ? "origin" : undefined);
/** A proforma's line asks what the offer is: the goods, how many, at what price; their code and origin are the commercial invoice's. */
const bareLine = (type: DocType) => type === "PROFORMA";
const blank = (origin: string): Line => ({ desc: { en: "", ar: "" }, hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin });
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The form's starting point: empty, but for who the uploader is where the document names them (its own company on its
 * papers, the bank issuing a credit; by air, Kuwait's one airport). The file's goods, parties, ports and dates, and other
 * documents' figures, stay out: the sender types or confirms what this document says.
 */
/**
 * A list typed as one line, its entries split at commas or semicolons (the models a type approval lists, the batches a
 * certificate names): what is typed stays as typed, a trailing comma included, so a second entry can follow; a list set
 * from outside (the reader's) replaces it.
 */
function ListInput({ id, value, onChange, placeholder, className }: { id: string; value?: string[]; onChange: (v: string[]) => void; placeholder?: string; className?: string }) {
  const parse = (t: string) => t.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);
  const key = (value ?? []).join("\u0000");
  const [text, setText] = useState((value ?? []).join(", "));
  const [seen, setSeen] = useState(key);
  if (key !== seen) { setSeen(key); if (key !== parse(text).join("\u0000")) setText((value ?? []).join(", ")); }
  return <input id={id} value={text} onChange={(e) => { setText(e.target.value); onChange(parse(e.target.value)); }} placeholder={placeholder} className={className} />;
}

export function startEntry(type: DocType, s: Shipment, st: Pick<State, "docs" | "orgs">, org?: string, rule?: string): Entered {
  const e: Entered = { number: "" };
  const k = kindOf(type);
  if (k) Object.assign(e, { lines: [blank("")] });
  if (k === "invoice") Object.assign(e, { currency: "", incoterm: "" });
  // a proforma asks only what is done on it before shipment (asksBank): the rest is the commercial invoice's, and the
  // payment terms are the sale's own, as the document words them (the owner, 31 October and 1 November)
  // the importer's transfer: how much, in which currency, to which account (checked against the proforma)
  if (type === "SETTLE") Object.assign(e, { currency: "", payAccount: "" });
  // a certificate of analysis names the batches it reports on
  if (type === "COA") Object.assign(e, { covers: { batches: [] } });
  // a delivery order states the carrier's free time: the declaration's documents are due by its last day
  if (type === "DO") Object.assign(e, { freeUntil: "", issuingBody: "" });
  if (k === "packing") Object.assign(e, { marks: "" });
  // a certificate of origin in the form the file asks for it (the GCC's, the Arab one), which its sender can change
  if (k === "origin") Object.assign(e, { issuedIn: "", issuingBody: "", ...(rule === "O-COO-GCC" ? { form: "gcc" } : rule === "O-COO-ARAB" ? { form: "arab" } : {}) });
  // the declaration at the goods' first GCC point of entry: where, which office, and whether it shows the duty paid there
  if (type === "ENTRYDECL") Object.assign(e, { issuedIn: "", issuingBody: "", dutyPaid: true });
  // (by air the destination is Kuwait's one airport, whatever the waybill's sender would pick: it is filled in)
  const airport = AIR.includes(type) ? Object.values(POSTS).filter((p) => p.mode === "air") : [];
  if (TRANSPORT.includes(type)) Object.assign(e, {
    container: "", pol: "", pod: "", ...(airport.length === 1 ? { pod: airport[0].name.en, podCode: airport[0].locode } : {}),
    ...(SEA.includes(type) ? { vessel: "", voyage: "" } : {}), ...(AIR.includes(type) ? { flight: "" } : {}), ...(ROAD.includes(type) ? { plate: "" } : {}),
  });
  if (CERTIFICATE.includes(type)) Object.assign(e, { issuingBody: "", validUntil: "" });
  // the freight and the insurance premium, in the currency their own invoice or policy states
  if (CHARGES.includes(type)) Object.assign(e, { issuingBody: "", currency: "" });
  if (COVERS_GOODS.includes(type)) Object.assign(e, { covers: {} });
  if (type === "HEALTH") Object.assign(e, { verifyRef: "", produced: "" });
  if (type === "GTEC") Object.assign(e, { verifyRef: "", covers: { models: [] } });
  // a type approval covers every unit of the types it names (CITRA Decision 153/2021, Art. 11)
  if (type === "TYPE") Object.assign(e, { covers: { models: [] } });
  if (type === "KTIR") Object.assign(e, { body: "", inspectedAt: "", ter: { number: "", tested: "" }, covers: { models: [] } });
  // a declaration of conformity: what it rests on (CITRA Decision 153/2021, Arts. 6–7), the report or certificate behind it
  if (type === "DOCONF") Object.assign(e, { body: "", ter: { number: "", tested: "" }, covers: { models: [] } });
  if (PAPER.includes(type) && org) Object.assign(e, { holder: org, issuingBody: "", validUntil: "" });
  // a letter of credit states its own terms, its issuing bank among them
  if (type === "LC") Object.assign(e, { issuingBody: "", currency: "", latestShipment: "", validUntil: "", availableWith: "", calls: [] });
  // the bank's advice states what it asks and by when
  if (type === "BANKADV") Object.assign(e, { currency: "", validUntil: "" });
  return e;
}

/** A correction starts from the version it replaces, as its sender stated it: they change what was wrong, not all of it. */
export function fromPrevious(e: Entered, prev: Doc): Entered {
  const out: Record<string, unknown> = { ...e };
  const was = prev as unknown as Record<string, unknown>;
  // what the form adds up from the goods lines (an invoice's total, a packing list's weights) is added up again from the
  // corrected lines, never carried over from the version it replaces
  const summed = kindOf(prev.type) === "invoice" || kindOf(prev.type) === "packing" ? ["total", "packages", "grossKg", "netKg"] : [];
  for (const k of ["number", "currency", "incoterm", "total", "packages", "grossKg", "netKg", "vessel", "voyage", "flight", "plate", "container", "issuedIn", "entitlement", "form", "lines",
    "consignee", "covers", "legalised", "holder", "producer", "producerName", "verifyRef", "body", "gcc", "calls", "polCode", "podCode", "creditRef", "premium", "cover", "availableWith", "rules", "presentationDays", "tolerance", "partials", "consigneeAsked", "charterParty", "marks", "payBank", "payBic", "payAccount"]) {
    if (summed.includes(k)) continue;
    const v = was[k];
    if (v !== undefined && v !== null && v !== "" && !(k === "lines" && !(v as unknown[]).length)) out[k] = JSON.parse(JSON.stringify(v));
  }
  for (const k of ["date", "validUntil", "produced", "inspectedAt", "latestShipment", "creditBy", "freeUntil"]) if (typeof was[k] === "string" && was[k]) out[k] = kwDay(was[k] as string);
  if (prev.ter) out.ter = { number: prev.ter.number, tested: kwDay(prev.ter.tested) };
  for (const k of ["issuingBody", "pol", "pod"] as const) if (prev[k]?.en) out[k] = prev[k]!.en;
  // a new version of a credit says whether it amends it (the bank's amendment number) or corrects the upload
  if (prev.type === "LC") out.amendment = "";
  return out as Entered;
}

/** What has to be there before the sender can sign: the number, and for goods documents, goods lines that hold up. */
/** The fields as the form names them, for one longer than Sila takes (ENTERED_MAX, LINE_MAX). */
const FIELD_NAMES: Record<keyof typeof ENTERED_MAX | keyof typeof LINE_MAX, [string, string]> = {
  number: ["The number", "الرقم"], incoterm: ["The Incoterm", "شرط التسليم"], vessel: ["The vessel", "السفينة"], voyage: ["The voyage", "الرحلة البحرية"],
  flight: ["The flight", "الرحلة الجوية"], plate: ["The plate", "رقم اللوحة"], container: ["The containers", "الحاويات"], issuingBody: ["The issuing body", "الجهة المصدرة"],
  entitlement: ["The entitlement number", "رقم الاستحقاق"], producerName: ["The producer", "المنتج"], verifyRef: ["The verification code", "رمز التحقق"], body: ["The body", "الجهة"],
  gcc: ["The GCC certificate", "الشهادة الخليجية"], pol: ["The place of loading", "مكان الشحن"], pod: ["The place of discharge", "مكان التفريغ"], creditRef: ["The credit's reference", "مرجع الاعتماد"],
  buyerName: ["The buyer", "المشتري"], availableWith: ["Available with", "متاح لدى"], rules: ["The rules", "القواعد"], amendment: ["The amendment", "التعديل"],
  marks: ["The shipping marks", "علامات الشحن"], payBank: ["The bank", "البنك"], payAccount: ["The account", "الحساب"],
  desc: ["The description", "الوصف"], unit: ["The unit", "الوحدة"], batch: ["The batch", "التشغيلة"], model: ["The model", "الطراز"],
};
/** The first field longer than Sila takes, with its line where it is a line's. */
function tooLong(e: Entered): { key: keyof typeof FIELD_NAMES; max: number; line?: number } | undefined {
  for (const [k, max] of Object.entries(ENTERED_MAX) as [keyof typeof ENTERED_MAX, number][]) {
    const v = (e as Record<string, unknown>)[k];
    if (typeof v === "string" && v.length > max) return { key: k, max };
  }
  for (const [i, l] of (e.lines ?? []).entries()) for (const [k, max] of Object.entries(LINE_MAX) as [keyof typeof LINE_MAX, number][]) {
    const v = k === "desc" ? l.desc.en : (l as Record<string, unknown>)[k];
    if (typeof v === "string" && v.length > max) return { key: k, max, line: i };
  }
}

export function entryProblem(type: DocType, e: Entered, tx: (en: string, ar: string) => string, codes: string[] = [], seller = false, payment?: Payment): string | null {
  // as the server holds them: a field that ran on (a reading of a whole routing as its flight) is shortened before signing
  const long = tooLong(e);
  if (long) {
    const [en, ar] = FIELD_NAMES[long.key];
    return tx(`${long.line !== undefined ? `Line ${long.line + 1}: ` : ""}${long.line !== undefined ? lowerFirst(en) : en} is longer than Sila takes (${long.max} characters): shorten it.`,
      `${long.line !== undefined ? `البند ${long.line + 1}: ` : ""}النص في حقل «${ar}» أطول مما تقبله صلة (${long.max} حرفاً): اختصروه.`);
  }
  const over = overLimit(e, tx);
  if (over) return over;
  if (!e.number?.trim()) return tx("Enter the number on the document.", "أدخلوا الرقم الوارد في المستند.");
  // as the server holds it: a document isn't dated after today (a day's grace for an issuer ahead of Kuwait)
  if (e.date && e.date.slice(0, 10) > kwDay(new Date(clock() + 864e5).toISOString())) return tx("The date on the document is after today: check it.", "تاريخ المستند بعد اليوم: راجعوه.");
  const k = kindOf(type);
  if (k) {
    const lines = e.lines ?? [];
    if (!lines.length) return tx("Add the goods lines the document lists.", "أضيفوا بنود البضاعة الواردة في المستند.");
    // a line of the file's goods has the file's code (picked from Kuwait's tariff): one is checked only where the
    // document gives it, and asked only for a line the file doesn't have
    const bad = lines.findIndex((l, i) => !l.desc.en.trim() || (!bareLine(type) && badCode(k, l.hs, codes[i])));
    if (bad >= 0) return bareLine(type) ? tx(`Line ${bad + 1}: a description.`, `البند ${bad + 1}: وصف.`) : codes[bad] || k === "packing"
      ? tx(`Line ${bad + 1}: a description, and the HS code (6 to 12 digits) where the document gives one.`, `البند ${bad + 1}: وصف، ورمز النظام المنسق (من 6 إلى 12 رقماً) إن ذكره المستند.`)
      : tx(`Line ${bad + 1}: a description and an HS code of 6 to 12 digits.`, `البند ${bad + 1}: وصف ورمز نظام منسق من 6 إلى 12 رقماً.`);
    // a certificate of origin states where each line's goods come from; the commercial invoice does unless a certificate
    // of origin states it (Customs Instruction 43/2024: one is then asked of its sender, engine.ts reorigin); a proforma
    // isn't asked it
    const noOrigin = k === "packing" || type === "INV" || bareLine(type) ? -1 : lines.findIndex((l) => !l.origin);
    if (noOrigin >= 0) return tx(`Line ${noOrigin + 1}: pick the country of origin.`, `البند ${noOrigin + 1}: اختاروا بلد المنشأ.`);
    if (k === "invoice" && !e.currency) return tx("Pick the currency the document is in.", "اختاروا عملة المستند.");
    if (k === "invoice" && lines.some((l) => !(l.qty > 0) || !(l.value > 0))) return tx("Each line needs its quantity and value.", "يحتاج كل بند إلى الكمية والقيمة.");
    // (a weight certificate weighs goods in bulk, which come in no packages: its weight, net as a draft survey gives it or gross)
    if (type === "WEIGHT" && lines.some((l) => !(l.grossKg > 0) && !(l.netKg > 0))) return tx("Each line needs its weight.", "يحتاج كل بند إلى وزنه.");
    if (k === "packing" && type !== "WEIGHT" && lines.some((l) => !(l.packages > 0) || !(l.grossKg > 0))) return tx("Each line needs its packages and gross weight.", "يحتاج كل بند إلى عدد الطرود والوزن القائم.");
  }
  if (e.incoterm?.trim() && !incotermOf(e.incoterm).rule) return tx("Pick the Incoterm the document names.", "اختاروا شرط التسليم الوارد في المستند.");
  if (TRANSPORT.includes(type) && e.consignee === undefined) return tx("Pick the consignee the document names.", "اختاروا المرسل إليه المذكور في المستند.");
  if (TRANSPORT.includes(type) && e.pol?.trim() && !e.polCode) return tx("Pick the place it was loaded at from the list.", "اختاروا مكان الشحن من القائمة.");
  if ((type === "INSCERT" || type === "INSPOL") && ((e.pol?.trim() && !e.polCode) || (e.pod?.trim() && !e.podCode))) return tx("Pick the places of the voyage from the list.", "اختاروا أماكن الرحلة من القائمة.");
  // the seller's bank, where money moves on the document (asksBank)
  if (asksBank(type, payment) && (!e.payBank?.trim() || !e.payBic?.trim() || !e.payAccount?.trim())) return type === "INV"
    ? seller ? tx("Enter your bank, its SWIFT code and your account, as your invoice states them.", "أدخلوا بنككم ورمز السويفت وحسابكم كما تذكرها فاتورتكم.")
      : tx("Enter the seller's bank, its SWIFT code and the account, as the invoice states them.", "أدخلوا بنك البائع ورمز السويفت والحساب كما تذكرها الفاتورة.")
    : seller ? tx("Enter your bank, its SWIFT code and your account, as your proforma states them.", "أدخلوا بنككم ورمز السويفت وحسابكم كما تذكرها فاتورتكم المبدئية.")
      : tx("Enter the seller's bank, its SWIFT code and the account, as the proforma states them.", "أدخلوا بنك البائع ورمز السويفت والحساب كما تذكرها الفاتورة المبدئية.");
  // an IBAN carries its own check digits: one that fails them has a mistyped character
  if (e.payAccount?.trim() && /^[A-Z]{2}\d{2}/i.test(e.payAccount.trim()) && !validIban(e.payAccount)) return tx("The IBAN's check digits don't match: check each character.", "رقما التحقق في الآيبان لا يطابقان: راجعوا كل حرف ورقم.");
  if (e.payBic?.trim() && !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(e.payBic.trim().toUpperCase())) return tx("A SWIFT code is 8 or 11 letters and digits: bank, country, place, and an optional branch.", "رمز السويفت من 8 أو 11 حرفاً ورقماً: البنك والبلد والمكان وفرع اختياري.");
  if (type === "KTIR" && !e.body?.trim()) return tx("Name the inspection body.", "اذكروا جهة الفحص.");
  // KUCAS: the inspection rests on a technical evaluation of the product, or on a GCC conformity certificate instead
  if (type === "KTIR" && !e.ter?.number?.trim() && !e.gcc?.trim()) return tx("Enter the technical evaluation report it rests on, or the GCC conformity certificate.", "أدخلوا تقرير التقييم الفني الذي يستند إليه، أو شهادة المطابقة الخليجية.");
  if (type === "KTIR" && e.ter?.number?.trim() && !e.ter.tested) return tx("Enter the date the technical evaluation was tested.", "أدخلوا تاريخ اختبار التقييم الفني.");
  if (type === "DOCONF" && !e.basis) return tx("Pick what the declaration rests on.", "اختاروا ما يستند إليه الإعلان.");
  if (type === "DOCONF" && e.basis !== "ce" && !e.body?.trim()) return e.basis === "lab" ? tx("Name the laboratory that tested the equipment.", "اذكروا المختبر الذي فحص الجهاز.") : tx("Name the certification body.", "اذكروا جهة الاعتماد.");
  if (type === "DOCONF" && e.basis !== "ce" && !e.ter?.number?.trim()) return e.basis === "lab" ? tx("Enter the test report's number.", "أدخلوا رقم تقرير الفحص.") : tx("Enter the certificate's number.", "أدخلوا رقم الشهادة.");
  if (type === "DOCONF" && e.ter?.number?.trim() && !e.ter.tested) return e.basis === "mra" ? tx("Enter the date the certificate was issued.", "أدخلوا تاريخ إصدار الشهادة.") : tx("Enter the date of the test report.", "أدخلوا تاريخ تقرير الفحص.");
  if (type === "LC" && (!e.currency || !(Number(e.total) > 0))) return tx("Enter the credit's currency and amount.", "أدخلوا عملة الاعتماد ومبلغه.");
  if (type === "FREIGHT" && (!e.currency || !(Number(e.total) > 0))) return tx("Enter the freight's currency and amount.", "أدخلوا عملة أجور الشحن ومبلغها.");
  if (type === "BANKADV" && (!e.currency || !(Number(e.total) > 0))) return tx("Enter the amount the request asks, and its currency.", "أدخلوا المبلغ المطلوب في الطلب وعملته.");
  if ((type === "INSCERT" || type === "INSPOL") && (e.total !== undefined || e.premium !== undefined) && !e.currency) return tx("Enter the currency of the amounts.", "أدخلوا عملة المبالغ.");
  if ((type === "INSCERT" || type === "INSPOL") && e.premium !== undefined && !(Number(e.premium) >= 0)) return tx("Enter the premium's amount.", "أدخلوا مبلغ قسط التأمين.");
  if (type === "LC" && !e.validUntil) return tx("Enter the credit's expiry date.", "أدخلوا تاريخ انتهاء الاعتماد.");
  if (type === "LC" && e.latestShipment && e.latestShipment > e.validUntil!) return tx("The latest shipment date is after the expiry.", "آخر موعد للشحن بعد تاريخ الانتهاء.");
  if (type === "LC" && e.cover !== undefined && !(Number(e.cover) >= 100 && Number(e.cover) <= 200)) return tx("The insurance cover is a percentage from 100 to 200.", "تغطية التأمين نسبة من 100 إلى 200.");
  if (type === "LC" && !e.calls?.length) return tx("Tick the documents the credit calls for.", "حدّدوا المستندات التي يطلبها الاعتماد.");
  return null;
}
/** A goods line's code is wrong when given and not 6 to 12 digits, or missing where neither the file nor a packing list has one. */
const badCode = (k: Kind, hs: string, file?: string) => (hs ? !/^\d{6,12}$/.test(hs) : k !== "packing" && !file);
/** The codes of the file's goods, line by line: a document's line at the same place is that line. */
export const fileCodes = (s?: Pick<Shipment, "lines">) => s?.lines.map((l) => l.hs) ?? [];

/** The fields the sender still has to fill before signing, as `entryProblem` asks them (a goods line's as
 * `lines.<i>.<field>`): marked red on the form until they're filled. */
export function entryMissing(type: DocType, e: Entered, codes: string[] = [], payment?: Payment): string[] {
  const out: string[] = [];
  if (!e.number?.trim()) out.push("number");
  const k = kindOf(type);
  if (k) (e.lines ?? []).forEach((l, i) => {
    if (!l.desc.en.trim()) out.push(`lines.${i}.desc`);
    if (!bareLine(type) && badCode(k, l.hs, codes[i])) out.push(`lines.${i}.hs`);
    if (k !== "packing" && type !== "INV" && !bareLine(type) && !l.origin) out.push(`lines.${i}.origin`);
    if (k === "invoice") { if (!(l.qty > 0)) out.push(`lines.${i}.qty`); if (!(l.value > 0)) out.push(`lines.${i}.value`); }
    if (type === "WEIGHT") { if (!(l.grossKg > 0) && !(l.netKg > 0)) out.push(`lines.${i}.netKg`); }
    else if (k === "packing") { if (!(l.packages > 0)) out.push(`lines.${i}.packages`); if (!(l.grossKg > 0)) out.push(`lines.${i}.grossKg`); }
  });
  if ((k === "invoice" || type === "LC" || type === "FREIGHT" || type === "BANKADV") && !e.currency) out.push("currency");
  if ((type === "LC" || type === "FREIGHT" || type === "BANKADV") && !(Number(e.total) > 0)) out.push("total");
  if (type === "LC" && !e.validUntil) out.push("validUntil");
  if (TRANSPORT.includes(type) && e.consignee === undefined) out.push("consignee");
  // a type approval lists the models it approves: the goods' models are checked against them (5j)
  if (type === "TYPE" && !e.covers?.models?.length) out.push("covers.models");
  if (type === "KTIR" && !e.body?.trim()) out.push("body");
  if (type === "KTIR" && e.ter?.number?.trim() && !e.ter.tested) out.push("ter.tested");
  if (type === "DOCONF") {
    if (!e.basis) out.push("basis");
    if (e.basis && e.basis !== "ce") { if (!e.body?.trim()) out.push("body"); if (!e.ter?.number?.trim()) out.push("ter.number"); }
    if (e.ter?.number?.trim() && !e.ter.tested) out.push("ter.tested");
  }
  if (asksBank(type, payment)) for (const f of ["payBank", "payBic", "payAccount"] as const) if (!e[f]?.trim()) out.push(f);
  return out;
}

/** The stated fields as the server takes them: dates in full, empty fields left out, lines with their sums; and only what
 * the form asks of the document (`type`, on a file paid by `payment`), never a reading it has no field for. */
export function entryOut(e: Entered, type?: DocType, payment?: Payment): Entered {
  // (the transfer confirmation names the account the money went to, which Sila holds against the proforma's: its own
  // field, kept)
  if (type && !asksBank(type, payment)) e = { ...e, payBank: undefined, payBic: undefined, ...(type === "SETTLE" ? {} : { payAccount: undefined }) };
  if (type === "PROFORMA") e = { ...e, validUntil: undefined, creditBy: undefined, lines: e.lines?.map((l) => ({ ...l, hs: "", origin: "", packages: 0, netKg: 0, grossKg: 0 })) };
  const out: Entered = {};
  const iso = (v: string) => homeAt(v.slice(0, 10), "09:00");
  for (const [k, v] of Object.entries(e)) {
    if (v === undefined || v === "" || (typeof v === "number" && Number.isNaN(v))) continue;
    if (k === "date" || k === "validUntil" || k === "produced" || k === "inspectedAt" || k === "latestShipment" || k === "creditBy" || k === "freeUntil") (out as Record<string, unknown>)[k] = iso(String(v));
    else if (k === "calls") { if ((v as string[]).length) out.calls = v as Entered["calls"]; }
    else if (k === "lines") out.lines = (v as Line[]).map((l) => ({
      ...l, desc: { en: l.desc.en.trim(), ar: l.desc.ar.trim() || l.desc.en.trim() }, hs: l.hs.replace(/\D/g, ""),
      ...(l.produced ? { produced: iso(l.produced) } : {}), ...(l.expires ? { expires: iso(l.expires) } : {}),
      ...(l.batch ? {} : { batch: undefined }), ...(l.model ? {} : { model: undefined }), ...(l.kind ? {} : { kind: undefined }), ...(l.year ? {} : { year: undefined }),
    }));
    else if (k === "ter") { const t = v as { number: string; tested: string }; if (t.number?.trim() && t.tested) out.ter = { number: t.number.trim(), tested: iso(t.tested) }; }
    else if (k === "covers") {
      const c = v as NonNullable<Entered["covers"]>;
      const covers = Object.fromEntries(Object.entries(c).filter(([, x]) => x !== undefined && !(typeof x === "number" && Number.isNaN(x)) && !(Array.isArray(x) && !x.length)));
      if (Object.keys(covers).length) out.covers = covers;
    }
    else (out as Record<string, unknown>)[k] = v;
  }
  return JSON.parse(JSON.stringify(out));
}

/** The fields Sila's reader read with low confidence: marked for the sender to check against the document. */
const Doubt = createContext<string[]>([]);
const doubtful = "border-warn ring-2 ring-warn/20";
/** The fields Autofill filled from the document and the sender hasn't changed: tinted until they do. */
const Filled = createContext<string[]>([]);
const autofilled = "bg-info-soft! border-info/40";
/** The fields still to fill before the sender can sign: red, with a word under each, until they're filled. */
const Missing = createContext<string[]>([]);
export const required = "border-bad! ring-2 ring-bad/15";
/** The fields the law asks of this document on this file (agency.ts `lawRequires`), each with why: starred, and the
 * reason said under it while it's empty. */
export type LawField = { key: string; why: Bi };
const Law = createContext<LawField[]>([]);
/** The law's fields the sender hasn't filled yet. */
export const lawMissing = (e: Entered, law: LawField[]) => law.filter(({ key }) => {
  const v = key.split(".").reduce<unknown>((o, p) => (o as Record<string, unknown> | undefined)?.[p], e);
  return v === undefined || v === null || String(v).trim() === "";
}).map((f) => f.key);
export function RequiredNote({ why }: { why?: Bi }) {
  const tx = useTx();
  return <p className="mt-1 text-[12px] text-bad">{why ? tx(why.en, why.ar) : tx("Required", "مطلوب")}</p>;
}
function Check({ k }: { k: string }) {
  const tx = useTx(), missing = useContext(Missing), doubt = useContext(Doubt), law = useContext(Law);
  if (missing.includes(k)) return <RequiredNote why={law.find((f) => f.key === k)?.why} />;
  // (each mark names its field: the form keeps a value read with low confidence only where its mark shows, autofill.tsx)
  return doubt.includes(k) ? <p data-doubt={k} className="mt-1 text-[12px] text-warn">{tx("Read with low confidence: check it against the document.", "قُرئ بثقة منخفضة: راجعوه مقابل المستند.")}</p> : null;
}

export function EntryFields({ type, value, onChange, s, st, doubt = [], filled = [], law = [], by }: { type: DocType; value: Entered; onChange: (e: Entered) => void; s?: Shipment; st: Pick<State, "orgs" | "docs">; doubt?: string[]; filled?: string[]; law?: LawField[]; by?: string }) {
  return <Doubt.Provider value={doubt}><Filled.Provider value={filled}><Law.Provider value={law}><Missing.Provider value={[...entryMissing(type, value, fileCodes(s), s?.payment), ...lawMissing(value, law)]}>
    <Fields type={type} value={value} onChange={onChange} s={s} st={st} doubt={doubt} filled={filled} by={by} />
  </Missing.Provider></Law.Provider></Filled.Provider></Doubt.Provider>;
}

/** A form without the fields named (`lines.<i>.<field>` and `covers.<field>` too): what the reader read there is dropped. */
export function withoutFields(e: Entered, keys: string[]): Entered {
  const out = JSON.parse(JSON.stringify(e)) as Record<string, unknown> & Entered;
  for (const k of keys) {
    const [a, b, c] = k.split(".");
    if (a === "lines" && c && out.lines?.[Number(b)]) delete (out.lines[Number(b)] as Record<string, unknown>)[c];
    else if (a === "covers" && b && out.covers) delete (out.covers as Record<string, unknown>)[b];
    else if (!b) delete out[a];
  }
  return out;
}

/** The fields that differ between two versions of a form (a goods line's as `lines.<i>.<field>`): what the sender changed. */
export function changedFields(a: Entered, b: Entered): string[] {
  const out: string[] = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === "lines") {
      const la = a.lines ?? [], lb = b.lines ?? [];
      for (let i = 0; i < Math.max(la.length, lb.length); i++) for (const f of new Set([...Object.keys(la[i] ?? {}), ...Object.keys(lb[i] ?? {})]))
        if (JSON.stringify((la[i] as Record<string, unknown> | undefined)?.[f]) !== JSON.stringify((lb[i] as Record<string, unknown> | undefined)?.[f])) out.push(`lines.${i}.${f}`);
    } else if (JSON.stringify((a as Record<string, unknown>)[k]) !== JSON.stringify((b as Record<string, unknown>)[k])) out.push(k);
  }
  return out;
}

function Fields({ type, value, onChange, s, st, doubt, filled, by }: { type: DocType; value: Entered; onChange: (e: Entered) => void; s?: Shipment; st: Pick<State, "orgs" | "docs">; doubt: string[]; filled: string[]; by?: string }) {
  const tx = useTx();
  const missing = useContext(Missing), law = useContext(Law);
  const d = (k: string) => (missing.includes(k) ? required : doubt.includes(k) ? doubtful : filled.includes(k) && autofilled);
  const set = (p: Partial<Entered>) => onChange({ ...value, ...p });
  // how a transport document carries the goods: the file's mode, else the document's own kind
  const carriedBy: Mode = s?.mode ?? (SEA.includes(type) ? "sea" : AIR.includes(type) ? "air" : "land");
  const text = (k: keyof Entered, lab: string, opts: { ltr?: boolean; required?: boolean; placeholder?: string } = {}) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}{(opts.required || law.some((f) => f.key === k)) && <span className="text-bad"> *</span>}</label>
      <input id={`e-${k}`} value={String(value[k] ?? "")} onChange={(e) => set({ [k]: e.target.value } as Partial<Entered>)} placeholder={opts.placeholder} className={cx(field, opts.ltr && "ltr", d(k))} /><Check k={k} /></div>
  );
  // the currencies with a rate, so the duty and the checks convert at a real one (and one read off the document as it is)
  const currency = (lab: string) => {
    const cur = String(value.currency ?? "").trim().toUpperCase(), list = currencies();
    return (
      <div><label htmlFor="e-currency" className={label}>{lab}</label>
        <select id="e-currency" value={cur} onChange={(e) => set({ currency: e.target.value })} className={cx(field, "ltr", d("currency"))}>
          {!cur && <option value="" />}
          {cur && !list.includes(cur) && <option value={cur}>{cur}</option>}
          {list.map((c) => <option key={c}>{c}</option>)}
        </select><Check k="currency" /></div>
    );
  };
  // the Incoterms 2020 rule the document names, and its place as written
  const incoterm = () => {
    const { rule, place } = incotermOf(value.incoterm);
    // (a rule typed in the place, as "CIF Shuwaikh", goes to the rule)
    const put = (r: string, p: string) => { const m = p.match(new RegExp(`^\\s*(${INCOTERMS.join("|")})\\b\\s*(.*)$`, "i")); set({ incoterm: (m ? `${m[1].toUpperCase()} ${m[2]}` : `${r} ${p}`).trim() }); };
    return (
      <div><span className={label}>{tx("Incoterm and place", "شرط التسليم والمكان")}</span>
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
          <select id="e-incoterm-rule" aria-label={tx("Incoterm", "شرط التسليم")} value={rule} onChange={(e) => put(e.target.value, place)} className={cx(field, "ltr", d("incoterm"))}>
            <option value="">—</option>
            {INCOTERMS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input id="e-incoterm" aria-label={tx("Place", "المكان")} value={place} onChange={(e) => put(rule, e.target.value)} placeholder={tx("Place, as on the document", "المكان كما في المستند")} className={cx(field, "ltr", d("incoterm"))} />
        </div><Check k="incoterm" /></div>
    );
  };
  const num = (k: keyof Entered, lab: string, req = false) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}{req && <span className="text-bad"> *</span>}</label>
      <input id={`e-${k}`} type="number" min={0} step="any" value={value[k] === undefined ? "" : String(value[k])} onChange={(e) => set({ [k]: e.target.value === "" ? undefined : Number(e.target.value) } as Partial<Entered>)} className={cx(field, "ltr", d(k))} /><Check k={k} /></div>
  );
  const date = (k: "date" | "validUntil" | "produced" | "inspectedAt" | "latestShipment" | "creditBy" | "freeUntil" | "effective" | "charterParty", lab: string) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}</label><input id={`e-${k}`} type="date" value={String(value[k] ?? "").slice(0, 10)} onChange={(e) => set({ [k]: e.target.value })} className={cx(field, "ltr", d(k))} /><Check k={k} /></div>
  );
  const covers = value.covers ?? {};
  const setCovers = (p: Partial<NonNullable<Entered["covers"]>>) => set({ covers: { ...covers, ...p } });
  const parties = (s ? [s.importer, s.broker, s.exporter, s.forwarder, s.bank] : []).filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
  const k = kindOf(type);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {text("number", tx("Number on the document", "الرقم على المستند"), { ltr: true, required: true })}
        {date("date", tx("Date on the document", "التاريخ على المستند"))}
        {COMMERCIAL.includes(type) && <>{currency(tx("Currency", "العملة"))}{incoterm()}</>}
        {type === "DO" && date("freeUntil", tx("Last day of free time, if the order states it", "آخر يوم في المهلة المجانية، إن ذكره الإذن"))}
        {/* uploaded by the importer's side as received, the delivery order names who issued it (the agent or the cargo
            terminal), for the filing package to say */}
        {type === "DO" && st.orgs[by ?? ""]?.kind !== "carrier" && <div className="sm:col-span-2">{text("issuingBody", tx("Issued by (the shipping agent, the airline's handling agent or the cargo terminal)", "الجهة المصدرة (الوكيل الملاحي أو وكيل المناولة لشركة الطيران أو محطة الشحن)"))}</div>}
        {/* an export declaration states its goods' value line by line, in the currency it declares them in */}
        {type === "EXPORTDECL" && currency(tx("Currency", "العملة"))}
        {/* the marks printed on the packages: the declaration's "marks and numbers" */}
        {PACKING.includes(type) && <div className="sm:col-span-2">{text("marks", tx("Shipping marks, as printed on the packages", "علامات الشحن كما هي مطبوعة على الطرود"), { ltr: true, placeholder: "AL-SANABEL / KUWAIT / 1-900" })}</div>}
        {type === "INV" && s?.payment === "lc" && text("creditRef", tx("Letter of credit number, as the invoice states it", "رقم الاعتماد المستندي كما تذكره الفاتورة"), { ltr: true })}
        {/* under a credit the invoice is made out to the applicant (UCP 600 Art. 18(a)(ii)) */}
        {type === "INV" && s?.payment === "lc" && text("buyerName", tx("Made out to, as the invoice names the buyer", "صادرة باسم، كما تذكر الفاتورة المشتري"))}
        {/* an invoice whose goods ship in parts, each on a file of its own: this file's part is what its packing list lists */}
        {type === "INV" && <label className="flex items-start gap-2 text-[13px] sm:col-span-2"><input id="e-partial" type="checkbox" checked={!!value.partial} onChange={(e) => set({ partial: e.target.checked })} className="mt-0.5 size-4 shrink-0" />
          <span>{tx("Partial shipment", "شحنة جزئية")}<span className="block text-[12px] text-muted">{tx("Tick if this invoice covers more goods than this shipment carries, the rest shipping separately.", "حدّدوها إذا كانت الفاتورة تشمل بضاعة أكثر مما تحمله هذه الشحنة، ويُشحن الباقي على حدة.")}</span></span></label>}
        {/* medical, health and cosmetic products: the Ministry of Health releases them on an invoice naming their maker */}
        {type === "INV" && !!s?.checklist.some((i) => i.rule === "G-RELREQ") && text("producerName", tx("Maker, as the invoice names it", "الشركة المصنعة كما تذكرها الفاتورة"))}
        {/* the seller's bank, where money moves on the document (asksBank); the seller filling its own is asked for its own */}
        {asksBank(type, s?.payment) && <>
          <div className="sm:col-span-2">{text("payBank", by && by === s?.exporter ? tx("Your bank", "بنككم") : tx("Seller's bank", "بنك البائع"), { required: true })}</div>
          {text("payBic", tx("SWIFT code (BIC)", "رمز السويفت (BIC)"), { ltr: true, required: true, placeholder: "HDFCINBBDEL" })}
          {text("payAccount", by && by === s?.exporter ? tx("Your account number or IBAN", "رقم حسابكم أو الآيبان") : tx("Account number or IBAN", "رقم الحساب أو الآيبان"), { ltr: true, required: true })}
        </>}
        {TRANSPORT.includes(type) && <>
          <div className="sm:col-span-2">{text("issuingBody", AIR.includes(type) ? tx("Issued by (the airline or forwarder)", "الجهة المصدرة (شركة الطيران أو وكيل الشحن)") : tx("Issued by (the carrier or forwarder)", "الجهة المصدرة (الناقل أو وكيل الشحن)"))}</div>
          {SEA.includes(type) && <>{text("vessel", tx("Vessel", "السفينة"), { ltr: true })}{text("voyage", tx("Voyage", "الرحلة"), { ltr: true })}</>}
          {/* bulk on a chartered vessel: the bill says it is subject to the charter party, and of which date (UCP 600 Art. 22 a) */}
          {type === "BL" && s?.bulk && date("charterParty", tx("Charter party dated, as the bill states it", "تاريخ مشارطة الإيجار كما تذكره سند الشحن"))}
          {AIR.includes(type) && text("flight", tx("Flight", "الرحلة الجوية"), { ltr: true })}
          {ROAD.includes(type) && text("plate", tx("Truck plate", "لوحة الشاحنة"), { ltr: true })}
          <div><PortPicker id="e-pol" label={tx("Loaded at", "مكان الشحن")} mode={carriedBy} from={s?.origin.from ?? s?.origin.country ?? ""} also={s?.origin.country}
            code={value.polCode} name={value.pol} onChange={(p) => set({ pol: p?.name ?? "", polCode: p?.code })} onType={(q) => set({ pol: q, polCode: undefined })} /><Check k="pol" /></div>
          {/* where the goods come in: the ports by sea, the airport by air, the border posts by land */}
          <div><label htmlFor="e-pod" className={label}>{carriedBy === "land" ? tx("Place of delivery", "مكان التسليم") : carriedBy === "air" ? tx("Arrives at", "مطار الوصول") : tx("Discharged at", "مكان التفريغ")}</label>
            <select id="e-pod" value={Object.keys(POSTS).find((k) => (value.podCode && POSTS[k].locode === value.podCode) || POSTS[k].name.en === value.pod) ?? ""}
              onChange={(e) => { const p = POSTS[e.target.value]; set({ pod: p?.name.en ?? "", podCode: p?.locode }); }} className={cx(field, d("pod"))}>
              <option value="">—</option>
              {Object.entries(POSTS).filter(([, p]) => p.mode === carriedBy).map(([k, p]) => <option key={k} value={k}>{tx(p.name.en, p.name.ar)}</option>)}
            </select><Check k="pod" /></div>
          {SEA.includes(type) && <div className="sm:col-span-2">{text("container", tx("Container numbers, as on the document", "أرقام الحاويات كما في المستند"), { ltr: true, placeholder: "MSKU1234565, MSKU7654321" })}</div>}
          {num("packages", tx("Packages", "الطرود"))}{num("grossKg", tx("Gross weight, kg", "الوزن القائم، كغ"))}
          <div className="sm:col-span-2"><label htmlFor="e-consignee" className={label}>{tx("Consignee named on it", "المرسل إليه المذكور فيه")}</label>
            <select id="e-consignee" value={value.consignee === undefined ? "" : value.consignee || "__other"} onChange={(e) => set({ consignee: e.target.value === "__other" ? "" : e.target.value || undefined })} className={cx(field, d("consignee"))}>
              <option value="">—</option>
              {/* a bill made out "to order" is to the shipper's order, endorsed on (URC 522, UCP 600 Art. 20) */}
              {parties.map((p) => <option key={p} value={p}>{p === s?.exporter && (type === "BL" || type === "EBL") ? tx(`To order of the shipper, ${st.orgs[p]?.name.en ?? p}`, `لأمر الشاحن، ${st.orgs[p]?.name.ar ?? p}`) : tx(st.orgs[p]?.name.en ?? p, st.orgs[p]?.name.ar ?? p)}</option>)}
              <option value="__other">{tx("Someone else", "طرف آخر")}</option>
            </select><Check k="consignee" /></div>
        </>}
        {type === "ENTRYDECL" && <>
          <div><label htmlFor="e-issuedIn" className={label}>{tx("Country of the first point of entry", "دولة منفذ الدخول الأول")}</label>
            <select id="e-issuedIn" value={value.issuedIn ?? ""} onChange={(e) => set({ issuedIn: e.target.value })} className={cx(field, d("issuedIn"))}>
              <option value="">—</option>
              {GCC.filter((c) => c !== "KW").map((c) => <option key={c} value={c}>{tx(COUNTRY[c].en, COUNTRY[c].ar)}</option>)}
            </select><Check k="issuedIn" /></div>
          {text("issuingBody", tx("Customs office", "المركز الجمركي"))}
          {text("entitlement", tx("Entitlement number (from the barcode)", "رقم الاستحقاق (من الباركود)"), { ltr: true })}
          <label className="flex items-center gap-2 self-end pb-2 text-[13px] sm:col-span-2"><input type="checkbox" checked={!!value.dutyPaid} onChange={(e) => set({ dutyPaid: e.target.checked })} className="size-4" />
            {tx("The duty was paid there (not in transit)", "سُدّدت الرسوم هناك (ليست عبوراً)")}</label>
        </>}
        {type === "COO" && <>
          <div><label htmlFor="e-form" className={label}>{tx("Form", "النموذج")}</label>
            <select id="e-form" value={value.form ?? "general"} onChange={(e) => set({ form: e.target.value as Entered["form"] })} className={field}>
              <option value="general">{tx("General certificate of origin", "شهادة منشأ عامة")}</option>
              <option value="gcc">{tx("GCC certificate of origin", "شهادة منشأ خليجية")}</option>
              <option value="arab">{tx("Arab (GAFTA) certificate of origin", "شهادة منشأ عربية")}</option>
            </select></div>
          <div><label htmlFor="e-issuedIn" className={label}>{tx("Issued in", "صدرت في")}</label>
            <select id="e-issuedIn" value={value.issuedIn ?? ""} onChange={(e) => set({ issuedIn: e.target.value })} className={cx(field, d("issuedIn"))}>
              <option value="">—</option>
              {countriesBy((n) => tx(n.en, n.ar)).map(([code, n]) => <option key={code} value={code}>{tx(n.en, n.ar)}</option>)}
            </select><Check k="issuedIn" /></div>
          {text("issuingBody", tx("Issued by (the chamber)", "الجهة المصدرة (الغرفة)"))}
          {/* a duty-free origin: the producer the certificate names (the supplier, when it made the goods) */}
          {s && (value.form === "gcc" || value.form === "arab") && <label className="flex items-center gap-2 self-end pb-2 text-[13px] sm:col-span-2"><input type="checkbox" checked={value.producer === s.exporter} onChange={(e) => set({ producer: e.target.checked ? s.exporter : undefined, ...(e.target.checked ? { producerName: "" } : {}) })} />{tx(`It names ${st.orgs[s.exporter]?.name.en ?? "the supplier"} as the producer`, `تذكر ${st.orgs[s.exporter]?.name.ar ?? "المورد"} منتِجاً`)}</label>}
          {/* another producer: its name as the certificate prints it (customs checks it with the chamber) */}
          {s && (value.form === "gcc" || value.form === "arab") && value.producer !== s.exporter && <div className="sm:col-span-2">{text("producerName", tx("Producer, as the certificate names it", "المنتِج كما تذكره الشهادة"))}</div>}
          <label className="flex items-center gap-2 self-end pb-2 text-[13px]"><input type="checkbox" checked={!!value.legalised} onChange={(e) => set({ legalised: e.target.checked })} />{tx("Stamped and legalised", "مختومة ومصدّقة")}</label>
        </>}
        {CERTIFICATE.includes(type) && <>{type === "KTIR"
          ? <div><label htmlFor="e-body" className={label}>{tx("Inspection body", "جهة الفحص")}<span className="text-bad"> *</span></label>
              <input id="e-body" list="e-bodies" value={value.body ?? ""} onChange={(e) => set({ body: e.target.value, issuingBody: e.target.value })} className={cx(field, d("body"))} /><Check k="body" />
              <datalist id="e-bodies">{APPROVED_BODIES.map((x) => <option key={x} value={x} />)}</datalist></div>
          : type === "DOCONF" ? text("issuingBody", tx("Signed by (the manufacturer)", "وقّعه (المصنّع)"))
          : text("issuingBody", tx("Issued by", "الجهة المصدرة"))}{type !== "DOCONF" && date("validUntil", tx("Valid until", "سارية حتى"))}</>}
        {type === "DOCONF" && <>
          <div><label htmlFor="e-basis" className={label}>{tx("What it rests on", "ما يستند إليه")}<span className="text-bad"> *</span></label>
            <select id="e-basis" value={value.basis ?? ""} onChange={(e) => set({ basis: (e.target.value || undefined) as Entered["basis"] })} className={cx(field, d("basis"))}>
              <option value="">—</option>
              <option value="ce">{tx("CE marking: the EU declaration of conformity", "علامة CE: إعلان المطابقة الأوروبي")}</option>
              <option value="lab">{tx("Test reports from an ISO/IEC 17025 laboratory in ILAC", "تقارير فحص من مختبر ISO/IEC 17025 عضو في ILAC")}</option>
              <option value="mra">{tx("Certificate from an ISO/IEC 17065 body under a mutual recognition agreement", "شهادة من جهة ISO/IEC 17065 بموجب اتفاقية اعتراف متبادل")}</option>
            </select><Check k="basis" /></div>
          {value.basis && value.basis !== "ce" && <div><label htmlFor="e-body" className={label}>{value.basis === "lab" ? tx("Laboratory", "المختبر") : tx("Certification body", "جهة الاعتماد")}<span className="text-bad"> *</span></label>
            <input id="e-body" value={value.body ?? ""} onChange={(e) => set({ body: e.target.value })} className={cx(field, d("body"))} /><Check k="body" /></div>}
          {value.basis && <div><label htmlFor="e-ter" className={label}>{value.basis === "mra" ? tx("Certificate number", "رقم الشهادة") : value.basis === "lab" ? tx("Test report number", "رقم تقرير الفحص") : tx("Test report number, if it gives one", "رقم تقرير الفحص، إن ذكره")}{value.basis !== "ce" && <span className="text-bad"> *</span>}</label>
            <input id="e-ter" value={value.ter?.number ?? ""} onChange={(e) => set({ ter: { number: e.target.value, tested: value.ter?.tested ?? "" } })} className={cx(field, "ltr", d("ter.number"))} /><Check k="ter.number" /></div>}
          {!!value.ter?.number?.trim() && <div><label htmlFor="e-ter-tested" className={label}>{value.basis === "mra" ? tx("Issued on", "تاريخ الإصدار") : tx("Report date", "تاريخ التقرير")}</label><input id="e-ter-tested" type="date" value={value.ter?.tested?.slice(0, 10) ?? ""} onChange={(e) => set({ ter: { number: value.ter?.number ?? "", tested: e.target.value } })} className={cx(field, d("ter.tested"))} /><Check k="ter.tested" /></div>}
        </>}
        {type === "GTEC" && text("verifyRef", tx("GCTS number (under its QR code)", "رقم GCTS (أسفل رمز QR)"), { ltr: true })}
        {type === "HEALTH" && <>{text("verifyRef", tx("Reference to verify it with the issuer", "المرجع للتحقق لدى الجهة المصدرة"), { ltr: true })}{date("produced", tx("Latest production date it covers", "آخر تاريخ إنتاج تشمله"))}</>}
        {type === "KTIR" && <>{date("inspectedAt", tx("Inspected on", "تاريخ الفحص"))}
          <div><label htmlFor="e-ter" className={label}>{tx("Technical evaluation report number", "رقم تقرير التقييم الفني")}{!value.gcc?.trim() && <span className="text-bad"> *</span>}</label><input id="e-ter" value={value.ter?.number ?? ""} onChange={(e) => set({ ter: { number: e.target.value, tested: value.ter?.tested ?? "" } })} className={cx(field, "ltr")} /></div>
          {!!value.ter?.number?.trim() && <div><label htmlFor="e-ter-tested" className={label}>{tx("Tested on", "تاريخ الاختبار")}</label><input id="e-ter-tested" type="date" value={value.ter?.tested?.slice(0, 10) ?? ""} onChange={(e) => set({ ter: { number: value.ter?.number ?? "", tested: e.target.value } })} className={cx(field, d("ter.tested"))} /><Check k="ter.tested" /></div>}
          {!value.ter?.number?.trim() && text("gcc", tx("Or the GCC conformity certificate it rests on", "أو شهادة المطابقة الخليجية التي يستند إليها"), { ltr: true })}</>}
        {PAPER.includes(type) && <>{text("issuingBody", tx("Issued by", "الجهة المصدرة"))}{date("validUntil", tx("Valid until", "سارية حتى"))}</>}
        {CHARGES.includes(type) && <>
          {text("issuingBody", type === "FREIGHT" ? tx("Issued by (the forwarder or carrier)", "الجهة المصدرة (وكيل الشحن أو الناقل)") : tx("Insurer", "شركة التأمين"))}
          {currency(tx("Currency", "العملة"))}
          {type === "FREIGHT" ? num("total", tx("Freight to Kuwait", "أجور الشحن حتى الكويت")) : <>{num("total", tx("Sum insured", "مبلغ التأمين"))}{num("premium", tx("Premium paid, if it states it", "قسط التأمين المدفوع، إن ذكره"))}</>}
          {/* the voyage the insurance covers, and the day its cover takes effect where it states one (UCP 600 Art. 28(e), (f)(iii)) */}
          {type !== "FREIGHT" && <>
            <div><PortPicker id="e-pol" label={tx("Voyage from", "الرحلة من")} mode={carriedBy} from={s?.origin.from ?? s?.origin.country ?? ""}
              code={value.polCode} name={value.pol} onChange={(p) => set({ pol: p?.name ?? "", polCode: p?.code })} onType={(q) => set({ pol: q, polCode: undefined })} /><Check k="pol" /></div>
            <div><PortPicker id="e-pod" label={tx("Voyage to", "الرحلة إلى")} mode={carriedBy} from={HOME.country}
              code={value.podCode} name={value.pod} onChange={(p) => set({ pod: p?.name ?? "", podCode: p?.code })} onType={(q) => set({ pod: q, podCode: undefined })} /><Check k="pod" /></div>
            {date("effective", tx("Cover effective from, if it states a date", "سريان التغطية من، إن ذكر تاريخاً"))}
          </>}
        </>}
        {type === "SETTLE" && <>
          {currency(tx("Currency", "العملة"))}
          {num("total", tx("Amount sent", "المبلغ المحوّل"))}
          <div className="sm:col-span-2">{text("payAccount", tx("Account paid into, as the transfer names it", "الحساب المحوّل إليه كما يذكره التحويل"), { ltr: true })}</div>
        </>}
        {type === "BANKADV" && (() => {
          // (financed by the bank, its document is the trust receipt the importer signs, or the Murabaha contract)
          const fin = s ? financedBy(s) : undefined;
          return <>
            {currency(tx("Currency", "العملة"))}
            {num("total", fin === "trust_receipt" ? tx("Amount of the trust receipt", "مبلغ إيصال الأمانة") : fin === "murabaha" ? tx("Amount of the contract", "مبلغ العقد") : tx("Amount it asks", "المبلغ المطلوب"))}
            {date("validUntil", fin === "trust_receipt" ? tx("Loan repaid by, if it says", "سداد القرض بحلول، إن ذكره") : fin === "murabaha" ? tx("Price payable by, if it says", "سداد الثمن بحلول، إن ذكره") : tx("To pay or accept by, if it says", "السداد أو القبول بحلول، إن ذكره"))}
          </>;
        })()}
        {type === "LC" && <>
          {value.amendment !== undefined && text("amendment", tx("Amendment number (leave empty if this corrects the upload)", "رقم التعديل (اتركه فارغاً إن كان تصحيحاً للمرفوع)"), { ltr: true })}
          {text("issuingBody", tx("Issuing bank", "البنك المصدر"))}
          {currency(tx("Currency", "العملة"))}
          {num("total", tx("Amount", "المبلغ"))}
          {text("availableWith", tx("Available with (the bank it names, or any bank)", "متاح لدى (البنك الذي يسمّيه، أو أي بنك)"))}
          <div><label htmlFor="e-rules" className={label}>{tx("Applicable rules (field 40E)", "القواعد المطبّقة (الحقل 40E)")}</label>
            <select id="e-rules" value={value.rules ?? ""} onChange={(e) => set({ rules: e.target.value || undefined })} className={cx(field, "ltr", d("rules"))}>
              <option value="">—</option>
              <option value="UCP LATEST VERSION">UCP LATEST VERSION</option>
              <option value="EUCP LATEST VERSION">EUCP LATEST VERSION</option>
              <option value="OTHR">{tx("Other", "أخرى")}</option>
            </select><Check k="rules" /></div>
          {date("latestShipment", tx("Latest shipment date", "آخر موعد للشحن"))}
          {date("validUntil", tx("Expiry", "تاريخ الانتهاء"))}
          {num("tolerance", tx("Tolerance on the amount, % either way (10 for \"about\". Empty if none)", "التفاوت في المبلغ، % زيادةً أو نقصاً (10 لعبارة \"حوالي\"، وفارغ إن لم يذكر)"))}
          <div><label htmlFor="e-partials" className={label}>{tx("Partial shipments (field 43P)", "الشحن الجزئي (الحقل 43P)")}</label>
            <select id="e-partials" value={value.partials ?? ""} onChange={(e) => set({ partials: (e.target.value || undefined) as Entered["partials"] })} className={cx(field, d("partials"))}>
              <option value="">{tx("Not stated: allowed", "غير مذكور: جائز")}</option>
              <option value="allowed">{tx("Allowed", "جائز")}</option>
              <option value="not allowed">{tx("Not allowed", "غير جائز")}</option>
            </select><Check k="partials" /></div>
          <div><label htmlFor="e-consignee-asked" className={label}>{tx("Consignee the credit asks for (field 46A)", "المرسل إليه الذي يطلبه الاعتماد (الحقل 46A)")}</label>
            <select id="e-consignee-asked" value={value.consigneeAsked ?? ""} onChange={(e) => set({ consigneeAsked: (e.target.value || undefined) as Entered["consigneeAsked"] })} className={cx(field, d("consigneeAsked"))}>
              <option value="">{tx("Not stated", "غير مذكور")}</option>
              <option value="order_issuing_bank">{tx("To the order of the issuing bank", "لأمر البنك المصدر")}</option>
              <option value="issuing_bank">{tx("The issuing bank", "البنك المصدر")}</option>
              <option value="applicant">{tx("The applicant (the importer)", "طالب فتح الاعتماد (المستورد)")}</option>
            </select><Check k="consigneeAsked" /></div>
          {num("presentationDays", tx(`Days after shipment to present the documents (${PERIODS.presentationDays} if it doesn't say)`, `أيام تقديم المستندات بعد الشحن (${PERIODS.presentationDays} إن لم يذكرها)`))}
          {num("cover", tx("Insurance cover it calls for, % of the CIF or CIP value (110 if it doesn't say)", "تغطية التأمين التي يطلبها، % من قيمة CIF أو CIP (110 إن لم يذكرها)"))}
        </>}
      </div>

      {/* the usual ones, then the file's own certificates a credit may call for (a health certificate on food); the
          transport document once, as the file holds it (its sea waybill, its bill of lading) */}
      {type === "LC" && (() => {
        const tr = s?.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type));
        const usual = s ? [...new Set([...creditCallsFor(st, s).map((t) => (tr && CARRIAGE_TYPES.includes(t) ? tr.type : t)), ...s.checklist.map((i) => i.type).filter((t) => BANK_TYPES.includes(t))])] : [];
        return <Calls value={value.calls ?? []} usual={usual} names={tr ? { [tr.type]: tr.label } : {}} seller={s ? st.orgs[s.exporter]?.short : undefined} onChange={(calls) => set({ calls })} />;
      })()}

      {COVERS_GOODS.includes(type) && (
        <div>
          <div className="mb-2 text-[13px] font-semibold">{tx("What it covers", "ما تشمله")}</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label htmlFor="c-packages" className={label}>{tx("Packages", "الطرود")}</label><input id="c-packages" type="number" min={0} value={covers.packages ?? ""} onChange={(e) => setCovers({ packages: e.target.value === "" ? undefined : Number(e.target.value) })} className={cx(field, "ltr", d("covers.packages"))} /><Check k="covers.packages" /></div>
            <div><label htmlFor="c-net" className={label}>{tx("Net weight, kg", "الوزن الصافي، كغ")}</label><input id="c-net" type="number" min={0} step="any" value={covers.netKg ?? ""} onChange={(e) => setCovers({ netKg: e.target.value === "" ? undefined : Number(e.target.value) })} className={cx(field, "ltr", d("covers.netKg"))} /><Check k="covers.netKg" /></div>
            <div><label htmlFor="c-batches" className={label}>{tx("Batches", "التشغيلات")}</label><ListInput id="c-batches" value={covers.batches} onChange={(batches) => setCovers({ batches })} placeholder="B-2401, B-2402" className={cx(field, "ltr", d("covers.batches"))} /><Check k="covers.batches" />
              {type === "HEALTH" && !covers.batches?.length && <p className="mt-1 text-[12px] text-muted">{tx("Good to add: the batches let the Public Authority for Food and Nutrition match the certificate to the packing list.", "يُستحسن إضافتها: تتيح التشغيلات للهيئة العامة للغذاء والتغذية مطابقة الشهادة بقائمة التعبئة.")}</p>}</div>
          </div>
        </div>
      )}
      {/* a certificate of analysis reports on batches: the ones it names, as the packing list names them */}
      {type === "COA" && (
        <div><label htmlFor="c-batches" className={label}>{tx("Batches it covers", "التشغيلات التي تشملها")}</label><ListInput id="c-batches" value={covers.batches} onChange={(batches) => setCovers({ batches })} placeholder="B-2401, B-2402" className={cx(field, "ltr", d("covers.batches"))} /><Check k="covers.batches" /></div>
      )}
      {type === "DOCONF" && (
        <div><label htmlFor="c-models" className={label}>{tx("Models it covers", "الطرازات التي يشملها")}</label><ListInput id="c-models" value={covers.models} onChange={(models) => setCovers({ models })} placeholder="FW-AX3000, FW-AX3600" className={cx(field, "ltr", d("covers.models"))} /><Check k="covers.models" /></div>
      )}
      {type === "TYPE" && (
        <div><label htmlFor="c-models" className={label}>{tx("Models it approves", "الطرازات المعتمدة")}</label><ListInput id="c-models" value={covers.models} onChange={(models) => setCovers({ models })} placeholder="FW-AX3000, FW-AX3600" className={cx(field, "ltr", d("covers.models"))} /><Check k="covers.models" /></div>
      )}
      {type === "GTEC" && (
        <div><label htmlFor="c-models" className={label}>{tx("Models it lists", "الطرازات الواردة فيها")}</label><ListInput id="c-models" value={covers.models} onChange={(models) => setCovers({ models })} placeholder="FW-AX3000, FW-AX3600" className={cx(field, "ltr", d("covers.models"))} /><Check k="covers.models" /></div>
      )}
      {type === "KTIR" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="c-models" className={label}>{tx("Models it covers", "الطرازات التي يشملها")}</label><ListInput id="c-models" value={covers.models} onChange={(models) => setCovers({ models })} placeholder="FW-AX3000, FW-AX3600" className={cx(field, "ltr", d("covers.models"))} /><Check k="covers.models" /></div>
          <div><label htmlFor="c-qty" className={label}>{tx("Quantity it covers", "الكمية التي يشملها")}</label><input id="c-qty" type="number" min={0} value={covers.qty ?? ""} onChange={(e) => setCovers({ qty: e.target.value === "" ? undefined : Number(e.target.value) })} className={cx(field, "ltr", d("covers.qty"))} /><Check k="covers.qty" /></div>
        </div>
      )}
      {k && <LinesEditor kind={k} type={type} lines={value.lines ?? []} onChange={(lines) => set({ lines })} origin={s?.origin.country ?? "CN"} currency={value.currency ?? s?.currency ?? "USD"}
        codes={fileCodes(s)} foodGoods={!!s?.lines.some((l) => isFoodBy(lineOf(l.hs)?.agencies ?? []))} />}
      {/* the marks printed on the packages: with each line's packages and weights, the invoice stands for the packing list
          (Customs Instruction 43/2024), and they are the declaration's "marks and numbers" */}
      {type === "INV" && <div className="mt-3">{text("marks", tx("Shipping marks, as printed on the packages", "علامات الشحن كما هي مطبوعة على الطرود"), { ltr: true, placeholder: "AL-SANABEL / KUWAIT / 1-900" })}</div>}
      {type === "INV" && s && <StandsIn value={value} s={s} st={st} />}
    </div>
  );
}

/** The goods lines a document lists: one card per line, each code looked up in Kuwait's tariff as it is typed. */
function LinesEditor({ kind, type, lines, onChange, origin, currency, codes, foodGoods }: { kind: Kind; type: DocType; lines: Line[]; onChange: (l: Line[]) => void; origin: string; currency: string; codes: string[]; foodGoods: boolean }) {
  const tx = useTx();
  const doubt = useContext(Doubt), filled = useContext(Filled), missing = useContext(Missing), law = useContext(Law);
  const mark = (k: string) => (missing.includes(k) ? required : doubt.includes(k) ? doubtful : filled.includes(k) && autofilled);
  const { L } = useT();
  // packages and weights are the packing list's: an invoice line shows them only where the invoice states them (read,
  // or added by its sender); a pro-forma, an offer made before anything is packed, never
  const stated = lines.some((l) => l.packages > 0 || l.netKg > 0 || l.grossKg > 0);
  const [weighed, setWeighed] = useState(false);
  const weights = kind === "packing" || (kind === "invoice" && type !== "PROFORMA" && (stated || weighed));
  const put = (i: number, p: Partial<Line>) => onChange(lines.map((l, j) => {
    if (j !== i) return l;
    const n = { ...l, ...p };
    // the value follows quantity × price until the sender types the value itself
    if (kind === "invoice" && ("qty" in p || "unitPrice" in p) && !("value" in p)) n.value = r2(n.qty * n.unitPrice);
    return n;
  }));
  const numIn = (i: number, k: keyof Line, lab: string, step = "any") => (
    <div><label htmlFor={`l${i}-${k}`} className={label}>{lab}</label>
      <input id={`l${i}-${k}`} type="number" min={0} step={step} value={(lines[i][k] as number) || ""} onChange={(e) => put(i, { [k]: e.target.value === "" ? 0 : Number(e.target.value) } as Partial<Line>)} className={cx(field, "ltr", mark(`lines.${i}.${k}`))} /><Check k={`lines.${i}.${k}`} /></div>
  );
  // a food line asks its batch and dates: by the file's code for it, or the document's, or else by the shipment's goods
  const food = (hs: string) => (hs ? isFoodBy(lineOf(hs)?.agencies ?? []) : foodGoods);
  // and a medical, health or cosmetic line its batch and dates too, on the packing list and on the invoice: the Ministry
  // of Health releases on an invoice that gives them, and matches them to the certificates of analysis and the samples
  // (MOH Resolution 340/2025, Arts. 3, 4)
  const medical = (hs: string) => !!hs && (lineOf(hs)?.agencies ?? []).includes(29);
  const batched = (hs: string) => food(hs) || medical(hs);
  const total = lines.reduce((n, l) => n + (l.value || 0), 0);
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <div className="text-[13px] font-semibold">{tx("Goods lines, as on the document", "بنود البضاعة كما في المستند")}</div>
        {kind === "invoice" && <div className="ltr text-[12.5px] text-muted">{currency} {total.toLocaleString("en-GB", { maximumFractionDigits: 2 })}</div>}
      </div>
      <ol className="space-y-3">
        {lines.map((l, i) => {
          // the line's goods as the file has them (picked from Kuwait's tariff): its code isn't asked again, only shown
          // where the document prints a different one; and origin where a document states it (not a packing list)
          const code = codes[i] || l.hs;
          const kw = /^\d{12}$/.test(code) ? lineOf(code) : undefined;
          const askCode = !bareLine(type) && (!codes[i] || (!!l.hs && l.hs.slice(0, 6) !== codes[i].slice(0, 6))), askOrigin = kind !== "packing" && !bareLine(type);
          const span = askCode && askOrigin ? "sm:col-span-2" : askCode || askOrigin ? "sm:col-span-3" : "sm:col-span-4";
          return (
            <li key={i} className="rounded-xl border border-line bg-surface-solid/80 p-3">
              <div className="mb-2 flex items-center justify-between text-[12.5px] text-muted">
                <span>{tx(`Line ${i + 1}`, `البند ${i + 1}`)}</span>
                {lines.length > 1 && <button type="button" onClick={() => onChange(lines.filter((_, j) => j !== i))} aria-label={tx(`Remove line ${i + 1}`, `احذفوا البند ${i + 1}`)} className="rounded p-1 hover:bg-surface-2 hover:text-fg"><Trash2 className="size-4" /></button>}
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div className={span}><label htmlFor={`l${i}-desc`} className={label}>{tx("Description", "الوصف")}</label>
                  <input id={`l${i}-desc`} value={l.desc.en} onChange={(e) => put(i, { desc: { en: e.target.value, ar: e.target.value } })} className={cx(field, mark(`lines.${i}.desc`))} /><Check k={`lines.${i}.desc`} /></div>
                {askCode && <div><label htmlFor={`l${i}-hs`} className={cx(label, "inline-flex items-center gap-1")}>{tx("HS code", "رمز النظام المنسق")}<TermHelp term="hs" /></label>
                  <input id={`l${i}-hs`} inputMode="numeric" value={l.hs} onChange={(e) => put(i, { hs: e.target.value.replace(/\D/g, "").slice(0, 12) })} className={cx(field, "ltr font-mono", mark(`lines.${i}.hs`))} /><Check k={`lines.${i}.hs`} /></div>}
                {askOrigin && <div><label htmlFor={`l${i}-origin`} className={label}>{tx("Origin", "المنشأ")}</label>
                  <select id={`l${i}-origin`} value={l.origin} onChange={(e) => put(i, { origin: e.target.value })} className={cx(field, mark(`lines.${i}.origin`))}>
                    {(!l.origin || type === "INV") && <option value="">—</option>}
                    {countriesBy((n) => tx(n.en, n.ar)).map(([code, n]) => <option key={code} value={code}>{tx(n.en, n.ar)}</option>)}
                  </select><Check k={`lines.${i}.origin`} />
                  {type === "INV" && !l.origin && <p className="mt-1 text-[12px] text-muted">{tx("Required unless you send a certificate of origin", "مطلوب ما لم ترسلوا شهادة منشأ")}</p>}</div>}
              </div>
              {/* a code that differs from the file's: the sender sees what the file declares before signing */}
              {codes[i] && askCode && l.hs.length >= 6 && <p className="mt-1.5 text-[12px] text-muted">{(() => { const f = lineOf(codes[i]), n = f ? lineName(f) : undefined;
                return tx(`The file declares ${codes[i]}${n ? `, ${n.en}` : ""}. A different code here is flagged on the file.`, `يصرّح الملف بالرمز ${codes[i]}${n ? `، ${n.ar}` : ""}. ويُنبَّه في الملف إلى أي رمز مختلف هنا.`); })()}</p>}
              {!codes[i] && l.hs.length >= 6 && <p className="mt-1.5 text-[12px] text-muted">{kw ? L(kw.desc) : l.hs.length === 12 && tariffReady() ? tx("Not a line of Kuwait's tariff", "ليس بنداً في التعرفة الكويتية") : tx("Kuwait's tariff uses 12 digits", "تستخدم التعرفة الكويتية 12 رقماً")}</p>}
              {kind === "invoice" && <div className="mt-3 grid gap-3 sm:grid-cols-4">
                {numIn(i, "qty", tx("Quantity", "الكمية"))}
                <div><label htmlFor={`l${i}-unit`} className={label}>{tx("Unit", "الوحدة")}</label><input id={`l${i}-unit`} value={l.unit} onChange={(e) => put(i, { unit: e.target.value })} className={cx(field, "ltr", mark(`lines.${i}.unit`))} /><Check k={`lines.${i}.unit`} /></div>
                {numIn(i, "unitPrice", tx("Unit price", "سعر الوحدة"))}
                {numIn(i, "value", tx("Value", "القيمة"))}
              </div>}
              {weights && <div className={cx("mt-3 grid gap-3", kind === "packing" ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-3")}>
                {numIn(i, "packages", tx("Packages", "الطرود"), "1")}
                {/* what the packages are, in the codes customs declarations use */}
                {kind === "packing" && <div><label htmlFor={`l${i}-kind`} className={label}>{tx("Kind of packages", "نوع الطرود")}</label>
                  <select id={`l${i}-kind`} value={l.kind ?? ""} onChange={(e) => put(i, { kind: e.target.value || undefined })} className={cx(field, mark(`lines.${i}.kind`))}>
                    <option value="">—</option>
                    {Object.entries(PACKAGE_KINDS).map(([code, k]) => <option key={code} value={code}>{L(k.name)}</option>)}
                  </select><Check k={`lines.${i}.kind`} /></div>}
                {numIn(i, "netKg", tx("Net kg", "الصافي كغ"))}{numIn(i, "grossKg", tx("Gross kg", "القائم كغ"))}
              </div>}
              {(kind === "packing" && batched(code) || type === "INV" && medical(code)) && (() => {
                // the law's own fields on a food or medical line: starred, and why once under them while one is empty
                const star = (f: string) => law.some((x) => x.key === `lines.${i}.${f}`) && <span className="text-bad"> *</span>;
                const why = law.find((x) => missing.includes(x.key) && x.key.startsWith(`lines.${i}.`))?.why;
                return <div className="mt-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div><label htmlFor={`l${i}-batch`} className={label}>{tx("Batch", "التشغيلة")}{star("batch")}</label><input id={`l${i}-batch`} value={l.batch ?? ""} onChange={(e) => put(i, { batch: e.target.value })} className={cx(field, "ltr", mark(`lines.${i}.batch`))} /></div>
                    <div><label htmlFor={`l${i}-produced`} className={label}>{tx("Produced", "تاريخ الإنتاج")}{star("produced")}</label><input id={`l${i}-produced`} type="date" value={(l.produced ?? "").slice(0, 10)} onChange={(e) => put(i, { produced: e.target.value })} className={cx(field, "ltr", mark(`lines.${i}.produced`))} /></div>
                    <div><label htmlFor={`l${i}-expires`} className={label}>{tx("Expires", "تاريخ الانتهاء")}{star("expires")}</label><input id={`l${i}-expires`} type="date" value={(l.expires ?? "").slice(0, 10)} onChange={(e) => put(i, { expires: e.target.value })} className={cx(field, "ltr", mark(`lines.${i}.expires`))} /></div>
                  </div>
                  {why && <RequiredNote why={why} />}
                </div>;
              })()}
              {(type === "INV" || kind === "packing") && kw?.decree !== undefined && <div className="mt-3 max-w-xs">
                <label htmlFor={`l${i}-model`} className={label}>{tx("Model", "الطراز")}</label><input id={`l${i}-model`} value={l.model ?? ""} onChange={(e) => put(i, { model: e.target.value })} className={cx(field, "ltr")} /></div>}
              {/* a vehicle's year of manufacture: its tariff line and whether it may be imported turn on it */}
              {type === "INV" && !!code && onList(VEHICLES, code) && <div className="mt-3 max-w-xs">
                <label htmlFor={`l${i}-year`} className={label}>{tx("Year of manufacture", "سنة الصنع")}{law.some((x) => x.key === `lines.${i}.year`) && <span className="text-bad"> *</span>}</label>
                <input id={`l${i}-year`} type="number" inputMode="numeric" min={1900} max={2100} step={1} value={l.year ?? ""} onChange={(e) => put(i, { year: e.target.value === "" ? undefined : Number(e.target.value) })} className={cx(field, "ltr", mark(`lines.${i}.year`))} /><Check k={`lines.${i}.year`} /></div>}
            </li>
          );
        })}
      </ol>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange([...lines, blank(lines[lines.length - 1]?.origin ?? origin)])} className={btn.ghost}><Plus className="size-4" />{tx("Add a line", "أضيفوا بنداً")}</button>
        {kind === "invoice" && type !== "PROFORMA" && !weights && <button type="button" onClick={() => setWeighed(true)} className={btn.ghost}><Plus className="size-4" />{tx("Add packages and weights", "أضيفوا الطرود والأوزان")}</button>}
      </div>
    </div>
  );
}

/** Another certificate of origin the file asks (a duty-free origin's, PAAF's, the credit's), or one already sent for the
 * invoice; a party's own ask stands for none (engine.ts isAsk). */
const packingIn = (s: Shipment) => s.checklist.some((i) => i.type === "PL" && !i.question && !!i.doc);
const otherOrigin = (s: Shipment) => s.checklist.some((i) => i.type === "COO" && !i.question && !isAsk(i) && (i.rule !== "O-COO-INV" || !!i.doc));

/**
 * On the commercial invoice: the certificate of origin and the packing list it can stand in for (Customs Instruction
 * 43/2024), one row each, saying whether the file will need it and what would make it unnecessary. The certificate's
 * row only where the invoice decides it (goods from outside the GCC and the Arab states, no other certificate on the
 * file); the packing list's while none is in, whether or not the file asks for one yet: this invoice decides it (the owner, 31 October).
 */
function StandsIn({ value, s, st }: { value: Entered; s: Shipment; st: Pick<State, "docs"> }) {
  const tx = useTx();
  const origin = originGroup(s.origin.country) === "other" && !otherOrigin(s);
  const packing = !s.bulk && !packingIn(s);
  if (!origin && !packing) return null;
  const lines = value.lines ?? [];
  // (what the packing list would hold: each line's packages and weights, and the marks, engine.ts detailedInvoice)
  const weighed = detailedInvoice(value);
  // (the sender's signature certifies what the invoice states: engine.ts statesOrigin)
  const stated = lines.length > 0 && statesOrigin(value);
  // (why the file needs a packing list whatever the invoice gives)
  const why = value.partial ? "partial" : packingKept(st, s);
  const kept = why === "partial" ? tx("in a partial shipment the packing list shows which of the invoice's goods this shipment carries", "في الشحنة الجزئية تبيّن قائمة التعبئة أيّ بضاعة الفاتورة تحملها هذه الشحنة")
    : why === "credit" ? tx("the letter of credit calls for it", "يطلبها الاعتماد المستندي")
    : why === "food" ? tx("for food it gives each item's batch and expiry date", "تذكر للأغذية تشغيلة كل صنف وتاريخ انتهائه") : undefined;
  const row = (name: string, needless: boolean, says: string) => (
    <li className="px-4 py-3">
      <div className="flex items-start gap-2">
        {needless ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted" />}
        <div className="min-w-0 text-[13px]"><span className="font-medium">{name}</span><span className="text-muted"> · {says}</span></div>
      </div>
    </li>
  );
  return (
    <div className="mt-4 rounded-xl border border-line">
      <div className="border-b border-line px-4 py-2.5">
        <div className="text-[13px] font-semibold">{tx("Certificate of origin and packing list", "شهادة المنشأ وقائمة التعبئة")}</div>
        <p className="text-[12px] text-muted">{tx("The invoice can stand in for either (Customs Instruction 43/2024).", "يمكن أن تقوم الفاتورة مقام أيٍّ منهما (التعليمات الجمركية 43/2024).")}</p>
      </div>
      <ul className="divide-y divide-line">
        {origin && row(tx("Certificate of origin", "شهادة المنشأ"), stated,
          stated ? tx("Not needed: every line gives its origin, and your signature certifies it.", "لا تلزم: يذكر كل بند منشأه، ويصدّق عليه توقيعكم.")
            : tx("Needed, unless every line above gives its origin.", "تلزم، ما لم يذكر كل بند أعلاه منشأه."))}
        {packing && row(tx("Packing list", "قائمة التعبئة"), !kept && weighed,
          kept ? `${tx("Needed:", "تلزم:")} ${kept}.`
            : weighed ? tx("Not needed: every line gives its packages and weights, and the invoice its shipping marks.", "لا تلزم: يذكر كل بند طروده وأوزانه، وتذكر الفاتورة علامات الشحن.")
            : tx("Needed, unless every line above gives its packages, net weight and gross weight, and the invoice its shipping marks.", "تلزم، ما لم يذكر كل بند أعلاه طروده ووزنه الصافي والقائم، وتذكر الفاتورة علامات الشحن."))}
      </ul>
    </div>
  );
}

/** The documents a credit calls for, ticked as it lists them: the usual ones first, the rest on demand. */
function Calls({ value, usual, names, seller, onChange }: { value: Entered["calls"] & {}; usual: Entered["calls"] & {}; names: Partial<Record<DocType, Bi>>; seller?: Bi; onChange: (v: NonNullable<Entered["calls"]>) => void }) {
  const tx = useTx();
  const { L } = useT();
  const [more, setMore] = useState(false);
  // (not one the file's own document already stands for under its name: its sea waybill)
  const rest = BANK_TYPES.filter((t) => !usual.includes(t) && !Object.values(names).some((n) => n?.en === DOC[t].name.en));
  const shown = [...usual, ...rest.filter((t) => more || value.includes(t))];
  const box = (t: (typeof BANK_TYPES)[number]) => (
    <label key={t} className="flex items-center gap-2 text-[13px]">
      <input type="checkbox" checked={value.includes(t)} onChange={(e) => onChange(e.target.checked ? [...value, t] : value.filter((x) => x !== t))} className="size-4 shrink-0 accent-sea-500" />
      {L(names[t] ?? DOC[t].name)}
    </label>
  );
  return (
    <fieldset>
      <legend className={label}>{tx("Documents it calls for", "المستندات التي يطلبها")}</legend>
      {/* what they are: the beneficiary's presentation, later; Sila asks for them once the credit is in */}
      <p className="-mt-0.5 mb-2 text-[12px] text-muted">{tx(`What ${seller ? L(seller) : "the beneficiary"} presents to you after shipment. Sila asks ${seller ? L(seller) : "it"} for them once the credit is in.`, `ما يقدّمه ${seller ? L(seller) : "المستفيد"} إليكم بعد الشحن. وتطلبها صلة منه بعد ورود الاعتماد.`)}</p>
      <div className="grid gap-1.5 sm:grid-cols-2">{shown.map(box)}</div>
      {!more && rest.some((t) => !value.includes(t)) && <button type="button" onClick={() => setMore(true)} className="mt-2 text-[12.5px] font-medium text-accent-text">{tx("Other documents", "مستندات أخرى")}</button>}
    </fieldset>
  );
}
