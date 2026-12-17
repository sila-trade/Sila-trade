import { travelsBy } from "./mode-words";
import { type Msg, msg, renderBi, fragment } from "./msg";
import { fmtAmount, fmtNum, fmtPrice } from "../format";
import { type Bi, arFem, listBi, listIn, lowerFirst, unitIn } from "../i18n";
import { billOfTitle, COUNTRY, docOn, POSTS, CARRIAGE_TYPES, termsWords } from "./catalog";
import { creditCallsFor, docOf, paperOf } from "./engine";
import { BANK_TYPES, invoiceStatesUnderCredit } from "./bank";
import { incotermOf, termsOf } from "./incoterms";
import type { DocType, Shipment, State } from "./types";
import { financingKind } from "./money";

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
  if (imp) rows.push({ k: b("Applicant", "طالب الاعتماد"), v: fragment(msg("check.validity.pass", { certs: { list: [{ text: imp.name },
    ...(cr ? [{ msg: msg("credit.applicantCr", { cr: { code: cr } }) }] : []),
    ...(il?.number ? [{ msg: msg("credit.applicantLicence", { il: { docType: "IL" }, number: { code: il.number }, until: { date: il.validUntil } }) }] : [])], join: "dot" } })) });
  // the country once, where the city as entered already names it
  const place = (l: "en" | "ar") => { const c = exp?.city?.[l], k = country(exp?.country)?.[l]; return [c, k && !(c ?? "").includes(k) ? k : undefined]; };
  if (exp) rows.push({ k: b("Beneficiary", "المستفيد"), v: b(listIn([exp.name.en, ...place("en")].filter(Boolean), "en", { and: false }), listIn([exp.name.ar, ...place("ar")].filter(Boolean), "ar", { and: false })) });
  // the beneficiary's bank, as its pro-forma states it: the bank the credit is advised to it through, and paid to
  if (pf?.payBank?.trim()) {
    const parts = (l: "en" | "ar") => [pf.payBank!.trim(), pf.payBic?.trim() && `SWIFT ${pf.payBic.trim().toUpperCase()}`, pf.payAccount?.trim() && `${l === "en" ? "account" : "الحساب"} ${pf.payAccount.trim()}`].filter(Boolean).join(" · ");
    rows.push({ k: b("Beneficiary's bank (advising bank)", "بنك المستفيد (البنك المبلِّغ)"), v: b(parts("en"), parts("ar")) });
  }
  if (pf?.total !== undefined) rows.push({ k: b("Amount", "المبلغ"), v: fragment(msg("credit.amountAsProforma", { cur: { code: cur }, amount: { text: amount(pf.total) }, pro: { docType: "PROFORMA" }, number: { code: pf.number ?? "" } }), { s }) });
  // the goods as the proforma offers them; their codes and origin as the file has them (the proforma asks neither)
  (pf?.lines ?? []).forEach((l, i) => {
    const hs = l.hs || s.lines[i]?.hs, o = country(l.origin || s.lines[i]?.origin || s.origin.country);
    rows.push({ k: b("Goods", "البضاعة"), v: fragment(msg("credit.goodsLine", { desc: { text: l.desc }, hs: { code: hs ?? "" }, qty: { text: n(l.qty) }, unit: { text: { en: l.unit, ar: unitIn(l.unit, "ar") } }, cur: { code: cur }, price: { text: price(l.unitPrice) },
      origin: { key: o ? "yes" : "no" }, o: { text: o ?? b("", "") } })) });
  });
  const term = termOf(st, s);
  if (term) rows.push({ k: b("Delivery terms", "شرط التسليم"), v: fragment(msg("credit.creditDetails.2", { term: { text: termsWords({ ...s, incoterm: term }) } })) });
  const from = country(s.origin.from ?? s.origin.country), to = POSTS[s.post]?.name;
  // with the day the goods are planned to leave: the latest shipment date the applicant gives falls on or after it
  rows.push({ k: b("Shipment", "الشحن"), v: fragment(msg("credit.creditDetails.3", { travelsBy: { text: travelsBy(s) }, from: { text: from ?? { en: "", ar: "" } }, to: { text: to ?? { en: "", ar: "" } }, etd: { date: s.etd }, to2: { key: to ? "yes" : "no" }, from2: { key: from ? "yes" : "no" } })) });
  // the insurance, where the credit carries no insurance document: the applicant's own cover, or the seller's risk to
  // the destination under the D rules
  const t = termsOf(term);
  if (t?.insures !== "seller") rows.push({ k: b("Insurance", "التأمين"), v: t?.transitRisk === "seller"
    ? b("None in the credit: the beneficiary carries the risk to the destination", "لا تأمين في الاعتماد: يتحمّل المستفيد المخاطر حتى الوجهة")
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
        const paid = s.bulk && termsOf(term)?.carriage !== "seller" ? b("marked freight payable as per charter party", "مؤشراً عليه أن أجرة الشحن تُدفع وفق مشارطة الإيجار")
          : term ? (termsOf(term)?.carriage === "seller" ? b("marked freight prepaid", "مؤشراً عليه أن أجرة الشحن مدفوعة مقدماً") : b("marked freight collect", "مؤشراً عليه أن أجرة الشحن تُدفع عند الوصول")) : undefined;
        return listBi([said(msg("credit.toOrder", { doc: { docType: d }, bank: { org: s.bank ?? "" } })), ...(paid ? [paid] : []), fragment(msg("credit.notify", applicant))], { and: false });
      })()
      : said(msg("credit.consignedTo", { doc: { docType: d }, bank: { org: s.bank ?? "" }, ...applicant }));
    if (d === "INSCERT") return said(msg("credit.creditDetails.8", { v: { docType: d }, cIF: { code: `${rule || "CIF"}` } }));
    // the commercial invoice giving what stands for the certificate of origin and the packing list at customs (Customs
    // Instruction 43/2024), but what the credit calls for itself
    if (d === "INV") {
      const states = invoiceStatesUnderCredit(st, s), what = [...(states.origin ? [b("each line's origin", "منشأ كل بند")] : []),
        ...(states.packing ? [b("each line's packages, net and gross weight, and the shipping marks", "طرود كل بند ووزنه الصافي والقائم، وعلامات الشحن")] : [])];
      return what.length ? said(msg("credit.stating", { doc: { docType: d }, fem: { key: arFem(name.ar) ? "yes" : "no" }, what: { list: what.map((x) => ({ text: x })) } })) : name;
    }
    return name;
  };
  // an eBL is presented electronically: the credit says so in its rules (eUCP 2.1), or the bank may want paper
  if (s.billKind === "ebl") rows.push({ k: b("Applicable rules (field 40E)", "القواعد المطبّقة (الحقل 40E)"),
    v: b("EUCP LATEST VERSION: the eBL is presented electronically", "EUCP LATEST VERSION: يُقدَّم سند الشحن الإلكتروني إلكترونياً") });
  const own = draftCalls(st, s), calls = own.map(call);
  rows.push({ k: b("Documents to call for", "المستندات التي يطلبها الاعتماد"), v: renderBi(msg("credit.presents", { named: { key: exp ? "yes" : "no" }, exp: { text: exp?.short ?? b("", "") }, calls: { list: calls.map((x) => ({ text: x })), join: "semi" } })) });
  // the other documents the file asks of the seller that a credit may call for (a health or halal certificate): offered,
  // for the bank to call for or not, its choice (OD-52)
  const more = [...new Set(s.checklist.filter((i) => i.owner === s.exporter && BANK_TYPES.includes(i.type) && !own.includes(i.type) && !CARRIAGE_TYPES.includes(i.type)).map((i) => i.type))];
  if (more.length) rows.push({ k: b("Also asked of the seller, for the bank to call for or not", "مطلوبة أيضاً من البائع، ويقرر البنك طلبها أو لا"), v: listBi(more.map((t) => docOn(s, t)), { things: true }) });
  return rows.filter((r): r is CreditRow => !!r);
}
