import { counted, fragment, msg, renderBi, inLang } from "./msg";
import { fmtAmount, fmtDate, fmtFils, fmtNum, kwDay, roundTo } from "../format";
import { HOME } from "./home";
import { listBi, unitIn, type Bi, type Lang, listIn } from "../i18n";
import { DUTY_BASIS, inSentence } from "./exemptions";
import { CARRIAGE_TYPES, COUNTRY, docNamed, docOn, originGroup, PACKAGE_KINDS, paymentOf, POSTS, RULES, termsOf, termsWords, TRANSPORT_ITEMS } from "./catalog";
import { agentRoleOf, docOf, goodsLines, hash, inParts, invoiceCurrency, isAsk, repairAdded, lotsOf, lotsTotal, originClaims, paidAtEntry, partDocs, partStart, lineUnder, shippedInvoice, suppliersOf } from "./engine";
export { paidAtEntry } from "./engine";
import { CUSTOMS, govNeeds, govUses } from "./gov";
import { bodyName, INSTRUMENT } from "./law";
import { carriageOf, dischargedField, loadedField, modeTerms, sheetCraftField } from "./mode-words";
import { currentDocs, SALE_CHECKS } from "./view";
import { clock } from "./env";
import { declaredAt, declRates } from "./stage";
import { keptParties } from "./declared";
import { kgPer } from "./units";
import type { Doc, DocType, Line, Org, Shipment, State } from "./types";
import { atRates, dutyEstimate, FX_CBK, FX_CBK_MIRROR, hasRate, lineOf, ratesAsOf, toKwd, type ClaimGroup, type Who } from "./tariff";
import { customsValue, type ValuePart, valueRestsOn, valueUplift } from "./value";
import { draftBill, isSilaBill } from "./bills";
import { docIn, fromQuestion, rowDoc, rowDocId } from "./rows";
import { boxLabel, type FormBox } from "./declaration-form";

/** One value of the declaration, with the checked document it comes from. `id` marks real identifiers (set in mono).
 * `box`: the boxes of the customs declaration it goes in (declaration-form.ts), none where the form has none for it. */
export type SheetRow = { k: string; v: string; from?: Doc; id?: boolean; box?: readonly FormBox[]; group: SheetGroup };
/** The document a row's value comes from, as the sheet names it beside the value: none when the row is that document's
 * own (an import licence's number, a certificate's), whose heading already names it (D471, run L10 on Test). */
export const sheetSource = (s: Pick<Shipment, "checklist">, r: Pick<SheetRow, "k" | "from">, L: (x: Bi) => string): string | undefined => {
  if (!r.from) return undefined;
  // (several suppliers' documents read together: all of them, never the first one's version)
  const many = (r.from.parts ?? 1) > 1 ? SOURCES[r.from.type] : undefined;
  const name = many ?? docOn(s as Shipment, r.from.type, "short");
  return L(name).toLowerCase() === r.k.toLowerCase() ? undefined : L(name);
};
const SOURCES: Partial<Record<DocType, Bi>> = { INV: { en: "Invoices", ar: "الفواتير" }, PL: { en: "Packing lists", ar: "قوائم التعبئة" } };

/** The declaration's parts, as the customs declaration groups them. */
export type SheetGroup = "declaration" | "parties" | "transport" | "goods" | "value" | "documents";
export const SHEET_GROUPS: Record<SheetGroup, Bi> = {
  declaration: { en: "Declaration", ar: "البيان" },
  parties: { en: "Parties", ar: "الأطراف" },
  transport: { en: "Transport", ar: "النقل" },
  goods: { en: "Goods and packages", ar: "البضاعة والطرود" },
  value: { en: "Value and duty", ar: "القيمة والرسوم" },
  documents: { en: "Certificates and permits", ar: "الشهادات والتصاريح" },
};

type Words = { L: (b: Bi) => string; tx: (en: string, ar: string) => string; lang: Lang };

/** The check report's number: the file and the last step of its history, so any later change gives a new number. */
export const reportIdOf = (s: Shipment) =>
  `SCR-${s.id.slice(3)}-${hash(s.id + (s.events[s.events.length - 1]?.hash ?? "")).slice(-6).toUpperCase()}`;

/** What the importer reads about the duty once the declaration is filed: none to pay where Sila's estimate puts none on the goods. */
function dutyOnFilingNow(st: State, s: Shipment): Bi {
  if (paidAtEntry(st, s)) return { en: "The duty was paid at the goods' first point of entry into the GCC; the customs system doesn't charge it again.", ar: "سُدّدت الرسوم في منفذ دخول البضاعة الأول إلى دول المجلس، ولا يحصّلها النظام الجمركي مرة أخرى." };
  const est = sheetDuty(st, s);
  return est.rated && est.each.length && !est.unknown && est.kwd === 0
    // (Sila's estimate, never customs' assessment, which is customs' own and comes after filing: manual run M9 F118)
    ? { en: "Sila's estimate puts no duty on these goods. The customs system assesses it; any duty payment request comes to you on Customs eServices.", ar: "لا رسوم على هذه البضائع في تقدير صلة. ويقدّرها النظام الجمركي، وأي طلب لدفع الرسوم يصلكم على الخدمات الإلكترونية للجمارك." }
    // (delivered duty paid: the request still comes to the importer of record, and the supplier bears the duty: Incoterms
    // 2020 DDP A9)
    : termsOf(s.incoterm)?.sellerClears
      ? { en: "The duty payment request comes to you on Customs eServices; under DDP the supplier bears the duty.", ar: "يصلكم طلب دفع الرسوم على الخدمات الإلكترونية للجمارك، ويتحمّل المورد الرسوم بموجب شرط DDP." }
      : { en: "The duty payment request comes to you on Customs eServices.", ar: "يصلكم طلب دفع الرسوم على الخدمات الإلكترونية للجمارك." };
}

/**
 * Who made or sold each line's goods, for an anti-dumping duty in force on them: the producer its supplier's certificate
 * of origin names, then that supplier (regulation/antidumping.ts); and today. Each line by its own supplier and that
 * supplier's certificate: the one for its invoice, or one it sent itself (manual run M8 F83: the first supplier and one
 * certificate stood for every line, whichever supplier sold it). A certificate a party asked for apart (engine.ts isAsk)
 * is between the two and stands for none of the file's.
 */
export function makers(st: State, s: Shipment): (l: Pick<Line, "part">, at?: number) => Who {
  const who = lineMakers(st, s);
  return (l, at) => { const w = who(l, at); return { names: [w.producer, w.sellerName].filter((x): x is string => !!x), day: w.day, ...(s.origin.from ? { from: s.origin.from } : {}) }; };
}

/**
 * The company that made each line's goods, as the broker keys it in the customs system (Customs Instruction 143/2017
 * makes it mandatory; audit LKW-017): the producer its supplier's certificate of origin names, else that supplier where
 * it makes what it sells. Undefined where neither says (a trader's goods with no certificate naming the maker): the
 * broker asks it of the supplier.
 */
export function producerOf(st: State, s: Shipment): (l: Pick<Line, "part">, at?: number) => string | undefined {
  const who = lineMakers(st, s);
  return (l, at) => { const w = who(l, at); return w.producer ?? (st.orgs[w.seller]?.activity === "maker" ? w.sellerName : undefined); };
}

/** Each line's supplier and the producer its certificate of origin names (makers, producerOf). */
function lineMakers(st: State, s: Shipment): (l: Pick<Line, "part">, at?: number) => { producer?: string; seller: string; sellerName?: string; day: string } {
  // measures in force on the declaration's day, in Kuwait (audit DAT-06): the day it was filed or approved, else today
  const day = kwDay(declaredAt(s) ?? clock()), name = (o?: string) => (o ? st.orgs[o]?.name.en : undefined);
  const asked = new Set(s.checklist.filter(isAsk).map((i) => rowDocId(i)));
  const certs = currentDocs(st, s).filter((id) => !asked.has(id)).map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "COO");
  const one = suppliersOf(s).length < 2;
  const relreq = RULES.find((r) => r.id === "G-RELREQ"), medical = !!relreq && s.checklist.some((i) => i.rule === "G-RELREQ");
  const medicalLine = (at: number) => lineUnder(s, relreq ? [relreq] : [])(s.lines[at]?.hs);
  // (a line's invoice: its part where it carries one, an importer's line standing in for an invoice not in yet; else by
  // its place among the invoices' lines, each further invoice's after the earlier ones', engine.ts partStart)
  const invs = s.checklist.filter((i) => i.type === "INV" && !!i.part && i.part > 1 && !fromQuestion(i)).sort((a, b) => a.part! - b.part!);
  const partAt = (at?: number) => (at === undefined ? undefined : [...invs].reverse().find((i) => at >= partStart(st, s, i.part!))?.part);
  return (l, at) => {
    const part = l.part && l.part > 1 ? l.part : partAt(at);
    const seller = part ? invs.find((i) => i.part === part)?.owner ?? s.exporter : s.exporter;
    const row = s.checklist.find((i) => i.type === "COO" && (i.part ?? 1) === (part ?? 1) && docIn(i) && !fromQuestion(i) && !isAsk(i));
    const coo = (row ? rowDoc(st, row) : undefined) ?? certs.find((d) => d.submittedBy === seller) ?? (one ? certs[0] : undefined);
    // (else the maker the line's invoice names: the Ministry of Health's invoice states it, Resolution 340/2025 Art. 3;
    // run C5, 14 December, "Producer not stated: ask the supplier" beside an invoice naming Maison Lys)
    const invRow = s.checklist.find((i) => i.type === "INV" && (i.part ?? 1) === (part ?? 1) && docIn(i) && !fromQuestion(i) && !isAsk(i));
    const inv = invRow ? rowDoc(st, invRow) : undefined;
    // (the invoice's one maker box is asked for the Ministry of Health's goods: on a file of other goods beside them it
    // names their maker, never the rice's or the kettles'; run C13. A GCC national product's maker stands for every line)
    const maker = !medical || originGroup(s.origin.country) === "gcc" || at === undefined || medicalLine(at);
    return { producer: (coo?.producer ? name(coo.producer) : coo?.producerName) || (maker ? (inv?.producer ? name(inv.producer) : inv?.producerName) : undefined) || undefined, seller, sellerName: name(seller), day };
  };
}

/** Whether a line's producer is asked for: goods made or packed by someone; a bulk commodity shipped loose (grain, ore)
 *  has no maker to name (run C7: "Producer not stated: ask the supplier" beside bulk wheat). */
export const producerOwed = (s: Pick<Shipment, "bulk">, packages?: number) => !(s.bulk && !packages);

/** The groups whose duty-free origin claim fails (its certificate doesn't bear it out): each line of such a group is
 * estimated at the tariff's rate and says so beside it (`claimFails`), as the summary does; a line of the other group keeps its 0%. */
export const claimsUnmet = (st: State, s: Shipment): ReadonlySet<ClaimGroup> => new Set(originClaims(st, s).filter((c) => c.state === "fail").map((c) => c.group));

/** Sila's duty estimate for the file's invoice lines, on the customs value (the same figure on the sheet, its items and the PDF). */
function sheetDutyNow(st: State, s: Shipment) {
  const inv = docOf(st, s, "INV");
  // (goods returned after repair abroad: the duty falls only on the value the repair added, a share of the invoice's)
  const ex = s.dutyExempt, total = inv?.total ?? (inv?.lines ?? []).reduce((a, l) => a + (l.value ?? 0), 0);
  const added = repairAdded(st, s), share = ex?.basis === "repaired" && added !== undefined && total > 0 ? Math.min(1, added / total) : 1;
  // (a duty-free origin claim the certificate doesn't bear out: the tariff's rate, as the origin check says; audit ASG-05)
  const lines = inv?.lines?.length ? goodsLines(st, s) : [], cur = inv?.currency?.trim().toUpperCase() || s.currency, up = valueUplift(customsValue(st, s));
  // (box 28 once: the items' values add up to the value row's, audit DT-07; goods repaired abroad declare the whole value
  // and pay on a share of it, so their items keep their own)
  const v = customsValue(st, s);
  const est = dutyEstimate(lines, { currency: cur }, up * share, ex && ex.basis !== "repaired" ? ex.codes : [], makers(st, s), claimsUnmet(st, s), share === 1 && v.rated && v.invoice ? v.kwd : undefined);
  // (duty paid at the goods' first point of entry into the GCC: none here)
  const entry = !!paidAtEntry(st, s), fils = (x: number) => roundTo(HOME.currency.code, x);
  // each item as the customs declaration states it (declaration-form.ts): its value in dinars with the freight and
  // insurance its terms leave out (box 28, at the rate of the currency row, boxes 26 and 27), the anti-dumping duty on
  // its own (box 37B, under its bulletin, 37A) and the customs duty (box 31), the two adding up to the line's estimate
  // (audit DEC-05, DEC-07). No VAT or excise: Kuwait levies neither, and Sila never computes them (boxes 48A, 48B).
  const each = est.each.map((x, i) => {
    const kwd = entry ? 0 : x.kwd, value = toKwd(lines[i].value, lines[i].currency ?? cur);
    // (each duty from the item's value in dinars, as box 28 states it, rounded half up: audit DT-06)
    const antiDumpingKwd = entry || !x.antiDumping ? 0 : Math.min(kwd, fils(fils(value * up * share) * x.antiDumping.rate / 100));
    // (the measure by its bulletin where Sila holds it, and always by the instrument applying it, for the broker to look up)
    return { ...x, kwd, cifKwd: share === 1 ? x.cifKwd : fils(value * up), antiDumpingKwd, dutyKwd: fils(kwd - antiDumpingKwd),
      bulletin: x.antiDumping?.bulletin, measure: x.antiDumping ? INSTRUMENT[x.antiDumping.law]?.short : undefined };
  });
  const kwd = entry ? 0 : est.kwd, antiDumpingKwd = fils(each.reduce((a, x) => a + x.antiDumpingKwd, 0));
  // (the totals: box 48 the customs duty, 48C the anti-dumping duty)
  return { ...est, kwd, each, antiDumpingKwd, dutyKwd: fils(kwd - antiDumpingKwd), cifKwd: fils(each.reduce((a, x) => a + x.cifKwd, 0)) };
}

/**
 * Sila's duty estimate in words, as the sheet, the filing step and the package say it: duty-free as GCC goods only as far
 * as the certificate bears the claim out (as the file and customs see it), the duty otherwise; none when unrated.
 */

/**
 * Commercial samples: goods of no commercial value worth up to SAR 5,000, or the same in another currency, are exempt
 * from duty (GCC Common Customs Law Art. 104 bis), under the conditions customs' Director General sets against their use
 * in trade. No body decides it beforehand: the broker claims it on the declaration, and customs grants it or not there.
 * The sheet states the claim and the duty it would lift (owner, 13 November; manual run M7, F74).
 */
export const SAMPLES_LIMIT_SAR = 5000;
function samplesClaimNow(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): { valueKwd: number; limitKwd: number } | undefined {
  if (s.payment !== "ncv" || s.dutyExempt) return undefined;
  const inv = docOf(st, s, "INV");
  if (!inv) return undefined;
  const total = inv.total ?? (inv.lines ?? []).reduce((a, l) => a + (l.value ?? 0), 0);
  const valueKwd = toKwd(total, inv.currency?.trim().toUpperCase() || s.currency), limitKwd = toKwd(SAMPLES_LIMIT_SAR, "SAR");
  return Number.isFinite(valueKwd) && Number.isFinite(limitKwd) && valueKwd <= limitKwd ? { valueKwd, limitKwd } : undefined;
}

/**
 * The duty as the sheet says it where the file pays on terms of its own (an exemption, the duty paid at the first point
 * of entry, samples claimed exempt), for every screen that shows an estimate: one figure and one reason everywhere.
 */
export const ownDuty = (st: State, s: Shipment, w: Words): string | undefined => (s.dutyExempt || paidAtEntry(st, s) || samplesClaim(st, s) ? dutySaid(st, s, w) : undefined);

/** `customs`: the customs duty alone, as the declaration's box 48 states it, the anti-dumping duty in box 48C apart */
function dutySaidNow(st: State, s: Shipment, { tx, lang }: Words, part: "all" | "customs" = "all"): string | undefined {
  const entry = paidAtEntry(st, s);
  if (entry) { const at = entry.issuedIn ? COUNTRY[entry.issuedIn] : undefined;
    return inLang(tx, msg("filing.dutySaid.1", { at: { text: at ?? { en: "", ar: "" } }, number: { code: `${entry.number}` }, at2: { key: at ? "yes" : "no" } })); }
  const all = sheetDuty(st, s);
  const est = part === "customs" ? { ...all, kwd: all.dutyKwd, each: all.each.map((x) => ({ ...x, kwd: x.dutyKwd })) } : all;
  if (!est.each.length) return undefined;
  // commercial samples claimed exempt: none if customs grants it, the duty otherwise (samplesClaim)
  if (samplesClaim(st, s) && est.rated && est.kwd > 0) return inLang(tx, msg("filing.duty.samples", { duty: { money: est.kwd, fils: true } }));
  // a body's duty exemption for the shipment: none on the lines it covers (customs applies it on the declaration); goods
  // returned after repair, the duty on the value the repair added
  const ex = s.dutyExempt, named = ex ? DUTY_BASIS[ex.basis].name : undefined;
  if (ex?.basis === "repaired") return est.rated ? inLang(tx, msg("filing.duty.repaired", { duty: { money: est.kwd, fils: true }, named: { text: { en: inSentence(named!.en), ar: named!.ar } }, ref: { code: ex.ref } }))
    : inLang(tx, msg("filing.dutySaid.2", { named: { text: named!, noun: true }, ref: { code: `${ex.ref}` } }));
  if (ex && named && est.each.some((x) => x.exempt)) {
    if (est.each.every((x) => x.exempt || x.free)) return inLang(tx, msg("filing.dutySaid.3", { named: { text: named, noun: true }, ref: { code: `${ex.ref}` } }));
    if (!est.rated) return undefined;
    return inLang(tx, msg("filing.duty.exemptLeftOut", { duty: { money: est.kwd, fils: true }, named: { text: { en: inSentence(named.en), ar: named.ar } }, ref: { code: ex.ref } }));
  }
  // (the customs duty alone at none, beside an anti-dumping duty in box 48C: none of it is "duty-free")
  if (part === "customs" && all.antiDumpingKwd > 0 && est.rated && est.kwd === 0) return fmtFils(0, lang);
  // 0% on every line in the tariff (and no origin claim behind it): nothing to convert into dinars
  if (est.each.every((x) => x.tariff && !x.gcc && !x.arab && !x.specific && x.rate === 0)) return tx("None, as the goods are duty-free", "لا رسوم، فالبضاعة معفاة");
  // (GCC goods, and Arab goods under GAFTA: the sheet reads either claim as the check does; OD-76)
  if (!est.each.every((x) => x.gcc || x.arab)) return !est.rated ? undefined : est.kwd === 0 && !est.each.some((x) => !x.tariff) ? tx("None, as the goods are duty-free", "لا رسوم، فالبضاعة معفاة") : fmtFils(est.kwd, lang);
  // GCC goods whose certificate bears the claim out owe none, whatever the invoice's currency: no rate needed to say so
  // (each group's claim on a file with goods of both: the duty is what the claims not borne out leave owed; engine.ts originClaims)
  const coo = docOf(st, s, "COO"), claims = originClaims(st, s), claim = claims[0], unmet = claims.filter((c) => c.state !== "pass" && c.state !== "warn"), met = !unmet.length;
  if (!met && !est.rated) return undefined;
  // (a claim the certificate fails: the sheet's own estimate of its lines, one figure on the sheet and here, audit 4 RL-03;
  // a claim not yet shown: what it would cost if it failed, the claim's stake)
  const owed = est.each.reduce((a, x) => a + (x.claimFails ? x.kwd : 0), 0) + unmet.filter((c) => c.state !== "fail").reduce((a, c) => a + c.stake, 0);
  // (two suppliers' certificates read together carry both numbers: "under certificates A and B", never "certificate A, B";
  // audit of 15 November)
  const nums = (coo?.number ?? "").split(/\s*,\s*/).filter(Boolean);
  if (!owed) return renderBi(msg("filing.gccNone", { arab: { key: claim?.group === "arab" ? "yes" : "no" }, n: { n: nums.length }, nums: { list: nums.map((code) => ({ code })) } }))[lang];
  return inLang(tx, msg("filing.duty.claim", { met: { key: unmet.some((c) => c.state === "fail") ? "fail" : "unshown" }, duty: { money: owed, fils: true }, coo: { docType: "COO" } }), { s });
}

/** What the declaration sheet's certificates and permits never list besides the transport documents (catalog.ts
 * CARRIAGE_TYPES), each with a row of its own or no place on a declaration: the invoice and packing list, the delivery
 * order and pre-clearance, the freight and insurance, the credit, the appointment, Sila's own and the payment's papers. */
const NOT_PAPERS: DocType[] = ["INV", "PL", "DO", "PRE", "FREIGHT", "INSCERT", "INSPOL", "LC", "MANDATE", "DECL", "CHECKREP", "BOE", "PROFORMA"];
/**
 * The declaration's values, grouped as the customs declaration groups them, each from a checked document: the same
 * rows on the sheet, in the filing package and in its PDF.
 */
/**
 * The checked document the declaration's marks and numbers come from: the packing list, else the invoice. A bulk file's
 * invoice doesn't stand for its packing list (its packages are the weight certificate's), yet the marks it states are
 * the goods' marks; the sheet and the WCO data read them here alike (manual run 7, M117: bagged rice on a charter, the
 * invoice's "BAYAN / KUWAIT / PBE-0412", the sheet's "—", the WCO data's none).
 */
export const marksDoc = (st: State, s: Shipment): Doc | undefined => [docOf(st, s, "PL"), docOf(st, s, "INV")].find((d) => !!d?.marks?.trim());

function sheetRowsNow(st: State, s: Shipment, broker: Org, { L, tx, lang }: Words): SheetRow[] {
  const imp = st.orgs[s.importer], exp = st.orgs[s.exporter];
  const sellers = [...new Set([exp?.id, ...partDocs(st, s, "INV").map((d) => d.issuer)].filter((x): x is string => !!x && !!st.orgs[x]))].map((o) => st.orgs[o]);
  const inv = docOf(st, s, "INV"), pl = docOf(st, s, "PL"), coo = docOf(st, s, "COO"), il = docOf(st, s, "IL");
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean);
  // (bulk has no packing list: its weights are the seller's weight certificate's, else the bill's, each as the first of
  // them states it: a draft survey's net with the bill's gross; D246)
  const weighed = !pl && s.bulk ? [docOf(st, s, "WEIGHT"), tr].filter((d) => !!d && (!!d.grossKg || !!d.netKg)) : [];
  const bulkWeight = weighed.length ? { doc: weighed[0]!, grossKg: weighed.find((d) => !!d!.grossKg)?.grossKg, netKg: weighed.find((d) => !!d!.netKg)?.netKg } : undefined;
  // (an invoice that gives the packages and weights stands for the packing list, Customs Instruction 43/2024)
  const packed = pl ?? (!s.bulk && inv && ((inv.packages ?? 0) > 0 || (inv.grossKg ?? 0) > 0) ? inv : undefined);
  const marked = marksDoc(st, s);
  const dO = docOf(st, s, "DO"), pre = docOf(st, s, "PRE"), entry = paidAtEntry(st, s);
  const n = (x: number) => fmtNum(x, lang);
  const country = (c?: string) => (c ? L(COUNTRY[c] ?? { en: c, ar: c }) : "—");
  // the value customs charges duty on: the invoice, with the freight and insurance its terms leave out (value.ts)
  const v = customsValue(st, s);
  const est = sheetDuty(st, s);
  const cur = inv?.currency?.trim().toUpperCase() || s.currency;
  const fx = ratesAsOf();
  // each currency at the rate customs converts it by, then where the rates come from (one source for all of them):
  // "USD · 1 USD = 0.307 KWD (Central Bank of Kuwait, 5 Dec 2026)"; a currency with no rate loaded says so
  const rates = (curs: string[], many: boolean) => {
    const each = curs.map((c) => { const r = c !== HOME.currency.code && hasRate(c) ? toKwd(1, c) : undefined;
      return { msg: msg("filing.rateOf", { cur: { code: c }, rated: { key: r ? "yes" : c !== HOME.currency.code && !many ? "no" : "home" }, rate: { code: r ? String(+r.toPrecision(6)) : "" },
        home: { text: { en: HOME.currency.code, ar: HOME.currency.ar } } }) }; });
    const rated = curs.some((c) => c !== HOME.currency.code && hasRate(c));
    return !rated ? inLang(tx, msg("check.validity.pass", { certs: { list: each, join: "semi" } }))
      : inLang(tx, msg("filing.rateSource", { rates: { list: each, join: "semi" }, fx: { key: fx ? "yes" : "no" }, kept: { key: declRates(s) ? "yes" : "no" },
        source: { text: fx ? fragment(msg("filing.sheetRows.2", { source: { text: fx.source === FX_CBK ? bodyName("cbk") : fx.source === FX_CBK_MIRROR ? { en: "the Central Bank of Kuwait's table as Frankfurter (frankfurter.dev) republishes it", ar: "جدول بنك الكويت المركزي كما يعيد نشره موقع Frankfurter" } : { en: fx.source, ar: fx.source } }, date: { date: fx.date } })) : { en: "", ar: "" } } }));
  };
  const part = (p: ValuePart) => p.state === "in" ? { v: `${p.currency} ${fmtAmount(p.amount ?? 0, p.currency ?? "", lang)}`, from: p.doc }
    : { v: p.state === "included" ? inLang(tx, msg("filing.sheetRows.1", { rule: { code: `${v.rule}` } })) : p.state === "owed" ? tx("Waiting for the freight invoice", "بانتظار فاتورة الشحن")
      : p.doc ? tx("Not stated on the insurance document", "غير مذكور في مستند التأمين") : tx("None on the file", "لا يوجد في الملف"), from: p.doc };
  const means = s.mode === "sea" ? [tr?.vessel, tr?.voyage].filter(Boolean).join(" · ")
    : s.mode === "air" ? tr?.flight ?? "" : tr?.plate ?? "";
  const place = (p?: Bi, code?: string) => (p ? `${L(p)}${code ? ` (${code})` : ""}` : code ?? "—");
  const gcc = est.each.length > 0 && est.each.every((x) => x.gcc);
  // (the totals the declaration states: its items' as filing.ts packedLines reads them, one reading for the header and the
  // lines; manual run M10: a bulk header of 25,012,400 kg over lines at 0 kg)
  const packedAll = packedLines(st, s, goodsLines(st, s));
  // the packages' kind, where the packing list gives one kind for all of them
  const kinds = [...new Set((packed?.lines ?? []).map((l) => l.kind))];
  const kind = kinds.length === 1 ? kinds[0] : undefined;
  // what landed, where the delivery order releases other packages or another gross weight than the sheet's: the
  // declaration states what landed, once the carrier justifies the difference or amends the manifest (audit HRD-05)
  const off = (x?: number, y?: number, by = 0) => !!x && !!y && Math.abs(x - y) > by;
  const outturn = dO && (off(dO.packages, packedAll.total.packages) || off(dO.grossKg, packedAll.total.grossKg, 0.999)) ? dO : undefined;
  // the certificates and permits the declaration lists: everything attached beyond the invoice, packing list and transport document
  // (and the certificates an agency reviews the declaration on, the health certificate for the food authority)
  const forAgency = currentDocs(st, s).map((id) => st.docs[id]).filter((d): d is Doc => !!d && Object.values(st.orgs).some((o) => o.kind === "agency" && govUses(st, o.id).includes(d.type)));
  const papers = [...new Map([...filingDocs(st, s), ...forAgency].map((d) => [d.id, d])).values()]
    .filter((d) => !CARRIAGE_TYPES.includes(d.type) && !NOT_PAPERS.includes(d.type));
  // (the numbers the declaration was approved with, kept on it: audit DT-03)
  const kept = keptParties(s);
  const rows: Omit<SheetRow, "group">[][] = [
    [
      { k: tx("Declaration type", "نوع البيان"), v: tx("Import for home use", "استيراد للاستهلاك المحلي"), box: ["3"] },
      { k: tx("Customs post", "المركز الجمركي"), v: L(POSTS[s.post].name), box: ["4"] },
      // in the declaration's remarks: any officer gets from the declaration back to the file and its checked documents
      { k: tx("Sila reference (remarks)", "مرجع صلة (الملاحظات)"), v: s.id, id: true, box: ["45"] },
    ],
    [
      { k: tx("Importer", "المستورد"), v: L(imp.name), box: ["6"] },
      { k: tx("Commercial registration", "السجل التجاري"), v: (kept ? kept.cr : imp.ids.cr) ?? "—", id: true, box: ["12"] },
      { k: tx("Import licence", "رخصة الاستيراد"), v: il?.number ?? (kept ? kept.importLicence : imp.ids.importLicence) ?? "—", from: il, id: true },
      // the code the declaration names the importer by in Kuwait Customs' system, from its account
      { k: tx("Importer's customs code", "الكود الجمركي للمستورد"), v: (kept ? kept.customsCode : imp.ids.customsCode) ?? "—", id: true, box: ["43"] },
      // its GCC authorised economic operator certificate, where it holds one (audit LKW-014)
      ...((kept ? kept.aeo : imp.ids.aeo) ? [{ k: tx("Authorised economic operator", "المشغل الاقتصادي المعتمد"), v: `${(kept ? kept.aeo : imp.ids.aeo)!} · ${country((kept ? kept.aeoBy : imp.ids.aeoBy) ?? "")}`, id: true, box: ["44"] as FormBox[] }] : []),
      // (each invoice's seller: a file with two suppliers has two exporters)
      { k: tx("Exporter", "المصدّر"), v: sellers.length ? sellers.map((o) => `${L(o.name)} · ${country(o.country)}`).join("; ") : "—", from: inv },
      { k: tx("Customs broker", "المخلّص الجمركي"), v: L(broker.name), box: ["38"] },
      { k: tx("Broker licence", "رخصة المخلّص"), v: (kept ? kept.brokerLicence : broker.ids.brokerLicence) ?? "—", id: true, box: ["39"] },
      // (the forwarder that is its own agent at arrival named as the parties card names it, not as "Forwarder's agent":
      // manual run of 1 December, air)
      // the ship's agent at the port: the one that issued the delivery order, where it names itself (the carrier's agent,
      // whoever booked the carriage: the owner, OD-77); else the agent on the file
      ...(dO?.issuingBody?.en?.trim() ? [((role) => ({ k: tx(role.en, role.ar), v: L(dO.issuingBody!), from: dO }))(agentRoleOf(st, s))]
        : s.agent && st.orgs[s.agent] ? [((role) => ({ k: tx(role.en, role.ar), v: L(st.orgs[s.agent!].name) }))(s.agent === s.forwarder ? renderBi(msg("parties.forwarderAndAgent", { where: { text: modeTerms(s).arrivalAt } })) : agentRoleOf(st, s))] : []),
      // (the carrier: by road the transport document's issuer, by air the airline that issued the air waybill, box 11;
      // where the waybill doesn't name it, the box says why, NOT_ON_SHEET_BY_MODE; audit DT-11)
      ...((s.mode === "land" || s.mode === "air") && tr?.issuingBody?.en ? [{ k: tx("Carrier", "الناقل"), v: L(tr.issuingBody), from: tr, box: ["11"] as const }] : []),
    ],
    [
      { k: tx("Mode of transport", "وسيلة النقل"), v: L(modeTerms(s.mode).name) },
      { k: L(sheetCraftField(s)), v: means || "—", from: tr, id: !!means, box: s.mode === "sea" ? ["11", "14"] : s.mode === "air" ? ["14"] : ["8"] },
      { k: `${tx("Transport document", "مستند النقل")} (${L(modeTerms(s.mode).name)})`, v: tr?.number ?? "—", from: tr, id: true, box: ["17"] },
      // (a house air waybill's master, which the airline's manifest carries: the owner, OD-79)
      ...(tr?.masterNo?.trim() ? [{ k: tx("Master air waybill", "بوليصة الشحن الجوي الرئيسية"), v: tr.masterNo.trim(), from: tr, id: true }] : []),
      { k: L(loadedField(s)), v: place(tr?.pol ?? (tr && isSilaBill(s, tr.id) && draftBill(s)!.pol.trim() ? { en: draftBill(s)!.pol.trim(), ar: draftBill(s)!.pol.trim() } : undefined), tr?.polCode ?? (tr && isSilaBill(s, tr.id) ? draftBill(s)!.polCode : undefined)), from: tr, box: ["18"] },
      { k: L(dischargedField(s)), v: place(tr?.pod, tr?.podCode), from: tr, box: ["20"] },
      { k: tx("Country of export", "بلد التصدير"), v: country(s.origin.from ?? s.origin.country) },
      { k: tx("Departure", "المغادرة"), v: s.etd ? fmtDate(s.etd, lang) : tx("Not known yet", "غير معروف بعد"), from: tr },
      { k: tx("Arrival", "الوصول"), v: s.eta ? fmtDate(s.eta, lang) : tx("Not known yet", "غير معروف بعد") },
      ...(carriageOf(s) === "sea" ? [{ k: tx("Containers", "الحاويات"), v: tr?.container ?? "—", from: tr, id: true }] : []),
      s.mode === "land"
        ? { k: tx("Pre-clearance reference", "مرجع التخليص المسبق"), v: pre?.number ?? tx("The declaration's own number", "رقم البيان نفسه"), from: pre, id: !!pre }
        : { k: tx("Delivery order", "إذن التسليم"), v: dO?.number ?? "—", from: dO, id: true, box: ["5"] },
      // the duty paid at the goods' first point of entry: its entitlement number, which the broker enters in the customs
      // system from the declaration's barcode (Customs Instruction 104/2017)
      ...(entry ? [{ k: tx("Entitlement number (first point of entry)", "رقم الاستحقاق (منفذ الدخول الأول)"), v: entry.entitlement || "—", from: entry, id: !!entry.entitlement }] : []),
    ],
    [
      // (goods of more than one origin: each item's is on its line)
      { k: tx("Country of origin", "بلد المنشأ"), v: (() => { const cs = [...new Set(s.lines.map((l) => l.origin).filter(Boolean))]; return cs.length > 1 ? inLang(tx, msg("filing.origin.byItem", { cs: { list: cs.map((c) => ({ text: COUNTRY[c] ?? { en: c, ar: c } })), join: "bare" } })) : country(cs[0] ?? s.origin.country); })(), from: coo ?? inv, box: ["24"] },
      { k: tx("Packages · gross · net", "الطرود · القائم · الصافي"), v: s.bulk && packedAll.total.grossKg && !packedAll.total.packages ? `${tx("In bulk", "سائبة")} · ${n(packedAll.total.grossKg)} ${unitIn("kg", lang)} · ${packedAll.total.netKg ? `${n(packedAll.total.netKg)} ${unitIn("kg", lang)}` : "—"}`
        : packedAll.total.packages || packedAll.total.grossKg ? `${packagesIn(packedAll.total.packages ?? 0, kind, lang)} · ${n(packedAll.total.grossKg ?? 0)} ${unitIn("kg", lang)} · ${n(packedAll.total.netKg ?? 0)} ${unitIn("kg", lang)}` : "—", from: packed ?? bulkWeight?.doc, box: ["16", "10", "7"] },
      ...(outturn ? [{ k: tx("Landed, as the delivery order releases: packages · gross", "الواصل كما يُفرج عنه إذن التسليم: الطرود · القائم"),
        v: `${outturn.packages ? packagesIn(outturn.packages, kind, lang) : "—"} · ${outturn.grossKg ? `${n(outturn.grossKg)} ${unitIn("kg", lang)}` : "—"}`, from: outturn }] : []),
      { k: tx("Marks and numbers", "العلامات والأرقام"), v: marked?.marks || "—", from: marked, id: !!marked, box: ["19"] },
      { k: tx("Lines", "البنود"), v: String((shippedInvoice(st, s) ?? inv)?.lines?.length ?? 0), from: inv },
    ],
    [
      { k: tx("Invoice number", "رقم الفاتورة"), v: inv?.number ?? "—", from: inv, id: true },
      { k: tx("Invoice date", "تاريخ الفاتورة"), v: inv ? fmtDate(inv.date, lang) : "—", from: inv },
      // (the invoice that doesn't state its terms isn't their source: the file's apply, and the check says so)
      { k: tx("Terms of delivery", "شروط التسليم"), v: termsWords({ incoterm: inv?.incoterm ?? s.incoterm ?? "—" })[lang], from: inv?.incoterm ? inv : undefined },
      // how the importer pays the supplier, by the term's name alone: the credit and the banks are the sale's, not customs'
      ...(s.payment ? [{ k: tx("Terms of payment", "شروط الدفع"), v: L(paymentOf(s)!.name) }] : []),
      // (invoices in more than one currency: each with its own rate)
      ...(v.invoice?.byCurrency ? [{ k: tx("Currencies", "العملات"), v: rates(v.invoice.byCurrency.map((x) => x.currency), true), box: ["26", "27"] as const }] : [
      { k: tx("Currency", "العملة"), v: cur ? rates([cur], false) : "—", from: inv, box: ["26", "27"] as const }]),
      // a partial shipment declares the part it carries, at the invoice's prices
      { k: tx("Invoice value", "قيمة الفاتورة"), v: !v.invoice ? (inParts(st, s) ? tx("Waiting for the packing list", "بانتظار قائمة التعبئة") : "—")
        : inParts(st, s) && inv?.total !== undefined ? inLang(tx, msg("filing.value.partOf", { part: { code: `${v.invoice.currency} ${n(v.invoice.amount)}` }, whole: { code: `${inv.currency?.trim().toUpperCase() || s.currency} ${n(inv.total)}` } }))
        : v.invoice.byCurrency ? v.invoice.byCurrency.map((x) => `${x.currency} ${fmtAmount(x.amount, x.currency, lang)}`).join(" + ")
        : `${v.invoice.currency} ${fmtAmount(v.invoice.amount, v.invoice.currency, lang)}`, from: inv, box: ["25"] },
      { k: tx("Freight", "أجور الشحن"), ...part(v.freight) },
      { k: tx("Insurance", "التأمين"), ...part(v.insurance) },
      { k: tx("Customs value (CIF), approximate", "القيمة الجمركية (CIF)، تقريبية"), v: v.invoice && v.rated ? inLang(tx, msg("filing.cif", { value: { money: v.kwd, fils: true }, freight: { key: v.complete ? "in" : "without" }, after: { key: v.afterImport ? "apart" : v.dutyInPrice ? "ddp" : "none" },
        apart: { money: v.afterImport?.amount ?? 0, currency: v.afterImport?.currency } })) : "—", box: ["28"] },
      // the customs duty (box 48), and the anti-dumping duty apart from it (48C) where a measure in force covers an item;
      // VAT and excise (48A, 48B) empty: Kuwait levies neither, and Sila never computes them
      { k: tx("Duty, Sila's estimate", "الرسوم، تقدير صلة"), v: dutySaid(st, s, { L, tx, lang }, "customs") ?? "—", from: gcc ? coo : undefined, box: ["48"] },
      { k: L(boxLabel("48A")), v: "—", box: ["48A"] },
      { k: L(boxLabel("48B")), v: "—", box: ["48B"] },
      ...(est.antiDumpingKwd > 0 ? [{ k: inLang(tx, msg("declForm.antiDumpingRow")), v: est.rated ? fmtFils(est.antiDumpingKwd, lang) : "—", box: ["48C"] as const }] : []),
    ],
    [
      ...papers.map((d) => ({ k: L(docNamed(s, d, "short")), v: d.number ? `${d.number}${d.date ? ` · ${fmtDate(d.date, lang)}` : ""}` : "—", from: d, id: !!d.number })),
      // a body's duty exemption, which it sent to the customs system (goods returned: their export declaration): the
      // declaration claims it under its reference
      ...(s.dutyExempt ? [{ k: L(DUTY_BASIS[s.dutyExempt.basis].row), v: [s.dutyExempt.ref, fmtDate(s.dutyExempt.on, lang), ...(s.dutyExempt.cert ? [inLang(tx, msg("filing.sheetRows.3", { cert: { code: `${s.dutyExempt.cert}` } }))] : []),
        ...(repairAdded(st, s) !== undefined ? [inLang(tx, msg("filing.exempt.added", { amount: { money: repairAdded(st, s)!, currency: invoiceCurrency(st, s) } }))] : [])].join(" · "), id: true }] : []),
      // commercial samples of no commercial value within the limit: the declaration claims their exemption, customs decides
      ...(samplesClaim(st, s) ? [{ k: tx("Exemption claimed", "الإعفاء المطلوب"), v: inLang(tx, msg("filing.sheetRows.4", { uS: { n: SAMPLES_LIMIT_SAR } })) }] : []),
    ],
  ];
  const groups: SheetGroup[] = ["declaration", "parties", "transport", "goods", "value", "documents"];
  return rows.flatMap((rs, i) => rs.map((r) => ({ ...r, group: groups[i] })));
}

// what an invoice prints for each of the tariff's units of quantity
const COUNTED: Record<string, RegExp> = {
  // (live animals are counted by the head)
  unit: /^(pcs?|pieces?|items?|units?|nos?|ea|each|sets?|pce|c62|h87|heads?|hd)$/,
  litre: /^(l|lt|ltrs?|litres?|liters?)$/,
  "m²": /^(m2|m²|sqm|sq\.? ?m|mtk)$/,
  "m³": /^(m3|m³|cbm|mtq)$/,
  metre: /^(m|mtrs?|metres?|meters?|lm)$/,
  carat: /^(ct|cts|carats?)$/,
  pairs: /^(pairs?|prs?)$/,
  "1,000 kWh": /^mwh$/,
};

/** The tariff unit an invoice's own unit text names ("pcs" is a unit, "cbm" a cubic metre), where it names one. */
export function tariffUnitNamed(text?: string): string | undefined {
  const u = (text ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!u) return;
  if (kgPer(u) === 1) return "kg";
  return Object.keys(COUNTED).find((k) => COUNTED[k].test(u));
}

/**
 * Each goods line's packages and weights as the declaration states them, with the totals: the packing list's line, else
 * the invoice's own (it stands for the packing list, Customs Instruction 43/2024). Goods in bulk come in no packages: their
 * weight is the weight certificate's line (a draft survey's), else the bill's gross for a single line, else the invoice's
 * quantity where it counts in a weight (TNE, KGM: units.ts kgPer). One reading for the sheet, the filing package, its PDF
 * and the declaration data (manual run M10, 13 November: bulk cement at 0 kg on every line while the sheet's header read
 * 25,012,400 kg from the weight certificate).
 */
/**
 * A number of packages and, where the packing list gives it, their kind: the count as the catalogue says it ("1 package",
 * "طرد واحد"), the kind named after it ("(cartons)"); the number alone where no kind is given. Manual run 29: the kind's
 * plural name after any number read "1 cartons", "1 كراتين".
 */
// (`bulk`: the file's goods in bulk, a line with no packages said "In bulk", as the summary says it; run C7: "0")
export const packagesIn = (count: number, kind: string | undefined, lang: Lang, bulk?: boolean): string => {
  if (bulk && !count) return renderBi(msg("filing.inBulk"))[lang];
  const k = kind ? PACKAGE_KINDS[kind] : undefined;
  if (!k) return fmtNum(count, lang);
  return renderBi(msg("filing.packagesOfKind", { count: counted("package", count), kind: { text: { en: k.name.en.toLowerCase(), ar: k.name.ar } } }))[lang];
};

export type Packed = Pick<Line, "packages" | "netKg" | "grossKg" | "kind">;
export function packedLines(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, lines: Line[]): { lines: Packed[]; total: Omit<Packed, "kind"> } {
  const pl = docOf(st, s, "PL");
  const weight = s.bulk && !pl ? docOf(st, s, "WEIGHT") : undefined;
  const tr = s.bulk && !pl ? TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean) : undefined;
  // (each item's packing list line by its code and goods, never by place: audit DCT-01, a list in another order gave
  // one item the other's weights)
  // (a line packed in several lots, each with its batch, as their total: engine.ts lotsOf)
  const lots = pl?.lines ? lotsOf(lines, pl.lines) : [];
  const out = lines.map((l, i): Packed => {
    const p = lotsTotal(lots[i] ?? []);
    if (p) return { packages: p.packages || l.packages || 0, kind: p.kind, netKg: p.netKg ?? l.netKg ?? 0, grossKg: p.grossKg ?? l.grossKg ?? 0 };
    if (!s.bulk) return { packages: l.packages || 0, netKg: l.netKg || 0, grossKg: l.grossKg || 0 };
    const w = weight?.lines?.[i], one = lines.length === 1;
    const stated = l.qty * (kgPer(l.unit) ?? 0);
    const netKg = l.netKg || w?.netKg || (one ? weight?.netKg : 0) || stated || 0;
    const grossKg = l.grossKg || w?.grossKg || (one ? weight?.grossKg || tr?.grossKg : 0) || netKg;
    // (bagged cargo on a charter: the packages the weight certificate or the charter party bill states, where either
    // states any; in bulk, none: the owner, OD-80)
    const packages = l.packages || w?.packages || (one ? weight?.packages || tr?.packages : 0) || 0;
    return { packages, netKg, grossKg };
  });
  const sum = (k: "packages" | "netKg" | "grossKg") => out.reduce((a, x) => a + (x[k] || 0), 0);
  return { lines: out, total: { packages: pl?.packages ?? sum("packages"), netKg: pl?.netKg ?? sum("netKg"), grossKg: pl?.grossKg ?? sum("grossKg") } };
}

/**
 * What the declaration must state and doesn't yet: each item's 12-digit tariff code, description, origin, quantity,
 * value, packages (goods in bulk come in none) and gross and net weight, and the invoice's and transport document's
 * numbers (GCC Common Customs Law Art. 47: a detailed declaration with everything needed to apply the law, levy the
 * duty and keep the statistics; the GCC declaration's items, research/24 §3). Read from the lines and packing the sheet
 * declares (goodsLines, packedLines), once the documents they come from are in: until then the missing documents hold
 * the declaration instead. Signing waits for it (procedure.ts approveBlockers), and every walk holds every sheet that
 * can be signed to it (manual runs M1 and M10, 12-13 November: sheets ready to sign at 0 kg, with no packages).
 */
export type DeclarationGap = { field: "hs" | "desc" | "origin" | "qty" | "value" | "packages" | "grossKg" | "netKg" | "invoiceNo" | "transportNo"; line?: number };
const GAP_WORDS: Record<DeclarationGap["field"], Bi> = {
  hs: { en: "12-digit tariff code", ar: "رمز التعريفة من 12 رقماً" }, desc: { en: "description", ar: "الوصف" }, origin: { en: "origin", ar: "بلد المنشأ" },
  qty: { en: "quantity", ar: "الكمية" }, value: { en: "value", ar: "القيمة" }, packages: { en: "number of packages", ar: "عدد الطرود" },
  grossKg: { en: "gross weight", ar: "الوزن القائم" }, netKg: { en: "net weight", ar: "الوزن الصافي" },
  invoiceNo: { en: "the invoice number", ar: "رقم الفاتورة" }, transportNo: { en: "the transport document's number", ar: "رقم مستند النقل" },
};
export function declarationGaps(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): DeclarationGap[] {
  const inv = docOf(st, s, "INV");
  if (!inv) return [];
  const lines = goodsLines(st, s), packed = packedLines(st, s, lines);
  // (a document still owed that would state it: the missing document holds the declaration, not its figures)
  const owed = (t: DocType) => s.checklist.some((i) => i.type === t && !fromQuestion(i) && !isAsk(i) && !docIn(i));
  const weighed = !owed("PL") && !(s.bulk && owed("WEIGHT"));
  const out: DeclarationGap[] = [];
  lines.forEach((l, i) => {
    const line = i + 1, p = packed.lines[i];
    if (!/^\d{12}$/.test(l.hs ?? "")) out.push({ field: "hs", line });
    if (!(l.desc?.en ?? l.desc?.ar ?? "").trim()) out.push({ field: "desc", line });
    if (!l.origin) out.push({ field: "origin", line });
    if (!(l.qty > 0)) out.push({ field: "qty", line });
    if (!(l.value > 0)) out.push({ field: "value", line });
    if (!weighed || !p) return;
    if (!s.bulk && !((p.packages ?? 0) > 0)) out.push({ field: "packages", line });
    if (!((p.grossKg ?? 0) > 0)) out.push({ field: "grossKg", line });
    if (!((p.netKg ?? 0) > 0)) out.push({ field: "netKg", line });
  });
  if (!inv.number?.trim()) out.push({ field: "invoiceNo" });
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean);
  if (tr && !tr.number?.trim()) out.push({ field: "transportNo" });
  return out;
}
/**
 * The gaps as one phrase: fields the same items lack said together ("item 1's gross and net weight"), a field every item
 * lacks said once ("every item's net weight"), the file's own fields by name ("the invoice number").
 */
export function gapsSaid(gaps: DeclarationGap[], items: number): Bi {
  const linesOf = (f: DeclarationGap["field"]) => gaps.filter((g) => g.field === f && g.line).map((g) => g.line!);
  const groups = new Map<string, { at: number[]; fields: DeclarationGap["field"][] }>();
  for (const f of new Set(gaps.map((g) => g.field))) {
    const at = linesOf(f), key = at.length ? at.join(",") : `-${f}`;
    groups.set(key, { at, fields: [...(groups.get(key)?.fields ?? []), f] });
  }
  const said = [...groups.values()].map(({ at, fields }): Bi => {
    const both = fields.includes("grossKg") && fields.includes("netKg");
    const words = listBi(fields.filter((f) => !(both && f === "netKg")).map((f) => (both && f === "grossKg" ? { en: "gross and net weight", ar: "الوزن القائم والصافي" } : GAP_WORDS[f])));
    if (!at.length) return words;
    return fragment(msg("filing.gaps.at", { at: { key: at.length === items && items > 1 ? "every" : at.length > 1 ? "items" : "item" }, words: { text: words }, nums: { list: at.map((n) => ({ code: String(n) })) } }));
  });
  // (", and" between the groups once one of them is itself a list, so the reader sees where each ends)
  if (said.length > 1 && said.some((x) => / and /.test(x.en))) return { en: listIn(said.map((x) => x.en), "en", { serial: true }), ar: listBi(said).ar };
  return listBi(said);
}

/**
 * A line's quantity in its tariff code's unit (the declaration's supplementary quantity): the net weight for a code
 * counted in kilograms, the packages for one counted in packages, otherwise the invoiced quantity when the invoice
 * counts it in that unit. None when the code isn't in the tariff or the invoice counts the goods another way.
 */
export function tariffQty(l: Line, packed?: Packed): { qty: number; unit: Bi } | undefined {
  const t = lineOf(l.hs);
  if (!t) return;
  const unit = t.unit;
  const key = unit.en, u = (l.unit ?? "").trim().toLowerCase().replace(/\.$/, "");
  const net = packed?.netKg || l.netKg;
  if (key === "kg") {
    const qty = net || l.qty * (kgPer(l.unit) ?? 0);
    return qty ? { qty, unit } : undefined;
  }
  if (key === "packages") { const qty = packed?.packages || l.packages; return qty ? { qty, unit } : undefined; }
  if (key === "1,000 pieces") return COUNTED.unit.test(u) && l.qty ? { qty: l.qty / 1000, unit } : undefined;
  return COUNTED[key]?.test(u) && l.qty ? { qty: l.qty, unit } : undefined;
}

/** A tariff unit as a count says it: "700 units", "1 pair", "2.5 thousand pieces"; the unit itself stays the tariff's
 * name, the code the declaration data carries (run I, 10 November: "700 unit" on the broker's sheet). */
const UNIT_COUNT: Record<string, [string, string, string]> = {
  unit: ["unit", "units", "وحدة"], litre: ["litre", "litres", "لتر"], metre: ["metre", "metres", "متر"], carat: ["carat", "carats", "قيراط"],
  pairs: ["pair", "pairs", "زوج"], packages: ["package", "packages", "طرد"], kg: ["kg", "kg", "كغ"], "m³": ["m³", "m³", "م³"], "m²": ["m²", "m²", "م²"],
  "1,000 kWh": ["thousand kWh", "thousand kWh", "ألف كيلوواط ساعة"], "1,000 pieces": ["thousand pieces", "thousand pieces", "ألف قطعة"],
};
export const tariffUnitWord = (qty: number, unit: Bi): Bi => { const w = UNIT_COUNT[unit.en]; return w ? { en: qty === 1 ? w[0] : w[1], ar: w[2] } : unit; };

/** The cross-checks the filing package reports: those that read only documents customs uses (not the credit's terms). */
export const filingChecks = (st: State, s: Shipment) => s.checks.filter((c) => !BANK_CHECKS.includes(c.key) && !SALE_CHECKS.includes(c.key) && c.docs.every((id) => govNeeds(st, s, CUSTOMS, id)));
/**
 * What the package's report leaves out, said under it (the owner, 31 October): a check not passed on a document the
 * package doesn't carry (a certificate of origin the invoice stands for, returned as used on another file), with the
 * documents it read. A passed one left out misleads no one.
 */
export function filingLeftOut(st: State, s: Shipment): { label: Bi; state: Shipment["checks"][number]["state"]; docs: Bi }[] {
  const shown = new Set(filingChecks(st, s).map((c) => c.key));
  return govChecks(s).filter((c) => c.state !== "pass" && !shown.has(c.key)).map((c) => {
    const out = [...new Set(c.docs.filter((id) => !govNeeds(st, s, CUSTOMS, id)).map((id) => st.docs[id]?.type).filter((t): t is NonNullable<typeof t> => !!t))].map((t) => docOn(s, t));
    return { label: c.label, state: c.state, docs: { en: listIn(out.map((x, i) => (i ? x.en.charAt(0).toLowerCase() + x.en.slice(1) : x.en)), "en", { and: false }), ar: listIn(out.map((x) => x.ar), "ar", { and: false }) } };
  });
}
/** Checks that are the parties' and their banks' business, not customs': Sila's comparison with the credit. */
export const BANK_CHECKS = ["credit", "transfer"];

/** The checks a customs post or an agency sees on a file. */
export const govChecks = (s: Shipment) => s.checks.filter((c) => !BANK_CHECKS.includes(c.key) && !SALE_CHECKS.includes(c.key));

/**
 * The signed documents attached to the declaration, in checklist order: the ones customs uses (gov.ts), never the
 * credit, the bank's papers or the agent's charges; a certificate sent again in answer to a question in place of the one
 * it replaces.
 */
/** Each document the broker may attach on its own in the customs system, with its file to save; a record Sila made
 * with no file of its own (the broker's appointment) has none: the filing package prints it (M35). */
export const attachOnItsOwn = (st: State, s: Shipment) => filingDocs(st, s).map((doc) => ({ doc, save: doc.file?.sha256 ? doc.file : undefined }));

export function filingDocs(st: State, s: Shipment): Doc[] {
  const seen = new Set<string>();
  const out: Doc[] = [];
  for (const i of s.checklist) {
    const d = rowDoc(st, i);
    if (!d || seen.has(d.id) || d.type === "DECL" || d.type === "CHECKREP" || !govNeeds(st, s, CUSTOMS, d.id)) continue;
    const newest = !fromQuestion(i) ? docOf(st, s, d.type) : undefined;
    if (newest && newest.id !== d.id && s.checklist.some((x) => fromQuestion(x) && rowDocId(x) === newest.id)) continue;
    seen.add(d.id);
    out.push(d);
  }
  // and what the declared value rests on beyond the checklist: the freight invoice, the insurance certificate (value.ts)
  for (const d of valueRestsOn(st, s)) if (!seen.has(d.id) && govNeeds(st, s, CUSTOMS, d.id)) { seen.add(d.id); out.push(d); }
  return out;
}
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const dutyOnFiling = (st: State, s: Shipment): Bi => atRates(declRates(s), () => dutyOnFilingNow(st, s));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const sheetDuty = (st: State, s: Shipment) => atRates(declRates(s), () => sheetDutyNow(st, s));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const samplesClaim = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment) => atRates(declRates(s), () => samplesClaimNow(st, s));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const dutySaid = (st: State, s: Shipment, w: Words, part: "all" | "customs" = "all") => atRates(declRates(s), () => dutySaidNow(st, s, w, part));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
/** What keeps the broker from confirming the file's codes (audit CR10-002): a code short of 12 digits, a line not in
 * Kuwait's tariff (once it is loaded), or a prohibited line. The screen disables the button on it; the act refuses it. */
export function codesBlocked(st: State, s: Shipment, ready = true): boolean {
  const est = sheetDuty(st, s);
  return goodsLines(st, s).some((l) => l.hs.length !== 12) || (ready && est.unknown > 0) || est.each.some((x) => x.prohibited.length > 0);
}
export const sheetRows = (st: State, s: Shipment, broker: Org, w: Words) => atRates(declRates(s), () => sheetRowsNow(st, s, broker, w));
