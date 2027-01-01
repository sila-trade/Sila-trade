import { travelsBy } from "./mode-words";
import { type Msg, msg, renderBi, fragment,  } from "./msg";
import { fmtAmount, fmtNum, fmtPrice } from "../format";
import { type Bi, arFem, listBi, listIn, lowerFirst, unitIn } from "../i18n";
import { billOfTitle, COUNTRY, docOn, POSTS, CARRIAGE_TYPES, termsWords } from "./catalog";
import { creditCallsFor, docOf, linesAnswering, paperOf } from "./engine";
import { BANK_TYPES, invoiceStatesUnderCredit } from "./bank";
import { incotermOf, termsOf } from "./incoterms";
import type { DocType, Shipment, State } from "./types";
import { financingKind } from "./money";
import { catalogued } from "./catalogued";

const b = (en: string, ar: string): Bi => ({ en, ar });
/** The transport documents a credit calls for, one per mode. */
const TRANSPORT: DocType[] = CARRIAGE_TYPES;

/** The file's delivery terms: the pro-forma invoice's, else the file's. */
const termOf = (st: Pick<State, "docs">, s: Shipment) => docOf(st, s, "PROFORMA")?.incoterm?.trim() || s.incoterm;

export type CreditRow = { k: Bi; v: Bi };

/**
 * The credit the importer asks its bank for, as the file states it: what the importer writes on the bank's own
 * application form and the bank keys into its system. From the supplier's pro-forma invoice, the importer's papers and
 * the file; nothing Sila doesn't hold. The application itself stays the bank's form.
 */
/** What the credit's draft calls for: the file's documents for a credit, but under EXW no transport document, which the
 * buyer's own carrier issues to the buyer and the seller never holds (Incoterms 2020 EXW A6/B6; OD-48). The credit the
 * bank issues decides what is presented. */
const draftCalls = (st: Pick<State, "docs">, s: Shipment) => creditCallsFor(st, s).filter((t) => incotermOf(s.incoterm).rule !== "EXW" || !CARRIAGE_TYPES.includes(t));
export function creditDetails(st: Pick<State, "docs" | "orgs" | "papers">, s: Shipment): CreditRow[] {
  const pf = docOf(st, s, "PROFORMA");
  const imp = st.orgs[s.importer], exp = st.orgs[s.exporter];
  // (the applicant notified on the bill by its name, or as the applicant)
  const applicant = { named: { key: imp ? "yes" : "no" }, imp: { text: imp?.short ?? b("", "") } };
  const il = paperOf(st, s.importer, "IL");
  const cur = (pf?.currency ?? s.currency ?? "").trim().toUpperCase();
  const n = (x: number) => b(fmtNum(x, "en"), fmtNum(x, "ar"));
  const amount = (x: number) => b(fmtAmount(x, cur, "en"), fmtAmount(x, cur, "ar")), price = (x: number) => b(fmtPrice(x, cur, "en"), fmtPrice(x, cur, "ar"));
  const country = (c?: string) => (c ? COUNTRY[c] ?? b(c, c) : undefined);
  const rows: (CreditRow | undefined)[] = [];
  // the registration number as entered, with or without its "CR"
  const cr = imp?.ids.cr?.replace(/^\s*CR[\s.:-]*/i, "");
  if (imp) rows.push({ k: catalogued("credit.t1"), v: fragment(msg("check.validity.pass", { certs: { list: [{ text: imp.name },
    ...(cr ? [{ msg: msg("credit.applicantCr", { cr: { code: cr } }) }] : []),
    ...(il?.number ? [{ msg: msg("credit.applicantLicence", { il: { docType: "IL" }, number: { code: il.number }, until: { date: il.validUntil } }) }] : [])], join: "dot" } })) });
  // the country once, where the city as entered already names it
  const place = (l: "en" | "ar") => { const c = exp?.city?.[l], k = country(exp?.country)?.[l]; return [c, k && !(c ?? "").includes(k) ? k : undefined]; };
  if (exp) rows.push({ k: catalogued("credit.t2"), v: b(listIn([exp.name.en, ...place("en")].filter(Boolean), "en", { and: false }), listIn([exp.name.ar, ...place("ar")].filter(Boolean), "ar", { and: false })) });
  // the beneficiary's bank, as its pro-forma states it: the bank the credit is advised to it through, and paid to
  if (pf?.payBank?.trim()) {
    rows.push({ k: catalogued("credit.t3"), v: fragment(msg("credit.payBank", { bank: { code: pf.payBank.trim() }, bic: { code: pf.payBic?.trim().toUpperCase() ?? "" }, account: { code: pf.payAccount?.trim() ?? "" } })) });
  }
  if (pf?.total !== undefined) rows.push({ k: catalogued("bankWords.t79"), v: fragment(msg("credit.amountAsProforma", { cur: { code: cur }, amount: { text: amount(pf.total) }, pro: { docType: "PROFORMA" }, number: { code: pf.number ?? "" } }), { s }) });
  // the goods as the proforma offers them; their codes and origin as the file has them (the proforma asks neither):
  // each proforma line paired with the file's line of the same goods, as the checks pair them (engine linesAnswering),
  // never by its place alone; where the file has one tariff line, every line is of it (audit t4-17: the code on the
  // first line only)
  const pfLines = pf?.lines ?? [], at = linesAnswering(s.lines, pfLines), fileOf = new Map<number, (typeof s.lines)[number]>();
  at.forEach((j, i) => { if (j !== undefined) fileOf.set(j, s.lines[i]); });
  const only = new Set(s.lines.map((x) => x.hs).filter(Boolean)).size === 1 ? s.lines[0] : undefined;
  pfLines.forEach((l, i) => {
    const line = fileOf.get(i) ?? only, hs = l.hs || line?.hs, o = country(l.origin || line?.origin || s.origin.country);
    rows.push({ k: catalogued("credit.t4"), v: fragment(msg("credit.goodsLine", { desc: { text: l.desc }, hs: { code: hs ?? "" }, qty: { text: n(l.qty) }, unit: { text: { en: unitIn(l.unit, "en"), ar: unitIn(l.unit, "ar") } }, cur: { code: cur }, price: { text: price(l.unitPrice) },
      origin: { key: o ? "yes" : "no" }, o: { text: o ?? b("", "") } })) });
  });
  const term = termOf(st, s);
  if (term) rows.push({ k: catalogued("credit.t5"), v: fragment(msg("credit.creditDetails.2", { term: { text: termsWords({ ...s, incoterm: term }) } })) });
  const from = country(s.origin.from ?? s.origin.country), to = POSTS[s.post]?.name;
  // with the day the goods are planned to leave: the latest shipment date the applicant gives falls on or after it
  rows.push({ k: catalogued("credit.t6"), v: fragment(msg("credit.creditDetails.3", { travelsBy: { text: travelsBy(s) }, from: { text: from ?? { en: "", ar: "" } }, to: { text: to ?? { en: "", ar: "" } }, etd: { date: s.etd }, to2: { key: to ? "yes" : "no" }, from2: { key: from ? "yes" : "no" } })) });
  // the terms the applicant asks (SWIFT MT700 44C, 31D, 48, 43P, 43T, 41a/42C), as it stated them: the bank's own form
  // takes them, and the credit it issues decides (audit t4-08)
  const ak = s.creditAsked;
  if (ak?.latestShipment) rows.push({ k: catalogued("credit.asked.latest"), v: fragment(msg("credit.asked.expiryAt", { date: { date: ak.latestShipment }, place: { key: "no" }, at: { code: "" } })) });
  if (ak?.expiry) rows.push({ k: catalogued("credit.asked.expiry"), v: fragment(msg("credit.asked.expiryAt", { date: { date: ak.expiry }, place: { key: ak.expiryPlace ? "yes" : "no" }, at: { code: ak.expiryPlace ?? "" } })) });
  if (ak?.presentationDays) rows.push({ k: catalogued("credit.asked.period"), v: fragment(msg("credit.asked.days", { n: { n: ak.presentationDays } })) });
  if (ak?.partials) rows.push({ k: catalogued("bankWords.t84"), v: fragment(msg("credit.asked.allowed", { ok: { key: ak.partials === "allowed" ? "yes" : "no" } })) });
  if (ak?.tranship) rows.push({ k: catalogued("bank.t2"), v: fragment(msg("credit.asked.allowed", { ok: { key: ak.tranship === "allowed" ? "yes" : "no" } })) });
  if (ak?.availableBy) rows.push({ k: catalogued("credit.asked.by"), v: fragment(msg("credit.asked.byHow", { how: { key: ak.availableBy }, days: { n: ak.usanceDays ?? 0 } })) });
  // the insurance, where the credit carries no insurance document: the applicant's own cover, or the seller's risk to
  // the destination under the D rules
  const t = termsOf(term);
  if (t?.insures !== "seller") rows.push({ k: catalogued("bank.t9"), v: t?.transitRisk === "seller"
    ? catalogued("credit.t7")
    // the applicant insures, the bank asking for the policy in its favour (the goods are its security); under Murabaha the
    // goods are the bank's while it owns them, insured for it (AAOIFI SS 8, 3/2/6–3/2/7; the owner, 3 November)
    : (() => {
      const who = { org: s.importer, or: msg("part.applicant") }, bk = s.bank && st.orgs[s.bank] ? { org: s.bank } : undefined;
      if (financingKind(s) === "murabaha") return bk
        ? renderBi(msg("credit.creditDetails.4", { who, bk }), { st })
        : renderBi(msg("credit.creditDetails.5", { who }), { st });
      return bk ? renderBi(msg("credit.creditDetails.6", { who, bk }), { st })
        : renderBi(msg("credit.creditDetails.7", { who }), { st });
    })() });
  // what the credit usually calls for from the beneficiary, presented after shipment (the applicant ticks them on its
  // bank's form), each with its term: the transport document made out to the issuing bank, which so holds the goods
  // until paid; under CIF or CIP the insurance certificate for 110% (UCP 600, Art. 28). Not what the bank needs now.
  const bank = s.bank ? st.orgs[s.bank]?.short : undefined;
  const bill = billOfTitle(s);
  const rule = incotermOf(term).rule;
  const call = (d: DocType, i: number): Bi => {
    const name = b(i ? lowerFirst(docOn(s, d).en) : docOn(s, d).en, docOn(s, d).ar);
    // (the document by its type, as the file names it: its capital where it opens the list)
    const said = (m: Msg) => (i ? fragment(m, { st, s }) : renderBi(m, { st, s }));
    // a bill to the issuing bank's order, as practice words it: its freight marking from who pays the carriage under the
    // delivery terms (C and D rules: prepaid; E and F: collect), and the applicant as the party the carrier notifies
    // (ISBP 821 E25-E26; B1, 8 Nov: the line gave neither)
    if (TRANSPORT.includes(d) && bank) return bill
      ? (() => {
        // (a charter party bill marks its freight as the charter party says: "freight payable as per charter party")
        const paid = s.bulk && termsOf(term)?.carriage !== "seller" ? fragment(msg("credit.n1", { d: { docType: "CHARTER" } }))
          : term ? (termsOf(term)?.carriage === "seller" ? catalogued("credit.t8") : catalogued("credit.t9")) : undefined;
        return listBi([said(msg("credit.toOrder", { doc: { docType: d }, bank: { org: s.bank ?? "" } })), ...(paid ? [paid] : []), fragment(msg("credit.notify", applicant))], { and: false });
      })()
      : said(msg("credit.consignedTo", { doc: { docType: d }, bank: { org: s.bank ?? "" }, ...applicant }));
    if (d === "INSCERT") return said(msg("credit.creditDetails.8", { v: { docType: d }, cIF: { code: `${rule || "CIF"}` } }));
    // the commercial invoice giving what stands for the certificate of origin and the packing list at customs (Customs
    // Instruction 43/2024), but what the credit calls for itself
    if (d === "INV") {
      const states = invoiceStatesUnderCredit(st, s), what = [...(states.origin ? [catalogued("credit.t10")] : []),
        ...(states.packing ? [catalogued("credit.t11")] : [])];
      return what.length ? said(msg("credit.stating", { doc: { docType: d }, fem: { key: arFem(name.ar) ? "yes" : "no" }, what: { list: what.map((x) => ({ text: x })) } })) : name;
    }
    return name;
  };
  // an eBL is presented electronically: the credit says so in its rules (eUCP 2.1), or the bank may want paper
  if (s.billKind === "ebl") rows.push({ k: catalogued("credit.t14"),
    v: catalogued("credit.t15") });
  const own = draftCalls(st, s), calls = own.map(call);
  rows.push({ k: catalogued("credit.t12"), v: renderBi(msg("credit.presents", { named: { key: exp ? "yes" : "no" }, exp: { text: exp?.short ?? b("", "") }, calls: { list: calls.map((x) => ({ text: x })), join: "semi" } })) });
  // the other documents the file asks of the seller that a credit may call for (a health or halal certificate): offered,
  // for the bank to call for or not, its choice (OD-52)
  const more = [...new Set(s.checklist.filter((i) => i.owner === s.exporter && BANK_TYPES.includes(i.type) && !own.includes(i.type) && !CARRIAGE_TYPES.includes(i.type)).map((i) => i.type))];
  if (more.length) rows.push({ k: catalogued("credit.t13"), v: listBi(more.map((t) => docOn(s, t)), { things: true }) });
  return rows.filter((r): r is CreditRow => !!r);
}
