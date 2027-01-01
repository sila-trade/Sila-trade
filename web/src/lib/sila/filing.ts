import { arrivingFlight } from "./carrier";
import { counted, dottedIn, fragment, msg, renderBi, inLang } from "./msg";
import { fmtAmount, fmtDate, fmtFils, fmtNum, roundTo } from "../format";
import { EXCISE, HOME, isHome } from "./home";
import { listBi, unitIn, type Bi, type Lang, listIn } from "../i18n";
import { DUTY_BASIS, inSentence } from "./exemptions";
import { CARRIAGE_TYPES, COUNTRY, GCC, docNamed, docOn, incotermOf, PACKAGE_KINDS, paymentOf, POSTS, termsOf, termsWords, TRANSPORT_ITEMS } from "./catalog";
import { agentRoleOf, certifiedWeight, docOf, makers, goodsLines, goodsOrigins, hash, inParts, invoiceCurrency, isAsk, repairAdded, lotsOf, lotsTotal, originClaims, paidAtEntry, partDocs, producerOf, shippedInvoice } from "./engine";
export { paidAtEntry } from "./engine";
import { CUSTOMS, govNeeds, govUses } from "./gov";
import { placeInArabic } from "./places";
import { bodyName, INSTRUMENT } from "./law";
import { carriageOf, dischargedField, loadedField, modeTerms, sheetCraftField, termOf } from "./mode-words";
import { GOODS_UI } from "./broker-ui";
import { brokerRecord, currentDocs, SALE_CHECKS } from "./view";
import { declRates } from "./stage";
import { keptParties } from "./declared";
import { kgPer } from "./units";
import type { Doc, DocType, Line, Org, Shipment, State } from "./types";
import { atRates, dutyEstimate, FX_CBK, FX_CBK_MIRROR, hasRate, lineOf, ratesAsOf, toKwd, type ClaimGroup } from "./tariff";
import { customsValue, type ValuePart, valueRestsOn, valueUplift, valueWithoutKey } from "./value";
import { draftBill, isSilaBill } from "./bills";
import { docIn, fromQuestion, rowDoc, rowDocId } from "./rows";
import { boxLabel, type FormBox } from "./declaration-form";
import { catalogued } from "./catalogued";

/** One value of the declaration, with the checked document it comes from. `id` marks real identifiers (set in mono).
 * `box`: the boxes of the customs declaration it goes in (declaration-form.ts), none where the form has none for it. */
/** A row of the declaration sheet: its term, its value, the document it comes from, and `note` where its value is no value
 * for the customs system but a word about it (none stated, not known yet, waiting for a document: sheetCopy). */
/** `copy`: what the copy button gives where it isn't the whole value: the currency's code, never its rate line. */
export type SheetRow = { k: string; v: string; from?: Doc; id?: boolean; box?: readonly FormBox[]; group: SheetGroup; note?: boolean; copy?: string };
/** What a row gives the broker to type into the customs system: its value, or nothing where it holds none ("—") or a note
 * about it (audit r2 FF-113: a copy button on "Marks and numbers —" and on "Insurance: Not known: the importer hasn't said
 * whether it insured the goods"). */
export const sheetCopy = (r: Pick<SheetRow, "v" | "note" | "copy">): string | undefined => (r.note || !r.v.trim() || r.v.trim() === "—" ? undefined : r.copy ?? r.v);
/** The document a row's value comes from, as the sheet names it beside the value: none when the row is that document's
 * own (an import licence's number, a certificate's), whose heading already names it (D471, run L10 on Test). */
export const sheetSource = (s: Pick<Shipment, "checklist">, r: Pick<SheetRow, "k" | "from">, L: (x: Bi) => string): string | undefined => {
  if (!r.from) return undefined;
  // (several suppliers' documents read together: all of them, never the first one's version)
  const many = (r.from.parts ?? 1) > 1 ? SOURCES[r.from.type] : undefined;
  const name = many ?? docOn(s as Shipment, r.from.type, "short");
  return L(name).toLowerCase() === r.k.toLowerCase() ? undefined : L(name);
};
const SOURCES: Partial<Record<DocType, Bi>> = { INV: catalogued("filing.t1"), PL: catalogued("filing.t2") };

/** The declaration's parts, as the customs declaration groups them. */
export type SheetGroup = "declaration" | "parties" | "transport" | "goods" | "value" | "documents";
export const SHEET_GROUPS: Record<SheetGroup, Bi> = {
  declaration: catalogued("filing.t3"),
  parties: catalogued("filing.t4"),
  transport: catalogued("filing.t5"),
  goods: catalogued("filing.t6"),
  value: catalogued("filing.t7"),
  documents: catalogued("filing.t8"),
};

/** The sheet's rows in runs by part, in their order, each part its own list under its heading (FC-17). */
export function sheetGroups<R extends { group: SheetGroup }>(rows: R[]): { group: SheetGroup; rows: R[] }[] {
  const out: { group: SheetGroup; rows: R[] }[] = [];
  for (const r of rows) { const last = out.at(-1); if (last?.group === r.group) last.rows.push(r); else out.push({ group: r.group, rows: [r] }); }
  return out;
}

type Words = { L: (b: Bi) => string; tx: (en: string, ar: string) => string; lang: Lang };

/** The check report's number: the file and the last step of its history, so any later change gives a new number. */
export const reportIdOf = (s: Shipment) =>
  `SCR-${s.id.slice(3)}-${hash(s.id + (s.events[s.events.length - 1]?.hash ?? "")).slice(-6).toUpperCase()}`;

/** What the importer reads about the duty once the declaration is filed: none to pay where Sila's estimate puts none on the goods. */
function dutyOnFilingNow(st: State, s: Shipment): Bi {
  if (paidAtEntry(st, s)) return catalogued("filing.t18");
  const est = sheetDuty(st, s);
  return est.rated && est.each.length && !est.unknown && est.kwd === 0
    // (Sila's estimate, never customs' assessment, which is customs' own and comes after filing: manual run M9 F118)
    ? catalogued("filing.dutyNone")
    // (delivered duty paid: the request still comes to the importer of record, and the supplier bears the duty: Incoterms
    // 2020 DDP A9)
    : termsOf(s.incoterm)?.sellerClears
      ? renderBi(msg("filing.dutyRequest", { ddp: { key: "yes" } }))
      : renderBi(msg("filing.dutyRequest", { ddp: { key: "no" } }));
}


// (who made each line, and its producer: the rules core's, engine.ts, which the duty at stake reads too)
export { makers, producerOf } from "./engine";

/** Whether a line's producer is asked for: goods made or packed by someone; a bulk commodity shipped loose (grain, ore)
 *  has no maker to name (run C7: "Producer not stated: ask the supplier" beside bulk wheat). */
export const producerOwed = (s: Pick<Shipment, "bulk">, packages?: number) => !(s.bulk && !packages);

/** The groups whose duty-free origin claim fails (its certificate doesn't bear it out): each line of such a group is
 * estimated at the tariff's rate and says so beside it (`claimFails`), as the summary does; a line of the other group keeps its 0%. */
export const claimsUnmet = (st: State, s: Shipment): ReadonlySet<ClaimGroup> => new Set(originClaims(st, s).filter((c) => c.state === "fail").map((c) => c.group));

/**
 * The importer's numbers the declaration states: once approved, the numbers it was approved with (kept on it, audit
 * DT-03); before, the import licence on the file where one is, else the account's. The sheet and the WCO data read them
 * here: the WCO data read the account's, so a licence renewed after approval reached a declared file's data while its
 * sheet kept the declared one (audit R3-6-010).
 */
export function importerIds(st: State, s: Shipment): { cr?: string; importLicence?: string; customsCode?: string } {
  const kept = keptParties(s);
  return kept ? { cr: kept.cr, importLicence: kept.importLicence, customsCode: kept.customsCode } : importerIdsNow(st, s);
}
/**
 * The importer's numbers as they stand now, for its file: its own where it is on Sila; a client off Sila's as the file's
 * broker recorded them, never another broker's (audit run 2 t2-02); the import licence on the file where one is.
 */
export function importerIdsNow(st: Pick<State, "orgs" | "mandates" | "docs" | "papers">, s: Shipment): { cr?: string; importLicence?: string; customsCode?: string } {
  const imp = st.orgs[s.importer], il = docOf(st, s, "IL");
  const rec = !imp?.member && s.broker ? brokerRecord(st, s.importer, s.broker) : undefined;
  return { cr: imp?.ids.cr, importLicence: il?.number ?? rec?.importLicence ?? imp?.ids.importLicence, customsCode: rec?.customsCode ?? imp?.ids.customsCode };
}

/** Sila's duty estimate for the file's invoice lines, on the customs value (the same figure on the sheet, its items and the PDF). */
function sheetDutyNow(st: State, s: Shipment, unshown: ClaimGroup[] = []) {
  const inv = docOf(st, s, "INV");
  // (goods returned after repair abroad: the duty falls on the value the repair added, as a share of the invoice's; a
  // repair dearer than the goods' declared value is charged on the whole of it, never capped at the goods' value: GCC
  // Common Customs Law Art. 105(3); the repair check flags it, audit t5-10)
  const ex = s.dutyExempt, total = inv?.total ?? (inv?.lines ?? []).reduce((a, l) => a + (l.value ?? 0), 0);
  const added = repairAdded(st, s), share = ex?.basis === "repaired" && added !== undefined && total > 0 ? added / total : 1;
  // (a duty-free origin claim the certificate doesn't bear out: the tariff's rate, as the origin check says; audit ASG-05)
  const lines = inv?.lines?.length ? goodsLines(st, s) : [], cur = inv?.currency?.trim().toUpperCase() || s.currency, up = valueUplift(customsValue(st, s));
  // (box 28 once: the items' values add up to the value row's, audit DT-07; goods repaired abroad declare the whole value
  // and pay on a share of it, so their items keep their own)
  const v = customsValue(st, s);
  const est = dutyEstimate(lines, { currency: cur }, up * share, ex && ex.basis !== "repaired" ? ex.codes : [], makers(st, s), unshown.length ? new Set([...claimsUnmet(st, s), ...unshown]) : claimsUnmet(st, s), share === 1 && v.rated && v.invoice ? v.kwd : undefined);
  // (duty paid at the goods' first point of entry into the GCC: none here)
  const entry = !!paidAtEntry(st, s), fils = (x: number) => roundTo(HOME.currency.code, x);
  // each item as the customs declaration states it (declaration-form.ts): its value in dinars with the freight and
  // insurance its terms leave out (box 28, at the rate of the currency row, boxes 26 and 27), the anti-dumping duty on
  // its own (box 37B, under its bulletin, 37A) and the customs duty (box 31), the two adding up to the line's estimate
  // (audit DEC-05, DEC-07). No VAT, which Kuwait doesn't levy, and no excise, approved but not announced yet (home.ts
  // EXCISE): Sila never computes them (boxes 48A, 48B).
  const each = est.each.map((x, i) => {
    const kwd = entry ? 0 : x.kwd, value = toKwd(lines[i].value, lines[i].currency ?? cur);
    // (each duty from the item's value in dinars, as box 28 states it, rounded half up: audit DT-06)
    // (box 37B on the item's own box 28, as box 31 is: audit R3-3-004, where it was worked on the value again before box
    // 28's rounding and came a fils off)
    const antiDumpingKwd = entry || !x.antiDumping ? 0 : Math.min(kwd, x.adKwd);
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
 * The duty as the sheet says it where the file pays on terms of its own (an exemption, the duty paid at the first point
 * of entry), for every screen that shows an estimate: one figure and one reason everywhere.
 */
export const ownDuty = (st: State, s: Shipment, w: Words): string | undefined => (s.dutyExempt || paidAtEntry(st, s) ? dutySaid(st, s, w) : undefined);

/** `customs`: the customs duty alone, as the declaration's box 48 states it, the anti-dumping duty in box 48C apart */
function dutySaidNow(st: State, s: Shipment, { tx, lang }: Words, part: "all" | "customs" = "all"): string | undefined {
  const entry = paidAtEntry(st, s);
  if (entry) { const at = entry.issuedIn ? COUNTRY[entry.issuedIn] : undefined;
    return inLang(tx, msg("filing.dutySaid.1", { at: { text: at ?? { en: "", ar: "" } }, number: { code: `${entry.number}` }, at2: { key: at ? "yes" : "no" } })); }
  const all = sheetDuty(st, s);
  const est = part === "customs" ? { ...all, kwd: all.dutyKwd, each: all.each.map((x) => ({ ...x, kwd: x.dutyKwd })) } : all;
  if (!est.each.length) return undefined;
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
  if (est.each.every((x) => x.tariff && !x.gcc && !x.arab && !x.specific && x.rate === 0)) return inLang(tx, msg("filing.x1"));
  // goods under an agreement whose schedule of concessions Sila doesn't hold (agreements.ts): the general rate, and what
  // the duty comes to where the schedule frees their lines and their proof of origin is given (audit 228 KRC-01)
  const pref = est.each.filter((x) => x.agreement);
  if (pref.length && est.rated && !est.each.some((x) => x.gcc || x.arab)) {
    const under = roundTo(HOME.currency.code, est.kwd - pref.reduce((n, x) => n + x.kwd - (part === "customs" ? 0 : x.adKwd), 0));
    const deals = [...new Set(pref.map((x) => x.agreement!))];
    return inLang(tx, msg("filing.duty.agreement", { duty: { money: est.kwd, fils: true }, under: { money: under, fils: true },
      deals: { list: deals.map((a) => ({ text: a.name })) }, proof: { list: deals.map((a) => ({ text: a.proof })), join: "or" } }));
  }
  // (GCC goods, and Arab goods under GAFTA: the sheet reads either claim as the check does; OD-76)
  if (!est.each.every((x) => x.gcc || x.arab)) return !est.rated ? undefined : est.kwd === 0 && !est.each.some((x) => !x.tariff) ? inLang(tx, msg("filing.x1")) : fmtFils(est.kwd, lang);
  // GCC goods whose certificate bears the claim out owe none, whatever the invoice's currency: no rate needed to say so
  // (each group's claim on a file with goods of both: the duty is what the claims not borne out leave owed; engine.ts originClaims)
  const coo = docOf(st, s, "COO"), claims = originClaims(st, s), claim = claims[0], unmet = claims.filter((c) => c.state !== "pass" && c.state !== "warn"), met = !unmet.length;
  if (!met && !est.rated) return undefined;
  // (a claim the certificate fails: the sheet's own estimate of its lines, one figure on the sheet and here, audit 4 RL-03;
  // a claim not yet shown: what it would cost if it failed, the claim's stake)
  // (both on the sheet's own items, box 28 and its rates: the claim's stake, rounded to the dinar, was said to the fils
  // beside the sheet's figure, audit R3-3-008)
  const unshown = unmet.filter((c) => c.state !== "fail").map((c) => c.group);
  const would = unshown.length ? sheetDutyNow(st, s, unshown) : all;
  const owed = roundTo(HOME.currency.code, would.each.reduce((a, x) => a + (x.claimFails ? (part === "customs" ? x.dutyKwd : x.kwd) : 0), 0));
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
        source: { text: fx ? fragment(msg("filing.sheetRows.2", { source: { text: fx.source === FX_CBK ? bodyName("cbk") : fx.source === FX_CBK_MIRROR ? catalogued("filing.fxMirror") : { en: fx.source, ar: fx.source } }, date: { date: fx.date } })) : { en: "", ar: "" } } }));
  };
  const part = (p: ValuePart) => p.state === "in" ? { v: `${p.currency} ${fmtAmount(p.amount ?? 0, p.currency ?? "", lang)}`, from: p.doc }
    : { note: true, v: p.state === "included" ? inLang(tx, msg("filing.sheetRows.1", { rule: { code: `${v.rule}` } })) : p.state === "owed" ? inLang(tx, msg("engine.originWaitWords.2", { c: { list: [{ docType: p === v.insurance ? "INSCERT" : "FREIGHT" }] } }), { s })
      : p.declined ? inLang(tx, msg("filing.notInsured")) : p.unanswered ? inLang(tx, msg("filing.insuranceUnanswered")) : p.doc ? inLang(tx, msg("filing.x2")) : inLang(tx, msg("filing.x3")), from: p.doc };
  const means = s.mode === "sea" ? dottedIn([tr?.vessel, tr?.voyage], lang)
    : s.mode === "air" ? arrivingFlight(tr?.flight ?? "") : tr?.plate ?? "";
  // (a place in its Arabic name by its code where the trade's list has one, never Latin letters among the Arabic; audit 228 KUX-10)
  const place = (p?: Bi, code?: string) => (p ? `${L(placeInArabic(p, code))}${code ? ` (${code})` : ""}` : code ?? "—");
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
  const kept = keptParties(s), ids = importerIds(st, s);
  const rows: Omit<SheetRow, "group">[][] = [
    [
      { k: inLang(tx, msg("filing.x4")), v: inLang(tx, msg("filing.x5")), box: ["3"] },
      { k: inLang(tx, msg("filing.x6")), v: L(POSTS[s.post].name), box: ["4"] },
      // in the declaration's remarks: any officer gets from the declaration back to the file and its checked documents
      { k: inLang(tx, msg("filing.x7")), v: s.id, id: true, box: ["45"] },
    ],
    [
      { k: inLang(tx, msg("partiesCard.t1")), v: L(imp.name), box: ["6"] },
      { k: L(docOn(s, "CR")), v: ids.cr ?? "—", id: true, box: ["12"] },
      { k: L(docOn(s, "IL")), v: ids.importLicence ?? "—", from: il, id: true },
      // the code the declaration names the importer by in Kuwait Customs' system, from its account
      // (marked not verified until Sila's reviewer checked that code with customs: audit 228 KON-04)
      { k: inLang(tx, msg("filing.x8")), v: !ids.customsCode ? "—" : imp.customsCodeChecked === ids.customsCode ? ids.customsCode : inLang(tx, msg("filing.codeUnverified", { code: { code: ids.customsCode } })), id: true, box: ["43"] },
      // its GCC authorised economic operator certificate, where it holds one (audit LKW-014)
      ...((kept ? kept.aeo : imp.ids.aeo) ? [{ k: inLang(tx, msg("filing.x9")), v: `${(kept ? kept.aeo : imp.ids.aeo)!} · ${country((kept ? kept.aeoBy : imp.ids.aeoBy) ?? "")}`, id: true, box: ["44"] as FormBox[] }] : []),
      // (each invoice's seller: a file with two suppliers has two exporters)
      { k: inLang(tx, msg("filing.x10")), v: sellers.length ? sellers.map((o) => `${L(o.name)} · ${country(o.country)}`).join("; ") : "—", from: inv },
      // a GCC exporter's authorised economic operator code, in the exporter's field: the AEO lane at the border (Customs
      // Circular 25/2026, round 2 C005)
      ...sellers.filter((o) => o.ids.aeo && GCC.includes(o.country) && !isHome(o.country)).map((o) => ({ k: inLang(tx, msg("filing.exporterAeo")), v: `${o.ids.aeo} · ${country(o.ids.aeoBy ?? o.country)}`, id: true })),
      { k: inLang(tx, msg("partiesCard.t2")), v: L(broker.name), box: ["38"] },
      { k: inLang(tx, msg("filing.x11")), v: (kept ? kept.brokerLicence : broker.ids.brokerLicence) ?? "—", id: true, box: ["39"] },
      // (the forwarder that is its own agent at arrival named as the parties card names it, not as "Forwarder's agent":
      // manual run of 1 December, air)
      // the ship's agent at the port: the one that issued the delivery order, where it names itself (the carrier's agent,
      // whoever booked the carriage: the owner, OD-77); else the agent on the file
      ...(dO?.issuingBody?.en?.trim() ? [((role) => ({ k: tx(role.en, role.ar), v: L(dO.issuingBody!), from: dO }))(agentRoleOf(st, s))]
        : s.agent && st.orgs[s.agent] ? [((role) => ({ k: tx(role.en, role.ar), v: L(st.orgs[s.agent!].name) }))(s.agent === s.forwarder ? renderBi(msg("parties.forwarderAndAgent", { where: termOf(s, "arrivalAt") })) : agentRoleOf(st, s))] : []),
      // (the carrier: by road the transport document's issuer, by air the airline that issued the air waybill, box 11;
      // where the waybill doesn't name it, the box says why, NOT_ON_SHEET_BY_MODE; audit DT-11)
      ...((s.mode === "land" || s.mode === "air") && tr?.issuingBody?.en ? [{ k: inLang(tx, msg("filing.x12")), v: L(tr.issuingBody), from: tr, box: ["11"] as const }] : []),
    ],
    [
      { k: inLang(tx, msg("filing.x13")), v: L(modeTerms(s.mode).name) },
      { k: L(sheetCraftField(s)), v: means || "—", from: tr, id: !!means, box: s.mode === "sea" ? ["11", "14"] : s.mode === "air" ? ["14"] : ["8"] },
      { k: `${inLang(tx, msg("filing.x14"))} (${L(modeTerms(s.mode).name)})`, v: tr?.number ?? "—", from: tr, id: true, box: ["17"] },
      // (a house air waybill's master, which the airline's manifest carries: the owner, OD-79)
      ...(tr?.masterNo?.trim() ? [{ k: inLang(tx, msg("filing.masterAwb", { d: { docType: "AWB" } }), { s }), v: tr.masterNo.trim(), from: tr, id: true }] : []),
      { k: L(loadedField(s)), v: place(tr?.pol ?? (tr && isSilaBill(s, tr.id) && draftBill(s)!.pol.trim() ? { en: draftBill(s)!.pol.trim(), ar: draftBill(s)!.pol.trim() } : undefined), tr?.polCode ?? (tr && isSilaBill(s, tr.id) ? draftBill(s)!.polCode : undefined)), from: tr, box: ["18"] },
      { k: L(dischargedField(s)), v: place(tr?.pod, tr?.podCode), from: tr, box: ["20"] },
      { k: inLang(tx, msg("filing.x15")), v: country(s.origin.from ?? s.origin.country) },
      { k: inLang(tx, msg("filing.x16")), v: s.etd ? fmtDate(s.etd, lang) : inLang(tx, msg("filing.x17")), note: !s.etd, from: tr },
      { k: inLang(tx, msg("filing.x18")), v: s.eta ? fmtDate(s.eta, lang) : inLang(tx, msg("filing.x17")), note: !s.eta },
      ...(carriageOf(s) === "sea" ? [{ k: inLang(tx, msg("partyWords.t31")), v: tr?.container ?? "—", from: tr, id: true }] : []),
      s.mode === "land"
        ? { k: inLang(tx, msg("filing.x19")), v: pre?.number ?? inLang(tx, msg("filing.x20")), note: !pre?.number, from: pre, id: !!pre }
        : { k: L(docOn(s, "DO")), v: dO?.number ?? "—", from: dO, id: true, box: ["5"] },
      // the duty paid at the goods' first point of entry: its entitlement number, which the broker enters in the customs
      // system from the declaration's barcode (Customs Instruction 104/2017)
      ...(entry ? [{ k: inLang(tx, msg("filing.x21")), v: entry.entitlement || "—", from: entry, id: !!entry.entitlement }] : []),
    ],
    [
      // (goods of more than one origin: each item's is on its line)
      { k: inLang(tx, msg("filing.x22")), v: (() => { const cs = goodsOrigins(s); return cs.length > 1 ? inLang(tx, msg("filing.origin.byItem", { cs: { list: cs.map((c) => ({ text: COUNTRY[c] ?? { en: c, ar: c } })), join: "bare" } })) : country(cs[0]); })(), from: coo ?? inv, box: ["24"] },
      { k: inLang(tx, msg("filing.x23")), v: s.bulk && packedAll.total.grossKg && !packedAll.total.packages ? `${inLang(tx, msg("filing.inBulk"))} · ${n(packedAll.total.grossKg)} ${unitIn("kg", lang)} · ${packedAll.total.netKg ? `${n(packedAll.total.netKg)} ${unitIn("kg", lang)}` : "—"}`
        : packedAll.total.packages || packedAll.total.grossKg ? `${packagesIn(packedAll.total.packages ?? 0, kind, lang)} · ${n(packedAll.total.grossKg ?? 0)} ${unitIn("kg", lang)} · ${n(packedAll.total.netKg ?? 0)} ${unitIn("kg", lang)}` : "—", from: packed ?? bulkWeight?.doc, box: ["16", "10", "7"] },
      ...(outturn ? [{ k: inLang(tx, msg("filing.landedAsReleased", { do: { docType: "DO" } }), { s }),
        v: `${outturn.packages ? packagesIn(outturn.packages, kind, lang) : "—"} · ${outturn.grossKg ? `${n(outturn.grossKg)} ${unitIn("kg", lang)}` : "—"}`, from: outturn }] : []),
      { k: inLang(tx, msg("filing.x25")), v: marked?.marks || "—", from: marked, id: !!marked, box: ["19"] },
      { k: inLang(tx, msg("filing.x26")), v: String((shippedInvoice(st, s) ?? inv)?.lines?.length ?? 0), from: inv },
    ],
    [
      { k: inLang(tx, msg("filing.x27")), v: inv?.number ?? "—", from: inv, id: true },
      { k: inLang(tx, msg("filing.x28")), v: inv ? fmtDate(inv.date, lang) : "—", from: inv },
      // (the invoice that doesn't state its terms isn't their source: the file's apply, and the check says so)
      // (the invoice's rule and named place; a rule it states alone, the file's place under the same rule: audit 228 KDL-12)
      { k: inLang(tx, msg("filing.x29")), v: termsWords(((i, f) => i.rule && !i.place && f.place && f.rule === i.rule ? s : { incoterm: inv?.incoterm ?? s.incoterm ?? "—" })(incotermOf(inv?.incoterm), incotermOf(s.incoterm)))[lang], from: inv?.incoterm ? inv : undefined },
      // how the importer pays the supplier, by the term's name alone: the credit and the banks are the sale's, not customs'
      ...(s.payment ? [{ k: inLang(tx, msg("filing.x30")), v: L(paymentOf(s)!.name) }] : []),
      // (invoices in more than one currency: each with its own rate)
      ...(v.invoice?.byCurrency ? [{ k: inLang(tx, msg("filing.x31")), v: rates(v.invoice.byCurrency.map((x) => x.currency), true), box: ["26", "27"] as const }] : [
      // (the copy button gives the code the customs system takes, "USD", never the rate line beside it)
      { k: inLang(tx, msg("filing.x32")), v: cur ? rates([cur], false) : "—", ...(cur ? { copy: cur } : {}), note: !!cur && cur !== HOME.currency.code && !hasRate(cur), from: inv, box: ["26", "27"] as const }]),
      // a partial shipment declares the part it carries, at the invoice's prices
      { k: inLang(tx, msg("filing.x33")), v: !v.invoice ? (inParts(st, s) ? inLang(tx, msg("engine.originWaitWords.2", { c: { list: [{ docType: "PL" }] } }), { s }) : "—")
        : inParts(st, s) && inv?.total !== undefined ? inLang(tx, msg("filing.value.partOf", { part: { code: `${v.invoice.currency} ${n(v.invoice.amount)}` }, whole: { code: `${inv.currency?.trim().toUpperCase() || s.currency} ${n(inv.total)}` } }))
        : v.invoice.byCurrency ? v.invoice.byCurrency.map((x) => `${x.currency} ${fmtAmount(x.amount, x.currency, lang)}`).join(" + ")
        : `${v.invoice.currency} ${fmtAmount(v.invoice.amount, v.invoice.currency, lang)}`, note: !v.invoice && inParts(st, s), from: inv, box: ["25"] },
      { k: inLang(tx, msg("filing.x34")), ...part(v.freight) },
      { k: inLang(tx, msg("bank.t9")), ...part(v.insurance) },
      { k: inLang(tx, msg("filing.x35")), v: v.invoice && v.rated ? inLang(tx, msg("filing.cif", { value: { money: v.kwd, fils: true }, freight: { key: valueWithoutKey(v) }, after: { key: v.afterImport ? "apart" : v.dutyInPrice ? "ddp" : "none" },
        apart: { money: v.afterImport?.amount ?? 0, currency: v.afterImport?.currency } })) : "—", box: ["28"] },
      // the customs duty (box 48), and the anti-dumping duty apart from it (48C) where a measure in force covers an item;
      // VAT (48A) empty: Kuwait levies none. Excise (48B): not levied until Kuwait announces it, said with its source and
      // the day Sila checked, and the lines of the goods it is expected on (home.ts EXCISE; audit 228 KDL-06)
      { k: inLang(tx, msg("filing.x36")), v: dutySaid(st, s, { L, tx, lang }, "customs") ?? "—", from: gcc ? coo : undefined, box: ["48"] },
      { k: L(boxLabel("48A")), v: "—", box: ["48A"] },
      { k: L(boxLabel("48B")), v: ((at) => inLang(tx, at.length ? msg("filing.excise.expected", { on: { date: EXCISE.source.at }, n: { n: at.length }, lines: { list: at.map((x) => ({ code: String(x) })) } }) : msg("filing.excise.notYet", { on: { date: EXCISE.source.at } })))(
        goodsLines(st, s).flatMap((l, i) => (EXCISE.expected.some((h) => l.hs.replace(/\D/g, "").startsWith(h)) ? [i + 1] : []))), box: ["48B"] },
      ...(est.antiDumpingKwd > 0 ? [{ k: inLang(tx, msg("declForm.antiDumpingRow")), v: est.rated ? fmtFils(est.antiDumpingKwd, lang) : "—", box: ["48C"] as const }] : []),
    ],
    [
      ...papers.map((d) => ({ k: L(docNamed(s, d, "short")), v: d.number ? `${d.number}${d.date ? ` · ${fmtDate(d.date, lang)}` : ""}` : "—", from: d, id: !!d.number })),
      // a body's duty exemption, which it sent to the customs system (goods returned: their export declaration): the
      // declaration claims it under its reference
      // (the body's letter, which customs checks with the body, Sila doesn't: audit 228 KCF-01)
      ...(s.dutyExempt ? [{ k: L(DUTY_BASIS[s.dutyExempt.basis].row), v: dottedIn([s.dutyExempt.ref, fmtDate(s.dutyExempt.on, lang), ...(s.dutyExempt.cert ? [inLang(tx, msg("filing.sheetRows.3", { cert: { code: `${s.dutyExempt.cert}` } }))] : []),
        ...(s.dutyExempt.letter ? [inLang(tx, msg("filing.exempt.letter", { number: { code: st.docs[s.dutyExempt.letter]?.number ?? s.dutyExempt.ref } }))] : []),
        ...(repairAdded(st, s) !== undefined ? [inLang(tx, msg("filing.exempt.added", { amount: { money: repairAdded(st, s)!, currency: invoiceCurrency(st, s) } }))] : [])], lang), id: true }] : []),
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
    // (one item takes the whole certificate, its totals the lines' sums: a certificate of two lines for one item gave the
    // item its first line's weight; audit t5-03)
    const one = lines.length === 1, w = one ? undefined : weight?.lines?.[i];
    const stated = l.qty * (kgPer(l.unit) ?? 0);
    const all = one && weight ? certifiedWeight(weight) : undefined;
    const netKg = l.netKg || w?.netKg || all?.netKg || stated || 0;
    const grossKg = l.grossKg || w?.grossKg || (one ? all?.grossKg || tr?.grossKg : 0) || netKg;
    // (bagged cargo on a charter: the packages the weight certificate or the charter party bill states, where either
    // states any; in bulk, none: the owner, OD-80)
    const packages = l.packages || w?.packages || (one ? all?.packages || tr?.packages : 0) || 0;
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
  hs: catalogued("filing.t9"), desc: catalogued("filing.t10"), origin: catalogued("filing.t11"),
  qty: catalogued("filing.t12"), value: catalogued("filing.t13"), packages: catalogued("filing.t14"),
  grossKg: catalogued("actions.t15"), netKg: catalogued("actions.t14"),
  invoiceNo: catalogued("filing.t15"), transportNo: catalogued("filing.t16"),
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
    const words = listBi(fields.filter((f) => !(both && f === "netKg")).map((f) => (both && f === "grossKg" ? catalogued("filing.t17") : GAP_WORDS[f])));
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
// (the tariff's unit by its key in the catalogue, `tariff.unitCount`; one it adds later reads as its name)
const UNIT_KEY: Record<string, string> = { "unit": "unit", "litre": "litre", "metre": "metre", "carat": "carat", "pairs": "pairs", "packages": "packages", "kg": "kg", "m³": "m3", "m²": "m2", "1,000 kWh": "kwh1000", "1,000 pieces": "pieces1000" };
export const tariffUnitWord = (qty: number, unit: Bi): Bi => (UNIT_KEY[unit.en] ? fragment(msg("tariff.unitCount", { u: { key: UNIT_KEY[unit.en] }, one: { key: qty === 1 ? "yes" : "no" }, raw: { text: unit } })) : unit);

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
/** `unshown`: groups whose duty-free claim the certificate doesn't show yet, estimated as if it failed (what the claim
 * would cost) */
export const sheetDuty = (st: State, s: Shipment, unshown: ClaimGroup[] = []) => atRates(declRates(s), () => sheetDutyNow(st, s, unshown));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
export const dutySaid = (st: State, s: Shipment, w: Words, part: "all" | "customs" = "all") => atRates(declRates(s), () => dutySaidNow(st, s, w, part));
/** (at the rates kept on the declaration, once approved: audit DAT-06) */
/** What keeps the broker from confirming the file's codes (audit CR10-002): a code short of 12 digits, or a line a
 * law or customs' list bars (a code Sila's copy lacks is a warning, KDL-03). The screen disables the button on it; the act refuses it. */
/** Why the file's codes can't be confirmed yet, in words, or nothing: one rule, read by the command that refuses it and by
 * the broker's button that waits for it. */
export function codesBlockedWhy(st: State, s: Shipment): Bi | undefined {
  const est = sheetDuty(st, s);
  if (goodsLines(st, s).some((l) => l.hs.length !== 12)) return GOODS_UI.codesShort;
  // (a code Sila's copy lacks holds nothing: the file's check says to look it up in MicroClear, audit 228 KDL-03)
  if (est.each.some((x) => x.prohibited.length > 0)) return GOODS_UI.codesProhibited;
  return undefined;
}
export const codesBlocked = (st: State, s: Shipment): boolean => !!codesBlockedWhy(st, s);

/** What one line of the declaration shows beside its goods that the broker has to look at (the sheet marks each). */
export type SheetLineNeeds = { code: boolean; producer: boolean; rate: boolean; claim: boolean };
/**
 * The declaration's lines as the sheet lists them, a page at a time (audit run 2 t8-09: 5,000 lines drawn whole took 6
 * to 12 seconds): those the broker has to look at first, then the rest, each in the invoice's order and keeping its
 * number there (`at`). A line to look at is one its row marks: a tariff code that isn't twelve digits, a producer owed
 * and not stated, a duty the estimate can't state (no tariff line, a specific or postponed rate) or an origin claim its
 * certificate doesn't bear out. From the sheet's own estimate, packing and producers, as it draws them.
 */
export function sheetLineOrder(s: Shipment, lines: Pick<Line, "hs" | "part">[], drawn: { est: ReturnType<typeof sheetDuty>; packed: ReturnType<typeof packedLines>; producer: ReturnType<typeof producerOf> }): { at: number; needs?: SheetLineNeeds }[] {
  const all = lines.map((l, at) => {
    const e = drawn.est.each[at];
    const needs: SheetLineNeeds = { code: l.hs.length !== 12, producer: !drawn.producer(l, at) && producerOwed(s, drawn.packed.lines[at]?.packages),
      rate: !!e && !e.free && (!e.tariff || !!e.specific || !!e.postponed), claim: !!e?.claimFails };
    return { at, ...(Object.values(needs).some(Boolean) ? { needs } : {}) };
  });
  return [...all.filter((x) => x.needs), ...all.filter((x) => !x.needs)];
}
export const sheetRows = (st: State, s: Shipment, broker: Org, w: Words) => atRates(declRates(s), () => sheetRowsNow(st, s, broker, w));
