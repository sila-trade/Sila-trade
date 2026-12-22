// A sender filling a document's form in Sila. The server holds every document to the form's own rule however it is sent
// (actions.ts formStated, D591), so a test sends what the form would hold: the fields the test gives, and every field
// the form requires that the test left out, typed from the file the way a sender reads them off their document (its
// goods lines, the currency, the seller's bank, the consignee the payment calls for, the credit's usual documents).
// What the test gives always stands; nothing is invented that the form doesn't require. A test that means to send a
// document the form would refuse calls COMMANDS itself.
import { COMMANDS, type Entered } from "@core/actions";
import { formRequires } from "@core/agency";
import { asksBank, codesAt, partStart } from "@core/engine";
import { creditCallsOnFile } from "@core/bank";
import { clock, fabricating } from "@core/env";
import { DATED } from "@core/doc-fields";
import { kwDay } from "../../web/src/lib/format";
import { AIR, badCode, bareLine, kindOf, SEA as SEA_TYPES, STATES_AMOUNT, codedOn, TRANSPORT, weighsOnly } from "@core/entry-rules";
import { POSTS } from "@core/catalog";
import type { Actor } from "@core/policy";
import type { DocType, Line, Shipment, State } from "@core/types";
import { throughBanks } from "@core/types";

/** The seller's bank as the walks' suppliers state it (Bank of Ningbo), and an account in its plain form (not an IBAN). */
export const SELLER_PAY = { payBank: "Bank of Ningbo, Trade Finance", payBic: "BKNBCN2NXXX", payAccount: "6222 0212 3456 7890" };

const AT = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string | undefined, n: number) => new Date(new Date(iso ?? Date.now()).getTime() + n * 864e5).toISOString().slice(0, 10);

/** A port each origin's goods are loaded at, as UN/LOCODE lists it: where a file names none of its own. */
const LOADED_AT: Record<string, string> = { CN: "CNNGB", IN: "INNSA", SA: "SADMM", TH: "THLCH", TR: "TRIST", AE: "AEJEA", DE: "DEHAM", NO: "NOOSL", FR: "FRLEH", EG: "EGALY", BR: "BRSSZ",
  IR: "IRBND", AU: "AUSYD", JO: "JOAQJ", IQ: "IQUQR", OM: "OMSOH", KR: "KRPUS", IL: "ILHFA", ES: "ESVLC", VN: "VNSGN", JP: "JPTYO", KW: "KWSWK", US: "USNYC", IT: "ITGOA", GB: "GBFXT" };

/** The goods lines a sender types off the document: this supplier's own goods, as the file has them. A further supplier's
 * follow the earlier suppliers' (engine.ts partStart), unless the file marks each line with its supplier's part (a
 * supplier's own view of it). */
function linesFor(st: State, s: Shipment, part?: number): Line[] {
  const p = part ?? 1, marked = s.lines.some((l) => l.part !== undefined);
  const from = p > 1 ? partStart(st, s, p) : 0, to = s.checklist.some((i) => i.type === "INV" && !i.question && (i.part ?? 1) > p) ? partStart(st, s, p + 1) : s.lines.length;
  const mine = marked ? s.lines.filter((l) => (l.part ?? 1) === p) : s.lines.slice(from, to > from ? to : s.lines.length);
  // (a file whose goods aren't itemised yet, one opened without its lines: the goods it names, as one line, under a code
  // no agency's rules turn on, wooden office furniture)
  const lines = mine.length ? mine : s.lines.length ? s.lines
    : [{ desc: s.goods?.en ? s.goods : { en: "Goods", ar: "بضاعة" }, hs: "940330100000", qty: 1, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: s.origin.country }];
  return lines.map((l) => ({ ...l, origin: l.origin || s.origin.country }));
}
/** A document's own total (its packages, weights) spread over the lines a sender types: the whole on one line, else
 * shared evenly, the remainder on the first. */
const share = (total: number | undefined, n: number, i: number) => (total && total > 0 ? Math.floor(total / n) + (i === 0 ? total % n : 0) : undefined);

/** The batch the goods carry, as a certificate already on the file names it (a health certificate, an analysis), else one. */
const batchOnFile = (st: State, s: Shipment) =>
  s.checklist.flatMap((i) => (i.doc ? st.docs[i.doc]?.covers?.batches ?? [] : [])).find((x) => !!x?.trim()) ?? "B-1";

/** The document as its form would hold it: what the test gave, and what the form requires filled from the file. */
export function formFilled(st: State, s: Shipment, a: Actor, type: DocType, part: number | undefined, given: Entered | undefined): Entered | undefined {
  // (where Sila makes the documents up, the demo's way, no form is filled and none is held to its rule: actions.ts formStated)
  if (fabricating()) return given;
  const e: Entered = { ...(given ?? {}) };
  // (its own number, as printed on it: the least a sender types; a test that cares gives its own)
  if (!e.number?.trim()) e.number = `${type}-${s.id.slice(-4)}${part && part > 1 ? `-${part}` : ""}`;
  const k = kindOf(type), codes = codesAt(st, s, type, part), file = linesFor(st, s, part);
  if (k) {
    const typed = !e.lines?.length;
    // (lines it types itself carry only what the file's goods and the document's own totals give: nothing else made up)
    // (and an invoice's lines add up to the total it states, each at the price that makes it)
    const lines = typed ? file.map((l, i) => {
      const value = k === "invoice" ? share(Number(e.total) || undefined, file.length, i) : undefined, qty = l.qty || 1;
      return { ...l, packages: share(e.packages, file.length, i) ?? l.packages, grossKg: share(e.grossKg, file.length, i) ?? l.grossKg, netKg: share(e.netKg, file.length, i) ?? l.netKg,
        ...(value ? { qty, value, unitPrice: Math.round((value / qty) * 100) / 100 } : {}) };
    }) : e.lines!.map((l) => ({ ...l }));
    lines.forEach((l, i) => {
      const f = file[i] ?? file[0];
      if (!l.desc?.en?.trim()) l.desc = f.desc;
      if (codedOn(type, codes, i) && badCode(l.hs, codes[i])) l.hs = f.hs;
      if (k !== "packing" && type !== "INV" && !bareLine(type) && !l.origin) l.origin = f.origin;
      // (a line's value is its quantity at its unit price, as the invoice's own arithmetic has it: Sila checks it)
      if (k === "invoice") {
        if (!(l.qty > 0)) l.qty = f.qty || 1;
        if (!(l.value > 0)) l.value = l.unitPrice > 0 ? Math.round(l.qty * l.unitPrice * 100) / 100 : f.value || 1000;
        if (!(l.unitPrice > 0)) l.unitPrice = Math.round((l.value / l.qty) * 100) / 100;
      }
      // (what the form requires that neither the file nor the document gives: the least a sender could type)
      if (weighsOnly(type)) { if (!(l.grossKg > 0) && !(l.netKg > 0)) l.netKg = f.netKg || 1000; }
      else if (k === "packing") { if (!(l.packages > 0)) l.packages = f.packages || 1; if (!(l.grossKg > 0)) l.grossKg = f.grossKg || 10; }
    });
    e.lines = lines;
    // and on lines it typed itself, what the file asks this document to state (agency.ts formRequires: the law's, a
    // vehicle's year, food's batch, dates and package size; the credit's, an invoice's origin, packages, weights and marks), as the form
    // marks them; a test that gives its own lines gives these itself
    if (typed) for (const r of formRequires(st, s, type, { lines })) {
      if (r.key === "marks") { if (!e.marks?.trim()) e.marks = `${s.id} / KUWAIT`; continue; }
      const m = /^lines\.(\d+)\.(\w+)$/.exec(r.key), at = m ? Number(m[1]) : -1, l = m ? (lines[at] as Line & Record<string, unknown>) : undefined;
      if (!l || (l[m![2]] !== undefined && l[m![2]] !== "" && l[m![2]] !== 0)) continue;
      const f = (file[at] ?? file[0]) as Line & Record<string, unknown>;
      // (food's dates by the file's own shipping day, never the machine's: made sixty days before the goods left, good a
      // year after; a production date by the machine's day fell after a certificate the walk dated before shipping)
      l[m![2]] = m![2] === "year" ? 2024 : m![2] === "batch" ? batchOnFile(st, s) : m![2] === "produced" ? addDays(s.etd ?? AT(), -60) : m![2] === "expires" ? addDays(s.etd ?? AT(), 365) : m![2] === "packSize" ? (f.packSize || "25 kg")
        : m![2] === "origin" ? f.origin || s.origin.country : m![2] === "packages" ? (f.packages || 1) : m![2] === "netKg" ? (f.netKg || 900) : m![2] === "grossKg" ? (f.grossKg || 1000) : f[m![2]];
    }
  }
  // (the date printed on it, where the form requires one: the day it is sent, as a sender's own paper of that day reads)
  if (DATED.includes(type) && !e.date?.trim()) e.date = kwDay(clock());
  if ((k === "invoice" || STATES_AMOUNT[type]) && !e.currency) e.currency = s.currency || "USD";
  // (a bill of exchange is drawn for the invoice's amount, as its seller draws it: the file's invoice, to the cent)
  const invoiced = type === "BOE" ? s.docs.map((d) => st.docs[d]).find((d) => d?.type === "INV" && d.total)?.total : undefined;
  if (STATES_AMOUNT[type] && !(Number(e.total) > 0)) e.total = invoiced ?? (Math.round(s.lines.reduce((x, l) => x + (l.value || 0), 0)) || 10_000);
  if (type === "LC" && !e.validUntil) e.validUntil = addDays(s.eta, 30);
  // (what a credit calls for unless its applicant ticks more, the transport document as the file holds it: the form
  // offers more, ticked by hand, nothing ticked for it: entry.tsx Calls)
  if (type === "LC" && !e.calls?.length) e.calls = creditCallsOnFile(st, s) as Entered["calls"];
  // the consignee the transport document names: under a credit or a collection, the bank's order or the shipper's
  // (a paper bill), else the importer
  // (the manifest's particulars, as the sender reads them off the transport document: the place the goods were loaded at,
  // picked from the list (the file's own, else the first its country's list has), the packages and the gross weight the
  // file's goods add up to)
  if (TRANSPORT.includes(type)) {
    if (!e.pol?.trim() && !e.polCode) e.polCode = s.origin.locode ?? LOADED_AT[s.origin.from ?? s.origin.country] ?? "CNNGB";
    // (as the file's packing list, else its invoice, states them; else the file's goods, as a packing list's lines are typed)
    const packed = s.docs.map((d) => st.docs[d]).filter((d) => d && (d.type === "PL" || d.type === "INV" || d.type === "WEIGHT"))
      .sort((x, y) => (x!.type === "PL" ? -1 : 1) - (y!.type === "PL" ? -1 : 1))[0];
    if (!s.bulk && !(Number(e.packages) > 0)) e.packages = packed?.packages || s.lines.reduce((n, l) => n + (l.packages || 1), 0) || 1;
    if (!(Number(e.grossKg) > 0)) e.grossKg = packed?.grossKg || s.lines.reduce((n, l) => n + (l.grossKg || 10), 0) || 10;
  }
  // (the file's forwarder says whose transport document it sends: its own house bill, unless the test says otherwise)
  if (TRANSPORT.includes(type) && a.org === s.forwarder && !e.issuedAs) e.issuedAs = "house";
  if (TRANSPORT.includes(type) && e.consignee === undefined && !e.consigneeName?.trim()) e.consignee = s.payment === "lc" || s.payment === "cad" ? (s.billKind === "paper" ? s.exporter : s.bank ?? s.importer) : s.importer;
  // (a delivery order names the transport document it releases the goods under: the file's, as its agent issues it)
  if (type === "DO" && !e.releases?.trim()) e.releases = [...s.docs].reverse().map((d) => st.docs[d]).find((d) => d && TRANSPORT.includes(d.type))?.number || `BL-${s.id.slice(-4)}`;
  // (a bill of title under a credit or a collection says whether it is made out to order: to order, as those usually ask)
  if ((type === "BL" || type === "FBL") && throughBanks(s) && !e.madeOut) e.madeOut = "to_order";
  // (and whether it is shipped on board or received for shipment: shipped, as most bills a bank takes are)
  if (SEA_TYPES.includes(type) && type !== "EBL" && throughBanks(s) && !e.boarding) e.boarding = "shipped";
  // places are picked from the list: the file's own port of loading, and Kuwait's port or airport
  if ((TRANSPORT.includes(type) || type === "INSCERT" || type === "INSPOL") && e.pol?.trim() && !e.polCode) e.polCode = s.origin.locode ?? "CNNGB";
  if ((type === "INSCERT" || type === "INSPOL") && e.pod?.trim() && !e.podCode) e.podCode = POSTS[s.post]?.locode ?? (AIR.includes(type) ? "KWKWI" : "KWSWK");
  // the seller's bank, where money moves on the document: the account its verification holds, else the walks' own
  if (asksBank(type, s.payment)) {
    const verified = st.orgs[s.exporter]?.kyb?.given?.iban;
    if (!e.payBank?.trim()) e.payBank = SELLER_PAY.payBank;
    if (!e.payBic?.trim()) e.payBic = SELLER_PAY.payBic;
    if (!e.payAccount?.trim()) e.payAccount = verified || SELLER_PAY.payAccount;
  }
  if (type === "HEALTH" && !e.verifyRef?.trim() && formRequires(st, s, type, {}).some((r) => r.key === "verifyRef")) e.verifyRef = `HC-${s.id}`;
  // (the premium of the buyer's own insurance, which customs adds to the value: the insurer's figure, a modest one)
  if (e.premium === undefined && formRequires(st, s, type, {}).some((r) => r.key === "premium")) { e.premium = 25; e.currency ??= s.currency; }
  // (and the law's fields on the document itself, as its sender would type them: the maker an invoice names for the
  // Ministry of Health, the seller where it makes its own goods, Resolution 340/2025 Art. 3)
  const seller = s.checklist.find((i) => i.type === type && (part === undefined || i.part === part))?.owner ?? s.exporter;
  for (const r of formRequires(st, s, type, { lines: e.lines })) {
    if (r.key === "producerName" && !e.producerName?.trim()) e.producerName = st.orgs[seller]?.name.en ?? "Maker";
    // (the marks a credit asks the invoice to state where it calls for no packing list, R1-6)
    if (r.key === "marks" && !e.marks?.trim()) e.marks = `${s.id} / KUWAIT`;
  }
  if (type === "ENTRYDECL" && e.dutyPaid === undefined) e.dutyPaid = true;
  // (the duty paid there is credited against its entitlement number, from the declaration's barcode: Customs Instruction 104/2017)
  if (type === "ENTRYDECL" && e.dutyPaid && !e.entitlement?.trim()) e.entitlement = "4471029983";
  if (type === "KTIR" && !e.body?.trim()) e.body = "SGS";
  if (type === "KTIR" && !e.ter?.number?.trim() && !e.gcc?.trim()) e.ter = { number: `TER-${s.id}`, tested: addDays(AT(), -240) };
  if ((type === "KTIR" || type === "DOCONF") && e.ter?.number?.trim() && !e.ter.tested) e.ter = { ...e.ter, tested: addDays(AT(), -240) };
  if (type === "DOCONF" && !e.basis) e.basis = "ce";
  if (type === "TYPE" && !e.covers?.models?.length) e.covers = { ...e.covers, models: s.lines.map((l) => l.model).filter((m): m is string => !!m).slice(0, 5).concat("MODEL-1").slice(0, 1) };
  // (what the form still refuses comes from the test's own figures: the server says so, as it would to the sender)
  return e;
}

type Docs = Pick<typeof COMMANDS, "submitDocument" | "addDocument">;
/** The document commands as a sender uses them through the form, over the commands the test calls (a walk's own wrapper,
 * which counts every command, or COMMANDS itself). */
export function formOf(commands: Docs) {
  return {
    submitDocument(...[st, a, shipId, key, file, via, confirmed, entered]: Parameters<Docs["submitDocument"]>) {
      const s = st.shipments.find((x) => x.id === shipId), it = s?.checklist.find((i) => i.key === key);
      return commands.submitDocument(st, a, shipId, key, file, via, confirmed, s && it ? formFilled(st, s, a, it.type, it.part, entered) : entered);
    },
    addDocument(...[st, a, shipId, type, file, entered, replaces]: Parameters<Docs["addDocument"]>) {
      const s = st.shipments.find((x) => x.id === shipId);
      return commands.addDocument(st, a, shipId, type, file, s ? formFilled(st, s, a, type, undefined, entered) : entered, replaces);
    },
  };
}
export const FORM = formOf(COMMANDS);
