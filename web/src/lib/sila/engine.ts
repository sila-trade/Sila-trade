import { customsValue, shownAfterImport, valueUplift } from "./value";
import { carriageOf, houseAgentRole, NO_CONTAINERS } from "./mode-words";
import { hasArrived } from "./arrival";
import { countOf, counted, fragment, listed, msg, renderBi, type Msg } from "./msg";
import { paperNumber } from "./paper-number";
/** "batch" or "batches" before their numbers, in both languages */
const batchWord = (n: number) => fragment(msg("word.batch", { n: { n } }));
import type { Bi } from "../i18n";
import { HOME, NOT_ACCEPTED } from "./home";
import { clock, demoHash, digest, eblOn, fabricating, newId } from "./env";
import { antiDumping } from "./regulation/antidumping";
import { PACKAGE_KINDS, ORIGINALS_BILLS, dueWords, agentName, agentPart, agentRole, docRef, hasAgent, eblBill, HOUSE_BILLS, approvedBody, APPROVED_BODIES, CARRIAGE_TYPES, TITLE_BILLS, SEA_BILLS, LADING_DOCS, transportRow, transportRowType, transportDocType, COUNTRY, DOC, docOn, entryKind, GCC, GMARK_LIST2, GOODS, incotermOf, ANY_MODE_RULE, seaRule, MEAT_HS, nthOf, onList, originGroup, PAPER_TYPES, POSTS, postNamed, RULES, sellerCarries, termsOf, TRANSPORT_ITEMS, termsWords } from "./catalog";
import { paperBills } from "./paper-bills";
export { paperBills };
import { type Who, agencyName, agencyRef, bannedAs, dutyLine, hasRate, dotted, type KwLine, lineName, lineOf, nameFileGoods, tariffLines, OTHER_AGENCY, tariffCopyDay, tariffDay, tariffNamed, tariffReady, toKwd, kwFrom } from "./tariff";
import type { BlForm, BlKind, Check, ChecklistItem, Collection, Doc, DocType, Paper, Goods, ItemState, LedgerEvent, Line, Measure, Milestone, Mode, Org, Originals, Payment, Request, Rule, Shipment, Stage, State } from "./types";
import { throughBanks } from "./types";
import { listBi, lowerFirst, noStop, listIn, unitIn } from "../i18n";
import { dayStart, fmtAmount, fmtPrice, halfUnit, kwDay, kwDays, minorUnits, roundTo, validYearsFrom } from "../format";
import { authority, authorityOf, BODY, PAFN_BAN_LIST, BODY_BY_KGAC, type BodyId, bodyName, bodyShort, ISSUED_ONLY_BY, namesBody, type Cite, cite, citeText, goodsOfNumber, isFoodBy, noExpiry, numbersOf } from "./law";
import { agenciesNamed, type FileFacts, fileMeets, linesMeeting, meets, readsLines } from "./regulation/trigger";
import { REQUIREMENTS, type Requirement } from "./regulation/requirements";
import { eblReady, kybStatus, plainAccount } from "./kyb";
import { PERIODS } from "./periods";
import { VET_POSTS } from "./desk";
import { IMPORT_LAW_EXCLUDED, LIVE_ANIMALS } from "./regulation/lists";
import { sameCompany } from "./parties";
import { filedInCustoms, registeredAt, releaseMarkedEarly } from "./declared";
import { LIBRARY } from "./library";
import { currentDocs, docIn, dueReason, fromQuestion, offChecklist, optionalAsked, rowDoc, rowDocId, stillToCome } from "./rows";
import { arabicOf, bareName, isLocode, placeBi, placeInArabic } from "./places";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * The demo's deterministic 64-hex hash, for values the demo's documents carry (numbers, seals, references). Its first
 * characters depend only on the seed's first characters, so short codes are taken from its end. Fingerprints and the
 * history chain use `digest` (SHA-256 on the server).
 */
export const hash = demoHash;

export const DAY = 86_400_000;

/**
 * Whether a text names this file, its number whole: never as the start or the end of a longer one (past file 99,999
 * the numbers grow a digit, and SF-26-10000 began SF-26-100003: deleting one draft took another file's notices; audit
 * FB-120). `linksFile`: whether a link opens it (its `id=` whole). Every match of a file's number in a text is one of
 * these.
 */
const fileIdSrc = (id: string) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const namesFile = (text: string, id: string) => new RegExp(`(?<![0-9A-Za-z-])${fileIdSrc(id)}(?![0-9])`).test(text);
export const linksFile = (href: string, id: string) => new RegExp(`[?&]id=${fileIdSrc(id)}(?![0-9A-Za-z-])`).test(href);
export const addDays = (iso: string, days: number) => new Date(new Date(iso).getTime() + days * DAY).toISOString();
/** The same day `years` years on. */
const addYears = (iso: string, years: number) => { const d = new Date(iso); d.setUTCFullYear(d.getUTCFullYear() + years); return d.toISOString(); };
/**
 * The certificates whose validity is printed on them, so one given without its expiry is a gap, not a certificate that
 * never runs out (audit DOP-07): the Gulf type-examination certificate (GSO guidance for the low-voltage regulation,
 * §1.4: it shows its dates of issue and expiry) and CITRA's type approval. (PAAF's import permit: whether it always
 * states an expiry isn't confirmed from PAAF's own text yet, so one without is taken as it is.)
 */
export const EXPIRING: DocType[] = ["GTEC", "TYPE"];
/** The day a certificate is valid to: the expiry it states, else a type approval's three years from its issue (CITRA
 * Decision 153/2021, Art. 11: valid three years for every unit of the approved type). */
export const validTo = (d: Pick<Doc, "type" | "validUntil" | "date">): string | undefined =>
  d.validUntil ?? (d.type === "TYPE" && d.date ? addYears(d.date, 3) : undefined);

// ------------------------------------------------------------------ checklist

export function dueAt(m: Milestone, s: Pick<Shipment, "etd" | "eta" | "mode" | "freeUntil"> & Partial<Pick<Shipment, "createdAt" | "postNotice">>): string | undefined {
  const t = dueBy(m, s);
  // nothing is due before the file existed: a file opened once the goods had shipped or arrived, or whose dates were
  // set back past its opening day, or whose arrival is so near that its notice days fall before it, has what fell due
  // before then due the day it opened, never "was due" a day before anyone asked (audit t3-27, ws5-12; a file opened
  // before, whose ship date then passes, still has its documents late)
  return t && s.createdAt && kwDay(t) < kwDay(s.createdAt) ? s.createdAt : t;
}
/**
 * A rule's item's due date: its milestone's, except the proforma invoice's, which has none under any payment: the seller
 * issues it on accepting the order, which no rule times (the owner's decision A1, 16 October). A credit's opening day
 * and a payment's validity, which the proforma states, are set from it (actions.ts paymentDates).
 */
export const ruleDueAt = (it: Pick<ChecklistItem, "type" | "due"> & Partial<Pick<ChecklistItem, "owedSince">>, s: Parameters<typeof dueAt>[1]) =>
  (it.type === "PROFORMA" ? undefined : notBefore(dueAt(it.due, s), it.owedSince));
const notBefore = (t: string | undefined, since: string | undefined) => (t && since && kwDay(t) < kwDay(since) ? since : t);
/**
 * An item asked of its sender once the file is under way (another supplier's invoice and what its goods call for, a
 * certificate moved to another supplier): as on a file opened after shipping, nothing is due from before that sender
 * was asked. Kept on the item, so that a date the file's dates set again (ruleDueAt) keeps to it.
 */
export function owedFrom(it: ChecklistItem, at: string) {
  it.owedSince = at;
  it.dueAt = notBefore(it.dueAt, at);
}
function dueBy(m: Milestone, s: Pick<Shipment, "etd" | "eta" | "mode" | "freeUntil"> & Partial<Pick<Shipment, "postNotice">>): string | undefined {
  if (m === "before_shipping") return s.etd;
  // counting from the arrival, which isn't known yet
  if (!s.eta) return undefined;
  // never before the goods leave: on a short flight or drive, "two days before arrival" is before departure
  // (or by the day the customs post asks to see the file, where that is earlier: one deadline, the earlier; OD-74)
  if (m === "before_arrival") { const t = addDays(s.eta, -Math.max(PERIODS.beforeArrivalDays[s.mode], s.postNotice ?? 0)); return s.etd && kwDay(t) < kwDay(s.etd) ? s.etd : t; }
  // an agency releases when it decides, in its own system: Sila sets no expected day (PAFN Resolution 6/2023 sets none)
  if (m === "before_release") return undefined;
  // no law sets a day to lodge the declaration (GCC Common Customs Law): what costs is the carrier's free time, which this
  // shipment's delivery order states; until it does, no due date
  return s.freeUntil;
}

/**
 * The approvals an agency gives on the declaration itself (research/20): MicroClear routes a declaration to the
 * agencies once the broker files it, and the agency checks, samples or tests the goods before it releases them. So
 * PAFN's food release and PAI's conformity clearance come before customs releases the goods, not before the
 * declaration; every other document on the checklist comes before the declaration. By the legal body that gives it
 * (law.ts), whichever company on Sila stands for that body.
 */
export const RELEASED_BY: Partial<Record<DocType, string>> = { FOOD: "pafn", COC: "pai" };
/** The step an item holds up: the declaration, or (an agency's release) customs' release of the goods. */
export type Gate = "declaration" | "release";
export const gateOf = (it: Pick<ChecklistItem, "type">): Gate => (RELEASED_BY[it.type] ? "release" : "declaration");
/**
 * Comes from the filing itself: by land the declaration is filed in MicroClear before the truck reaches the border
 * (Customs Instruction 24/2026), and its number is the pre-clearance reference the land post looks up.
 */
export const fromFiling = (it: Pick<ChecklistItem, "type">) => it.type === "PRE";
/**
 * Declared: the licensed broker approved the declaration, Sila's last step on the file. The broker files it in
 * MicroClear from the declaration sheet; what follows (customs' result, the duty, the release, the port) happens in the
 * systems that own it. Files recorded further along before Sila stopped there count as declared too.
 */
export const isDeclared = (s: Pick<Shipment, "declaration">) => ["approved", "filed", "audited", "released"].includes(s.declaration.state);
export { declarationOf, declStage, beingPrepared, packageDue, filedInCustoms, onOrAfterFiling, registeredAt, releaseOf, releaseByCustoms, releaseHead, releaseMarkedEarly, examinationOf, dutyOf, dutyPaid, customsSide, sharedWithCustoms, customsDeclined, sharesOnAccept, reachedCustomsAt, customsReview, customsQuestions, releasesOf } from "./declared";
export { orderOf } from "./stage";
import { declaredAt } from "./stage";
import { catalogued } from "./catalogued";

/** A rule about the goods: it reads the tariff once the codes are known, the type of goods until then. */
const aboutGoods = (r: Rule) => !!(r.when.goods || r.when.trigger || r.when.agencies || r.when.hs || r.when.conformity);
/** What a requirement's trigger reads of the file itself: where the goods come from, how they travel. */
export const factsOf = (s: Pick<Shipment, "mode" | "origin"> & { eta?: string }): FileFacts =>
  ({ mode: s.mode, on: kwDay(s.eta ?? clock()), ...(s.origin?.country ? { originGroup: originGroup(s.origin.country), origin: s.origin.country } : {}),
    ...(s.origin?.from ?? s.origin?.country ? { from: s.origin.from ?? s.origin.country } : {}) });
/**
 * The tariff lines that bring a goods rule in, with the agencies behind it: the rule's trigger (the requirements it is
 * built from, regulation/), or for a rule Sila's staff added, the agencies, codes and conformity list it names.
 */
function tariffMatch(r: Rule, kw: KwLine[], s: Pick<Shipment, "mode" | "origin">) {
  if (r.when.trigger) {
    const named = agenciesNamed(r.when.trigger);
    const lines = linesMeeting(r.when.trigger, kw, factsOf(s));
    return { hit: fileMeets(r.when.trigger, kw, factsOf(s)) === true, agencies: [...new Set(lines.flatMap((l) => l.agencies.filter((a) => named.includes(a))))].sort((x, y) => x - y) };
  }
  const agencies = [...new Set(kw.flatMap((l) => l.agencies.filter((a) => r.when.agencies?.includes(a))))].sort((x, y) => x - y);
  const hit = agencies.length > 0 || kw.some((l) => r.when.hs?.some((p) => l.code.startsWith(p))) || (!!r.when.conformity && kw.some((l) => l.decree !== undefined));
  return { hit, agencies };
}

/**
 * Whether a rule applies to a file. `kw` is the file's goods lines in Kuwait's tariff, when every one of them is a
 * line of it: then the agencies the tariff names decide the approvals, not the type of goods the importer chose.
 */
/**
 * Whether a goods line comes under one of these rules: the one test every check of a document against the file's lines
 * takes, so a document asked for some of the goods is held to those goods only (docs/build/GENERATORS.md G8; run C13: the
 * vitamins' analysis sent back for the rice's batch, N156; the medicines' maker put on the rice and the kettles, N160). A
 * line with no tariff line, or no such rule, comes under them.
 */
export const lineUnder = (s: Parameters<typeof ruleApplies>[1], rules: Rule[]) => (hs?: string): boolean => {
  const kw = hs ? lineOf(hs) : undefined;
  return !rules.length || !kw || rules.some((r) => ruleApplies(r, s, [kw]));
};
/** The rules that ask a kind of document on this file. */
export const rulesAsking = (s: Pick<Shipment, "checklist">, type: DocType): Rule[] => RULES.filter((r) => r.type === type && s.checklist.some((i) => i.rule === r.id));
export function ruleApplies(r: Rule, s: Pick<Shipment, "mode" | "origin" | "category"> & Partial<Pick<Shipment, "kwReturn">> & { post?: string; incoterm?: string; payment?: Payment; collection?: Collection; bulk?: true; multimodal?: true; invoiceUncertified?: true; gccInvoice?: true }, kw?: KwLine[]) {
  if (!r.active) return false;
  if (r.when.invoiceUncertified && !s.invoiceUncertified) return false;
  if (r.when.noGccInvoice && s.gccInvoice) return false;
  // (goods of Kuwait's own origin returned: their export declaration, never a GCC certificate; audit 228 KCF-12)
  if (r.when.returned !== undefined && r.when.returned !== (s.kwReturn?.answer === "returned")) return false;
  if (r.when.bulk !== undefined && r.when.bulk !== !!s.bulk) return false;
  if (r.when.multimodal !== undefined && r.when.multimodal !== !!s.multimodal) return false;
  if (r.when.posts && !(s.post && r.when.posts.includes(s.post))) return false;
  if (r.when.payments && !(s.payment && r.when.payments.includes(s.payment))) return false;
  if (r.when.collections && !(s.payment === "cad" && r.when.collections.includes(s.collection ?? "dp"))) return false;
  if (r.when.incoterms && !r.when.incoterms.some((t) => (s.incoterm ?? "").toUpperCase().startsWith(t))) return false;
  if (r.when.modes && !r.when.modes.includes(s.mode)) return false;
  // (goods made in or shipped from a GCC free zone are foreign goods, GCC Common Customs Law Arts. 85, 88: never a national
  // product's rules, a foreign one's; audit KCF-03)
  if (r.when.origin === "gcc" && (!GCC.includes(s.origin.country) || s.origin.freeZone)) return false;
  if (r.when.origin === "non_gcc" && GCC.includes(s.origin.country) && !s.origin.freeZone) return false;
  // (goods from a free zone there never entered the GCC: they are imports from outside, charged in Kuwait)
  const fromGccMarket = !!(s.origin.from && s.origin.from !== s.origin.country && GCC.includes(s.origin.from)) && !s.origin.freeZone;
  if (r.when.from === "gcc" && !fromGccMarket) return false;
  if (r.when.stopCleared && s.origin.stop?.answer !== "cleared") return false;
  if (r.when.from === "outside" && fromGccMarket) return false;
  if ((r.when.origin === "arab" || r.when.origin === "other") && originGroup(s.origin.country) !== r.when.origin) return false;
  if (!aboutGoods(r)) return true;
  if (kw) return tariffMatch(r, kw, s).hit;
  // until the codes are known, the type of goods stands in for the lines; what the trigger reads of the file still counts
  if (r.when.trigger && fileMeets(r.when.trigger, undefined, factsOf(s)) === false) return false;
  return !!r.when.goods?.includes(s.category);
}

/** Do these goods call for a rule about goods? (a certificate's sender among several suppliers: actions.ts goodsSender) */
export function goodsCallFor(r: Rule, s: Pick<Shipment, "mode" | "origin">, lines: (Pick<Line, "hs"> & { origin?: string })[]): boolean {
  if (!aboutGoods(r) || !lines.length) return false;
  const kw = tariffLines(lines.map((l) => ({ hs: l.hs, origin: l.origin })));
  return !!kw && tariffMatch(r, kw, s).hit;
}

export function ownerOf(owner: Rule["owner"], s: Pick<Shipment, "importer" | "exporter" | "forwarder" | "agent" | "broker"> & { incoterm?: string; payment?: string; mode?: string }) {
  if (owner === "importer") return s.importer;
  if (owner === "exporter") return s.exporter;
  // the transport document: the forwarder's that issues it; without one, the seller's, which the carrier hands it as
  // shipper (a bill of lading under F terms too: run C14); but under EXW the buyer's own carrier issues it to the buyer
  // (Incoterms 2020 EXW A6/B6), and so by air under F terms, the air waybill from the buyer's carrier, its step to name
  // the forwarder leading (act-plan.ts carriage.book; audit 228 KRL-07, the owner). Under a credit or a collection the
  // seller has the air waybill to present to the bank (UCP 600 Art. 23, URC 522 Art. 2)
  if (owner === "forwarder") return s.forwarder ?? (incotermOf(s.incoterm ?? "").rule === "EXW" || (s.mode === "air" && !sellerCarries(s.incoterm) && !throughBanks(s)) ? s.importer : s.exporter);
  // the freight invoice: the importer's forwarder bills it, so it sends it with the bill of lading; without one, the importer
  if (owner === "freight") return s.forwarder ?? s.importer;
  // the shipping agent issues the delivery order into the file; until one is known, the broker collects it
  if (owner === "agent") return s.agent ?? s.broker ?? s.importer;
  return s.broker ?? s.importer;
}

/** Finished: declared (or cancelled). A finished file is closed and archived: kept as it is, with nothing more added to it. */
export const isClosed = (s: Pick<Shipment, "declaration" | "cancelled">) => !!s.cancelled || isDeclared(s);
/** Released by customs: marked so on the file by the importer or its broker (the owner, 1 November), or recorded with the
 * customs system's release reference; a file from before those kept it as its declaration's state. */
export const isReleased = (s: Pick<Shipment, "declaration">) => !!s.declaration.release || s.declaration.state === "released";
/**
 * The file is done: cancelled, or its goods released. Done is done for every party (the owner, 1 November: "if it
 * closes or it's done it's closed and done"): off every desk, under past files. (isClosed is narrower: the documents'
 * work is over once the declaration is approved, but the file isn't done until the goods are released.)
 */
export const isDone = (s: Pick<Shipment, "declaration" | "cancelled">) => !!s.cancelled || isReleased(s);
/** Filed in the customs system and not yet marked released: what waits on customs' release, which the importer marks (the
 * owner, 6 November and 5 December). An approved declaration not filed yet waits on its filing first. */
export const awaitingRelease = (s: Pick<Shipment, "declaration" | "cancelled">) => !s.cancelled && s.declaration.state === "filed" && !s.declaration.release;
/** When a declared file closed: the licensed broker's approval. */
export const closedAt = (s: Pick<Shipment, "declaration" | "cancelled">) =>
  !s.cancelled && isDeclared(s) ? s.declaration.approvedAt ?? s.declaration.filedAt : undefined;

/** The answer the file's collecting bank gave to the collection (one a bank no longer on the file gave doesn't count). */
export { collectingOf } from "./money";
/** Goods of Kuwait's own origin coming in from abroad, not from a free zone: whether they are goods Kuwait exported,
 * coming back, is the importer's side's to say (GCC Common Customs Law, Art. 105; audit 228 KCF-12). */
export const kwGoodsIn = (s: Pick<Shipment, "origin">) => s.origin.country === "KW" && !s.origin.freeZone && s.origin.from !== "KW";
/**
 * The first point of entry's declaration on a file, against every file on Sila under the same number: each of its lines
 * (by its tariff code to eight digits and its unit) against what the files' invoices bring in under it. `over`: the
 * first line they take more of than it declares; `before`: how many other files took goods under it. Only where it
 * gives its lines and is said again (audit 228 KRL-04: one declaration "covered" any quantity on any number of files).
 */
export function entryBalance(st: Pick<State, "docs" | "shipments"> & Partial<Pick<State, "papers">>, s: Shipment) {
  const d = docOf(st, s, "ENTRYDECL"), no = d?.number ? paperNumber(d.number) : "";
  if (!d || !no || !d.lines?.length) return undefined;
  const under = st.shipments.filter((x) => !x.cancelled && paperNumber(docOf(st, x, "ENTRYDECL")?.number ?? "") === no);
  const key = (l: Line) => `${l.hs.slice(0, 8)}|${l.unit.trim().toLowerCase()}`;
  const taken = new Map<string, number>();
  for (const x of under) for (const l of docOf(st, x, "INV")?.lines ?? []) taken.set(key(l), (taken.get(key(l)) ?? 0) + l.qty);
  const declared = new Map<string, number>();
  for (const l of d.lines) declared.set(key(l), (declared.get(key(l)) ?? 0) + l.qty);
  const line = d.lines.find((l) => (declared.get(key(l)) ?? 0) > 0 && (taken.get(key(l)) ?? 0) > declared.get(key(l))!);
  const over = line ? { line, unit: line.unit, declared: declared.get(key(line))!, taken: taken.get(key(line)) ?? 0 } : undefined;
  if (!over && under.length < 2) return undefined;
  return { doc: d.id, number: d.number!.trim(), before: under.length - 1, over };
}

/** A check by its name, as the catalogue gives it (check.label). */
// (by the last word of its key, as the catalogue keys it: "shelf-life" is "life"; a hyphenated key passed whole matched
// none, and seven checks went unnamed on the file's Record and the filing package: readiness audit ws3-05, 21 December)
const checkLabel = (k: string): Bi => renderBi(msg("check.label", { k: { key: k.split("-").pop()! } }));

/**
 * What a party never hands to another company: its own word or signature, its payment, or a bank's. The proforma (the
 * seller's offer of the sale), the bill of exchange and the promissory note (drawn or made by the party bound by them),
 * the importer's signature on its broker's appointment, the credit (its bank's), the payment and its confirmation, an
 * eBL and the delivery order given against it (issued in Sila by the carrier's side only), and an answer to a question
 * customs or an agency asked of the party itself.
 */
const OWN_ONLY: ChecklistItem["type"][] = ["PROFORMA", "BOE", "PN", "MANDATE", "LC", "SETTLE", "REMIT", "PAYREQ", "EBL"];
/** A party's own word or signature (OWN_ONLY): never handed to another, so whoever sends it issued it (doc-words.ts
 * issuedByOf; run C24, the bill of exchange listed as "sent by" its drawer). */
export const ownWord = (type: ChecklistItem["type"]) => OWN_ONLY.includes(type);
export const handable = (s: Pick<Shipment, "billKind">, it: Pick<ChecklistItem, "type" | "question">) =>
  !OWN_ONLY.includes(it.type) && !it.question && !eblBill(s, it.type) && !(it.type === "DO" && s.billKind === "ebl");
/** The hand-over a document falls under: its owner's, covering all it owes or this one. */
export const handOf = (s: Pick<Shipment, "handedTo">, it: Pick<ChecklistItem, "owner" | "key">) =>
  s.handedTo?.find((h) => h.from === it.owner && (!h.keys || h.keys.includes(it.key)));
/** The company that sends a row: the one its owner handed it to, else its owner. */
export const rowSender = (s: Pick<Shipment, "handedTo" | "billKind"> & Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>, it: Pick<ChecklistItem, "owner" | "key" | "type" | "question">) =>
  (it.owner === s.importer && importerHand(s)) || (handable(s, it) && handOf(s, it)?.to) || it.owner;
/** Who does the importer's part on the file: the importer, or, where it isn't on Sila, the customs broker that opened the
 * file for it under its authorization (Shipment.clientOff). Every act and row of the importer's goes to this company. */
export function importerHand(s: Pick<Shipment, "importer"> & Partial<Pick<Shipment, "broker" | "clientOff">>): string;
export function importerHand(s: Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>): string | undefined;
export function importerHand(s: Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>) { return (s.clientOff && s.broker) || s.importer; }
/** Whether `org` sits in the importer's seat on the file: the importer, or the broker doing its part for a client off
 * Sila (importerHand). What the importer sees, is asked and may do on a file, this company sees, is asked and may do;
 * the importer's own identity (its name, licence and codes on the declaration) stays `s.importer`. */
export const importerSeat = (s: Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>, org: string | undefined) =>
  !!org && (org === s.importer || (!!s.clientOff && org === s.broker));
/**
 * A row a company owes on the file: its own, handed on or not (it still sees it through), or one a party handed to it
 * to send. What it is asked, whether its part is done and whether its link still opens the file read the same rows
 * (manual run E2: the forwarder a supplier handed its documents to read "Everything asked of you is in" while its list
 * said they are asked once the supplier's proforma invoice is in).
 */
export const owedBy = (s: Pick<Shipment, "handedTo" | "billKind"> & Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>, org: string, it: Pick<ChecklistItem, "owner" | "key" | "type" | "question">) =>
  it.owner === org || rowSender(s, it) === org;
/** Everyone on the file, in the order the goods meet them. */
export const partiesOf = (s: Pick<Shipment, "importer" | "exporter" | "forwarder" | "agent" | "broker"> & Partial<Pick<Shipment, "handedTo" | "suppliers">>) =>
  // (a company sending a party's documents for it is on the file too)
  [...new Set([s.exporter, ...(s.suppliers ?? []), s.forwarder, s.agent, s.importer, s.broker, ...(s.handedTo ?? []).map((h) => h.to)].filter((x): x is string => !!x))];
/** The file's suppliers: the one the file was opened with, then any other whose goods go in the shipment. */
export const suppliersOf = (s: Pick<Shipment, "exporter"> & Partial<Pick<Shipment, "suppliers">>) => [s.exporter, ...(s.suppliers ?? [])].filter((x) => !!x);
/** Where a supplier's goods on the file are made: the file's origin for the first, the lines of its own invoice for a
 * further one (each supplier's goods have their own origin, audit CR9-003) */
export const goodsOriginOf = (s: Pick<Shipment, "exporter" | "origin" | "lines" | "checklist">, org: string) => {
  const part = org === s.exporter ? undefined : s.checklist.find((i) => i.type === "INV" && i.owner === org && !!i.part)?.part;
  return (part ? s.lines.find((l) => l.part === part)?.origin : undefined) ?? s.origin.country;
};
/**
 * A further invoice's document, by its name: numbered on from the first's where the first supplier issues it too (a
 * transport document's further invoice: "Commercial invoice 2"), by its plain name where a supplier the file added does:
 * that supplier's own commercial invoice, packing list or certificate (manual run M8 F76: "Commercial invoice 2" was a
 * coined name for the second supplier's invoice). `owner`: who owes it, where its invoice isn't on the file yet.
 */
export function partLabel(s: Partial<Pick<Shipment, "suppliers">> & Pick<Shipment, "checklist">, name: Bi, part: number | undefined, owner?: string): Bi {
  if (!part) return name;
  const theirs = (o?: string) => !!o && (s.suppliers ?? []).includes(o);
  return theirs(owner) || s.checklist.some((i) => i.type === "INV" && i.part === part && !i.question && theirs(i.owner)) ? name : nthOf(name, part);
}
/**
 * On a file of several suppliers, the companies `org` never learns of: to a supplier, each other supplier and whoever
 * sends that supplier's documents for it; to a company sending one supplier's documents, the other suppliers and theirs.
 * Each deals with the importer alone, which buys from each (the owner, 9 November: "why would random parties to each
 * other see each other?"). Empty on a file of one supplier, and to everyone else on the file.
 */
export function strangersOn(s: Pick<Shipment, "exporter"> & Partial<Pick<Shipment, "suppliers" | "handedTo">>, org: string): string[] {
  const sups = suppliersOf(s);
  if (sups.length < 2) return [];
  const agentsOf = (o: string) => (s.handedTo ?? []).filter((h) => h.from === o).map((h) => h.to);
  const mine = sups.includes(org) ? [org] : [...new Set((s.handedTo ?? []).filter((h) => h.to === org).map((h) => h.from))];
  if (!mine.length) return [];
  const others = sups.filter((o) => !mine.includes(o));
  return [...new Set([...others, ...others.flatMap(agentsOf)])].filter((o) => o !== org && !mine.flatMap(agentsOf).includes(o));
}
/**
 * The companies a file is shown to in their workspace: its parties, the line asked to issue its bill, the bill's
 * issuer, and the banks on it (the buyer's, the seller's, the one the goods are consigned to). The server indexes
 * files by the same list.
 */
/** Whether a request link was opened since a document was last asked on it (the line on the asker's step, plan.ts; and
 * an opening that counts again, actions.ts openedLink). */
export const openedSinceAsked = (r: { opened?: string; lastAsked?: string }) => !!r.opened && (!r.lastAsked || r.opened >= r.lastAsked);
/** One link's asking, which its opening answers once: the link and when it was last asked. */
export const askingOf = (r: { token: string; lastAsked?: string }) => `${r.token}|${r.lastAsked ?? ""}`;
export const fileParties = (s: Shipment) =>
  [...new Set([...namedParties(s),
    // (and a company asked for a document by a company on the file, named by its e-mail: on the file by what it is asked)
    ...s.checklist.filter((i) => i.addedBy === "asked").map((i) => i.owner)])];
/** The companies the file names in a part of its own (fileParties, but those on it only by a document asked of them). */
export const namedParties = (s: Shipment) =>
  [...new Set([...partiesOf(s), ...[s.line, s.bl?.issuer, s.bank, s.sellerBank, s.bankHold?.bank, s.clearance?.by].filter((x): x is string => !!x)])];
/** The files that name `org` in a part of its own (namedParties): as Sila's team counts a company's files, its banks'
 * and line's included (run C15, N185: Qibla Bank, the issuing bank on two files, read "0" files). */
export const filesNaming = (st: Pick<State, "shipments">, org: string) => st.shipments.filter((s) => namedParties(s).includes(org));
/** `org` is on the file only by a document asked of it (an inspection company, an insurer, named by its e-mail). */
export const askedOnly = (s: Shipment, org: string) => !namedParties(s).includes(org) && s.checklist.some((i) => i.addedBy === "asked" && i.owner === org);
/** The companies that asked `org` for a document on the file. */
export const askersOf = (s: Shipment, org: string) => [...new Set(s.checklist.filter((i) => i.addedBy === "asked" && i.owner === org && !!i.asker).map((i) => i.asker!))];
/** The companies `org` works with: on its files, and on files since deleted or cleared (kept on its account). */
export const partnersOf = (st: Pick<State, "shipments" | "orgs">, org: string) =>
  new Set([...(st.orgs[org]?.partners ?? []), ...st.shipments.filter((s) => fileParties(s).includes(org)).flatMap((s) => fileParties(s).filter((x) => !strangersOn(s, org).includes(x)))].filter((x) => x !== org));

/** The banks a company picks from, naming one on a file: those it has asked or worked with, never one that declined this
 *  file's collection or credit (manual run M9, 13 November: the bank that had just declined was offered again first). */
/**
 * The brokerages the party the importer left the clearance to may name (name-broker.tsx): those on Sila, the ones the
 * importer has appointed first and marked (one appointed takes the shipment once it accepts, without a new appointment),
 * then the brokerages Sila verified with their customs broker licence, each by name (manual run M5 F47, 12 November:
 * nothing marked the importer's own broker). A brokerage stands once: one row per licence, the appointed one first; one
 * not verified, or with no licence, is not offered (audit t3-15: companies that aren't brokerages, and the same
 * brokerage three times, offered to a DDP supplier). Another stays named by its e-mail.
 */
export function brokersToName(st: Pick<State, "orgs" | "mandates">, s: Pick<Shipment, "importer">) {
  const appointed = new Set((st.mandates ?? []).filter((m) => m.importer === s.importer && m.state === "active").map((m) => m.broker));
  const licence = (o: Org) => (o.ids.brokerLicence ?? "").replace(/[\s-]+/g, "").toUpperCase();
  const rows = Object.values(st.orgs).filter((o) => o.kind === "broker" && o.member && !o.removed && !o.suspended && (appointed.has(o.id) || (o.verified === "verified" && !!licence(o))))
    .map((o) => ({ org: o, appointed: appointed.has(o.id) }))
    .sort((a, b) => Number(b.appointed) - Number(a.appointed) || Number(b.org.verified === "verified") - Number(a.org.verified === "verified") || a.org.name.en.localeCompare(b.org.name.en));
  const seen = new Set<string>();
  return rows.filter(({ org: o }) => { const k = licence(o) || o.id; if (seen.has(k)) return false; seen.add(k); return true; });
}

export function banksToName(st: Pick<State, "shipments" | "orgs" | "requests">, org: string, s?: Pick<Shipment, "collecting" | "creditDeclined">): string[] {
  const declined = (o: string) => (s?.collecting?.org === o && s.collecting.answer === "declined") || s?.creditDeclined?.org === o;
  return [...new Set([...st.requests.filter((r) => r.from === org).map((r) => r.to), ...partnersOf(st, org)])]
    .filter((o) => st.orgs[o]?.kind === "bank" && !st.orgs[o].removed && !declined(o));
}

/**
 * The suppliers an importer picks from, opening a file or naming one: those it has shipped with (there is no public
 * directory), the one shipped with most recently first, and, as it types, those whose name (in either language), e-mail
 * or country holds what it typed (the owner, 6 November). `keep`: the one already picked stays in the list.
 */
export function supplierChoices(st: Pick<State, "shipments" | "orgs">, importer: string, query = "", keep?: string): Org[] {
  const usual = partnersOf(st, importer);
  const last = new Map<string, string>();
  for (const s of st.shipments) if (fileParties(s).includes(importer)) for (const o of fileParties(s)) if ((last.get(o) ?? "") < s.createdAt) last.set(o, s.createdAt);
  const q = query.trim().toLowerCase();
  const holds = (o: Org) => !q || [o.name.en, o.name.ar, o.short.en, o.short.ar, o.email ?? "", COUNTRY[o.country]?.en ?? o.country, COUNTRY[o.country]?.ar ?? ""].some((x) => x.toLowerCase().includes(q));
  return Object.values(st.orgs)
    .filter((o) => o.kind === "trading" && o.profile === "exporter" && !o.removed && (usual.has(o.id) || o.id === keep) && (o.id === keep || holds(o)))
    .sort((a, b) => (last.get(b.id) ?? "").localeCompare(last.get(a.id) ?? "") || a.short.en.localeCompare(b.short.en));
}

/**
 * The rules that apply at a customs post: Sila's, every one, the same at every post. Each is written from the law and
 * cites it (the documents a declaration needs are the law's and the Director General's, GCC Common Customs Law Art. 48,
 * and the agencies' for the goods they release); no post signs or switches them.
 */
export function rulesAt(st: Pick<State, "rules">): Rule[] {
  return st.rules;
}

const RELEASE_AT = new Map(RULES.map((r, i) => [r.id, i]));
/**
 * The rules in the release's order, Sila's own after them by id, whatever order the database returns them in (an edited
 * row moves to its table's end): a checklist reads them in this order, the first rule that asks a document names it, and
 * its basic documents read commercial invoice, packing list, broker appointment.
 */
export function inReleaseOrder<T extends Pick<Rule, "id">>(rules: T[]): T[] {
  const at = (r: T) => RELEASE_AT.get(r.id) ?? RULES.length;
  return [...rules].sort((a, b) => at(a) - at(b) || a.id.localeCompare(b.id));
}

/**
 * The document a rule asks, told apart from every other document of its kind: by its form (the GCC certificate of origin
 * is not the Arab one) or by the body that issues it (MOH's narcotics permit is not the approval of the bodies the
 * goods' tariff line names). Two rules share one checklist item only when they ask the same document (one certificate
 * of analysis answering two requirements), and the item's key is this, so no two items on a file share a key.
 */
export const askedDoc = (r: Pick<Rule, "type" | "form" | "issuer">): string => (r.form || r.issuer ? `${r.type}-${r.form ?? r.issuer}` : r.type);
/** The document an item on the file stands for: its rule's (askedDoc), else its kind (a document a person added). */
const itemDoc = (i: Pick<ChecklistItem, "type" | "rule">, rules: Pick<Rule, "id" | "type" | "form" | "issuer">[]): string => {
  const r = i.rule ? rules.find((x) => x.id === i.rule) : undefined;
  return r ? askedDoc(r) : i.type;
};
/** The item already asks the document the rule asks (askedDoc): the one place a checklist decides "the same document". */
export const asksSame = (i: Pick<ChecklistItem, "type" | "rule">, r: Pick<Rule, "type" | "form" | "issuer">, rules: Pick<Rule, "id" | "type" | "form" | "issuer">[] = RULES): boolean =>
  itemDoc(i, rules) === askedDoc(r);

/** The checklist for a new shipment: the baseline plus the mode, origin and goods layers (07 §5.2). */
export function buildChecklist(s: Shipment, rules: Rule[] = RULES): ChecklistItem[] {
  const kw = tariffLines(s.lines);
  // one item per document: the first rule that asks it names it (two requirements answered by one certificate of analysis, say)
  const out: ChecklistItem[] = [];
  for (const r of rules) if (ruleApplies(r, s, kw) && wanted(r, s) && !out.some((i) => asksSame(i, r, rules))) out.push(itemFor(r, s, kw));
  return out;
}

const REQUIREMENT = new Map(REQUIREMENTS.map((q) => [q.id, q]));

/**
 * The requirements behind a goods rule that this file's goods meet: one document answers several (PAAF's permit for
 * plants, animals, fish or a pesticide), and what is said of it follows the one that asks it here. None until every
 * goods line is a line of Kuwait's tariff.
 */
export function askedHere(r: Pick<Rule, "law">, s: Pick<Shipment, "lines" | "mode" | "origin">): Requirement[] {
  const reqs = (r.law ?? []).map((id) => REQUIREMENT.get(id)).filter((q): q is Requirement => !!q);
  if (reqs.length < 2) return reqs;
  const kw = tariffLines(s.lines);
  return kw ? reqs.filter((q) => fileMeets(q.when, kw, factsOf(s)) === true) : [];
}

/**
 * What the importer does with an agency before the goods ship or are imported that no document on the file answers:
 * the products registered, the approvals obtained for them (PAFN's prior approval and registration, MOH's registration,
 * PAI's energy-efficiency registration), as the requirements its goods meet ask them. A company's standing licences are
 * its own, never a file's step. Said to the importer while the goods haven't shipped, a reminder that holds nothing
 * (audit 228 KRG-10). None until every goods line is a line of Kuwait's tariff.
 */
export function importerSteps(s: Shipment): Requirement[] {
  if (shipped(s)) return [];
  const kw = tariffLines(s.lines);
  return kw ? REQUIREMENTS.filter((q) => q.by === "importer" && !q.doc && (q.kind === "registration" || q.kind === "approval")
    && (q.stage === "before-import" || q.stage === "before-shipment") && readsLines(q.when) && fileMeets(q.when, kw, factsOf(s)) === true) : [];
}

/**
 * The licences and approvals the importer obtains before one tariff line's goods ship (the Minister of Interior's licence
 * for weapons, the Central Bank's approval for its goods): named where the goods are picked, while the agencies have no
 * desk on Sila to show them. Each authority once.
 */
export function permitsFor(l: KwLine): Bi[] {
  // (each authority once; a licence where the requirement or its department's note says one: the Ministry of Health's
  // Radiation Protection Department licenses the import, never "MOH approval"; run C10, bearings and pumps the tariff
  // lists under it)
  const by = new Map<string, { name: Bi; licence: boolean }>();
  for (const q of REQUIREMENTS) {
    if (q.ask?.rule !== "G-AGENCY" || meets(q.when, l, {}) !== true) continue;
    const auth = authorityOf(q.body) as BodyId, was = by.get(auth);
    by.set(auth, { name: was?.name ?? bodyName(BODY[auth] ? auth : q.body), licence: !!was?.licence || q.kind === "licence" || /\blicen[cs]e\b/i.test(q.ask.note?.en ?? "") });
  }
  return [...by.values()].map((x) => fragment(msg(x.licence ? "engine.permit.licence" : "engine.permit.approval", { body: { text: x.name } })));
}

/** The proforma invoice, by how the goods are paid for: what the importer does against it. */
const PROFORMA_NOTE: Partial<Record<Payment, Bi>> = {
  lc: renderBi(msg("engine.proformaNote.lc", { lc: { docType: "LC", of: "it" } })),
  advance: catalogued("engine.t64"),
  // (whose terms: the sale's, these; manual run M2, F28)
  cad: catalogued("engine.t65"),
  open: catalogued("engine.t66"),
};
const SWB_NOTE: Bi = catalogued("engine.t67");
/** A rule's note as it reads on a file: the note of the requirement its goods meet, where only one does (askedHere); the
 * proforma's, by how the file is paid for. */
// (closed with its stop, as a sentence: the notes are kept without one, and shown alone the upload form's line read "…,
// or to order and endorsed" with none; manual run 7, M106. A sentence that goes on after it drops it: plan.ts sentence)
/** A requirement's note beside its document, and where its body may for a time not ask for the original, that it may
 * not (PAFN Decision 5/2026; audit 228 KRG-11). */
const askNote = (q: Requirement, note: Bi = q.ask!.note): Bi => (q.originalWaivable ? renderBi(msg("rule.originalWaivable", { note: { text: note } })) : note);
export function ruleNote(r: Pick<Rule, "law" | "note"> & Partial<Pick<Rule, "id">>, s?: Pick<Shipment, "lines" | "mode" | "origin"> & Partial<Pick<Shipment, "payment" | "billKind">>, st?: Pick<State, "docs" | "orgs">): Bi {
  const n = noteOf(r, s, st), stop = (x: string) => (/[.!?؟]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`);
  return { en: stop(n.en), ar: stop(n.ar) };
}
function noteOf(r: Pick<Rule, "law" | "note"> & Partial<Pick<Rule, "id">>, s?: Pick<Shipment, "lines" | "mode" | "origin"> & Partial<Pick<Shipment, "payment" | "billKind">>, st?: Pick<State, "docs" | "orgs">): Bi {
  if (r.id === "P-PROFORMA" && s?.payment && PROFORMA_NOTE[s.payment]) return PROFORMA_NOTE[s.payment]!;
  // a packing list the file keeps whatever the invoice gives (food, a credit calling for it): its reason, never the rule's
  // "not needed where the invoice gives…" (manual run 6, M83)
  const kept = r.id === "B-PL" && s && st && "id" in s ? packingKept(st, s as Shipment) : undefined;
  if (kept) return renderBi(msg("pl.noteKept", { needed: { msg: msg("pl.needed", { why: { key: kept }, credit: { docType: "LC" } }) } }));
  // a sea waybill has no originals and is never to order: the bill's note isn't its own (a line read "Shows the number
  // of originals… to order and endorsed" on a sea waybill, 7 November)
  if (r.id === "M-BL" && s?.billKind === "swb") return SWB_NOTE;
  // an invoice that gives every line's origin but was added for its supplier: why the certificate is still asked
  const unsigned = r.id === "O-COO-INV" && s && st && "id" in s ? uncertifiedInvoices(st, s as Shipment).map((i) => st.docs[i.doc!]).find((d) => statesOrigin(d)) : undefined;
  if (unsigned) return renderBi(msg("coo.invoiceUnsigned", { inv: { docType: "INV" }, supplier: { org: unsigned.addedFor! }, coo: { docType: "COO" } }), { st });
  // (a rule whose every requirement asks an original its body may for a time not ask for: said with its note)
  const waived = !!r.law?.length && r.law.every((id) => REQUIREMENT.get(id)?.originalWaivable);
  if (!s || !r.law || r.law.length < 2) return waived ? askNote(REQUIREMENT.get(r.law![0])!, r.note) : r.note;
  const notes = [...new Map(askedHere(r, s).flatMap((q) => (q.ask ? [[q.ask.note.en, askNote(q)] as const] : []))).values()];
  return notes.length === 1 ? notes[0] : r.note;
}

/** A rule's document goes on the file when the law asks for it; an optional one, once the importer asked for it. */
export const wanted = (r: Rule, s: Pick<Shipment, "asked" | "checklist" | "exemptions"> & Partial<Pick<Shipment, "drawnUnder">>) => !s.exemptions?.some((x) => x.rule === r.id)
  && (!r.optional || !!s.asked?.includes(r.id) || s.checklist.some((i) => i.rule === r.id))
  // (a further shipment under a credit already on another file: the sale's proforma is on that one)
  && !(r.id === "P-PROFORMA" && s.drawnUnder);

/**
 * The requirement a body may lift behind an item, where it may: every requirement asking the item's document of these
 * goods lets its body lift it (PAAF's import permit and phytosanitary certificate for goods it judges low-risk, GCC
 * Agricultural Quarantine Law Art. 15(3)). The lifting is the body's decision; the file records it.
 */
export function exemptible(st: Pick<State, "rules" | "posts">, s: Shipment, it: ChecklistItem): Requirement | undefined {
  const r = it.rule ? rulesAt(st).find((x) => x.id === it.rule) : undefined;
  const reqs = r ? askedHere(r, s) : [];
  return reqs.length && reqs.every((q) => q.waivable?.length) ? reqs[0] : undefined;
}

/** The optional documents that would help this file's goods through, not asked for yet and not sent by everyone who
 * would send one (goodToAddFrom): shown as good to add. */
export function goodToAdd(st: Pick<State, "rules" | "posts" | "docs">, s: Shipment): Rule[] {
  // (filed in the customs system, nothing on the file changes: the owner, 6 December, DOC-001; a filed file still offered
  // "Add it to the list" for an insurance certificate, manual run 4.4)
  if (filedInCustoms(s)) return [];
  const kw = tariffLines(s.lines);
  return rulesAt(st).filter((r) => r.optional && ruleApplies(r, s, kw) && !wanted(r, s) && goodToAddFrom(st, s, r).length > 0);
}

/**
 * Who a document good to add would come from: its rule's owner; on a file of several suppliers, each supplier whose own
 * goods call for it (as askOptional asks them, goodsSender), less any that has sent one of its kind already (manual run
 * M8 F85: the tiles' certificate of origin was to be asked of the sinks' supplier, and was still offered once the tiles'
 * supplier had sent its own).
 */
export function goodToAddFrom(st: Pick<State, "docs">, s: Shipment, r: Rule): string[] {
  const by = r.owner === "exporter" ? goodsBySupplier(st, s) : undefined;
  const who = by && by.size > 1 ? [...by].filter(([, ls]) => goodsCallFor(r, s, ls)).map(([o]) => o) : [ownerOf(r.owner, s)].filter((o): o is string => !!o);
  const docs = [...new Set([...s.docs, ...s.checklist.map((i) => i.doc).filter((d): d is string => !!d)])].map((d) => st.docs[d]).filter((d): d is Doc => !!d);
  return who.filter((o) => !docs.some((d) => d.type === r.type && (!r.form || d.form === r.form) && d.submittedBy === o));
}

/** Each supplier's goods on a file of several: its invoices' lines, or the importer's lines standing in for them. */
export function goodsBySupplier(st: Pick<State, "docs">, s: Shipment): Map<string, Line[]> | undefined {
  if (!s.suppliers?.length || inParts(st, s)) return undefined;
  const est = (s.opened ?? s.lines).filter((l) => l.estimate);
  const invs = s.checklist.filter((i) => i.type === "INV" && !i.question).sort((x, y) => (x.part ?? 1) - (y.part ?? 1));
  const out = new Map<string, Line[]>();
  let at = 0;
  for (const i of invs) {
    const p = i.part ?? 1, n = i.doc ? st.docs[i.doc]?.lines?.length ?? 0 : est.filter((l) => (l.part ?? 1) === p).length;
    const who = p === 1 ? s.exporter : i.owner;
    out.set(who, [...(out.get(who) ?? []), ...s.lines.slice(at, at + n)]);
    at += n;
  }
  // (lines that don't add up to the invoices' are no reading to go by)
  return at === s.lines.length ? out : undefined;
}


/** The agencies an approval names, a body left out where one of its own departments is named (the Interior Ministry's security systems department, for a drone with a camera). */
const narrowest = (ns: number[]) => ns.filter((n) => !ns.some((m) => m !== n && BODY[BODY_BY_KGAC[m]]?.parent === BODY_BY_KGAC[n]));

/** A checklist item for a rule; the agencies the tariff names for the goods name who grants it. */
export function itemFor(r: Rule, s: Shipment, kw?: KwLine[]): ChecklistItem {
  // a permit or approval names the body that issues it, whatever line brought it in (PAAF's permit for fish PAFN releases)
  const tariffed = (kw && (r.when.agencies || r.when.trigger) ? tariffMatch(r, kw, s).agencies : []).filter((n) => !r.issuer || numbersOf(r.issuer).includes(n));
  // an approval the law asks of the goods whatever their line names (a drone: the Civil Aviation Authority's permit and
  // the Interior Ministry's approval, Decree-Law 89/2026 Art. 12) names the bodies the law names too
  const byLaw = r.type === "AGENCY" && kw ? askedHere(r, s).filter((q) => !agenciesNamed(q.when).length).flatMap((q) => BODY[q.body]?.kgac?.slice(0, 1) ?? []) : [];
  const agencies = narrowest([...new Set([...tariffed, ...byLaw])]).sort((x, y) => x - y);
  // a body that licenses before import gives its approval, and the importer puts it on the file; where every one the
  // goods call for is a licence, as the law names it (the Minister of Interior's licence for weapons, Decree-Law 13/1991
  // Art. 16), a licence
  const licence = r.type === "AGENCY" && agencies.length > 0 && !!kw && (() => { const qs = askedHere(r, s); return qs.length > 0 && qs.every((q) => q.kind === "licence"); })();
  // (a rule naming its own document keeps that name: MOH's narcotics permit is not "the approval of" the tariff's bodies)
  const name = r.type === "AGENCY" && agencies.length && !r.label
    ? renderBi(msg("engine.agencyDoc", { licence: { key: licence ? "yes" : "no" }, il: { docType: "IL" }, agencies: { list: agencies.map((a) => ({ text: { en: agencyRef(a).en, ar: agencyName(a).ar } })) } }))
    // a sea waybill is not a bill of lading: the file calls it what the parties agreed (in bulk, a charter party bill; an
    // eBL by its own name, run C10)
    : (r.type === "BL" && (s.billKind === "swb" || s.billKind === "ebl" || s.bulk)) || (r.type === "INV" && s.payment === "ncv") ? docOn(s, r.type)
    : r.label ?? DOC[r.type].name;
  return {
    key: askedDoc(r),
    type: r.type,
    label: name,
    owner: ownerOf(r.owner, s),
    due: r.due,
    dueAt: ruleDueAt({ type: r.type, due: r.due }, s),
    state: "to_submit" as ItemState,
    rule: r.id,
    layer: r.layer,
    addedBy: "rules" as const,
    fromPapers: PAPER_TYPES.includes(r.type),
    ...(agencies.length ? { agencies } : {}),
  };
}

/**
 * Once every goods line on the invoice (or, before it, the codes the importer gave) is a line of Kuwait's tariff,
 * the agencies it names decide the approvals: the ones they call for are added, open ones they don't are dropped
 * (never one already applied for or submitted). Returns what changed, for the file's history. Filed files stay as
 * they were.
 */

/**
 * The goods lines as the file classifies them: once the supplier's invoice is merged into the file, its lines with the
 * file's codes (a line it codes differently keeps the file's, and the declared check shows it); where the file keeps its
 * own lines, the invoice's as it states them; before any invoice, the importer's. (Of an invoice shipped in partial
 * shipments, the part this file carries, once its packing list is in.)
 */
/**
 * The goods' origins as the file's lines state them, which the confirmed invoice sets (the declaration's box 24 reads
 * them); the country chosen at opening only while no line states one. Every output that names the origin reads it
 * here: the brief, the check report, the bank set and the Record read the country typed at opening, while box 24 read
 * the invoice's (audit R3-3-012).
 */
export function goodsOrigins(s: Pick<Shipment, "lines" | "origin">): string[] {
  const cs = [...new Set(s.lines.map((l) => l.origin).filter((c): c is string => !!c))];
  return cs.length ? cs : [s.origin.country];
}
/** The goods' origins in words, one or several ("Türkiye", "China, Türkiye"). */
export const originsNamed = (s: Pick<Shipment, "lines" | "origin">): Bi => {
  const cs = goodsOrigins(s).map((c) => COUNTRY[c] ?? { en: c, ar: c });
  return listBi(cs, { and: false });
};
export function goodsLines(st: Pick<State, "docs">, s: Shipment): Line[] {
  const inv = shippedInvoice(st, s);
  // (each with its origin, whichever lines stand: an invoice that states none takes the certificate of origin's, as the
  // file's lines do once the invoice replaced them; a walk after the declaration's completeness rule, 13 November)
  return withOrigin(st, s, s.opened || !inv?.lines?.length ? s.lines : inv.lines);
}

/**
 * An invoice's lines, each with its origin: where the invoice gives none, as the certificate of origin that states it
 * does (Customs Instruction 43/2024: one is then asked), else as the file has it, so the duty, an anti-dumping measure
 * and the declaration read the goods' origin either way.
 */
export function withOrigin(st: Pick<State, "docs">, s: Shipment, lines: Line[]): Line[] {
  if (!lines.some((l) => !l.origin)) return lines;
  const coo = docOf(st, s, "COO"), onCoo = coo ? cooLines(coo, lines) : [];
  return lines.map((l, i) => (l.origin ? l : { ...l, origin: onCoo[i]?.origin || s.lines[i]?.origin || s.origin.country }));
}

/**
 * What the file carries, named by the tariff from its goods as they stand: the lines chosen, then the supplier's
 * invoice's lines once it is in (its own words stay on the invoice). Derived, never typed: the server names every file
 * again as it sends it, so a file opened before a change to the naming reads as Sila names it now.
 */
export function nameGoods(st: Pick<State, "docs">, s: Shipment) {
  const kw = tariffLines(goodsLines(st, s));
  if (!kw) return;
  nameFileGoods(s, kw);
  delete s.openedGoods;
}

/**
 * Each rule's document on a file named as Sila names it now, so a name changed to the one practice uses reaches files
 * opened before the change (an agency's release keeps the agencies it names; a sea waybill its own name).
 */
export function nameItems(st: Pick<State, "rules" | "posts">, s: Shipment) {
  const rules = rulesAt(st);
  for (const it of s.checklist) {
    if (it.addedBy !== "rules" || it.type === "AGENCY" || it.type === "BL") continue;
    const r = rules.find((x) => x.id === it.rule);
    // (a transport document's further invoice and packing list keep their number: "Commercial invoice 2")
    // (goods of no commercial value: their invoice is the supplier's proforma invoice for customs)
    const name = r && r.type === it.type ? (it.type === "INV" && s.payment === "ncv" ? docOn(s, "INV") : r.label ?? DOC[r.type].name) : undefined;
    if (name) it.label = partLabel(s, name, it.part, it.owner);
  }
}

/**
 * The delivery terms' named place, when the importer didn't name one (or has only the place Sila filled as the file
 * opened, under a rule naming a place of destination), is the invoice's (a corrected invoice updates it); before the
 * invoice, the proforma's the buyer pays against ("EXW Pashamylaram, Telangana": run C11, the order read "EXW" alone).
 */
export function termsPlaceFromInvoice(st: Pick<State, "docs">, s: Shipment) {
  const inv = docOf(st, s, "INV") ?? docOf(st, s, "PROFORMA");
  if (!inv?.incoterm) return;
  const f = incotermOf(s.incoterm), i = incotermOf(inv.incoterm);
  if (i.rule && i.rule === f.rule && i.place && invoiceNamesPlace(s, i.place) && i.place !== f.place) {
    s.incoterm = `${f.rule} ${i.place}`; s.termsFrom = "invoice"; delete s.termsCode; delete s.termsPlace;
  }
}

export function retariff(st: Pick<State, "docs" | "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) {
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[] };
  if (isClosed(s)) return out;
  termsPlaceFromInvoice(st, s);
  const kw = tariffLines(goodsLines(st, s));
  if (!kw) return out;
  nameGoods(st, s);
  s.category = goodsOf(kw);
  const want = rules.filter((r) => aboutGoods(r) && ruleApplies(r, s, kw) && wanted(r, s));
  const by = goodsBySupplier(st, s);
  for (const r of want) {
    // (with several suppliers, a document of the same kind answers the rule only where its sender's goods call for it: a
    // GCC certificate of origin for one supplier's dates is none for another's Indian pepper, audit CR9-003)
    const same = s.checklist.filter((i) => asksSame(i, r, rules));
    const it = s.checklist.find((i) => i.rule === r.id) ?? (by && by.size > 1 ? same.find((i) => !by.has(i.owner) || goodsCallFor(r, s, by.get(i.owner)!)) : same[0]);
    if (it) {
      // the agencies may be named now that the codes are known
      const fresh = itemFor(r, s, kw);
      if (it.addedBy === "rules" && JSON.stringify(fresh.agencies ?? []) !== JSON.stringify(it.agencies ?? [])) { it.agencies = fresh.agencies; it.label = fresh.label; }
      continue;
    }
    const add = itemFor(r, s, kw);
    s.checklist.push(add);
    out.added.push(add);
  }
  const drop = (i: ChecklistItem) => i.addedBy === "rules" && i.layer === "goods" && i.state === "to_submit" && !i.doc && !want.some((r) => r.id === i.rule);
  out.dropped = s.checklist.filter(drop);
  if (out.dropped.length) s.checklist = s.checklist.filter((i) => !drop(i));
  return out;
}

/**
 * An invoice that holds what the packing list it stands for would (Customs Instruction 43/2024): each line's packages
 * and its gross and net weight, and the shipping marks. Without one of them the packing list is asked.
 */
export const detailedInvoice = (inv: Pick<Doc, "lines" | "marks">) => weighedLines(inv) && !!inv.marks?.trim();
/** Each of an invoice's lines gives its packages and its gross and net weight. */
const weighedLines = (inv: Pick<Doc, "lines">) => !!inv.lines?.length && inv.lines.every((l) => l.packages > 0 && l.grossKg > 0 && l.netKg > 0);

/**
 * Why the file still needs an invoice's packing list (the first's, or a further invoice's by its `part`), or nothing
 * where the invoice stands for it. An invoice that gives each line's packages and its gross and net weight stands for
 * it (Customs Instruction 43/2024), but for food (each item's batch and expiry are read from it, PAFN Resolution 6/2023
 * Arts. 15 and 54), an invoice shipped in parts (its packing list gives the part this file carries) and a credit that
 * calls for one. Until the invoice is in, it is owed; goods in bulk have their weight certificate instead.
 */
export type PackingOwed = "lines" | "marks" | "partial" | "credit" | "food" | "fresh";
/** Why the file owes a packing list, in words: the catalogue's. */
export const packingOwedSaid = (why: PackingOwed): Msg => msg("pl.owed", { why: { key: why }, credit: { docType: "LC" }, pl: { docType: "PL" } });
export function packingListOwed(st: Pick<State, "docs">, s: Shipment, part?: number): PackingOwed | undefined {
  if (s.bulk) return undefined;
  const at = part ? s.checklist.find((i) => i.type === "INV" && i.part === part && !i.question && !!i.doc) : undefined;
  const inv = part ? (at ? st.docs[at.doc!] : undefined) : oneDocOf(st, s, "INV");
  // the commercial invoice decides (the owner, 31 October): until it is in, a packing list is owed only where it is
  // whatever the invoice gives (a credit that calls for it, food); else it is asked once the invoice doesn't give it
  if (!inv) return packingKept(st, s);
  if (!weighedLines(inv)) return "lines";
  if (!detailedInvoice(inv)) return "marks";
  if (inv.partial) return "partial";
  return packingKept(st, s);
}

/**
 * Whether only the letter of credit asks for a document of this kind on the file: its row is the credit's, and nothing
 * else asks for it. The credit's row stands for customs' too where both ask for the same kind (repack and reorigin add
 * no second one): the packing list an invoice doesn't stand in for, the certificate of origin for an invoice that
 * doesn't certify the origin (Customs Instruction 43/2024). What only the credit asks for goes to the bank alone; the
 * rest goes to the broker and customs as any document they use (view.ts usersOf, gov.ts govNeeds, the file's views).
 */
export function creditOnly(st: Pick<State, "docs">, s: Shipment, type: DocType): boolean {
  if (!s.checklist.some((i) => i.type === type && i.addedBy === "credit")) return false;
  if (s.checklist.some((i) => i.type === type && i.addedBy !== "credit" && !i.question && !isAsk(i))) return false;
  if (type === "PL") { const why = packingListOwed(st, s); return !why || why === "credit"; }
  if (type === "COO") return !uncertifiedInvoices(st, s).length;
  return true;
}
/**
 * Why the file needs a packing list whatever its invoice gives: a credit that calls for one, or food (each item's batch
 * and expiry, PAFN Resolution 6/2023 Arts. 15 and 54). What the invoice form tells its sender, too.
 */
export function packingKept(st: Pick<State, "docs">, s: Shipment): "credit" | "food" | "fresh" | undefined {
  if (creditDoc(st, s)?.calls?.includes("PL")) return "credit";
  // (food that carries no expiry date gives its packing or harvest date instead: law.ts noExpiry)
  if (foodOnFile(st, s)) { const kw = tariffLines(goodsLines(st, s)); return kw?.filter((l) => isFoodBy(l.agencies)).every((l) => noExpiry(l.code)) ? "fresh" : "food"; }
  return undefined;
}
/** The file's goods are food: by their lines in Kuwait's tariff, or by the type of goods until those are known. */
const foodOnFile = (st: Pick<State, "docs">, s: Shipment) => { const kw = tariffLines(goodsLines(st, s)); return kw ? kw.some((l) => isFoodBy(l.agencies)) : s.category === "food" || s.category === "meat"; };


/**
 * The file's packing lists follow packingListOwed, each invoice's its own: the rules' item comes off while unsent once
 * the invoice stands for it, and comes back where it is owed again (a corrected invoice without the detail, food, a
 * credit calling for it), owed by whoever owes the invoice. Before the declaration only. Returns what changed.
 */
export function repack(st: Pick<State, "docs" | "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) {
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[] };
  if (isClosed(s)) return out;
  const r = rules.find((x) => x.type === "PL" && x.layer === "baseline");
  for (const inv of s.checklist.filter((i) => i.type === "INV" && !i.question && !isAsk(i))) {
    const owed = !!packingListOwed(st, s, inv.part), it = s.checklist.find((i) => i.type === "PL" && i.part === inv.part && !i.question && !isAsk(i));
    if (!owed && it && it.addedBy === "rules" && it.state === "to_submit" && !it.doc && !it.held) {
      s.checklist = s.checklist.filter((i) => i !== it);
      out.dropped.push(it);
    }
    if (!owed || it || !r || !ruleApplies(r, s) || !wanted(r, s)) continue;
    // (a further invoice's, numbered as it is: addInvoice)
    const base = itemFor(r, s), n = inv.part;
    const add: ChecklistItem = n ? { ...base, key: `${base.key}-${n}`, label: partLabel(s, DOC.PL.name, n, inv.owner), owner: inv.owner, ...(inv.dueAt ? { dueAt: inv.dueAt } : {}), part: n } : base;
    s.checklist.push(add);
    out.added.push(add);
  }
  return out;
}

/**
 * An invoice states the goods' origin when each of its lines gives one; its sender's signature certifies what it states
 * (Customs Instruction 43/2024: the detailed original invoice, certified by the exporter, states the origin).
 */
export const statesOrigin = (d?: Pick<Doc, "lines">) => !(d?.lines ?? []).some((l) => !l.origin);
/**
 * An invoice certifies the origin it states only as its supplier's own: sent by the supplier, or by the company the
 * supplier handed its documents to (procedure.ts sendsFor). One the importer or its broker added for the supplier, as
 * received outside Sila, carries no signature of the supplier's, so the countries on its lines are the importer's word,
 * not the exporter's certification Instruction 43/2024 accepts in place of the certificate (audit DCT-08).
 */
export const certifiesOrigin = (d: Pick<Doc, "lines" | "addedFor" | "submittedBy"> | undefined, s: Pick<Shipment, "importer" | "broker">) =>
  statesOrigin(d) && !(d?.addedFor && importerSide(s, d.submittedBy));
/**
 * An invoice in place of the certificate of origin (Customs Instruction 43/2024): it stands for it when every line states
 * its origin, it is the supplier's own, and its sender confirmed the exporter's signature, stamp and statement of origin
 * on it; "unconfirmed" when only that confirmation is missing. The one condition the invoice's form and its check read
 * (audit run 2 t3-20: the form said "not needed" while the check still asked for the signature and stamp).
 */
export const cooStandIn = (states: boolean, own: boolean, confirmed?: boolean): "stands" | "unconfirmed" | undefined =>
  !states || !own ? undefined : confirmed ? "stands" : "unconfirmed";
/** Whether a line's producer is asked for: goods made or packed by someone; a bulk commodity shipped loose (grain, ore)
 *  has no maker to name (run C7: "Producer not stated: ask the supplier" beside bulk wheat). The supplier's invoice form
 *  asks its maker wherever the declaration would (audit run 2 t5-08: "ask the supplier" with no box to answer in). */
export const producerOwed = (s: Pick<Shipment, "bulk">, packages?: number) => !(s.bulk && !packages);
/** The importer or its broker: who adds a document for a party that won't use its link (procedure.ts addsFor). */
export const importerSide = (s: Pick<Shipment, "importer" | "broker">, org?: string) => !!org && (org === s.importer || org === s.broker);

/**
 * A document a party asked for on the file (Request a document) is between the company that asked and the company asked
 * (the owner, 1 November 2026): nobody else sees it or is sent it, the importer included where it is neither, and it
 * stands for none of the documents the file's rules ask, which the declaration and the checks read (the asker gets its
 * own copy: it asks again where it wouldn't get the file's).
 */
export const isAsk = (i: Pick<ChecklistItem, "addedBy" | "question">) => i.addedBy === "asked" && !i.question;
/** Whether `org` takes part in this ask: it asked, it was asked, or one of them shared it with `org` (shareAsk). */
export const inAsk = (i: Pick<ChecklistItem, "addedBy" | "question" | "asker" | "owner" | "sharedWith">, org: string) =>
  !isAsk(i) || i.asker === org || i.owner === org || !!i.sharedWith?.includes(org);
/** The ask a document (or an earlier version of it) answers, if it answers one. */
export function askOfDoc(st: Pick<State, "docs">, s: Pick<Shipment, "checklist">, id: string): ChecklistItem | undefined {
  return s.checklist.find((i) => {
    if (!isAsk(i) || !i.doc) return false;
    for (let x: Doc | undefined = st.docs[i.doc], n = 0; x && n < 100; x = x.supersedes ? st.docs[x.supersedes] : undefined, n++) if (x.id === id) return true;
    return false;
  });
}
/** The asker of the ask a document answers, if it answers one: as the document says, else by the ask on the file. */
export const askerOfDoc = (st: Pick<State, "docs">, s: Pick<Shipment, "checklist">, id: string): string | undefined =>
  st.docs[id]?.asker ?? askOfDoc(st, s, id)?.asker;
/**
 * A document asked for on the file that is the importer's own: it asked for it, sent it, or was shown it. Like the rest
 * of its documents it goes on to customs, the agencies and the broker where they use it, and with "Send them on
 * automatically" as it comes (the owner, 13 November: "obviously, if it's part of the documents provided"). One another
 * company asked for stays between that company and its sender.
 */
export const importersAsk = (st: Pick<State, "docs">, s: Pick<Shipment, "checklist" | "importer">, id: string) => {
  const asker = askerOfDoc(st, s, id);
  if (!asker) return false;
  const d = st.docs[id];
  return asker === s.importer || d?.submittedBy === s.importer || !!askOfDoc(st, s, id)?.sharedWith?.includes(s.importer);
};

/**
 * What a company on the file asked the importer for, either way it was asked: "Request a document" (the one way to ask
 * since the owner's answers of 31 October), or a bank's own ask from before (`askedBy`). The bank's link, the importer's
 * credit request and the bank issuing its credit read its asks from here.
 */
export const askedOfImporter = (s: Pick<Shipment, "checklist" | "importer">, org: string) =>
  s.checklist.filter((i) => i.owner === s.importer && (i.askedBy === org || (isAsk(i) && i.asker === org)));

/**
 * A national invoice (Customs Instruction 58/2015: "the invoice issued by any national establishment or company of the
 * GCC States for national goods, bearing the mark and the producer's name, counts as a local invoice"; the GCC
 * Secretariat's process of the customs union, item 4: national goods move on such invoices without a certificate of
 * origin): goods of a GCC State's origin, not out of a free zone, every invoice on the file in, certified by its seller
 * (certifiesOrigin), stating that State as every line's origin and naming the producer, its seller a company of a GCC
 * State and not in a free zone. It stands for the GCC certificate of origin; customs decides on it as on the certificate.
 */
export function nationalInvoice(st: Pick<State, "docs" | "orgs">, s: Shipment): boolean {
  const country = s.origin.country;
  if (originGroup(country) !== "gcc" || s.origin.freeZone) return false;
  const seller = st.orgs[s.exporter];
  if (!seller || !GCC.includes(seller.country ?? "") || seller.freeZone) return false;
  const invs = s.checklist.filter((i) => i.type === "INV" && !i.question && !isAsk(i));
  if (!invs.length) return false;
  return invs.every((i) => {
    const d = i.doc ? st.docs[i.doc] : undefined;
    return !!d?.lines?.length && certifiesOrigin(d, s) && d.lines.every((l) => l.origin === country) && !!(d.producer || nameGiven(d.producerName));
  });
}

/** The file's invoices in that don't certify each line's origin: one that doesn't give it, or one the importer or its
 * broker added for its supplier (certifiesOrigin; Customs Instruction 43/2024). */
export const uncertifiedInvoices = (st: Pick<State, "docs">, s: Shipment) =>
  s.checklist.filter((i) => i.type === "INV" && !i.question && !isAsk(i) && !!i.doc && !!st.docs[i.doc] && !certifiesOrigin(st.docs[i.doc], s));

/**
 * The certificate of origin follows each invoice as its packing list does (repack): of goods from outside the GCC and
 * the Arab states, an invoice that doesn't give each line's origin doesn't stand for it,
 * so one is asked of that invoice's sender once it is in (O-COO-INV), and comes off while unsent once a corrected
 * invoice does. Another certificate for that invoice (a GCC or Arab one, PAAF's, the credit's, one a party asked for)
 * answers it already. Before the declaration only. Returns what changed.
 */
export function reorigin(st: Pick<State, "docs" | "orgs" | "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) {
  // (`mixed`: the other group's certificates among them, said for their own reason)
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[], mixed: [] as ChecklistItem[] };
  if (isClosed(s)) return out;
  const unsaid = uncertifiedInvoices(st, s);
  if (unsaid.length) s.invoiceUncertified = true; else delete s.invoiceUncertified;
  // the GCC certificate comes off while unsent once a national invoice stands for it, and back where none does
  // (Customs Instruction 58/2015)
  if (nationalInvoice(st, s)) s.gccInvoice = true; else delete s.gccInvoice;
  const g = rules.find((x) => x.id === "O-COO-GCC"), gi = s.checklist.find((i) => i.rule === "O-COO-GCC" && !i.question && !isAsk(i));
  if (s.gccInvoice && gi && gi.addedBy === "rules" && gi.state === "to_submit" && !gi.doc && !gi.held) {
    s.checklist = s.checklist.filter((i) => i !== gi);
    out.dropped.push(gi);
  } else if (!s.gccInvoice && !gi && g && ruleApplies(g, s) && wanted(g, s) && !s.checklist.some((i) => i.type === "COO" && !i.question && !isAsk(i))) {
    const add = itemFor(g, s);
    s.checklist.push(add);
    out.added.push(add);
  }
  // goods of the other group (a GCC State's and an Arab State's on one file): its own certificate, from the exporter,
  // asked once a line of that origin is on the file and taken off while unsent once none is (GCC Common Customs Law
  // Art. 25; the GCC Unified Economic Agreement Art. 3(2); GAFTA's rules of origin)
  // (only where the lines are of more than one group: lines all of one origin the file doesn't state are a difference
  // the origin check shows, not a mixed consignment)
  const home = originGroup(s.origin.country), groups = new Set(s.lines.map((l) => originGroup(l.origin ?? s.origin.country)));
  // (each from the supplier whose goods they are; a further supplier's goods its own certificate covers already, addInvoice,
  // call for none more: a walk of two suppliers named at opening asked the Chinese maker for the Saudi biscuits' GCC one)
  const coveredPart = (n?: number) => !!n && s.checklist.some((i) => i.type === "COO" && i.part === n && !i.question && !isAsk(i));
  for (const [g, id] of [["gcc", "O-COO-GCC"], ["arab", "O-COO-ARAB"]] as const) {
    if (g === home) continue;
    const rule = rules.find((x) => x.id === id), it = s.checklist.find((i) => i.rule === id && !i.part && !i.question && !isAsk(i));
    const theirs = s.lines.filter((l) => originGroup(l.origin) === g && !coveredPart(l.part));
    const has = groups.size > 1 && theirs.length > 0;
    const part = theirs.find((l) => !!l.part)?.part, by = !theirs.some((l) => !l.part) && part ? s.checklist.find((i) => i.type === "INV" && i.part === part)?.owner : undefined;
    // (goods only of a further supplier whose invoice row isn't on the file yet, as at opening: its own certificate comes
    // with that row (addInvoice), never asked of the first supplier meanwhile; readiness audit ws5-30, the GCC certificate
    // asked of the free-zone seller of Chinese goods)
    const later = !theirs.some((l) => !l.part) && !!part && !by;
    if (has && !it && rule?.active && !later) {
      const add = { ...itemFor(rule, s), ...(by ? { owner: by } : {}) };
      s.checklist.push(add);
      out.added.push(add); out.mixed.push(add);
    } else if (!has && it && it.addedBy === "rules" && it.state === "to_submit" && !it.doc && !it.held) {
      s.checklist = s.checklist.filter((i) => i !== it);
      out.dropped.push(it); out.mixed.push(it);
    }
  }
  const r = rules.find((x) => x.id === "O-COO-INV");
  for (const inv of s.checklist.filter((i) => i.type === "INV" && !i.question && !isAsk(i))) {
    const owed = unsaid.includes(inv), it = s.checklist.find((i) => i.type === "COO" && i.part === inv.part && !i.question && !isAsk(i));
    if (!owed && it && it.rule === "O-COO-INV" && it.addedBy === "rules" && it.state === "to_submit" && !it.doc && !it.held) {
      s.checklist = s.checklist.filter((i) => i !== it);
      out.dropped.push(it);
    }
    if (!owed || it || !r || !ruleApplies(r, s) || !wanted(r, s)) continue;
    // (a further invoice's, numbered as it is: addInvoice)
    const base = itemFor(r, s), n = inv.part;
    const add: ChecklistItem = { ...base, owner: inv.owner, ...(n ? { key: `${base.key}-${n}`, label: partLabel(s, DOC.COO.name, n, inv.owner), part: n, ...(inv.dueAt ? { dueAt: inv.dueAt } : {}) } : {}) };
    s.checklist.push(add);
    out.added.push(add);
  }
  return out;
}

/**
 * The documents the delivery terms call for (the freight invoice under E and F terms): added when the terms come to call
 * for one, and dropped while still unsent when they no longer do. Before the declaration only.
 */
export function reterms(st: Pick<State, "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) {
  return relayer(s, "terms", rules);
}
/** The payment's rules again, once the importer changes how the goods are paid (the credit's or the collection's papers). */
export const repay = (st: Pick<State, "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) => relayer(s, "payment", rules);
/**
 * The rules of how the goods travel and where they come from again, once that changed (the mode, bulk on a chartered
 * vessel, one multimodal bill by road, the country of origin): what now applies is added, one document per kind as when
 * the file was opened; what no longer does and nobody has sent leaves; what stays takes the name the carriage gives it
 * now (a charter party bill of lading, in bulk). Before the declaration only.
 */
export function recarry(st: Pick<State, "docs" | "rules" | "posts">, s: Shipment, rules: Rule[] = rulesAt(st)) {
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[] };
  if (isClosed(s)) return out;
  const layers: Rule["layer"][] = ["baseline", "mode", "origin"];
  // (the packing list only while owed: an invoice giving each line's packages and weights stands for it, repack)
  const want = rules.filter((r) => layers.includes(r.layer) && ruleApplies(r, s) && wanted(r, s) && !(r.type === "PL" && r.layer === "baseline" && !packingListOwed(st, s)));
  const drop = (i: ChecklistItem) => i.addedBy === "rules" && !!i.layer && layers.includes(i.layer) && i.state === "to_submit" && !i.doc && !want.some((r) => r.id === i.rule);
  out.dropped = s.checklist.filter(drop);
  if (out.dropped.length) s.checklist = s.checklist.filter((i) => !drop(i));
  for (const r of want) if (!s.checklist.some((i) => i.rule === r.id || asksSame(i, r, rules))) { const it = itemFor(r, s); s.checklist.push(it); out.added.push(it); }
  for (const i of s.checklist) {
    const r = !i.doc && i.addedBy === "rules" ? want.find((x) => x.id === i.rule) : undefined;
    if (r) i.label = itemFor(r, s).label;
  }
  return out;
}
/** One layer of rules again: what now applies is added, what no longer does and nobody has started is dropped. */
function relayer(s: Shipment, layer: "terms" | "payment", rules: Rule[]) {
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[] };
  if (isClosed(s)) return out;
  // (an optional document only where the importer's side added it: the buyer's own insurance certificate)
  const want = rules.filter((r) => r.layer === layer && ruleApplies(r, s) && (!r.optional || wanted(r, s)));
  for (const r of want) if (!s.checklist.some((i) => i.rule === r.id)) { const it = itemFor(r, s); s.checklist.push(it); out.added.push(it); }
  const drop = (i: ChecklistItem) => i.addedBy === "rules" && i.layer === layer && i.state === "to_submit" && !i.doc && !want.some((r) => r.id === i.rule);
  out.dropped = s.checklist.filter(drop);
  if (out.dropped.length) s.checklist = s.checklist.filter((i) => !drop(i));
  return out;
}

/** A rule in a stable form, whatever order its keys came in (a rule read back from the database comes reordered). */
export const canonRule = (r: Omit<Rule, "active">) =>
  JSON.stringify(r, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([p], [q]) => (p < q ? -1 : p > q ? 1 : 0))) : v));

/**
 * The rules changed (docs/build/PRACTICE-REVIEW.md, "Open files when a rule changes"): a running file takes the change
 * where nothing happened yet on the step it changes. A document the rules now ask for and didn't is added, unless the
 * declaration is approved; one they no longer ask for leaves while nothing was sent for it; one whose rule changed
 * takes its new name, owner and due while its document isn't in. `before` is the rules as the file's post had them.
 */
export function rerule(st: Pick<State, "docs" | "rules" | "posts">, s: Shipment, before: Rule[], after: Rule[] = rulesAt(st)) {
  const out = { added: [] as ChecklistItem[], dropped: [] as ChecklistItem[], changed: [] as { it: ChecklistItem; was: ChecklistItem }[] };
  if (isClosed(s)) return out;
  const kw = tariffLines(goodsLines(st, s));
  const asks = (rules: Rule[]) => new Map(rules.filter((r) => ruleApplies(r, s, kw) && wanted(r, s)).map((r) => [r.id, r]));
  const was = asks(before), now = asks(after);
  const text = (r: Rule) => { const { active: _, ...x } = r; return canonRule(x); };
  // one item per document: the first rule that asks it names it, as when the file was opened
  for (const r of now.values()) if (!was.has(r.id) && !s.checklist.some((i) => asksSame(i, r, after))) { const it = itemFor(r, s, kw); s.checklist.push(it); out.added.push(it); }
  // an item whose own rule changed, was turned off or retired, while its document isn't in
  const prior = new Map(before.map((r) => [r.id, r])), later = new Map(after.map((r) => [r.id, r]));
  const moved = (id: string) => { const x = prior.get(id), y = later.get(id); return (!!x || !!y) && (!x || !y || x.active !== y.active || text(x) !== text(y)); };
  for (const it of [...s.checklist]) {
    if (it.addedBy !== "rules" || !it.rule || it.state !== "to_submit" || it.doc || !moved(it.rule)) continue;
    // another rule still asking the same document keeps it, under its own name
    const next = now.get(it.rule) ?? [...now.values()].find((r) => r.type === it.type);
    if (!next) { s.checklist = s.checklist.filter((i) => i !== it); out.dropped.push(it); continue; }
    const fresh = itemFor(next, s, kw), had = { ...it };
    Object.assign(it, { rule: fresh.rule, layer: fresh.layer, label: fresh.label, owner: fresh.owner, due: fresh.due, ...(fresh.due !== it.due ? { dueAt: notBefore(fresh.dueAt, it.owedSince) } : {}), agencies: fresh.agencies });
    if (!fresh.agencies) delete it.agencies;
    if (JSON.stringify(had) !== JSON.stringify(it)) out.changed.push({ it, was: had });
  }
  return out;
}

/** Dates in order, earliest first; one not known yet (a file not booked yet) last. */
export const cmpDate = (a?: string, b?: string) => (a === b ? 0 : a === undefined ? 1 : b === undefined ? -1 : a < b ? -1 : 1);
/** Files in the order their goods arrive (or arrived), those with no arrival yet last; otherwise as they came (W6: a list
 * of thirty, newest file first, put one whose goods arrived that day on its second page). */
export const byArrival = <T extends { eta?: string }>(files: T[]) => [...files].sort((a, b) => cmpDate(a.eta ? kwDay(a.eta) : undefined, b.eta ? kwDay(b.eta) : undefined));
/** Overdue from the day after it was due, in Kuwait: due today is due all day. */
/**
 * An item's deadline as it stands: a document sent back for correction once its deadline had passed has none of it left,
 * the correction being asked from that day (manual run E1: "Due 28 Oct 2026 · 20 days ago" under an invoice the broker
 * returned that day, read as twenty days late).
 */
export const dueOf = (it: Pick<ChecklistItem, "dueAt" | "state" | "returnedAt"> | undefined) =>
  !it || (it.state === "needs_correction" && it.returnedAt && it.dueAt && kwDay(it.returnedAt) > kwDay(it.dueAt)) ? undefined : it.dueAt;
/** It had a deadline, which no longer applies: sent back for correction once it had passed. */
export const deadlineLapsed = (it: Pick<ChecklistItem, "dueAt" | "state" | "returnedAt">) => !!it.dueAt && !dueOf(it);
export const isOverdue = (it: ChecklistItem, now: number) => { const due = dueOf(it); return (it.state === "to_submit" || it.state === "needs_correction") && !!due && kwDay(due) < kwDay(now); };
export const isOpen = (it: ChecklistItem) => it.state === "to_submit" || it.state === "needs_correction";
/**
 * The moment a document is due by has passed while it is still owed, with no day of its own: a document a party asked for
 * once the goods had arrived is needed now, never "before arrival" (manual run E1 again: a broker's request for a packing
 * list, the day the goods arrived, read "Due before the goods arrive" and "Before arrival" on the supplier's link).
 */
export const momentPassed = (s: Shipment, m: Milestone | undefined, now: number = clock()) =>
  m === "before_shipping" ? shippedBy(s, now) : m === "before_arrival" ? hasArrived(s, now) : m === "before_declaration" ? isDeclared(s) : m === "before_release" ? isReleased(s) : false;
/** A row's deadline as a label: its milestone, or "Needed now" once that moment passed with the document still owed. */
/**
 * A row's due day as a sentence says it, by why it is due then (actions.ts redue, rows.ts dueReason): the credit's latest
 * shipment date is the goods' shipment day, never a day to send the document by (it is presented up to 21 days later,
 * UCP 600 Art. 14(c); run C19b, the bank read "still has to send the bill of lading by 28 Feb"). `one`: a sentence of
 * its own. Undefined for any other reason: the caller says "by" its day.
 */
export const shippedByWords = (it: Pick<ChecklistItem, "dueFrom">, at: string | undefined, passed: boolean, one = false) =>
  at && dueReason(it) === "shipBy" ? msg(one ? "due.shippedBy.one" : "due.shippedBy", { passed: { key: passed ? "yes" : "no" }, dueAt: { date: at } }) : undefined;
export const rowDueWords = (s: Shipment, it: ChecklistItem, now: number = clock()): Bi | undefined =>
  neededNow(s, it, now) ? catalogued("engine.t1") : dueWords(it);
/** A row still owed with no day of its own whose moment has passed: needed now (rowDueWords says so). */
export const neededNow = (s: Shipment, it: ChecklistItem, now: number = clock()) => isOpen(it) && !dueOf(it) && momentPassed(s, it.due, now);
/**
 * The day a row is due by, as every order of a party's work reads it: its own day, or today where it is needed now. One
 * day for the lead and the list below it, so the step at the top and the list put the work in the same order (audit run
 * 2 t3-09: the proforma "Needed now" in the list, led by the bill of lading due on 1 January).
 */
export const dueNow = (s: Shipment, it: ChecklistItem, now: number = clock()): string | undefined =>
  dueOf(it) ?? (neededNow(s, it, now) ? new Date(now).toISOString() : undefined);
/**
 * What the importer's forwarder is asked for when it books: what it issues that is still open, all but its freight
 * invoice, asked once the goods are loaded (actions.ts askFreight). One rule for every ask and for the new-file wizard's
 * sentence (manual run 2, 15 November: the wizard named the freight invoice, the ask named the delivery order).
 */
export const forwarderAsks = (s: Pick<Shipment, "checklist" | "exporter"> & Partial<Pick<Shipment, "forwarder">>): ChecklistItem[] =>
  s.forwarder && s.forwarder !== s.exporter ? asksOf(s, s.forwarder) : [];
/**
 * What a company is asked for when it is asked, of the rows it owns: open, nothing sent, and a freight invoice only once
 * the goods are loaded (actions.ts askFreight). What waits for the credit, the payment or the proforma is bank.ts
 * askedNow's to leave out. Every ask of a company named, or named again, reads it (manual run E2: the forwarder named
 * after another declined was asked for its freight invoice, which the first was not; M4 F42 the same, fixed in one
 * caller only).
 */
export const asksOf = (s: Pick<Shipment, "checklist">, org: string): ChecklistItem[] =>
  s.checklist.filter((i) => i.owner === org && stillToCome(i) && (i.type !== "FREIGHT" || shipped(s as Shipment)));
/**
 * Why an item is back with its sender, while it is: a correction asked, or what customs asked it for while it is still
 * to come. A corrected one keeps its old reason on record, never shown as if it still stood (R21: a CMR whose weights
 * were put right, sent again after the truck changed, read the old mismatch in its dialog).
 */
export const reasonNow = (it: ChecklistItem) => (it.reason && (it.state === "needs_correction" || (it.addedBy === "customs" && isOpen(it))) ? it.reason : undefined);
/** The goods have shipped: a transport document is on the file (the bill of lading, the air waybill, the consignment note). */
export const shipped = (s: Shipment) => s.checklist.some((i) => CARRIAGE_TYPES.includes(i.type) && !i.question && (!!i.doc || !!i.held));
/**
 * Where the goods stand as the journey shows them, for every reader alike (the file's bar, the desks, the morning
 * e-mail): shipped once the transport document is in or no longer asked, once the file opened after they left, or once
 * they are declared or here; a file with no transport document to ask goes by its sailing date. One reading: the bar
 * and the desks had a copy each, and both missed the multimodal bill (the audit of 9 November).
 */
export const shippedBy = (s: Shipment, now = clock()) => {
  if (isDeclared(s) || !!s.shippedAtOpening || hasArrived(s, now)) return true;
  const row = transportRow(s);
  return row ? !!row.doc || !isOpen(row) : !!s.etd && kwDay(s.etd) <= kwDay(now);
};
export const progress = (s: Shipment) => ({ done: s.checklist.filter((i) => i.state === "checked").length, total: s.checklist.length });

/** The notice a post's head set, in days before arrival; none until a head sets one. */
export const postNotice = (st: Pick<State, "posts">, post: string) => { const c = st.posts?.[post]; return c?.noticeBy && c.notice ? c.notice : undefined; };

/**
 * When an item can first exist: the delivery order on the day the goods arrive, as Sila takes it (isActionable,
 * submitDocument). Everything else can be sent from the day the file opens: a carrier issues its transport document when
 * it has the goods, on a day of its own, and that document's date moves the file's departure (UCP 600 Art. 20(a)(ii)).
 */
/** What the carrier gives with the goods: the delivery order, the temperature records, the master's report. */
export const ON_ARRIVAL: DocType[] = ["DO", "TEMP", "MASTER"];
export function availableFrom(it: ChecklistItem, s: Pick<Shipment, "etd" | "eta" | "mode">): string | undefined {
  // from the start of that day, so nothing is due on a day it can't yet be sent
  const day = dayStart;
  if (ON_ARRIVAL.includes(it.type)) return s.eta ? day(s.eta) : undefined;
  return undefined;
}
/**
 * Documents made from another one on the file: the KUCAS certificate is applied for with the exporter's inspection
 * report, PAFN's food release with the exporting country's health certificate, the chemicals approval with the
 * safety data sheets.
 */
// (the importer applies for its credit, or pays in advance, against the seller's proforma; where the deal has one, PAAF's
// import permit is applied for with it too)
// (the exporting country's phytosanitary or veterinary certificate is issued to the conditions of PAAF's import permit,
// which the goods need before they ship: GCC Common Agricultural Quarantine Law, Art. 15(2))
// (the agent's release request to the Ministry of Health lists the shipment's products, batches and quantities from its
// commercial invoice: written once that is in, never the importer's first act on a file not yet accepted; run C13)
export const MADE_FROM: Partial<Record<DocType, DocType>> = { COC: "KTIR", FOOD: "HEALTH", LC: "PROFORMA", SETTLE: "PROFORMA", PAAF: "PROFORMA", CHEM: "SDS", PHYTO: "PAAF", VET: "PAAF", RELREQ: "INV" };
/** The item this one is made from, while that one isn't in yet. */
export function waitsFor(it: ChecklistItem, s: { checklist?: ChecklistItem[] }): ChecklistItem | undefined {
  const t = MADE_FROM[it.type];
  const pre = t ? s.checklist?.find((i) => i.type === t) : undefined;
  return pre && isOpen(pre) ? pre : undefined;
}
type When = Pick<Shipment, "etd" | "eta" | "mode"> & Partial<Pick<Shipment, "bankRelease" | "originals" | "guarantee" | "billKind" | "payment" | "multimodal">> & { checklist?: ChecklistItem[]; declaration?: Shipment["declaration"]; bankHold?: Shipment["bankHold"] };
/** A document good to add that serves only the declaration (the buyer's own insurance, for the value), once customs has
 * released the goods: nothing is left to use it for (run C9, the importer still asked for it after the release). */
export const servedOut = (it: Pick<ChecklistItem, "rule" | "due" | "state" | "doc">, s: { declaration?: Shipment["declaration"]; asked?: string[] }) =>
  !!s.declaration && isReleased({ declaration: s.declaration }) && optionalAsked(s, it.rule) && it.due === "before_declaration" && stillToCome(it);
/** Open, and something can be done about it now (a correction always can). */
export const isActionable = (it: ChecklistItem, s: When, now: number) => {
  if (!isOpen(it)) return false;
  // a document good to add that serves only the declaration (the buyer's own insurance, for the value), once customs has
  // released the goods: nothing is left to use it for; run C9, the importer still asked for it after the release
  if (servedOut(it, s)) return false;
  if (it.state === "needs_correction") return true;
  if (waitsFor(it, s)) return false;
  // what the carrier gives with the goods comes once they've arrived: not before their arrival is known
  if (ON_ARRIVAL.includes(it.type) && (!s.eta || kwDay(now) < kwDay(s.eta))) return false;
  // and the delivery order against the transport document, and on the bank's release where they are consigned to a bank
  if (it.type === "DO" && s.checklist?.some((i) => TRANSPORT.includes(i.type) && stillToCome(i))) return false;
  if (it.type === "DO" && heldByBank(s)) return false;
  // and, outside the banks, on an original bill in the importer's hands (or the bank's shipping guarantee in its place)
  if (it.type === "DO" && billsAwaited(s)) return false;
  // the freight invoice follows the booking: once the transport document is issued
  if (it.type === "FREIGHT" && s.checklist?.some((i) => TRANSPORT.includes(i.type) && isOpen(i))) return false;
  // under one multimodal bill from outside the GCC, the declaration at the first GCC port the goods enter follows them
  // there: once the bill is in and they have sailed (GCC Common Customs Law Arts. 69–73). Goods a seller in the GCC sends
  // from its stock entered before the sale: their declaration is made already
  if (it.type === "ENTRYDECL" && s.multimodal && (s.checklist?.some((i) => TRANSPORT.includes(i.type) && isOpen(i)) || (!!s.etd && kwDay(now) < kwDay(s.etd)))) return false;
  // what follows the declaration (an agency's release, a land pre-clearance) is in other systems: never Sila's to ask
  if (gateOf(it) === "release" || fromFiling(it)) return false;
  const from = availableFrom(it, s);
  return !from || new Date(from).getTime() <= now;
};
/** Open, but its time hasn't come (the delivery order before arrival, a certificate before the report it is made from). */
export const isLater = (it: ChecklistItem, s: When, now: number) => isOpen(it) && !isActionable(it, s, now);
/** Due within a week, or overdue: worth a reminder. */
/** The notice customs had of a file: whole Kuwait days from the day it reached the post (or was shared with it) to the
 * arrival day; undefined while the arrival date isn't known. The officer's card, the notice signal and the monthly brief
 * each counted it from raw hours, so a file that reached the post at 02:00 on its arrival day read "None" beside "sent
 * that day" (the review of 10 November). */
export const noticeDays = (s: Pick<Shipment, "eta" | "customs" | "createdAt">): number | undefined =>
  s.eta ? kwDays(s.eta, s.customs.reachedAt ?? s.customs.sharedAt ?? s.createdAt) : undefined;
/**
 * The day customs cancels a declaration filed ahead of goods coming by land, while they haven't arrived: the period after
 * its registration that Customs Instruction 24/2026 (item 2) sets. None by sea or air, once the goods are in, once
 * released, or on a cancelled file (audit FG-109).
 */
export function landFilingLapse(s: Pick<Shipment, "mode" | "eta" | "checklist" | "declaration" | "cancelled">, now: number | string = clock()): string | undefined {
  const d = s.declaration;
  if (s.mode !== "land" || s.cancelled || !d.filedAt || d.state === "released" || hasArrived(s, now)) return undefined;
  return addDays(registeredAt(s)!, PERIODS.landFilingLapseDays);
}
export const isDueSoon = (it: ChecklistItem, now: number) => { const due = dueOf(it); return !!due && kwDays(due, now) < PERIODS.remindWithinDays; };
/** Everything this organisation can act on now, across every file. */
export const owedNow = (shipments: Shipment[], org: string, now: number) =>
  shipments.flatMap((s) => s.checklist.filter((i) => i.owner === org && isActionable(i, s, now)).map((it) => ({ s, it })));

/** What the importer's bank asked it for, and a document the importer's side asked for beyond the law's: never what the
 * declaration is made from. */
const betweenTheSale = (i: ChecklistItem) => !!i.askedBy || i.addedBy === "terms" || i.addedBy === "asked";
export function stage(s: Shipment): Stage {
  if (s.cancelled) return "cancelled";
  if (isDeclared(s)) return "declared";
  // (a bank's refusal of a document in the seller's presentation is the sale's matter, not the declaration's; and in a
  // party's view, a document it hasn't been sent that went back for correction is the importer's and its sender's to
  // put right: for that party it is still to come, as the checks on it are left out of its view)
  // Sila's check against the credit is the sale's too: the bank decides on the presentation, and a waiver ends it
  const fixes = s.checklist.some((i) => i.state === "needs_correction" && !i.bankReturn && !i.held), failing = s.checks.filter((c) => c.state === "fail" && !meant(c).parties);
  // (a body's ban on the goods, and nothing else wrong: the file is held until that body lifts it, not one to fix)
  if (!fixes && failing.length && failing.every((c) => c.key === "measures")) return "held";
  if (fixes || failing.length) return "problems";
  // in a party's view, a document the importer hasn't released to it yet (docs/adr/0014), or (customs' and an
  // agency's) an item it doesn't see that is still to come
  if (s.checklist.some((i) => i.held) || s.openElsewhere) return "collecting";
  // ready to declare: everything the declaration is made from (an agency's release follows the declaration; what the
  // importer's bank asked it for is between the two of them)
  if (s.checklist.every((i) => i.state === "checked" || gateOf(i) === "release" || fromFiling(i) || betweenTheSale(i))) return "ready";
  return "collecting";
}

/** A file's stage as a count of open files shows it: a declared file is "approved" while the licensed broker has approved
 * its declaration and not yet recorded it filed in the customs system, and "declared" only once filed (the owner, 9
 * December; audit PS-03). One rule for every count by stage (the broker's desk, its client page, customs' brief). */
export type CountStage = Exclude<Stage, "declared"> | "approved" | "declared";
export const countStage = (s: Shipment): CountStage => {
  const k = stage(s);
  return k === "declared" && !filedInCustoms(s) ? "approved" : k;
};

/**
 * Everything the declaration is made from is in: the broker prepares it. By sea and air MicroClear takes it only after
 * arrival, against the delivery order the shipping agent issues then (Common Customs Law Art. 30, 38–39): the
 * declaration is prepared without it, before the goods arrive, and approved and filed once it is in.
 */
export function preparable(s: Shipment): boolean {
  const k = stage(s);
  if (k === "ready") return true;
  if (k !== "collecting" || s.openElsewhere || s.checklist.some((i) => i.held && i.type !== "DO")) return false;
  return s.checklist.every((i) => i.type === "DO" || i.state === "checked" || gateOf(i) === "release" || fromFiling(i) || betweenTheSale(i));
}

// ------------------------------------------------------------------ checks (07 §5.3)

const TRANSPORT = TRANSPORT_ITEMS;
const fmt = (n: number) => n.toLocaleString("en-GB");

/**
 * A bill of lading made out to order: the one transport document that passes by endorsement and carries title, by sea
 * or as the multimodal bill from origin (catalog TITLE_BILLS, the set originals.ts sends). A sea waybill (or a bill the
 * parties chose as one), an air waybill and a road or rail consignment note don't.
 */
export const orderBill = (tr: Pick<Doc, "id" | "type" | "ebl" | "madeOut"> & Partial<Pick<Doc, "consignee">>, s: Pick<Shipment, "billKind"> & Partial<Pick<Shipment, "bl" | "importer">>) =>
  TITLE_BILLS.includes(tr.type) && s.billKind !== "swb" && madeOutOf(tr, s) !== "straight";

/**
 * How a bill is made out, to order or straight: the one answer every reader takes. An eBL's record says it; a bill
 * drafted in Sila, its form; one uploaded, what its sender stated; none is assumed (audit DCT-03). Until 11 December each
 * reader read its own part of the three, so a paper bill stated "to the order of" the issuing bank printed as
 * "Consignee <bank>" in the bank's set, and a paper bill stated straight counted as one passing by endorsement (demo
 * run 1 on Test, R1-7). An uploaded bill whose sender left its form unstated but named the importer as its consignee is
 * straight: a bill naming its consignee with no order words passes by no endorsement (ISBP 821 E5, E6), as the reader
 * itself reads one (reader/rules.ts madeOut); "to the order of" a named company is read to order as surely as its name
 * is read, so a named consignee with the form unstated carried no order words (audit t3-07, ws3-09: a bill to the
 * importer by name asked "endorsed by the importer").
 */
export const madeOutOf = (tr: Pick<Doc, "id" | "ebl" | "madeOut"> & Partial<Pick<Doc, "consignee">>, s?: Partial<Pick<Shipment, "bl" | "importer">>): "to_order" | "straight" | undefined =>
  tr.ebl ? tr.ebl.form : s?.bl && tr.id && s.bl.doc === tr.id ? (s.bl.toOrder === false ? "straight" : "to_order")
    : tr.madeOut ?? (!!tr.consignee && tr.consignee === s?.importer ? "straight" : undefined);

/** The bank behind the file's letter of credit: the bank that sent the credit into the file. */
/**
 * The importer's bank on a file paid through the banks: the one it named, or under a credit the bank that uploaded the
 * credit. A bill of lading may be made out to its order.
 */
export const creditBank = (st: Pick<State, "docs" | "orgs">, s: Shipment): string | undefined => {
  if (!throughBanks(s)) return undefined;
  if (s.bank && st.orgs[s.bank]?.kind === "bank") return s.bank;
  const by = s.payment === "lc" ? docOf(st, s, "LC")?.submittedBy : undefined;
  return by && st.orgs[by]?.kind === "bank" ? by : undefined;
};

/** The documents a transport document's several invoices come in: each invoice with its packing list and its certificate
 * of origin (a chamber certifies one invoice), by `part`. */
/** Documents each supplier (each invoice) sends its own of, read together: the invoice, its packing list, its certificate
 * of origin, and a certificate the goods of more than one supplier need (the owner, 6 November: each exporter obtains its
 * own for its own goods). */
/** a document of which the file holds one per vehicle: the road consignment note, one per lorry (audit 228 KRL-06); read
 * together as the parted ones are, once each is in */
export const PER_VEHICLE: readonly DocType[] = ["CMR"];
/** the most a loaded goods vehicle may weigh in all, standing (Traffic Regulations, Ministerial Decree 81/1976, Art.
 * 57(3) as replaced by Ministerial Decree 148/2008; law.ts kw-md-81-1976) */
export const LORRY_MAX_KG = 45_000;
export const PARTED: readonly DocType[] = [...new Set<DocType>(["INV", "PL", "COO", "WEIGHT", ...LIBRARY.filter((e) => e.family === "certificates").map((e) => e.type)])];

/**
 * The file's document of a type. Where the transport document covers several invoices, the invoices (and their packing
 * lists) read as one: their lines together and their totals added up, the numbers listed (`partDocs` gives each).
 */
/**
 * A health, halal slaughter or halal certificate dated after the goods left, as PAFN Resolution 6/2023 Art. 54(5) holds
 * it: a ground for holding the consignment, "except supplementary or amended certificates, provided the original
 * certificate or a true copy is present". A later version of a certificate on Sila (`supersedes`) is that amendment: it
 * is excepted where its original is held, unless the original itself is dated after the goods left. One rule for the
 * trade's checks and PAFN's desk (audit r2 FG-110).
 */
export function issuedAfterShipping(st: Pick<State, "docs">, d: Pick<Doc, "date" | "supersedes">, left?: string): boolean {
  if (!d.date || !left || kwDay(d.date) <= kwDay(left)) return false;
  let original: Doc | undefined;
  for (let x = d.supersedes ? st.docs[d.supersedes] : undefined, n = 0; x && n < 100; x = x.supersedes ? st.docs[x.supersedes] : undefined, n++) original = x;
  return !original || (!!original.date && kwDay(original.date) > kwDay(left));
}

export function docOf(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: DocType): Doc | undefined {
  if (PARTED.includes(type) || PER_VEHICLE.includes(type)) {
    const parts = partDocs(st, s, type);
    if (parts.length > 1) return together(parts);
  }
  return oneDocOf(st, s, type);
}

/** The file's transport document, from its row (catalog transportRow), else from the type its mode asks. */
export const transportDoc = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment) => docOf(st, s, transportRow(s)?.type ?? transportRowType(s));

/** Where an invoice's goods start among the file's lines: after each earlier invoice's (the goods the importer gave when
 *  opening the file standing for an invoice not in yet, by its part: Line.part, the first's carry none). */
export function partStart(st: Pick<State, "docs">, s: Shipment, part: number): number {
  const est = (s.opened ?? s.lines).filter((l) => l.estimate);
  return s.checklist.filter((i) => i.type === "INV" && !i.question && (i.part ?? 1) < part)
    .reduce((n, i) => n + (i.doc ? st.docs[i.doc]?.lines?.length ?? 0 : est.filter((l) => (l.part ?? 1) === (i.part ?? 1)).length), 0);
}

/**
 * The file's code from Kuwait's tariff for each line of a document, in its order: the file's goods line at the same place.
 * A further invoice's goods follow the earlier invoices' lines (`partStart`); its packing list or certificate lists them
 * too, placed once that invoice is in (before, none: its sender gives the codes). The form hides the code box where one is
 * given, and the server lays the same codes on the lines sent (actions.ts keepFileCodes).
 */
export function codesAt(st: Pick<State, "docs">, s: Shipment | undefined, type: DocType, part?: number): string[] {
  if (!s) return [];
  if (!part || part < 2) return s.lines.map((l) => l.hs);
  if (type !== "INV" && !s.checklist.some((i) => i.type === "INV" && i.part === part && !i.question && !!i.doc)) return [];
  // (a further supplier's own view holds its own goods only, each marked with its invoice's number: view.ts; D252)
  return (s.lines.length && s.lines.every((l) => l.part === part) ? s.lines : s.lines.slice(partStart(st, s, part))).map((l) => l.hs);
}

/**
 * The file's code a document's line takes (actions.ts keepFileCodes; the form says it under the line): the file's goods
 * line at its place; else, for a code that isn't one of Kuwait's lines (shorter, or the supplier's own country's twelve
 * digits), the one code the file has under its heading. Manual run E1: the form named the file's code under line 1 and
 * asked line 2, the same tiles, for Kuwait's twelve digits, though the server gave it the file's code.
 */
export function fileCodeAt(fileCodes: string[], codes: string[], i: number, hs: string): string | undefined {
  if (codes[i]) return codes[i];
  const kuwaits = /^\d{12}$/.test(hs) && (!tariffReady() || !!lineOf(hs));
  if (!/^\d{6,12}$/.test(hs) || kuwaits) return undefined;
  const under = [...new Set(fileCodes.filter((x) => /^\d{12}$/.test(x) && x.slice(0, 6) === hs.slice(0, 6)))];
  return under.length === 1 ? under[0] : undefined;
}

/**
 * What a health certificate covers against the goods that need it (audit DOP-02; the owner, 5 December: per goods line
 * that needs the certificate, never the whole shipment black and white): the food lines (PAFN, isFoodBy) with their
 * packages and net weight from the packing list's line for each (else the invoice's), totalled, against the packages and
 * net weight the certificate states. `short`: each measure the goods exceed it by; none stated on the certificate is
 * said, never taken as all. Undefined without a certificate or goods that need it.
 */
export function healthCover(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment) {
  const hc = docOf(st, s, "HEALTH");
  if (!hc) return undefined;
  const goods = goodsLines(st, s), pl = docOf(st, s, "PL");
  // (a goods line packed in several lots, their packages and weights together: lotsOf)
  const lots = pl?.lines?.length ? lotsOf(goods, pl.lines) : [];
  const food = goods.map((l, i) => ({ l, i, p: lotsTotal(lots[i] ?? []) })).filter(({ l }) => !!l.hs && isFoodBy(lineOf(l.hs)?.agencies ?? []));
  // (where the certificates say which lines they cover, those lines alone: another line wants a certificate of its own,
  // said by its own check, never a shortfall on these; audit 228 KRL-01)
  const marked = certLines(st, s, "HEALTH");
  const need = marked ? food.filter(({ i }) => marked.has(i + 1)) : food;
  if (!need.length) return undefined;
  const pk = need.reduce((t, { l, p }) => t + (p?.packages || l.packages || 0), 0), kg = need.reduce((t, { l, p }) => t + (p?.netKg || l.netKg || 0), 0);
  const gross = need.reduce((t, { l, p }) => t + (p?.grossKg || l.grossKg || 0), 0);
  const cert = { text: docRef(docOn(s, "HEALTH", "short"), hc.number) }, from = { msg: msg("plan.owed.docs", { docs: { list: [{ docType: pl ? "PL" : "INV" }] } }) };
  // (which goods need it, where not all of them do)
  const which = need.length < goods.length ? { list: need.map(({ l }) => ({ text: b(noStop(l.desc.en), noStop(l.desc.ar)) })) } : undefined;
  const goodsSaid = { all: { key: which ? "no" : "yes" }, lines: which ?? { list: [] } };
  const short: Bi[] = [];
  // (each weight against its own kind: a certificate stating only the total, gross, weight, as PAFN Resolution 6/2023
  // Art. 19 asks it, against the goods' gross weight, never their net; audit DOC-007)
  const cp = hc.covers?.packages, ck = hc.covers?.netKg, cg = ck ? undefined : hc.covers?.grossKg;
  if (cp && pk > cp) short.push(fragment(msg("engine.health.shortPk", { cert, cover: { code: fmt(cp) }, need: { code: fmt(pk) }, from, ...goodsSaid })));
  if (ck && kg >= ck + 1) short.push(fragment(msg("engine.health.shortKg", { cert, cover: { code: fmt(ck) }, need: { code: fmt(kg) }, from, ...goodsSaid })));
  if (cg && gross >= cg + 1) short.push(fragment(msg("engine.health.shortGrossKg", { cert, cover: { code: fmt(cg) }, need: { code: fmt(gross) }, from, ...goodsSaid })));
  const said = fragment(msg("engine.health.covers", { cert, pk: { code: cp ? fmt(cp) : "none" }, kg: { code: ck ? fmt(ck) : cg ? fmt(cg) : "none" }, kind: { key: cg ? "gross" : "net" } }));
  const shortSaid = short.length ? fragment(msg("check.validity.pass", { certs: { list: short.map((x) => ({ text: x })), join: "semi" } })) : undefined;
  return { hc, short, shortSaid, said, packages: pk, netKg: kg };
}

/**
 * The file's goods lines (1, 2, …) its certificates of a type cover, where each of them says which (Doc.covers.lines):
 * undefined where one says none, and so covers its consignment whole.
 */
export function certLines(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: DocType): Set<number> | undefined {
  const ds = PARTED.includes(type) ? partDocs(st, s, type) : [docOf(st, s, type)].filter((d): d is Doc => !!d);
  return ds.length && ds.every((d) => d.covers?.lines?.length) ? new Set(ds.flatMap((d) => d.covers!.lines!)) : undefined;
}

/** The food lines no health certificate on the file covers, where the certificates say which lines they cover. */
export function uncoveredFood(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): Line[] {
  const marked = certLines(st, s, "HEALTH");
  if (!marked) return [];
  return goodsLines(st, s).filter((l, i) => !!l.hs && isFoodBy(lineOf(l.hs)?.agencies ?? []) && !marked.has(i + 1));
}

/** A goods description's words, as two documents' lines are matched on them: lower case, letters and digits only. */
const goodsWords = (d?: Pick<Bi, "en"> & Partial<Pick<Bi, "ar">>) => {
  const words = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/)
    // (a word, not a figure: a batch number, a date or a weight says nothing of what the goods are)
    .filter((w) => w.length > 1 && !/\d/.test(w)).map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));
  const en = words(d?.en ?? "");
  return new Set(en.length ? en : words(d?.ar ?? ""));
};
/**
 * How alike two descriptions are, 0 to 1: the share of the shorter's words the longer has too (a packing list line adds
 * its batch, its dates and its packing to the invoice's words for the goods), held to two words in common where both say
 * more than one. Until 11 December the share of all their words together, which a lot's added words drowned (demo run 5).
 */
const wordsAlike = (x: Set<string>, y: Set<string>) => {
  if (!x.size || !y.size) return 0;
  let n = 0;
  for (const w of x) if (y.has(w)) n++;
  return n < 2 && Math.min(x.size, y.size) > 1 ? n / (x.size + y.size - n) : n / Math.min(x.size, y.size);
};
/** A tariff code's digits, however it is written ("0406.30.00", "0406 30 00 00 10"). */
const codeDigits = (hs?: string) => (hs ?? "").replace(/\D/g, "");
/**
 * How far two lines' codes agree, by their digits: 3 alike as far as both go (eight digits or more), 2 the same
 * subheading (six), 1 the same heading (four), 0 where either states none, -1 different headings. Until 11 December the
 * codes were compared as written, so "0406.30" and "040630" read as two goods.
 */
function codesAgree(a?: string, b?: string): number {
  return digitsAgree(codeDigits(a), codeDigits(b));
}
/** codesAgree on two codes' digits already taken out (codeDigits) */
function digitsAgree(x: string, y: string): number {
  const n = Math.min(x.length, y.length);
  if (n < 4) return 0;
  if (x.slice(0, 4) !== y.slice(0, 4)) return -1;
  return n >= 8 && x.slice(0, n) === y.slice(0, n) ? 3 : x.slice(0, 6) === y.slice(0, 6) ? 2 : 1;
}

/**
 * Which of another document's lines answers each of the file's goods lines (audit DCT-01: a packing list listing the
 * goods in another order took the invoice's codes, and gave the declaration its weights, by place). By the codes as far as
 * they agree, then by the goods the descriptions name (English, else Arabic), each line once, the nearer place first
 * where two are as alike; then, of what is left, one line on each side is paired. A line whose code differs from the
 * goods line it describes is still paired with it, so the codes' check says they differ. By place only where the other
 * document names neither a code nor goods on any line.
 */
export function linesAnswering(lines: Pick<Line, "hs" | "desc">[], other: Pick<Line, "hs" | "desc">[]): (number | undefined)[] {
  // (each line's words and digits once, not once for every line of the other document: audit R3-5-001, an invoice of
  // 1,600 lines took 9.7 seconds to match)
  const lw = lines.map((l) => goodsWords(l.desc)), ow = other.map((x) => goodsWords(x.desc));
  const ld = lines.map((l) => codeDigits(l.hs)), od = other.map((x) => codeDigits(x.hs));
  if (other.every((_, j) => !od[j] && !ow[j].size)) return lines.map((_, i) => (i < other.length ? i : undefined));
  const out: (number | undefined)[] = lines.map(() => undefined), used = new Set<number>();
  // (a line at the same place on both documents, of the same code to eight digits or more and the same goods, is as
  // alike as two lines can be and as near: the pairing below always takes it first, so it is taken here without
  // comparing it with every other line, and a document listing the file's lines in its order is matched in a straight
  // line, audit R3-5-001. The pairing below then runs on the lines left, as it would have.)
  for (let i = 0; i < Math.min(lines.length, other.length); i++) if (digitsAgree(ld[i], od[i]) === 3 && wordsAlike(lw[i], ow[i]) === 1) { out[i] = i; used.add(i); }
  const pairs: { i: number; j: number; score: number }[] = [];
  lines.forEach((_, i) => {
    if (out[i] !== undefined) return;
    other.forEach((_, j) => {
      if (used.has(j)) return;
      const alike = wordsAlike(lw[i], ow[j]), code = digitsAgree(ld[i], od[j]);
      if (code >= 2 || alike >= 0.5 || (code === 1 && alike >= 0.34)) pairs.push({ i, j, score: Math.max(code, 0) + alike });
    });
  });
  pairs.sort((a, b) => b.score - a.score || Math.abs(a.i - a.j) - Math.abs(b.i - b.j));
  for (const p of pairs) if (out[p.i] === undefined && !used.has(p.j)) { out[p.i] = p.j; used.add(p.j); }
  const left = lines.map((_, i) => i).filter((i) => out[i] === undefined), free = other.map((_, j) => j).filter((j) => !used.has(j));
  if (left.length === 1 && free.length === 1 && !otherGoods(lines[left[0]], other[free[0]])) out[left[0]] = free[0];
  return out;
}

/**
 * Two lines of other goods: codes of different headings and goods the descriptions don't name alike. Never paired by
 * what is left over or by place (run S1, SF-26-01030: a certificate of origin for dried dates, 0804.10, read as the one
 * for the file's aluminium profiles, 7604.29, as each was the only line; the claim's checks passed on it).
 */
export function otherGoods(a: Pick<Line, "hs" | "desc">, b: Pick<Line, "hs" | "desc">): boolean {
  return codesAgree(a.hs, b.hs) === -1 && wordsAlike(goodsWords(a.desc), goodsWords(b.desc)) < 0.34;
}

type Counted = Pick<Line, "hs" | "desc"> & Partial<Pick<Line, "qty" | "packages">>;
/**
 * Which of the file's goods lines each line of a packing list answers, a goods line packed in several lots each on its
 * own line, with its batch and dates (PAFN Resolution 6/2023 Art. 15; demo run 5, 10 December: a packing list giving one
 * invoice line of cheese in two batches went back as "the file declares 1 line; the packing list has 2"). First one to one
 * (linesAnswering); then each line left over is a further lot of the goods line it answers: by its code or its goods
 * (against the goods line, or a lot of it already placed), and by the count, where its packages or quantity make up what
 * the goods line still lacks; else of the one goods line still short, or of the file's only goods line, where its code
 * says nothing else. A lot of another heading is never one. Undefined: goods the file doesn't declare.
 */
export function lotsAnswering(lines: Counted[], other: Counted[]): (number | undefined)[] {
  const one = linesAnswering(lines, other);
  const out: (number | undefined)[] = other.map(() => undefined);
  one.forEach((j, i) => { if (j !== undefined && out[j] === undefined) out[j] = i; });
  // (each line's words once; and what the lots placed on each goods line add up to, kept as they are placed, not added
  // up again for every lot weighed: audit R3-5-001)
  const lw = lines.map((l) => goodsWords(l.desc)), ow = other.map((x) => goodsWords(x.desc));
  const placed = lines.map(() => ({ packages: 0, qty: 0, words: [] as Set<string>[] }));
  const place = (j: number, i: number) => { const p = placed[i]; p.packages += other[j].packages ?? 0; p.qty += other[j].qty ?? 0; p.words.push(ow[j]); };
  out.forEach((i, j) => { if (i !== undefined) place(j, i); });
  // (what each goods line still lacks of its packages, or else of its quantity, once the lots placed are counted)
  const short = (i: number, k: "packages" | "qty") => (lines[i][k] ?? 0) - placed[i][k];
  const fills = (i: number, x: Counted) => (["packages", "qty"] as const).some((k) => (x[k] ?? 0) > 0 && (lines[i][k] ?? 0) > 0 && short(i, k) >= x[k]! - 1e-9);
  const exact = (i: number, x: Counted) => (["packages", "qty"] as const).some((k) => (x[k] ?? 0) > 0 && Math.abs(short(i, k) - x[k]!) < 1e-9);
  other.forEach((x, j) => {
    if (out[j] !== undefined) return;
    const words = ow[j];
    let best: number | undefined, score = 0;
    lines.forEach((l, i) => {
      const code = codesAgree(x.hs, l.hs);
      if (code < 0) return;
      const alike = Math.max(wordsAlike(words, lw[i]), ...placed[i].words.map((w) => wordsAlike(words, w)));
      const counted = fills(i, x) ? (exact(i, x) ? 1 : 0.5) : 0;
      const sc = code + alike + counted;
      if ((code >= 2 || alike >= 0.5 || (code === 1 && alike >= 0.34) || (exact(i, x) && code >= 0)) && sc > score) { best = i; score = sc; }
    });
    if (best === undefined) {
      const open = lines.map((_, i) => i).filter((i) => codesAgree(x.hs, lines[i].hs) >= 0 && fills(i, x));
      best = open.length === 1 ? open[0] : lines.length === 1 && codesAgree(x.hs, lines[0].hs) >= 0 ? 0 : undefined;
    }
    out[j] = best;
    if (best !== undefined) place(j, best);
  });
  return out;
}

/** Each of the file's goods lines with the packing list lines that pack it (lotsAnswering): one or several lots. */
export function lotsOf(lines: Counted[], other: Line[]): Line[][] {
  const at = lotsAnswering(lines, other), of: Line[][] = lines.map(() => []);
  other.forEach((x, j) => { if (at[j] !== undefined) of[at[j]!].push(x); });
  return of;
}

/** Lots of one goods line read as the one line they pack: their quantities, packages and weights added up. */
export function lotsTotal(lots: Line[]): Line | undefined {
  if (lots.length < 2) return lots[0];
  const add = (k: "qty" | "packages" | "netKg" | "grossKg") => lots.some((l) => !l[k]) ? 0 : lots.reduce((t, l) => t + (l[k] || 0), 0);
  const kinds = new Set(lots.map((l) => l.kind ?? ""));
  return { ...lots[0], hs: lots.find((l) => l.hs)?.hs ?? lots[0].hs, qty: add("qty"), packages: add("packages"), netKg: add("netKg"), grossKg: add("grossKg"), kind: kinds.size === 1 ? lots[0].kind : undefined };
}

/** Each invoice (or packing list) on the file in sent order: the first, then each further part, as sent last. */
export function partDocs(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: DocType): Doc[] {
  const first = oneDocOf(st, s, type);
  const more = s.checklist.filter((i) => i.type === type && (!!i.part || !!i.also) && !!i.doc && !i.question).sort((a, b) => (a.part ?? 1) - (b.part ?? 1) || (a.also ?? 1) - (b.also ?? 1))
    .map((i) => st.docs[i.doc!]).filter((d): d is Doc => !!d);
  return [...(first ? [first] : []), ...more];
}

/**
 * The latest version of a document of this type a party added beyond the checklist, where the checklist asks none of its
 * own: a packing list the invoice stood for, a certificate of origin the invoice's statement stood for (Customs
 * Instruction 43/2024). Its check flags only (addedCheck).
 */
export function addedDocOf(st: Pick<State, "docs">, s: Shipment, type: DocType): Doc | undefined {
  if (s.checklist.some((i) => i.type === type && !i.question && !isAsk(i))) return undefined;
  const off = s.docs.filter((id) => offChecklist(s, id));
  return off.filter((id) => !off.some((o) => st.docs[o]?.supersedes === id)).map((id) => st.docs[id])
    .filter((d): d is Doc => d?.type === type).sort((a, c) => c.at.localeCompare(a.at))[0];
}

/** Several invoices or packing lists read as one: the lines together, the totals added (unless one doesn't state it). */
function together(ds: Doc[]): Doc {
  const sum = (k: "total" | "packages" | "grossKg" | "netKg") => ds.every((d) => d[k] !== undefined) ? Math.round(ds.reduce((n, d) => n + (d[k] ?? 0), 0) * 1000) / 1000 : undefined;
  // a total in more than one currency isn't one sum: each line keeps its own invoice's currency, to be converted at its
  // own rate (the customs value, the duty)
  const oneCurrency = new Set(ds.map((d) => d.currency?.trim().toUpperCase()).filter(Boolean)).size <= 1;
  const lines = ds.flatMap((d) => (d.lines ?? []).map((l) => (oneCurrency || !d.currency ? l : { ...l, currency: d.currency.trim().toUpperCase() })));
  // (what D-term prices show after import, each invoice's own: value.ts afterImport; one currency, as the total)
  const after = oneCurrency && ds.some((d) => (d.afterImport ?? 0) > 0) ? roundTo(ds.find((d) => d.currency)?.currency, ds.reduce((n, d) => n + (d.afterImport ?? 0), 0)) : undefined;
  // (each supplier's marks, and how many documents it is: the sheet names it so, never as one supplier's version; manual
  // run M8, 13 November: two suppliers' invoices cited as "Invoice v2", the first's corrected one, with its marks alone)
  const marks = listBi([...new Set(ds.map((d) => d.marks?.trim()).filter((m): m is string => !!m))].map((m) => ({ en: m, ar: m })), { and: false }).en || undefined;
  // (certificates for the same consignment cover it together: what each covers, added up; audit 228 KRL-01, the first's
  // alone was read, so the second's goods read as not covered)
  const covered = (k: "packages" | "netKg" | "grossKg" | "qty") => ds.every((d) => d.covers?.[k] !== undefined) ? Math.round(ds.reduce((n, d) => n + d.covers![k]!, 0) * 1000) / 1000 : undefined;
  const all = <K extends "batches" | "models">(k: K) => (ds.some((d) => d.covers?.[k]?.length) ? [...new Set(ds.flatMap((d) => d.covers?.[k] ?? []))] : undefined);
  const covers = ds.some((d) => d.covers) ? { packages: covered("packages"), netKg: covered("netKg"), grossKg: covered("grossKg"), qty: covered("qty"), batches: all("batches"), models: all("models"),
    lines: ds.every((d) => d.covers?.lines?.length) ? [...new Set(ds.flatMap((d) => d.covers!.lines!))].sort((a, b) => a - b) : undefined } : undefined;
  // (each lorry's plates, one note per lorry: audit 228 KRL-06)
  const plates = (k: "plate" | "trailer") => (ds.some((d) => d[k]?.trim()) ? listIn([...new Set(ds.map((d) => d[k]?.trim()).filter((x): x is string => !!x))], "en", { and: false }) : undefined);
  return { ...ds[0], number: listIn(ds.map((d) => d.number), "en", { and: false }), lines, total: oneCurrency ? sum("total") : undefined, plate: plates("plate"), trailer: plates("trailer"),
    packages: sum("packages"), grossKg: sum("grossKg"), netKg: sum("netKg"), afterImport: after, marks, parts: ds.length, ...(covers ? { covers } : {}) };
}

/** The file's document of a type to compare with the others: of one in several parts (invoices), once every part is in. */
function wholeDocOf(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: DocType): Doc | undefined {
  const d = docOf(st, s, type);
  // (the packing lists only where each invoice has its own: one whose invoice stood for it, Customs Instruction 43/2024,
  // leaves the others no whole to compare)
  if (type === "PL" && d && s.checklist.some((i) => i.type === "INV" && !i.question && !s.checklist.some((x) => x.type === "PL" && x.part === i.part && !x.question && !!x.doc))) return undefined;
  // (in parts, every part is in, the first supplier's among them: a further supplier's alone is no whole, and was sent
  // back for the lines of goods it never sold, a walk of two suppliers named at opening)
  const items = s.checklist.filter((i) => i.type === type && !i.question), parted = items.some((i) => !!i.part);
  // (one note per lorry: the whole load once every lorry's note is in)
  if (PER_VEHICLE.includes(type)) return d && items.every((i) => !!i.doc) ? d : undefined;
  return d && (!PARTED.includes(type) || items.every((i) => !!i.doc || (!i.part && !parted))) ? d : undefined;
}

/** Each invoice on the file with its own packing list: the first with the first, each further one with the list of its number. */
function invoicePairs(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): { inv: Doc; pl?: Doc }[] {
  const part = (type: DocType, n: number) => { const i = s.checklist.find((x) => x.type === type && x.part === n && !!x.doc && !x.question); return i ? st.docs[i.doc!] : undefined; };
  const first = oneDocOf(st, s, "INV");
  return [...(first ? [{ inv: first, pl: oneDocOf(st, s, "PL") }] : []),
    ...s.checklist.filter((i) => i.type === "INV" && !!i.part && !!i.doc && !i.question).sort((a, b) => a.part! - b.part!)
      .map((i) => ({ inv: st.docs[i.doc!], pl: part("PL", i.part!) })).filter((p): p is { inv: Doc; pl: Doc | undefined } => !!p.inv)];
}

/**
 * The part of an invoice shipped in parts that a file carries: each line of its own packing list, as the invoice line it
 * is (by its code, else its description, else its place where both list as many), at the invoice's price, with the
 * packing list's quantity, weights and packages. A line the invoice doesn't list is left out (the declared check says
 * the packing list lists more than the file declares). Undefined until the packing list lists its goods.
 */
export function lotOf(inv: Doc, pl?: Doc): { of: number; line: Line }[] | undefined {
  const il = inv.lines ?? [], pls = pl?.lines ?? [];
  if (!il.length || !pls.length) return undefined;
  const code = (hs?: string) => (hs ?? "").replace(/\D/g, "");
  const words = (l: Line) => new Set(l.desc.en.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  const shared = (y: Line, mine: Set<string>) => [...words(y)].filter((w) => mine.has(w)).length;
  // the invoice's lines under a code: its own, else its heading's six digits
  const under = (c: string) => { const all = il.map((_, k) => k); const full = all.filter((k) => code(il[k].hs) === c); return full.length ? full : all.filter((k) => code(il[k].hs).slice(0, 6) === c.slice(0, 6)); };
  return pls.flatMap((x, i) => {
    const c = code(x.hs), mine = words(x);
    // (several invoice lines under one code, the shelf brackets and the hinges of run C: the one its description names,
    // else the one in the same place among them; each packing list line counted against the first of them was a fault)
    const pick = (ks: number[]) => {
      if (ks.length < 2) return ks[0] ?? -1;
      const best = Math.max(...ks.map((k) => shared(il[k], mine))), named = ks.filter((k) => shared(il[k], mine) === best);
      if (mine.size && best >= Math.min(2, mine.size) && named.length === 1) return named[0];
      const nth = pls.slice(0, i).filter((y) => code(y.hs) === c).length;
      return ks[nth] ?? ks[0];
    };
    const j = c ? pick(under(c))
      : [mine.size ? il.findIndex((y) => shared(y, mine) >= Math.min(2, mine.size)) : -1, il.length === pls.length ? i : -1].find((k) => k >= 0) ?? -1;
    if (j < 0) return [];
    const l = il[j];
    return [{ of: j, line: { ...l, qty: x.qty, value: roundTo(inv.currency, x.qty * l.unitPrice), netKg: x.netKg, grossKg: x.grossKg, packages: x.packages, kind: x.kind ?? l.kind,
      ...(x.batch ? { batch: x.batch, produced: x.produced, expires: x.expires } : {}) } }];
  });
}

/** Whether one of the file's invoices ships in parts, this file carrying one of them. */
export const inParts = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment) => invoicePairs(st, s).some((p) => p.inv.partial);

/**
 * The invoice as this shipment bears on it: the file's invoices together, but of one shipped in parts only the part this
 * file carries, its lines and their value. What the declaration declares and customs values. Undefined while that part
 * isn't known (its packing list isn't in).
 */
export function shippedInvoice(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment): Doc | undefined {
  const inv = docOf(st, s, "INV"), pairs = invoicePairs(st, s);
  if (!inv || !pairs.some((p) => p.inv.partial)) return inv;
  const parts = pairs.map((p) => (p.inv.partial ? lotOf(p.inv, p.pl)?.map((x) => x.line) : p.inv.lines ?? []));
  if (parts.some((x) => !x)) return undefined;
  const sum = (ls: Line[]) => ls.reduce((n, l) => n + (l.value || 0), 0);
  const whole = (d: Doc) => d.total ?? sum(d.lines ?? []);
  // (invoices in more than one currency: each line keeps its own invoice's, to be converted at its own rate, and there
  // is no one total, as together has it: audit DEF-001)
  const oneCurrency = new Set(pairs.map((p) => p.inv.currency?.trim().toUpperCase()).filter(Boolean)).size <= 1;
  const lines = pairs.flatMap((p, i) => (parts[i]! as Line[]).map((l) => (oneCurrency || !p.inv.currency ? l : { ...l, currency: p.inv.currency.trim().toUpperCase() })));
  const total = pairs.reduce((n, p, i) => n + (p.inv.partial ? sum(parts[i]!) : whole(p.inv)), 0);
  // (what a D-term price shows after import, the part's share of it: the file carries that part of the invoice)
  const after = pairs.reduce((n, p, i) => n + (!p.inv.afterImport ? 0 : !p.inv.partial ? p.inv.afterImport : whole(p.inv) > 0 ? p.inv.afterImport * sum(parts[i]!) / whole(p.inv) : 0), 0);
  const cur = pairs.find((p) => p.inv.currency)?.inv.currency;
  return { ...inv, lines, total: oneCurrency ? roundTo(cur, total) : undefined, afterImport: oneCurrency && after > 0 ? roundTo(cur, after) : undefined };
}

/**
 * Foreign goods trucked in from another GCC state, cleared at their first point of entry there: the copy of its
 * declaration shows the duty paid for Kuwait's account, which Kuwait doesn't charge again (GCC customs union).
 */
export const paidAtEntry = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment) => { const d = docOf(st, s, "ENTRYDECL"); return d?.dutyPaid ? d : undefined; };

/**
 * Who made each line's goods, for an anti-dumping duty in force on them: the producer a document on the file names (its
 * supplier's certificate of origin, else the maker its invoice states; regulation/antidumping.ts); and today. Only a
 * document naming the producer earns a producer's own rate: a seller whose name matches a producer the instruction names
 * shows no more than its name, so until a document names the producer the rate for all the others applies, and the line
 * says why (decision 5 of the A to Z audit run 2, the owner, 1 January 2027: R5, Q4, t7-05). Each line by its own
 * supplier and that supplier's certificate: the one for its invoice, or one it sent itself (manual run M8 F83: the first
 * supplier and one certificate stood for every line, whichever supplier sold it). A certificate a party asked for apart
 * (engine.ts isAsk) is between the two and stands for none of the file's.
 */
export function makers(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment): (l: Pick<Line, "part">, at?: number) => Who {
  const who = lineMakers(st, s);
  return (l, at) => { const w = who(l, at); return { names: w.producer ? [w.producer] : [], day: w.day, ...(s.origin.from ? { from: s.origin.from } : {}) }; };
}

/**
 * The company that made each line's goods, as the broker keys it in the customs system (Customs Instruction 143/2017
 * makes it mandatory; audit LKW-017): the producer its supplier's certificate of origin names, else that supplier where
 * it makes what it sells. Undefined where neither says (a trader's goods with no certificate naming the maker): the
 * broker asks it of the supplier.
 */
export function producerOf(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment): (l: Pick<Line, "part">, at?: number) => string | undefined {
  const who = lineMakers(st, s);
  return (l, at) => { const w = who(l, at); return w.producer ?? (st.orgs[w.seller]?.activity === "maker" ? w.sellerName : undefined); };
}

/** Each line's supplier and the producer its certificate of origin names (makers, producerOf). */
function lineMakers(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment): (l: Pick<Line, "part">, at?: number) => { producer?: string; seller: string; sellerName?: string; day: string } {
  // measures in force on the declaration's day, in Kuwait (audit DAT-06): the day it was filed or approved, else today
  const day = s.declaration.registeredOn ?? kwDay(declaredAt(s) ?? clock()), name = (o?: string) => (o ? st.orgs[o]?.name.en : undefined);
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

/**
 * The rate a gap in a goods line's declared value would carry, as this file pays duty: the tariff's (none on GCC goods,
 * nor on Arab goods with their certificate), but none where the duty was paid at the goods' first point of entry into
 * the GCC, on the lines a recorded exemption covers, or on goods repaired abroad (their duty falls on the value the
 * repair added, which no price of the goods measures). Every duty at stake customs is shown is figured at it.
 */
export function stakeRate(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment): (l: Line) => number {
  const ex = s.dutyExempt;
  if (paidAtEntry(st, s) || ex?.basis === "repaired") return () => 0;
  // (and the anti-dumping duty instructed on the line's code and origin, by the file's own makers, as the estimate reads
  // them: it falls on the same value. Run S-A, 16 December, tiles from China under a 76% duty read "Duty at stake: about
  // KWD 71" for the 5% alone; then the claim's and the export check's stakes left it out where their callers gave no
  // makers. Never on goods of GCC origin, inside the union it protects)
  const who = makers(st, s);
  return (l) => {
    if (ex?.codes.some((c) => !!l.hs && l.hs.startsWith(c))) return 0;
    const base = dutyLine(l, s).rate, w = l.origin && !GCC.includes(l.origin) ? who(l) : undefined;
    const ad = w ? antiDumping(l.hs, l.origin, w.names, w.day, w.from) : undefined;
    return base + (ad && !ad.noInstruction ? ad.rate : 0);
  };
}

function oneDocOf(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, type: DocType): Doc | undefined {
  const it = s.checklist.find((i) => i.type === type && i.doc && !i.question && !i.part && !i.also && !isAsk(i));
  // a document of this type sent again in answer to a question, newer than the checklist's, is the one that counts
  // (of two sent at the same moment, the one asked for later: customs insisting on a corrected invoice asks again)
  const answer = s.checklist.filter((i) => i.type === type && i.doc && i.question).map((i) => st.docs[i.doc!]).filter(Boolean).reduce<Doc | undefined>((a, d) => (!a || d.at >= a.at ? d : a), undefined);
  const base = it?.doc ? st.docs[it.doc] : undefined;
  if (answer && (!base || answer.at >= base.at)) return answer;
  if (base) return base;
  // a company paper isn't the shipment's: the importer's own, on its account
  return PAPER_TYPES.includes(type) ? paperOf(st, s.importer, type, s.broker) : undefined;
}

/**
 * The certificate of origin's line for each of the file's lines, for the same goods: by code and description, else by
 * position where both list as many lines. A GCC or Arab certificate lists only the goods of its own origin, so a mixed
 * consignment's certificate has fewer lines than the file.
 */
export function cooLines(coo: Doc | undefined, file: Line[]): (Line | undefined)[] {
  const cl = coo?.lines ?? [];
  // by code and goods first (linesAnswering), as every other document's lines are read: a certificate listing the
  // file's goods in another order is matched line for line (audit CR12-004); a line it leaves unmatched takes the
  // certificate's line in its place, where as many are listed and that one is free
  const at = linesAnswering(file, cl), used = new Set(at.filter((j): j is number => j !== undefined));
  return file.map((_, i) => {
    if (at[i] !== undefined) return cl[at[i]!];
    if (cl.length === file.length && !used.has(i) && !otherGoods(file[i], cl[i])) { used.add(i); return cl[i]; }
    return undefined;
  });
}

/** The letter of credit as it stands: its latest version, but for an amendment the beneficiary hasn't accepted (UCP 600,
 * Art. 10), when the version before it stands. */
export function creditDoc(st: Pick<State, "docs">, s: Shipment): Doc | undefined {
  let d = docOf(st, s, "LC");
  while (d?.amendment && d.amendment.state !== "accepted") d = d.supersedes ? st.docs[d.supersedes] : undefined;
  return d;
}
/** An amendment to the credit that waits for the beneficiary's answer: its bank sends nothing else on the credit until
 * it is answered, and corrects its upload of it by sending it again (UCP 600, Art. 10(b); D438). */
export function amendmentWaiting(st: Pick<State, "docs">, s: Shipment): Doc | undefined {
  const d = docOf(st, s, "LC");
  return d?.amendment?.state === "pending" ? d : undefined;
}
/**
 * The importer's other live files under a letter of credit of the same number (partial shipments, UCP 600 Art. 31 a),
 * each with what its invoice draws on it, in the credit's currency (nothing before its invoice is in).
 */
export function drawnElsewhere(st: Pick<State, "docs"> & Partial<Pick<State, "shipments">>, s: Shipment): { file: string; amount: number }[] {
  const lc = s.payment === "lc" ? creditDoc(st, s) : undefined, ref = refOf(lc?.number);
  if (!lc || !ref) return [];
  const cur = lc.currency?.trim().toUpperCase() || s.currency;
  return (st.shipments ?? []).filter((o) => o.id !== s.id && !o.cancelled && o.importer === s.importer && o.payment === "lc" && refOf(creditDoc(st, o)?.number) === ref)
    .map((o) => { const inv = docOf(st, o, "INV"); return { file: o.id, amount: (inv?.currency?.trim().toUpperCase() || o.currency) === cur ? inv?.total ?? 0 : 0 }; });
}

/**
 * What the shipping agent gives the delivery order against, by the bill the file carries: an eBL surrendered to it, a
 * sea waybill's named consignee (no original), the origin office's telex release, or an original paper bill handed in.
 */
/**
 * How a paper bill's originals travel, as the importer opened the file: through the banks under a credit or a
 * collection; else by courier, or surrendered at origin (a telex release) where it agreed so with the supplier. The
 * bill's sender states how many were issued, never how they travel.
 */
export const originalsHow = (s: Pick<Shipment, "payment" | "originals">): Originals["how"] =>
  throughBanks(s) ? "bank" : s.originals?.how === "telex" ? "telex" : "courier";

// `you`: read by the agent that gives it ("You issue it against the eBL surrendered to you"; run F, 10 November: the line
// read "surrendered to it")
export function deliveredAgainst(s: Shipment, st: Pick<State, "docs">, you = false): Bi {
  return fragment(deliveredAgainstSaid(s, st, you), { s });
}
/** The same, as a message (deliveredAgainst renders it). */
export function deliveredAgainstSaid(s: Shipment, st: Pick<State, "docs">, you = false): Msg {
  // an air waybill is no document of title: the airline delivers to the consignee it names, or on the release of the
  // bank it names (Montreal Convention, Art. 13); a road consignment note likewise
  // (each by the file's own name for it: the consignment note read "إشعار الشحن" in Arabic, the shipping advice's name)
  if (s.mode === "air" || s.mode === "land") {
    const note = { docType: transportDocType(s), short: true } as const;
    // a bank is named only where the goods are paid through one
    if (s.bankHold) return msg("engine.deliveredAgainst.1", { note });
    if (throughBanks(s)) return msg("engine.deliveredAgainst.2", { note });
    return msg("engine.deliveredAgainst.3", { note });
  }
  const bl = SEA_BILLS.map((t) => docOf(st, s, t)).find(Boolean);
  // an eBL held on another platform is surrendered there, to the carrier; one switched to paper is a paper bill now
  if (bl?.ebl?.state === "elsewhere" || (bl?.ebl?.state === "surrendered" && bl.ebl.dcsa?.purpose === "surrender")) return msg("engine.eblSurrenderedAway", { named: { key: bl.ebl.dcsa?.to?.platform ? "yes" : "no" }, platform: { code: bl.ebl.dcsa?.to?.platform ?? "" } });
  if ((bl?.ebl && bl.ebl.state !== "paper") || (!bl && s.billKind === "ebl")) return msg("engine.deliveredAgainst.ebl", { you: { key: you ? "yes" : "no" } });
  if (bl?.type === "SWB" || s.billKind === "swb") return msg("engine.deliveredAgainst.swb");
  if (s.originals?.how === "telex") return msg("engine.deliveredAgainst.telex", { telex: { docType: "TELEX" } });
  // a straight bill names its consignee and is not to order: an original handed in by it, with no endorsement
  // (Maritime Commercial Law, Art. 178(1), 185)
  // (the bill by the name the file gives it: a charter party bill of lading on a bulk file; release run 304)
  const named = { docType: bl?.type ?? "BL" };
  if (bl ? madeOutOf(bl, s) === "straight" : s.bl?.state === "issued" && !s.bl.toOrder) return msg("engine.deliveredAgainst.4", { named });
  return msg("engine.deliveredAgainst.5", { named });
}

/** A company's paper of a kind, as its account holds it now: its own, as it gave it; for a client off Sila, the copy the file's broker recorded for it (`by`),
 * never another broker's (audit run 2 t2-02). */
export function paperOf(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, org: string, type: DocType, by?: string): Doc | undefined {
  const p = st.papers?.find((x) => x.org === org && x.type === type && !x.by) ?? (by ? st.papers?.find((x) => x.org === org && x.type === type && x.by === by) : undefined);
  return p ? st.docs[p.doc] : undefined;
}
/** A paper a company sees of another's: the company's own, or a broker's record of a client off Sila only by that broker
 * (each broker's authorization is its own: audit run 2 t2-02). */
export const paperHeldBy = (p: Pick<Paper, "by">, viewer: string) => !p.by || p.by === viewer;

/** The currency the invoice's values are in: its own, or the file's until it comes. */
export const invoiceCurrency = (st: Pick<State, "docs">, s: Shipment) => docOf(st, s, "INV")?.currency?.trim().toUpperCase() || s.currency;
/** Goods returned after repair abroad: the value the repair added that their duty falls on (GCC Common Customs Law Art.
 *  105(3)): the repairer's invoice's total once it is in, in the invoice's currency; the importer's figure until then.
 *  One function for the estimate, the sheet and the check (run C28). */
export function repairAdded(st: Pick<State, "docs">, s: Shipment): number | undefined {
  const ex = s.dutyExempt;
  if (ex?.basis !== "repaired") return undefined;
  const d = docOf(st, s, "REPAIR");
  return d?.total && d.total > 0 && (d.currency?.trim().toUpperCase() || invoiceCurrency(st, s)) === invoiceCurrency(st, s) ? d.total : ex.added;
}

/**
 * A weight or package mismatch in plain words: the document that disagrees with the others and by how much,
 * or, with only two documents, what each one says.
 */
// what a document doesn't state (0) is neither a match nor a difference
/**
 * An invoice line adds up: its quantity times its price makes its amount, to half the currency's smallest unit; or, the
 * amount being what is paid and the price printed rounded to its own places, its amount over its quantity rounds to the
 * price as printed (7 x 14.29 for 100.00; audit 228 KDR-04). The one rule for the check and the version's changes.
 */
export function lineAdds(l: { qty: number; unitPrice: number; value: number }, currency?: string): boolean {
  if (Math.abs(l.qty * l.unitPrice - l.value) <= 0.5 * 10 ** -minorUnits(currency ?? "") + 1e-9) return true;
  // (a price is printed to at least the currency's places, "2.00" kept as 2)
  const places = Math.min(6, Math.max(minorUnits(currency ?? ""), /\.(\d+)$/.exec(String(l.unitPrice))?.[1].length ?? 0)), f = 10 ** places;
  return l.qty > 0 && Math.round(Number(((l.value / l.qty) * f).toPrecision(12))) / f === l.unitPrice;
}
// (a weight certificate's draft survey gives the net weight of goods in bulk, which have no tare: its weight either way)
// (a weight certificate's figures are its lines', which its sender confirmed: totals kept from before were the reader's,
// once its first line's; audit t5-03)
const lineSum = (d: Pick<Doc, "lines">, k: "grossKg" | "netKg" | "packages") => (d.lines ?? []).reduce((n, l) => n + (Number(l[k]) || 0), 0);
/** A weight certificate's figures: its lines' sums where it has lines, else its own totals. */
export const certifiedWeight = (d: Pick<Doc, "lines" | "packages" | "grossKg" | "netKg">) => d.lines?.length
  ? { packages: lineSum(d, "packages"), grossKg: lineSum(d, "grossKg"), netKg: lineSum(d, "netKg") } : { packages: d.packages ?? 0, grossKg: d.grossKg ?? 0, netKg: d.netKg ?? 0 };
const kgOf = (d: Doc) => d.type === "WEIGHT" ? certifiedWeight(d).grossKg || certifiedWeight(d).netKg : d.grossKg || 0;
const pkOf = (d: Doc) => d.type === "WEIGHT" ? certifiedWeight(d).packages : d.packages ?? 0;
// weights agree when they differ only by rounding to the whole kilogram (ICC DOCDEX 241 took 1,627.7 kg and 1,627 kg as
// one weight; UCP 600 Art. 14(d): data need not be identical, only not conflict); packages exactly
const kgAgree = (x: number, y: number) => Math.abs(x - y) < 1;
/** The documents' gross weights agree (to the kilogram) and their package counts are one, among those that state them. */
const weightsAgree = (ds: Doc[]) => {
  const kg = ds.map(kgOf).filter((x) => x > 0), pk = ds.map(pkOf).filter((x) => x > 0);
  return (kg.length < 2 || kgAgree(Math.max(...kg), Math.min(...kg))) && new Set(pk).size <= 1;
};
const sameWeights = (x: Doc, y: Doc) => (!kgOf(x) || !kgOf(y) || kgAgree(kgOf(x), kgOf(y))) && (!pkOf(x) || !pkOf(y) || pkOf(x) === pkOf(y));
/** The one document that disagrees with every other, while those agree with each other (none with two documents). */
const oddWeights = (ds: Doc[]) => ds.length > 2 ? ds.find((d) => {
  const rest = ds.filter((e) => e !== d);
  return rest.every((e) => !sameWeights(d, e)) && rest.every((e) => rest.every((f) => sameWeights(e, f)));
}) : undefined;

export function weightMismatch(s: Pick<Shipment, "mode" | "billKind">, all: Doc[]): Bi {
  // (only what disagrees, from the documents that state it: a weight the others agree on, or don't state, isn't the fault)
  const kgs = all.map(kgOf).filter((x) => x > 0), pks = all.map(pkOf).filter((x) => x > 0);
  const kgOff = kgs.length > 1 && !kgAgree(Math.max(...kgs), Math.min(...kgs)), pkOff = new Set(pks).size > 1;
  const ds = all.filter((d) => (kgOff && kgOf(d) > 0) || (pkOff && pkOf(d) > 0));
  // what a document states: its weight and its packages, where they are what disagrees
  const says = (d: Doc): Msg => msg("check.validity.pass", { certs: { list: [...(kgOff && kgOf(d) ? [{ msg: msg("engine.kg", { kg: { code: fmt(kgOf(d)) } }) }] : []), ...(pkOff && pkOf(d) ? [counted("package", pkOf(d))] : [])], join: "and" } });
  // the odd one out: matches none of the others, while the others all match each other
  const odd = oddWeights(ds);
  if (!odd) return renderBi(msg("notice.applyRules.lines", { lines: { list: ds.map((d) => ({ msg: msg("engine.weights.states", { doc: { docType: d.type }, says: { msg: says(d) } }) })), join: "each" } }), { s });
  const rest = ds.filter((d) => d !== odd), ref = rest[0];
  const dkg = kgOff && kgOf(odd) && kgOf(ref) ? kgOf(odd) - kgOf(ref) : 0, dpk = pkOff && pkOf(odd) && pkOf(ref) ? pkOf(odd) - pkOf(ref) : 0;
  const diff = { list: [...(dkg ? [{ msg: msg("engine.weights.diffKg", { kg: { code: fmt(Math.abs(dkg)) }, more: { key: dkg > 0 ? "yes" : "no" } }) }] : []),
    ...(dpk ? [{ msg: msg("engine.weights.diffPk", { pk: counted("package", Math.abs(dpk), "of"), more: { key: dpk > 0 ? "yes" : "no" } }) }] : [])], join: "and" as const };
  return fragment(msg("engine.weights.odd", { odd: { docType: odd.type }, says: { msg: says(odd) }, rest: { list: rest.map((d) => ({ docType: d.type })), join: "and" }, refSays: { msg: says(ref) }, diff }), { s });
}

/**
 * The measures in force on a file's goods: an agency's in its own system, or a ban a body put in its circular that
 * Sila's reviewer recorded; each on its product, from its origin (or that supplier), on the invoice's lines once it is
 * in, the file's until then.
 */
/** The day Sila's list of bans was last checked against the publishers' own lists: its newest measure's check (audit 228
 * KRC-08); none recorded, never. */
export const banListChecked = (st: Partial<Pick<State, "measures">>): string | undefined =>
  (st.measures ?? []).map((m) => m.checked).filter((d): d is string => !!d).sort().at(-1);

export function measuresOn(st: Pick<State, "docs"> & Partial<Pick<State, "measures">>, s: Shipment): Measure[] {
  return (st.measures ?? []).filter((m) => inForceOn(m, s) && measureCovers(st, s, m));
}
/** Whether a measure holds a file's goods on the day they arrive (the day its rules are read on, factsOf): a measure
 * recorded ahead of the day it takes effect holds none arriving before it, and one whose lift was recorded ahead of the
 * lift's day keeps holding those arriving before that day (audit R3-2-003). */
function inForceOn(m: Measure, s: Shipment): boolean {
  const day = kwDay(s.eta ?? clock());
  if (m.from && m.from > day) return false;
  return !m.lifted || (!!m.lifted.circular?.from && m.lifted.circular.from > day);
}
/** Whether a measure's goods, origin and exporter are a file's, in force or lifted (a lift's reach: actions.ts liftReaches). */
export function measureCovers(st: Pick<State, "docs">, s: Shipment, m: Measure): boolean {
  return (!m.exporter || m.exporter === s.exporter) && codesUnder(docOf(st, s, "INV")?.lines ?? s.lines, s, m).length > 0;
}

/** A file's codes a measure covers: under its code, from its country. */
const codesUnder = (lines: { hs: string; origin?: string }[], s: Shipment, m: Measure) => lines.map((l) => ({ code: l.hs.replace(/\D/g, ""), from: l.origin || s.origin.country }))
  .filter((l) => l.code.startsWith(m.hs) && (!m.country || m.country === l.from)).map((l) => l.code);

/** The body a measure is said to come from: the authority whose decision it is (MOCI on PAAF's letter), else the agency
 * on Sila that applies it. */
export function measureBody(st: Pick<State, "orgs">, m: Pick<Measure, "org" | "issuer">): Bi {
  if (m.issuer && BODY[m.issuer as BodyId]) return bodyShort(m.issuer as BodyId);
  return st.orgs[m.org]?.short ?? fragment(msg("part.anAgency"));
}

/** Whether a measure bans a file's goods outright: on the whole country, with no condition the goods can meet, on a line
 * its exception can't cover. One on some of a country's regions, with a condition, or only on lines the goods may be
 * excepted on, turns on what the file doesn't show. */
export function wholeBan(st: Pick<State, "docs">, s: Shipment, m: Measure): boolean {
  if (m.action !== "ban" || m.regions?.length || m.conditions) return false;
  return codesUnder(docOf(st, s, "INV")?.lines ?? s.lines, s, m).some((code) => !(m.exceptOn ?? []).some((x) => code.startsWith(x)));
}

/**
 * The tariff splits some cars by their model year against the year of clearance (8703.21 to 8703.24): each invoice line on
 * such a line is held to the year the invoice gives. The split is read from the line's Arabic, its own name or the GCC
 * tariff's whole name where its own says only "armoured cars" or "other cars" (kw-tariff.json): "موديل سنة التخليص أو
 * السنة التي تليها", the clearance year or the next; "موديل السنة الأولى التي تسبق سنة التخليص أو أكثر", earlier. Never
 * from the English: most of these lines' own English names don't say it, and two GCC English whole names say the
 * opposite of their line (audit 4 RL-04). A line on the wrong one is the file's code, the importer's and its broker's to
 * correct, so nothing goes back to the supplier for it (as the tariff check). The clearance year is the arrival's, as the
 * vehicle-age check's.
 */
const MODEL_YEAR: { said: RegExp; fits: (year: number, by: number) => boolean }[] = [
  { said: /موديل\s+سنة\s+التخليص\s+أو\s+السنة\s+التي\s+تليها/, fits: (y, by) => y === by || y === by + 1 },
  { said: /موديل\s+السنة\s+الأولى\s+الت[يى]\s+تسبق\s+سنة\s+التخليص/, fits: (y, by) => y < by },
];
/** the model years a tariff line takes, where its Arabic names a split (MODEL_YEAR) */
export const modelYearOf = (k: Pick<KwLine, "desc" | "full">) => MODEL_YEAR.find((m) => m.said.test(k.desc.ar) || (!!k.full && m.said.test(k.full.ar)));
function modelYears(s: Shipment, inv?: Doc): Check[] {
  if (!inv) return [];
  const lines = (inv.lines ?? []).map((l, i) => ({ l, n: i + 1, k: lineOf(s.lines[i]?.hs || l.hs) }))
    .map((x) => ({ ...x, m: x.k && modelYearOf(x.k) }))
    .filter((x): x is typeof x & { k: KwLine; m: (typeof MODEL_YEAR)[number] } => !!x.k && !!x.m);
  if (!lines.length) return [];
  const label = catalogued("engine.t2");
  const by = Number(kwDay(s.eta ?? clock()).slice(0, 4));
  const unknown = lines.filter((x) => !x.l.year), wrong = lines.filter((x) => !!x.l.year && !x.m.fits(x.l.year, by));
  if (wrong.length) {
    const each = wrong.slice(0, 2).map((x) => fragment(msg("engine.modelYear.wrong", { line: { code: `${x.n}` }, made: { code: `${x.l.year}` }, hs: { code: dotted(x.k.code) }, desc: { text: x.k.desc }, by: { code: `${by}` } })));
    const more = wrong.length - each.length;
    return [{ key: CHECK.modelYear, label, state: "fail", docs: [],
      detail: renderBi(msg("engine.modelYear.correct", { items: { msg: msg("said.itemsMore", { items: { list: each.map((x) => ({ text: x })), join: "semi" }, more: { code: more ? `${more}` : "" } }) } })) }];
  }
  if (unknown.length) return [{ key: CHECK.modelYear, label, state: "pending", docs: [inv.id], detail: renderBi(msg("engine.lawBars.1", { unknown: { code: listIn(unknown.map((x) => x.n), "en", { and: false }) } })) }];
  return [{ key: CHECK.modelYear, label, state: "pass", docs: [inv.id],
    detail: renderBi(msg("engine.modelYear.fits", { made: { code: listIn([...new Set(lines.map((x) => x.l.year))], "en", { and: false }) }, hs: { list: [...new Set(lines.map((x) => dotted(x.k.code)))].map((code) => ({ code })) }, by: { code: `${by}` } })) }];
}

/**
 * The prohibitions the requirements set on a file's goods (regulation/requirements.ts, kind "prohibition") on the lines
 * the tariff doesn't already bar: one with an age limit, decided on the invoice's year of manufacture for each line
 * (MOCI Resolution 59/2010); the others turn on what the file doesn't say (the species, whether the goods are treated or
 * modified, who imports them), so they stand as conditions on the goods, each with its instrument. The file's own codes
 * bring them in from the start; the decision on them stays with the body that applies them.
 */
function lawBars(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "measures">>, s: Shipment, inv?: Doc): Check[] {
  const kw = s.lines.map((l) => kwFrom(lineOf(l.hs), l.origin)).filter((l): l is KwLine => !!l && !l.prohibited.length);
  const facts = factsOf(s);
  const out: Check[] = [], conditions: Requirement[] = [];
  for (const r of REQUIREMENTS) {
    // (a full ban is the origin check's: engine.ts originCheck)
    if (r.kind !== "prohibition" || r.full || r.answered || !readsLines(r.when) || "prohibited" in r.when) continue;
    const hit = linesMeeting(r.when, kw, facts);
    if (!hit.length) continue;
    const max = r.maxAge;
    if (max === undefined) { conditions.push(r); continue; }
    // the vehicles on the invoice, by the file's code for each line (or the invoice's own)
    const label = catalogued("engine.t3");
    const codes = new Set(hit.map((l) => l.code));
    const lines = (inv?.lines ?? []).map((l, i) => ({ l, n: i + 1, code: s.lines[i]?.hs || l.hs })).filter((x) => codes.has(x.code));
    const by = Number(kwDay(s.eta ?? clock()).slice(0, 4)), law = citeText(r.cite);
    if (!inv || !lines.length) { out.push({ key: "vehicle-age", label, state: "pending", detail: catalogued("engine.t68"), docs: [] }); continue; }
    const old = lines.filter((x) => !!x.l.year && by - x.l.year > max), unknown = lines.filter((x) => !x.l.year);
    const made = (xs: typeof lines) => listIn([...new Set(xs.map((x) => x.l.year))], "en", { and: false });
    const num = (xs: typeof lines) => listIn(xs.map((x) => x.n), "en", { and: false });
    // (the years in each language's count: "5 years", "5 سنوات")
    const years = { en: countOf("year", max).en, ar: countOf("year", max, "of").ar };
    // the Ministry's exemption, where the importer put it on the file: its decision, shown with its number
    const ex = s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "VEHEX").sort((a, c) => c.at.localeCompare(a.at))[0];
    out.push(old.length && ex
      ? { key: "vehicle-age", label, state: "pass", docs: [inv.id, ex.id],
        detail: renderBi(msg("engine.vehicleAge.exempted", { lines: { code: num(old) }, made: { code: made(old) }, years: { text: years }, by: { code: `${by}` }, decision: { code: ex.number }, law: { text: law } })) }
      // (past the age: the Ministry's vehicles committee approves it, a warning while the basis is confirmed; KRG-07)
      : old.length
      ? { key: "vehicle-age", label, state: "warn", docs: [inv.id],
        detail: renderBi(msg("engine.vehicleAge.old", { lines: { code: num(old) }, made: { code: made(old) }, years: { text: years }, by: { code: `${by}` }, what: { text: r.unmet?.what ?? b("", "") }, law: { text: law } })) }
      : unknown.length
        ? { key: "vehicle-age", label, state: "pending", docs: [inv.id], detail: renderBi(msg("engine.lawBars.1", { unknown: { code: `${num(unknown)}` } })) }
        : { key: "vehicle-age", label, state: "pass", docs: [inv.id], detail: renderBi(msg("engine.vehicleAge.within", { made: { code: made(lines) }, years: { text: years }, by: { code: `${by}` }, law: { text: law } })) });
  }
  // gaming machines or casino chips: what they are for is the importer's side's to say; for gambling, barred outright,
  // arcade games paying out no money, admitted (the GCC's prohibited list, item 4; audit 228 KRG-12)
  const gaming = REQUIREMENT.get("gaming")!, played = linesMeeting(gaming.when, kw, facts);
  if (played.length) {
    const lines = { list: [...new Set(played.map((l) => l.code))].map((code) => ({ code })) }, law = { text: citeText(gaming.cite) }, label = checkLabel(CHECK.gaming);
    const answer = s.gaming?.answer;
    out.push(answer === "gambling"
      ? { key: CHECK.gaming, label, state: "fail", ban: true, docs: inv ? [inv.id] : [], bars: catalogued("check.gaming.nothingLifts"), detail: renderBi(msg("check.gaming.gambling", { lines, law })) }
      : answer === "arcade"
        ? { key: CHECK.gaming, label, state: "pass", docs: inv ? [inv.id] : [], detail: renderBi(msg("check.gaming.arcade", { lines, law })) }
        : { key: CHECK.gaming, label, state: "warn", docs: inv ? [inv.id] : [], detail: renderBi(msg("check.gaming.ask", { lines, law })) });
  }
  // a used vehicle's certificate of title or registration: a brand on its status, or the vehicle modified, bars it from
  // 22 May 2026 (Ministerial Resolution 33/2025), and so does right-hand drive (customs' prohibited list, item 19) save
  // an exception of Article 41 of Decision 76/1981 the broker confirms: full bans, nothing else lifts them (KRG-07)
  const titles = s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "VTITLE");
  if (titles.length) {
    const label = catalogued("engine.vehicleTitle.label");
    const branded = kwDay(s.eta ?? clock()) >= TITLE_BAN_FROM ? titles.filter((d) => !!d.titleBrand && d.titleBrand !== "clean") : [];
    const right = s.vehicleException?.answer === "excepted" ? [] : titles.filter((d) => d.drive === "right");
    // (the law that bars each, or both where nothing does)
    const law = citeText([...(branded.length || !right.length ? cite("pai-33-2025") : []), ...(right.length || !branded.length ? cite("kgac-rhd") : [])]);
    const said = [...branded.map((d) => fragment(msg("engine.vehicleTitle.branded", { vin: { code: d.vin || d.number }, brand: { key: d.titleBrand! } }))),
      ...right.map((d) => fragment(msg("engine.vehicleTitle.right", { vin: { code: d.vin || d.number } })))];
    out.push(said.length
      ? { key: CHECK.vehicleTitle, label, state: "fail", ban: true, docs: [...branded, ...right].map((d) => d.id),
        bars: catalogued(branded.length ? "engine.vehicleTitle.nothingLifts" : "engine.vehicleTitle.brokerLifts"),
        detail: renderBi(msg("engine.vehicleTitle.barred", { items: { list: said.map((x) => ({ text: x })), join: "semi" }, law: { text: law } })) }
      : { key: CHECK.vehicleTitle, label, state: "pass", docs: titles.map((d) => d.id),
        detail: renderBi(msg("engine.vehicleTitle.clean", { excepted: { key: s.vehicleException?.answer === "excepted" ? "yes" : "no" }, law: { text: law } })) });
  }
  // a ban the deciding body put on these goods: its measure, with its reference; the decision stays the body's
  const inForce = measuresOn(st, s).filter((m) => m.action === "ban"), bans = inForce.filter((m) => wholeBan(st, s, m));
  const banWords = (m: Measure) => ({ body: { text: measureBody(st, m) }, ref: { code: m.ref }, product: { text: b(lowerFirst(m.product.en), m.product.ar) }, land: { text: m.country ? COUNTRY[m.country] ? landIn(m.country) : b(m.country, m.country) : { en: "", ar: "" } },
    // (the reason and the exception sit inside the sentence, in lower case as the goods do: "suspended (Pending a safety
    // review)", manual run 4.5)
    hazard: { text: b(lowerFirst(m.hazard.en), m.hazard.ar) }, ex: { key: m.except ? "yes" : "no" }, exText: { text: m.except ? b(lowerFirst(m.except.en), m.except.ar) : b("", "") } });
  if (bans.length) {
    const said = bans.map((m) => renderBi(msg("engine.measureBan", { ...banWords(m), from: { key: m.country ? "land" : "any" } }), { st }));
    out.push({ key: "measures", label: checkLabel("measures"), state: "fail", docs: [], ban: true, bars: catalogued("engine.t5"), detail: { en: [...new Set(said.map((x) => x.en))].join(" "), ar: [...new Set(said.map((x) => x.ar))].join(" ") } });
  }
  // a ban on some of a country's regions, or one the goods can meet a condition of: the file doesn't say which, so the
  // body that applies it decides, on the certificate that says where and how the goods were produced
  const partial = inForce.filter((m) => !wholeBan(st, s, m)).map((m) => renderBi(msg("engine.measureWhere", { ...banWords(m), where: { key: m.regions?.length ? "regions" : "land" },
    regions: { list: (m.regions ?? []).map((r) => ({ text: r })) }, cond: { key: m.conditions ? "yes" : m.regions?.length ? "regions" : "except" }, condText: { text: m.conditions ?? b("", ""), clause: true } }), { st }));
  // food goods, under bans that change every week: Sila's list holds them only as fresh as its last check against the
  // publishers' own lists; never checked, or older than the period, the file says to check the country there
  if (foodOnFile(st, s)) {
    const on = banListChecked(st), stale = !on || kwDays(clock(), on) > PERIODS.banListDays;
    out.push({ key: CHECK.banList, label: checkLabel(CHECK.banList), state: stale ? "warn" : "pass", docs: [],
      detail: renderBi(stale ? msg("check.banList.stale", { day: { date: on }, list: { code: PAFN_BAN_LIST } }) : msg("check.banList.checked", { day: { date: on } }), { s }) });
  }
  if (conditions.length || partial.length) out.push({ key: "conditions", label: checkLabel("conditions"), state: "warn", docs: [],
    detail: { en: [...conditions.map((r) => `${r.what.en.replace(/[.\s]+$/, "")} (${citeText(r.cite).en}).`), ...new Set(partial.map((x) => x.en))].join(" "), ar: [...conditions.map((r) => `${r.what.ar.replace(/[.\s]+$/, "")} (${citeText(r.cite).ar}).`), ...new Set(partial.map((x) => x.ar))].join(" ") } });
  return out;
}

/**
 * The checks the engine makes, by name. A reader that shows one check's own panel names it from here, so a check renamed
 * or gone fails to compile; what a kind of check means for every reader (a bar, customs' weight, the parties' own) is
 * a property of the check, set below where the checks are made, never a list of names in each reader (the owner, 9 Nov).
 */
/** A name a document gives a party (its producer, its maker), where it gives one: a paper that leaves the box blank
 * prints a dash ("Producer: —", vas-14's GCC certificate, simulation SIM-S1-011), and a placeholder with no letter in it
 * names no one. The one test every rule asking "does it name the producer" takes. */
export const nameGiven = (x: string | undefined) => { const t = x?.trim(); return t && /\p{L}/u.test(t) ? t : undefined; };
/** The day Ministerial Resolution 33/2025's ban on branded and modified used vehicles applies from (PAI's notice). */
export const TITLE_BAN_FROM = "2026-05-22";
export const CHECK = { postContainers: "port-takes", cooCountry: "coo-country", orderAgainst: "order-against", accepted: "doc-accepted", carnetValid: "carnet-valid", noticeArrival: "notice-arrival", releaseEarly: "release-early", releaseUnconfirmed: "release-unconfirmed", stop: "stop", kwReturn: "kw-return", gaming: "gaming", vehicleTitle: "vehicle-title", certificateLines: "certificate-lines", entryBalance: "entry-balance", banList: "ban-list", loading: "loading", added: "added", deliveryOrder: "delivery-order", packingBoxes: "packing-boxes", packingCodes: "packing-codes", analysisBatches: "analysis-batches", certificateCover: "certificate-cover", certificateGoods: "certificate-goods", conditions: "conditions", consignee: "consignee", credit: "credit", place: "place", declared: "declared", duplicate: "duplicate", entry: "entry", export: "export", form: "form", gmark: "gmark", hs: "hs", inspectionReport: "inspection-report", invoiceMaker: "invoice-maker", permitIssuer: "permit-issuer", issued: "issued", issuer: "issuer", landed: "landed", licence: "licence", maker: "maker", math: "math", measures: "measures", modelYear: "model-year", origin: "origin", producer: "producer", proforma: "proforma", references: "references", shelfLife: "shelf-life", terms: "terms", typeApproval: "type-approval", validity: "validity", vehicleAge: "vehicle-age", weights: "weights", zone: "zone" } as const;
export type CheckKey = (typeof CHECK)[keyof typeof CHECK];
export const checkOf = (s: Pick<Shipment, "checks">, k: CheckKey) => s.checks.find((c) => c.key === k);
/** The invoice's price against the proforma's, waiting on the importer's decision: it agreed the change, or asks the
 * supplier for a corrected invoice. */
export const priceDecision = (s: Pick<Shipment, "checks">) => s.checks.find((c) => c.key === CHECK.proforma && c.state === "warn");
/** What each kind of check means beyond its own words, said once beside the checks (types.ts Check). */
const MEANING: Partial<Record<CheckKey, Pick<Check, "early" | "parties" | "apart" | "weighs" | "warnSignals">>> = {
  origin: { early: true, warnSignals: true },
  export: { early: true },
  duplicate: { early: true, weighs: { level: "high", why: catalogued("engine.t6") } },
  math: { weighs: { level: "high", why: catalogued("engine.t7") } },
  credit: { parties: true },
  measures: { apart: true },
};
/** What a kind of check means (the same properties every check of its kind carries). */
export const checkMeaning = (k: CheckKey) => MEANING[k] ?? {};
/** A check with what its kind means, read when it is read: a check stored before its kind's meaning was said (a file
 * checked under an earlier release) means the same. */
export const meant = (c: Check): Check => ({ ...checkMeaning(c.key as CheckKey), ...c });

export function runChecks(st: Pick<State, "docs" | "orgs" | "shipments" | "papers">, s: Shipment): Check[] {
  const inv = docOf(st, s, "INV");
  const pl = docOf(st, s, "PL");
  // the batches shipped, as the packing list gives them, else as the invoice does: a food, medical or cosmetic line gives
  // its batch on either, and the certificates are matched to it (PAFN Resolution 6/2023 Art. 15; MOH Resolution
  // 340/2025 Art. 3)
  const batched = (pl?.lines ?? []).some((l) => !!l.batch?.trim()) ? { lines: pl?.lines ?? [], ...fragment(msg("plan.owed.docs", { docs: { list: [{ docType: "PL" }] } })) }
    : { lines: inv?.lines ?? [], ...catalogued("engine.t8") };
  const tr = TRANSPORT.map((t) => docOf(st, s, t)).find(Boolean);
  const il = docOf(st, s, "IL");
  const checks: Check[] = [];

  // 1. weights and packages agree across invoice, packing list and transport document: each compared only between the
  // documents that state it (an invoice often states neither, and an empty field is not a zero; one shipped in parts
  // states the whole order's)
  {
    // (goods in bulk come in no packing list: the weight certificate weighs them, against the bill; manual run M10, 13
    // November: bulk cement's check waited on documents a bulk file never has, "1 waiting" beside "All in 8/8")
    const whole = tr && PER_VEHICLE.includes(tr.type) ? wholeDocOf(st, s, tr.type) : tr;
    const ds = ([inParts(st, s) ? undefined : wholeDocOf(st, s, "INV"), wholeDocOf(st, s, "PL"), s.bulk ? docOf(st, s, "WEIGHT") : undefined, whole].filter(Boolean) as Doc[]).filter((d) => kgOf(d) > 0 || pkOf(d) > 0);
    if (ds.length < 2) checks.push({ key: "weights", label: checkLabel("weights"), state: "pending", detail: s.bulk
      ? renderBi(msg("engine.n2", { d: { docType: "WEIGHT" } }))
      : renderBi(msg("engine.n3", { d: { docType: "PL" } })), docs: [] });
    else {
      const ok = weightsAgree(ds);
      // (each document by its name, its weight and its packages: "Invoice 4,860 kg / 42 pkgs · Packing list …")
      let detail = renderBi(msg("check.validity.pass", { certs: { list: ds.map((d) => ({ msg: msg("engine.weighs", { doc: { docType: d.type, short: true, title: true }, kg: { code: kgOf(d) ? fmt(kgOf(d)) : "" }, pk: { code: d.packages ? `${d.packages}` : "" } }) })), join: "dot" } }), { s });
      if (!ok) detail = weightMismatch(s, ds);
      checks.push({ key: "weights", label: checkLabel("weights"), state: ok ? "pass" : "fail", detail, docs: ds.map((d) => d.id) });
    }
  }
  // 1b. each lorry's goods within what a loaded goods vehicle may weigh in all: a note whose goods alone weigh more is over
  // it on any lorry (Traffic Regulations Art. 57(3); audit 228 KRL-06). A warning: the decision is the traffic police's
  {
    const over = PER_VEHICLE.flatMap((t) => partDocs(st, s, t)).filter((d) => (d.grossKg ?? 0) > LORRY_MAX_KG);
    if (over.length) checks.push({ key: "lorries", label: checkLabel("lorries"), state: "warn", docs: over.map((d) => d.id),
      detail: renderBi(msg("check.lorryOver", { notes: { list: over.map((d) => ({ msg: msg("check.lorryNote", { doc: { docType: d.type, short: true, title: true }, plate: { code: [d.plate, d.trailer].filter(Boolean).join(" / ") }, kg: { code: fmt(d.grossKg!) } }) })) }, max: { code: fmt(LORRY_MAX_KG) } })) });
  }
  // 2. HS codes are lines of Kuwait's 12-digit tariff (the format alone until the tariff has loaded)
  {
    const label = catalogued("engine.t9");
    if (!inv) checks.push({ key: "hs", label, state: "pending", detail: catalogued("bank.t1"), docs: [] });
    else {
      const lines = inv.lines ?? [];
      const short = lines.filter((l) => !/^\d{12}$/.test(l.hs));
      const unknown = tariffReady() ? lines.filter((l) => /^\d{12}$/.test(l.hs) && !lineOf(l.hs)) : [];
      const banned = tariffReady() ? lines.filter((l) => (lineOf(l.hs)?.prohibited.length ?? 0) > 0) : [];
      // a line the copy marks for "another government agency" with no act behind the mark, which bars nothing: said as
      // a possible ban, to check (audit 228 KDL-04)
      const marked = tariffReady() ? lines.filter((l) => { const t = lineOf(l.hs); return !!t && !t.prohibited.length && t.agencies.includes(OTHER_AGENCY); }) : [];
      // The classification is the importer's and its broker's: a supplier printing its own country's code, or a shorter
      // one, is flagged and nothing goes back for it, while the file declares its own line of Kuwait's tariff (the owner,
      // 8 November; run E on Test, 10 November: 9403.20.90.00.00 printed by a Chinese supplier sent its invoice back). Only
      // a file line that can't be a code (not 12 digits) holds the declaration, for the importer or its broker to correct;
      // one Sila's copy of the tariff lacks is said against the copy's day, to check in MicroClear, and holds nothing
      // (audit 228 KDL-03: customs divides some lines its own way, so a real code can be missing from the copy).
      const fileBad = s.lines.filter((l) => !l.estimate && !/^\d{12}$/.test(l.hs));
      const fileUnknown = tariffReady() ? s.lines.filter((l) => !l.estimate && /^\d{12}$/.test(l.hs) && !lineOf(l.hs)) : [];
      const n = lines.length;
      const detail = fileBad.length
        ? renderBi(msg("engine.hs.fileBad", { codes: { list: fileBad.map((l) => (l.hs ? { code: l.hs } : { text: catalogued("engine.t10") })), join: "bare" }, one: { key: fileBad.length === 1 ? "yes" : "no" } }))
        : fileUnknown.length
        ? renderBi(msg("engine.hs.fileUnknown", { codes: { list: fileUnknown.map((l) => ({ code: l.hs })), join: "bare" }, one: { key: fileUnknown.length === 1 ? "yes" : "no" }, day: { date: tariffDay() ?? "" } }))
        : short.length
        ? renderBi(msg("engine.hs.short", { codes: { list: short.map((l) => ({ msg: msg("engine.hs.digits", { hs: { code: l.hs }, count: counted("digit", l.hs.length) }) })), join: "bare" } }))
        : unknown.length
          ? renderBi(msg("engine.hs.unknown", { codes: { list: unknown.map((l) => ({ code: l.hs })), join: "bare" }, one: { key: unknown.length === 1 ? "yes" : "no" } }))
          : banned.length
            ? renderBi(msg("engine.hs.banned", { codes: { list: banned.map((l) => ({ code: l.hs })), join: "bare" }, as: { list: bannedAs(banned.map((l) => lineOf(l.hs)!)).map((g) => ({ msg: msg("ban.group", { g: { key: g } }) })), join: "bare" } }))
            : marked.length
              ? renderBi(msg("engine.hs.marked", { codes: { list: marked.map((l) => ({ code: l.hs })), join: "bare" }, one: { key: marked.length === 1 ? "yes" : "no" }, day: { date: tariffCopyDay() ?? "" } }))
            : tariffReady()
              ? renderBi(msg("check.tariffLines", { n: { n } }))
              : renderBi(msg("check.tariffDigits", { n: { n } }));
      checks.push({ key: "hs", label, state: fileBad.length || banned.length ? "fail" : short.length || unknown.length || fileUnknown.length || marked.length ? "warn" : "pass", detail, ...(banned.length ? { ban: true as const } : {}),
        // (a file line to correct sends nothing back: the classification is the file's)
        docs: fileBad.length || fileUnknown.length ? [] : [inv.id] });
    }
  }
  // 2b. what the law bars on these goods beyond the tariff's own marks: a vehicle's age, from the invoice's year of
  //     manufacture; a bar that turns on what Sila can't read from the file, as a condition every party sees
  checks.push(...lawBars(st, s, inv));
  checks.push(...modelYears(s, inv));
  // 3. invoice arithmetic: each invoice adds up on its own (a transport document covering several invoices: each of them),
  //    to the currency's smallest unit: a line's quantity times its price rounds to its amount, and the amounts make the
  //    total (the owner, 28 October)
  {
    const invs = partDocs(st, s, "INV");
    const label = catalogued("engine.t11");
    if (!invs.length) checks.push({ key: "math", label, state: "pending", detail: catalogued("bank.t1"), docs: [] });
    else {
      const many = invs.length > 1;
      const each = invs.map((d) => {
        const lines = d.lines ?? [];
        // (half the smallest unit: a cent in dollars, a fils in dinars, a yen; floating point's own error aside)
        const half = 0.5 * 10 ** -minorUnits(d.currency ?? s.currency) + 1e-9;
        const lineBad = lines.filter((l) => !lineAdds(l, d.currency ?? s.currency));
        const sum = lines.reduce((a, l) => a + l.value, 0);
        // (lines in more than one currency add up by currency, each on its own: no one total adds them; audit 228 KDL-11)
        const byCur = new Map<string, number>();
        for (const l of lines) { const c = l.currency?.trim().toUpperCase() || (d.currency ?? s.currency); byCur.set(c, (byCur.get(c) ?? 0) + l.value); }
        if (byCur.size > 1) {
          const ok = !lineBad.length;
          const said = ok ? renderBi(msg("engine.linesByCurrency", { sums: { list: [...byCur].map(([c, n]) => ({ code: `${c} ${fmt(n)}` })) } }))
            : renderBi(msg("check.validity.pass", { certs: { list: lineBad.map((l) => ({ text: fragment(msg("engine.lineProduct", { n: { code: `${lines.indexOf(l) + 1}` },
              qty: { code: fmt(l.qty) }, price: { code: fmt(l.unitPrice) }, product: { code: fmt(l.qty * l.unitPrice) }, value: { code: fmt(l.value) } })) })), join: "semi" } }));
          return { d, ok, said: many ? renderBi(msg("engine.runChecks.2", { number: { code: `${d.number}` }, said: { text: said, noun: true } })) : said };
        }
        // (a D-rule invoice that shows apart what it includes after import, value.ts shownAfterImport, is written either way:
        // its goods' lines priced with it, making the total, or without it, the charge its own line beside them; audit t3b-01)
        const total = d.total ?? 0, extra = shownAfterImport(d, s);
        const ok = !lineBad.length && (Math.abs(sum - total) <= half || (extra > 0 && Math.abs(sum + extra - total) <= half));
        // a line whose quantity times price isn't its amount is named first: the total can agree with the wrong amounts
        const said = ok ? renderBi(msg("engine.runChecks.1", { currency: { code: `${d.currency}` }, sum: { code: `${fmt(sum)}` } }))
          : lineBad.length ? renderBi(msg("check.validity.pass", { certs: { list: lineBad.map((l) => ({ text: fragment(msg("engine.lineProduct", { n: { code: `${lines.indexOf(l) + 1}` },
            qty: { code: fmt(l.qty) }, price: { code: fmt(l.unitPrice) }, product: { code: fmt(l.qty * l.unitPrice) }, value: { code: fmt(l.value) } })) })), join: "semi" } }))
          : renderBi(msg("engine.linesTotal", { sum: { code: fmt(sum) }, total: { code: fmt(total) } }));
        return { d, ok, said: many ? renderBi(msg("engine.runChecks.2", { number: { code: `${d.number}` }, said: { text: said, noun: true } })) : said };
      });
      const bad = each.filter((x) => !x.ok);
      checks.push({ key: "math", label, state: bad.length ? "fail" : "pass",
        detail: renderBi(msg("check.validity.pass", { certs: { list: (bad.length ? bad : each).map((x) => ({ text: x.said })), join: "semi" } })),
        docs: (bad.length ? bad : each).map((x) => x.d.id) });
    }
  }
  // 3b. the transport document's references carry their own check digits: an air waybill's serial (IATA: its eighth
  //     digit is the first seven's remainder by seven) and each container's (ISO 6346); one that fails was mistyped or
  //     misprinted, and won't match the carrier's manifest
  if (tr) {
    // (a house air waybill, one that names the master it is carried under, is numbered by its forwarder in its own way:
    // neither the airline's prefix and serial nor its check digit are its to hold; demo run 4, "WAF-HAWB-26-30417")
    const house = tr.type === "AWB" && !!tr.masterNo?.trim();
    const awb = tr.type === "AWB" && !house ? (tr.number ?? "").replace(/\D/g, "") : "";
    const serial = awb.length === 11 ? awb.slice(3) : "";
    const badAwb = !!serial && !awbOk(serial);
    // (and the master air waybill a house waybill is carried under, by the same rule: the number the sheet declares,
    // audit DR-10)
    const master = (tr.masterNo ?? "").replace(/\D/g, ""), masterSerial = master.length === 11 ? master.slice(3) : "";
    const badMaster = !!masterSerial && !awbOk(masterSerial);
    // (audit DAT-08) every container typed, each one an owner's code (three letters and U, J or Z: ISO 6346's category),
    // six digits and a check digit; an air waybill number, the airline's three-digit prefix and an eight-digit serial
    const typed = LADING_DOCS.includes(tr.type) ? containerList(s.refs.container) : [];
    const boxes = typed.filter((c) => /^[A-Z]{3}[UJZ]\d{7}$/.test(c)), odd = typed.filter((c) => !boxes.includes(c));
    const badBoxes = boxes.filter((c) => !containerOk(c));
    const awbOdd = tr.type === "AWB" && !house && /\d/.test(tr.number ?? "") && awb.length !== 11;
    if (serial || masterSerial || typed.length || awbOdd) {
      const bad: Msg[] = [...(badAwb ? [msg("engine.runChecks.3", { number: { docType: tr.type, short: true, number: tr.number?.trim() }, slice: { code: `${Number(serial.slice(0, 7)) % 7}` } })] : []),
        ...(badMaster ? [msg("engine.masterDigit", { v: { docType: "AWB", short: true }, number: { code: (tr.masterNo ?? "").trim() }, slice: { code: `${Number(masterSerial.slice(0, 7)) % 7}` } })] : []),
        ...(awbOdd ? [msg("engine.awbShape", { number: { code: (tr.number ?? "").trim() }, v: { docType: "AWB" } })] : []),
        ...odd.map((c) => msg("engine.containerShape", { c: { code: c }, v: { docType: tr.type, short: true }, u: { code: "U" }, j: { code: "J" }, z: { code: "Z" } })),
        ...badBoxes.map((c) => msg("engine.runChecks.4", { c: { code: c }, v: { docType: tr.type, short: true }, c2: { code: `${containerDigit(c)}` } }))];
      checks.push({ key: "references", label: checkLabel("references"), state: bad.length ? "warn" : "pass",
        // (one sentence: each note after the first starts in lower case, "…should be 2; container BCLU4012246…", manual
        // run M1 F23)
        detail: bad.length ? renderBi(msg("check.validity.pass", { certs: { list: bad.map((m) => ({ msg: m })), join: "semi" } }), { s })
          : renderBi(msg("engine.refsHold", { refs: { list: [...(serial ? [{ docType: "AWB" as const, number: tr.number?.trim() }] : []),
            ...(boxes.length ? [{ msg: msg("engine.containerNos", { n: { n: boxes.length }, boxes: { list: boxes.map((c) => ({ code: c })), join: "bare" } }) }] : [])], join: "bare" } }), { s }),
        docs: [tr.id] });
    }
  }
  // 3a'. a packing list of several items states each one's HS code (audit DCT-07): one that gives none is taken, its lines
  //     matched to the file's goods by description (linesAnswering), and the codes it shows said to be the file's
  {
    const uncoded = (pl?.lines ?? []).filter((l) => l.fileCode);
    if (pl && (pl.lines?.length ?? 0) > 1 && uncoded.length)
      // (said, never asked of the supplier: no customs rule asks a packing list for HS codes, Customs Instruction 43/2024
      // names its packages, weights and marks; as a warning it sent suppliers to re-issue good papers, SIM-S2-008)
      checks.push({ key: CHECK.packingCodes, label: renderBi(msg("engine.n4", { d: { docType: "PL" } })), state: "pass",
        detail: renderBi(msg("engine.packingCodes", { pl: { docType: "PL" }, number: { code: pl.number }, n: { n: uncoded.length } }), { st, s }), docs: [pl.id] });
  }
  // 3b'''. containers to a port that takes none (Doha: small vessels, dhows and general cargo, as KPA describes it; POSTS
  //     handles): said, for the importer to check where the goods discharge (audit 228 KDT-09, the owner). Nothing said of
  //     dangerous goods to Shuaiba: KPA sets no such limit
  {
    const port = postNamed(tr?.pod?.en, tr?.podCode) ?? s.post, handles = POSTS[port]?.handles;
    const boxes = [...new Set([...fileContainers(s), ...containerList(tr?.container)])];
    if (s.mode === "sea" && handles && !handles.containers && boxes.length)
      checks.push({ key: CHECK.postContainers, label: checkLabel(CHECK.postContainers), state: "warn", docs: tr ? [tr.id] : [],
        detail: renderBi(msg("check.portTakes", { post: { post: port }, what: { text: handles.what }, none: { text: NO_CONTAINERS }, boxes: { list: boxes.map((c) => ({ code: c })), join: "and" } }), { s }) });
  }
  // 3b'''. a document customs here does not accept (home.ts NOT_ACCEPTED): said with what takes its place, never refused
  for (const { type } of NOT_ACCEPTED) {
    const d = docOf(st, s, type);
    if (d) checks.push({ key: CHECK.accepted, label: checkLabel(CHECK.accepted), state: "warn", docs: [d.id],
      detail: renderBi(msg("check.notAccepted", { doc: { docType: type }, number: { code: d.number ?? "" } }), { st, s }) });
  }
  // 3b''. a certificate of origin issued neither where the goods are from nor where they ship from: said, never barred
  //     (audit 228 KDT-08, the owner). A duty-free origin claim's own (GCC, Arab) answers to its agreement's rule instead
  //     (originClaim: issued in the State the goods are of)
  for (const coo of s.checklist.filter((i) => i.type === "COO" && !i.question && !isAsk(i) && !!i.doc).map((i) => st.docs[i.doc!]).filter((d): d is Doc => !!d?.issuedIn)) {
    if (coo.form === "gcc" || coo.form === "arab") continue;
    const from = [...new Set(linesOf(s).map((l) => l.origin).filter((c): c is string => !!c))];
    if (!from.length || from.includes(coo.issuedIn!) || coo.issuedIn === s.origin.country) continue;
    checks.push({ key: CHECK.cooCountry, label: checkLabel(CHECK.cooCountry), state: "warn", docs: [coo.id],
      detail: renderBi(msg("check.cooCountry", { coo: { docType: "COO" }, number: { code: coo.number ?? "" }, at: { country: coo.issuedIn! }, origins: { list: from.map((c) => ({ country: c })), join: "or" }, from: { country: s.origin.country } }), { s }) });
  }
  // 3b'. the delivery order against the transport document it releases the goods under, the party it releases them to
  //     and (by sea) the containers (audit DCT-05): an order for another bill, another consignee or other containers is
  //     sent back to its issuer
  const order = docOf(st, s, "DO");
  if (order && tr) {
    const named = { docType: "DO" as DocType }, no = { code: order.number }, theirs = tr.container ?? s.refs.container;
    const boxes = containerList(order.container), onFile = containerList(theirs), extra = onFile.length ? boxes.filter((c) => !onFile.includes(c)) : [];
    const takers = [s.importer, s.broker, s.forwarder, tr.consignee].filter(Boolean);
    // what landed against what the transport document states, where both state it: a short or excess landing, which the
    // carrier justifies or amends the manifest for (Common Customs Law Arts. 33-34) and the declaration states as landed
    // (audit HRD-05). Flagged, never holding the approval (the owner, 5 December)
    const pkOff = !!order.packages && !!tr.packages && order.packages !== tr.packages, kgOff = !!order.grossKg && !!tr.grossKg && !kgAgree(order.grossKg, tr.grossKg);
    const kg = { text: { en: unitIn("kg", "en"), ar: unitIn("kg", "ar") } };
    const part = (k: "packages" | "gross", n: number) => ({ msg: msg("doc.weights", { part: { key: k }, n: { n }, kg }) });
    const stated = (d: Doc) => ({ list: [...(pkOff ? [part("packages", d.packages!)] : []), ...(kgOff ? [part("gross", d.grossKg!)] : [])], join: "and" as const });
    const short = pkOff ? order.packages! < tr.packages! : (order.grossKg ?? 0) < (tr.grossKg ?? 0);
    // (other containers than the transport document's are said, never sent back: audit 228 KDT-08, the owner)
    const wrong = [
      ...(order.releases?.trim() && paperNumber(order.releases) !== paperNumber(tr.number) ? [msg("engine.orderReleases", { order: named, number: no, tr: { docType: tr.type }, given: { code: order.releases.trim() }, theirs: { code: tr.number } })] : []),
      ...(order.consignee && !takers.includes(order.consignee) ? [msg("engine.orderTo", { order: named, number: no, to: { text: st.orgs[order.consignee]?.name ?? b(order.consignee, order.consignee) } })] : []),
      ...(extra.length ? [msg("engine.orderBoxes", { order: named, number: no, boxes: { list: extra.map((c) => ({ code: c })), join: "and" }, tr: { docType: tr.type } })] : []),
    ];
    const returned = wrong.length > (extra.length ? 1 : 0);
    if (order.releases?.trim() || order.consignee || boxes.length)
      checks.push({ key: CHECK.deliveryOrder, label: renderBi(msg("engine.n5", { d: { docType: "DO" } })), state: returned ? "fail" : wrong.length ? "warn" : "pass",
        detail: wrong.length ? renderBi(msg("check.validity.pass", { certs: { list: wrong.map((m) => ({ msg: m })), join: "semi" } }), { st, s })
          : renderBi(msg("engine.orderMatches", { order: named, number: no, tr: { docType: tr.type }, theirs: { code: tr.number } }), { st, s }), docs: [order.id] });
    // under a bill issued in originals the goods go to the lawful holder of an original (Maritime Commercial Law Art.
    // 185), or against its telex release or a bank's guarantee: an order that doesn't say which is flagged, never held;
    // the original is the carrier's agent's to check (audit 228 KWF-04, the owner)
    if (tr.type === "BL" && !order.against)
      checks.push({ key: CHECK.orderAgainst, label: checkLabel(CHECK.orderAgainst), state: "warn", docs: [order.id],
        detail: renderBi(msg("check.orderAgainst", { order: named, number: no, bl: { docType: "BL" } }), { st, s }) });
    // (the order is right: the difference is the carrier's to explain, so the transport document leads and nothing is
    // sent back)
    if (pkOff || kgOff)
      checks.push({ key: CHECK.landed, label: checkLabel("landed"), state: "fail",
        detail: renderBi(msg("engine.orderLanded", { order: named, number: no, landed: stated(order), short: { key: short ? "yes" : "no" }, theirs: stated(tr), tr: { docType: tr.type }, manifest: { docType: "MANIFEST" } }), { st, s }),
        docs: [tr.id, order.id] });
  }
  // 3b''. the packing list's containers against the transport document's, where both name them: data in the documents
  //     that must not conflict (UCP 600 Art. 14(d)); the packing list goes back, the carrier's document records what it
  //     loaded (run C15, N191: the bank refused a presentation for it, which Sila had passed)
  if (pl && tr && s.mode === "sea" && !s.bulk) {
    const listed = containerList(pl.container), onBill = containerList(tr.container);
    const off = onBill.length ? listed.filter((c) => !onBill.includes(c)) : [];
    if (listed.length && onBill.length)
      checks.push({ key: CHECK.packingBoxes, label: renderBi(msg("engine.n6", { d: { docType: "PL" } })), state: off.length ? "fail" : "pass",
        detail: renderBi(off.length ? msg("engine.packingBoxes.off", { pl: { docType: "PL" }, number: { code: pl.number }, boxes: { list: off.map((c) => ({ code: c })), join: "and" }, tr: { docType: tr.type }, theirs: { list: onBill.map((c) => ({ code: c })), join: "and" } })
          : msg("engine.packingBoxes.ok", { pl: { docType: "PL" }, number: { code: pl.number }, boxes: { list: listed.map((c) => ({ code: c })), join: "and" }, tr: { docType: tr.type } }), { st, s }),
        docs: [pl.id, tr.id] });
  }
  // 3c. where the transport document brings the goods in, against the file's port of entry: the port a bill discharges
  //     at, the airport a waybill arrives at, the border post a consignment note or a multimodal bill delivers at. The
  //     post decides the customs office that sees the file and clears the goods; a document naming another post is
  //     sent back to its sender, and a file that names the wrong one is the importer's to correct (Correct the details).
  //     A place that is none of the posts (a GCC port a multimodal bill's sea leg ends at) is no comparison
  //     (manual run 8, M122)
  if (tr) {
    // (a place typed rather than picked is read by its name in either language: audit DCT-04)
    const at = postNamed(tr.pod?.en, tr.podCode);
    if (at) {
      const doc = { text: docOn(s, tr.type, "short") }, there = { post: at }, here = { post: s.post };
      checks.push({ key: "place", label: checkLabel("place"), state: at === s.post ? "pass" : "fail",
        detail: renderBi(at === s.post ? msg("check.place.match", { doc, here }) : msg("check.place.other", { doc, there, here })), docs: [tr.id] });
    } else if (tr.pod?.en && !s.multimodal)
      // a place that is none of the posts, where the document's carriage ends in Kuwait: said, for its sender to check
      checks.push({ key: "place", label: checkLabel("place"), state: "warn",
        detail: renderBi(msg("check.place.none", { doc: { docType: tr.type }, there: { text: tr.pod }, here: { post: s.post } }), { s }), docs: [tr.id] });
  }
  // 3c'. where the transport document loaded the goods, against where the file says they leave: another port is said,
  //     for the importer to put right in the file's details or have the document corrected (the bans read the document's
  //     own port either way: banFacts; audit KRG-09)
  if (tr) {
    const cc = portCountry(tr.polCode, tr.pol?.en), here = s.origin.from ?? s.origin.country;
    const samePlace = !!s.origin.place && !!tr.pol?.en && bareName(s.origin.place.en) === bareName(tr.pol.en);
    const other = !!cc && !s.origin.stop && (cc !== here || (!!s.origin.locode && !!tr.polCode && tr.polCode !== s.origin.locode && !samePlace));
    if (other) checks.push({ key: CHECK.loading, label: checkLabel("loading"), state: "warn",
      detail: renderBi(msg("check.loading.other", { doc: { docType: tr.type }, there: { text: tr.pol?.en ? tr.pol : b(tr.polCode ?? "", tr.polCode ?? "") }, here: { text: leavesFrom(s) } }), { s }), docs: [tr.id] });
  }
  // 3c'. and against the terms: under FOB or FAS the named place is the port of shipment, and a bill loading elsewhere is
  //     against the contract, a warning (no law of Kuwait turns on it; audit 228 KDT-03)
  const named = incotermOf(s.incoterm);
  if (tr && /^(FOB|FAS)$/.test(named.rule) && named.place && (tr.pol?.en || tr.polCode)) {
    // (by the two codes where both were picked; else by the names, the document's in either language and its code's
    // Arabic, said only where one is in the place's own script: "ميناء جدة الإسلامي" is no other port than "Jeddah")
    const p = bareName(named.place), arabicScript = (x: string) => /[\u0600-\u06FF]/.test(x);
    const names = [tr.pol?.en, tr.pol?.ar, arabicOf(tr.polCode)].filter((x): x is string => !!x?.trim()).map(bareName).filter(Boolean);
    const coded = !!s.termsCode && !!tr.polCode;
    const same = coded ? s.termsCode === tr.polCode : names.some((n) => n.includes(p) || p.includes(n));
    const sure = coded || names.some((n) => arabicScript(n) === arabicScript(p));
    if (sure && !same) checks.push({ key: "named-port", label: checkLabel("named-port"), state: "warn", docs: [tr.id],
      detail: renderBi(msg("check.namedPort", { doc: { docType: tr.type }, has: { text: tr.pol?.en ? placeInArabic(tr.pol, tr.polCode) : placeBi(tr.polCode ?? "", tr.polCode) }, terms: { code: named.rule }, want: { text: placeBi(named.place, s.termsCode) } }), { s }) });
  }
  // 3b''. a rule for carriage by sea on a file by air or road: said, never refused; Incoterms 2020 give the rule for any
  //      transport that stands for it, FCA for FAS and FOB, CPT for CFR, CIP for CIF (introduction; audit 228 KRL-07)
  if (s.mode !== "sea" && seaRule(named.rule)) checks.push({ key: "terms-carriage", label: checkLabel("terms-carriage"), state: "warn", docs: [],
    detail: renderBi(msg("check.termsCarriage", { terms: { code: named.rule }, instead: { code: ANY_MODE_RULE[named.rule as keyof typeof ANY_MODE_RULE] } }), { s }) });
  // 3c'. an invoice standing for the certificate of origin (each line's origin stated, the supplier's own, goods a
  //     certificate is asked of otherwise) whose sender didn't confirm the exporter's signature, stamp and statement of
  //     origin on it: said, never barred; customs takes the origin from it only so (Customs Instruction 43/2024; audit
  //     228 KDT-05)
  const cooRule = RULES.find((r) => r.id === "O-COO-INV");
  if (cooRule && ruleApplies(cooRule, { ...s, invoiceUncertified: true }))
    for (const i of s.checklist.filter((x) => x.type === "INV" && !x.question && !isAsk(x) && !!x.doc)) {
      const d = st.docs[i.doc!], coo = s.checklist.some((x) => x.type === "COO" && x.part === i.part && !x.question && !isAsk(x));
      if (d && !coo && cooStandIn(statesOrigin(d), certifiesOrigin(d, s), d.originCertified) === "unconfirmed") checks.push({ key: "invoice-signed", label: checkLabel("invoice-signed"), state: "warn", docs: [d.id],
        detail: renderBi(msg("check.invoiceSigned", { number: { code: d.number || i.key }, coo: { docType: "COO" } }), { s }) });
    }
  // 3c''. a GCC port the transport document says the goods were loaded at, other than where the file says they leave
  //     from: what they did there is the importer's side's to say (cleared there, its declaration is asked; audit
  //     KRC-07, KDT-04), shown once said
  if (s.origin.stop) {
    const stop = s.origin.stop, doc = { docType: tr?.type ?? transportDocType(s) }, place = { text: stop.place };
    checks.push(stop.answer
      ? { key: CHECK.stop, label: checkLabel("stop"), state: "pass", detail: renderBi(msg("check.stop.said", { doc, place, answer: { key: stop.answer } }), { s }), docs: tr ? [tr.id] : [] }
      : { key: CHECK.stop, label: checkLabel("stop"), state: "warn", detail: renderBi(msg("check.stop.ask", { doc, place }), { s }), docs: tr ? [tr.id] : [] });
  }
  // 3c'''. goods of Kuwait's own origin coming in from abroad: whether they are Kuwait's exported goods coming back is the
  //     importer's side's to say (returned, their export declaration in place of the GCC certificate; audit 228 KCF-12)
  if (kwGoodsIn(s))
    checks.push(s.kwReturn
      ? { key: CHECK.kwReturn, label: checkLabel(CHECK.kwReturn), state: "pass", detail: renderBi(msg("check.kwReturn.said", { answer: { key: s.kwReturn.answer } }), { s }), docs: [] }
      : { key: CHECK.kwReturn, label: checkLabel(CHECK.kwReturn), state: "warn", detail: renderBi(msg("check.kwReturn.ask", { exp: { docType: "EXPORTDECL" } }), { s }), docs: [] });
  // 3c'''. the importer's record of its bank's release, the bank working on Sila and not yet confirming it: said to every
  //     reader, never a hold (audit KWF-03)
  // 3c⁗'. the first point of entry's declaration, by its number, against what every file on Sila under it takes of each
  //     of its lines: over it, customs may charge the duty on the difference (it writes the balance off, so a warning
  //     only); said again, what is left. Other companies' files are counted, never named (audit 228 KRL-04)
  const bal = entryBalance(st, s);
  if (bal) {
    const doc = { docType: "ENTRYDECL" as const }, number = { code: bal.number };
    checks.push(bal.over
      ? { key: CHECK.entryBalance, label: checkLabel(CHECK.entryBalance), state: "warn", docs: [bal.doc],
        detail: renderBi(msg("check.entryBalance.over", { doc, number, goods: { goods: bal.over.line }, taken: { n: bal.over.taken }, declared: { n: bal.over.declared }, unit: { text: { en: bal.over.unit, ar: bal.over.unit } } }), { s }) }
      : { key: CHECK.entryBalance, label: checkLabel(CHECK.entryBalance), state: "pass", docs: [bal.doc],
        detail: renderBi(msg("check.entryBalance.left", { doc, number, before: { n: bal.before } }), { s }) });
  }
  // 3c⁗ The release the importer's side marked before the filing was recorded, or after an agency's refusal was: its
  //     word against the file's, never a hold (audit KWF-01: CCL Art. 63(a), no release before the procedures are done)
  const early = releaseMarkedEarly(s);
  if (early)
    checks.push({ key: CHECK.releaseEarly, label: checkLabel(CHECK.releaseEarly), state: "warn",
      detail: renderBi(msg("check.releaseEarly", { org: { org: early.org, role: true }, why: { key: early.why } }), { st, s }), docs: [] });
  const unconfirmed = releaseToConfirm(s);
  if (unconfirmed)
    checks.push({ key: CHECK.releaseUnconfirmed, label: checkLabel(CHECK.releaseUnconfirmed), state: "warn",
      detail: renderBi(msg("check.releaseUnconfirmed", { imp: { org: s.importer }, bank: { org: unconfirmed.bank }, day: { date: unconfirmed.on } }), { st, s }), docs: [] });
  // 4. Kuwaiti licence holder named as consignee; licence valid. Goods the Import Law leaves outside it (fresh produce,
  //    live animals for meat: Law 43/1964 Art. 4) need no licence: nothing asked of it where the file holds only them
  const licensed = goodsLines(st, s).some((l) => !onList(IMPORT_LAW_EXCLUDED, l.hs)) || !goodsLines(st, s).length;
  if (licensed || il) {
    // the licence in force on the day the goods arrive (through its last day), or today while the arrival isn't known:
    // the importer's to renew on its account, nothing on the file to send back. Once the goods are here the declaration
    // is made on today's licence, and once it is made, on its day's (one that ran out after the arrival and before the
    // declaration, the simulation, SIM-S3-207)
    const declaredOn = s.declaration?.filedAt ?? s.declaration?.approvedAt;
    const onDay = declaredOn ? kwDay(declaredOn) : [kwDay(s.eta ?? clock()), kwDay(clock())].sort()[1];
    const runsOut = !!il?.validUntil && kwDay(il.validUntil) < onDay;
    const ran = !!il?.validUntil && kwDay(il.validUntil) < kwDay(clock());
    if (il && runsOut && licensed) checks.push({ key: "licence", label: renderBi(msg("engine.n7", { d: { docType: "IL" } })), state: "fail",
      detail: renderBi(msg("engine.licenceRunsOut", { licence: { docType: "IL" }, number: { code: il.number }, ran: { key: ran ? "yes" : "no" }, date: { date: il.validUntil! },
        before: { key: s.eta && !ran ? "yes" : "no" }, importer: { org: s.importer } }), { st, s }), docs: [] });
    if (!tr || !il) checks.push({ key: "consignee", label: checkLabel("consignee"), state: "pending", detail: !il ? renderBi(msg("engine.consignee.noLicence", { il: { docType: "IL", a: true } })) : catalogued("bank.t13"), docs: [] });
    else {
      // under a letter of credit (or a collection) the bill is made out to the order of the issuing (or collecting) bank, which endorses it to the importer
      const bank = creditBank(st, s);
      const toBank = !!bank && tr.consignee === bank;
      // a bill to the shipper's own order reaches the importer by endorsement, under any terms: through the banks under
      // a credit or a collection (their path ends with the importer), else endorsed to it and the original couriered
      // (an order bill endorsed to the buyer is a bill of title: Maritime Law, Art. 178)
      // only a bill of lading to order passes by endorsement: a sea waybill, an air waybill or a road consignment note
      // delivers to the consignee it names (UCP 600, Art. 21, 23, 24; Montreal Convention, Art. 13)
      const negotiable = orderBill(tr, s);
      const toShipper = negotiable && tr.consignee === s.exporter;
      const reached = !!tr.ebl && (tr.ebl.holder === s.importer || tr.ebl.steps.some((x) => x.to === s.importer));
      const viaBanks = toShipper && throughBanks(s);
      // (an eBL to order that reached the importer makes it the holder entitled to the goods, whoever it was made out to)
      const held = negotiable && tr.ebl?.form === "to_order" && reached;
      const named = (tr.consignee === s.importer || toBank || toShipper || held) && il.holder === s.importer;
      checks.push({ key: "consignee", label: checkLabel("consignee"), state: named ? "pass" : "fail",
        // (read by every party on the file, the importer among them: the fact, by the licence's number, naming no one)
        detail: !named ? renderBi(msg("engine.runChecks.5", { doc: { docType: "IL" }, type: { docType: tr.type, short: true }, number: { code: `${il.number}` } }), { st, s })
          : held && !toShipper && !toBank && tr.consignee !== s.importer ? renderBi(msg("engine.consignee.held", { importer: { org: s.importer }, number: { code: il.number }, valid: { key: runsOut ? "no" : "yes" } }), { st, s })
          // how title passes, never where the bill is now: that is the originals' row's to say, from the one answer for it
          // (bills.ts originalsAt); run 1 of the manual runs, 15 November, read "endorsed to" here before anyone had
          : toShipper ? renderBi(msg("engine.consignee.toShipper", { importer: { org: s.importer }, via: { key: viaBanks ? (s.payment === "cad" ? "paid" : "released") : !tr.ebl ? "courier" : "none" },
            number: { code: il.number }, valid: { key: runsOut ? "no" : "yes" } }), { st, s })
          : toBank && !negotiable ? renderBi(msg("engine.consignee.toBank", { bank: { org: bank! }, pay: { key: s.payment === "lc" ? "lc" : s.payment === "cad" ? "cad" : "other" }, importer: { org: s.importer },
            number: { code: il.number }, valid: { key: runsOut ? "no" : "yes" } }), { st, s })
          : toBank ? renderBi(msg(s.payment === "lc" ? "engine.consignee.creditBank" : "engine.consignee.collectingBank", { bank: { org: bank! }, importer: { org: s.importer }, number: { code: il.number }, valid: { key: runsOut ? "no" : "yes" } }), { st, s })
          : renderBi(msg("engine.consignee.named", { importer: { org: s.importer }, type: { docType: tr.type, short: true }, number: { code: il.number }, valid: { key: runsOut ? "no" : "yes" } }), { st, s }),
        // the licence is the importer's account's, not the file's
        docs: [tr.id] });
      // a bill to order that reaches the importer by endorsement names it, the licence's holder, as its notify party (under
      // a credit, the applicant: the importer); naming someone else, it names no holder of the licence: a warning, how
      // strict KGAC is with it the broker's to say (audit 228 KDT-01)
      // (someone else is kept by its name alone, as a consignee is)
      const notified = tr.notify ?? (tr.notifyName?.trim() ? "" : undefined);
      if (negotiable && tr.consignee !== s.importer && notified !== undefined && notified !== s.importer)
        checks.push({ key: "notify", label: checkLabel("notify"), state: "warn", docs: [tr.id],
          detail: renderBi(msg("engine.notify.notHolder", { type: { docType: tr.type, short: true }, importer: { org: s.importer }, il: { docType: "IL" }, number: { code: il.number } }), { st, s }) });
    }
  }
  // 4c. a TIR carnet that runs out before the goods reach the Kuwaiti border: said, never held, as its term is its holder's
  //     and its association's to answer for (audit 228 KCF-05, the owner)
  {
    const tir = docOf(st, s, "TIR"), by = kwDay(s.eta ?? clock());
    if (tir?.validUntil && kwDay(tir.validUntil) < by)
      checks.push({ key: CHECK.carnetValid, label: checkLabel(CHECK.carnetValid), state: "warn", docs: [tir.id],
        detail: renderBi(msg("check.carnetRunsOut", { carnet: { docType: "TIR" }, number: { code: tir.number ?? "" }, until: { date: tir.validUntil }, ran: { key: kwDay(tir.validUntil) < kwDay(clock()) ? "yes" : "no" } }), { st, s }) });
  }
  // 4d. the arrival date the latest arrival notice states, against the file's: said, never held; the file's date is
  //     corrected where it is set, after the notice (audit 228 KWF-06, the owner: "show it as misalignment")
  {
    const an = docOf(st, s, "ARRIVAL");
    if (an?.arrives && s.eta && kwDay(an.arrives) !== kwDay(s.eta))
      checks.push({ key: CHECK.noticeArrival, label: checkLabel(CHECK.noticeArrival), state: "warn", docs: [an.id],
        detail: renderBi(msg("check.noticeArrival", { an: { docType: "ARRIVAL" }, on: { date: an.arrives }, file: { date: s.eta } }), { st, s }) });
  }
  // 5. no paper issued for one consignment is on another file
  checks.push(reuseCheck(st, s));
  // 5b. every certificate on the file in force when the goods arrive (through its last day), or today while the arrival
  //     isn't known: one that has run out is no certificate for these goods. One whose validity is printed on it but
  //     wasn't given is flagged, never passed unseen (audit DOP-07)
  {
    const held = s.checklist.filter((i) => i.doc && !isAsk(i) && entryKind(i.type) === "certificate").map((i) => st.docs[i.doc!]).filter((d): d is Doc => !!d);
    const certs = held.filter((d) => !!validTo(d)), undated = held.filter((d) => !validTo(d) && EXPIRING.includes(d.type));
    if (certs.length || undated.length) {
      const by = kwDay(s.eta ?? clock());
      const out = certs.filter((d) => kwDay(validTo(d)!) < by);
      const ran = (d: Doc) => kwDay(validTo(d)!) < kwDay(clock());
      const said = { st, s }, doc = (d: Doc) => ({ doc: d.id, short: true as const, numbered: true as const });
      const unsaid = undated.map((d) => ({ msg: msg("check.validity.undated", { doc: doc(d) }) }));
      checks.push({ key: "validity", label: catalogued("engine.t12"), state: out.length ? "fail" : undated.length ? "warn" : "pass",
        // each by name and date, as the one that runs out is: never a count, as the check is the file's and a viewer's
        // list names only the certificates released to it
        detail: out.length
          ? renderBi(msg("check.validity.pass", { certs: { list: [...out.map((d) => ({ msg: msg("check.validity.out", { doc: doc(d), ran: { key: ran(d) ? "yes" : "no" }, until: { date: validTo(d) } }) })), ...unsaid], join: "semi" } }), said)
          : renderBi(msg("check.validity.pass", { certs: { list: [...certs.map((d) => ({ msg: d.validUntil ? msg("check.validity.one", { doc: doc(d), until: { date: d.validUntil } })
            : msg("check.validity.term", { doc: doc(d), until: { date: validTo(d) } }) })), ...unsaid], join: "semi" } }), said),
        docs: [...(out.length ? out : certs), ...undated].map((d) => d.id) });
    }
  }
  // 5b'. the insurance against what the terms of sale set (Incoterms 2020 CIF A5, CIP A5): the risks, on at least
  //     Institute Cargo Clauses (C) under CIF and (A) under CIP; the amount, at least the contract price plus 10 % (110 %)
  //     in the contract's currency, under CIF and CIP whatever the payment (audit t5-05, t3b-04; under a credit its own
  //     check reads the credit's cover too, UCP 600 Art. 28(f)(ii)). Flagged for the buyer, never sent back, as the cover
  //     is theirs to agree (OD-49, audit DOC-004)
  {
    const ins = docOf(st, s, "INSCERT") ?? docOf(st, s, "INSPOL"), rule = incotermOf(s.incoterm).rule;
    const min = rule === "CIP" ? "A" : rule === "CIF" ? "C" : undefined;
    const cover = min && ins ? coverShort(s, ins, inv) : undefined;
    if (min && ins && (ins.clauses || cover)) {
      const rank = { A: 3, B: 2, C: 1, other: 0 } as const, below = !!ins.clauses && rank[ins.clauses] < rank[min];
      const doc = { doc: ins.id, short: true as const, numbered: true as const };
      const parts = [
        ...(ins.clauses ? [ins.clauses === "other" ? msg("engine.clauses.other", { doc, rule: { code: rule }, min: { code: min } })
          : below ? msg("engine.clauses.below", { doc, has: { code: ins.clauses }, rule: { code: rule }, min: { code: min } }) : msg("engine.clauses.meets", { doc, has: { code: ins.clauses } })] : []),
        ...(!cover ? [] : cover.currency ? [msg("engine.cover.currency", { doc, has: { code: cover.currency }, contract: { code: cover.contract }, rule: { code: rule } })]
          : cover.short ? [msg("engine.cover.short", { doc, total: { money: cover.total, currency: cover.contract }, rule: { code: rule }, min: { money: cover.min, currency: cover.contract } })]
          : [msg("engine.cover.meets", { doc, total: { money: cover.total, currency: cover.contract } })]),
      ];
      checks.push({ key: "insurance-clauses", label: checkLabel("insurance-clauses"), state: below || cover?.currency || cover?.short ? "warn" : "pass",
        detail: renderBi(msg("check.validity.pass", { certs: { list: parts.map((m) => ({ msg: m })), join: "semi" } }), { st, s }),
        docs: [ins.id] });
    }
  }
  // 5c'. the halal certificate's dates, on the file as on the desk (PAFN Resolution 6/2023 Arts. 23, 26, 54(5)-(6)):
  //     issued by the day the goods left, and for meat, after it was produced; one dated wrong is a ground for seizure
  //     at the border, so it goes back to its sender now (audit DOC-006)
  {
    const halal = docOf(st, s, "HALAL"), left = leftOn(s, tr);
    if (halal?.date) {
      const goods = goodsLines(st, s), answers = batched.lines.length ? lotsAnswering(goods, batched.lines) : [];
      const meat = batched.lines.filter((l, i) => { const g = answers[i] !== undefined ? goods[answers[i]!] : undefined; const hs = g?.hs || l.hs; return !!hs && onList(MEAT_HS, hs); });
      const first = meat.map((l) => l.produced).filter((x): x is string => !!x).sort()[0];
      const late = issuedAfterShipping(st, halal, left), early = !!first && kwDay(halal.date) < kwDay(first);
      checks.push({ key: "halal-dates", label: meat.length ? catalogued("agency.t38") : renderBi(msg("agency.n7", { d: { docType: "HALAL" } })),
        state: late || early ? "fail" : "pass",
        detail: late ? renderBi(msg("agencyRules.issuedAfterShipped", { at: { date: halal.date }, etd: { date: left! } }))
          : early ? renderBi(msg("agencyRules.issuedBeforeMeat", { at: { date: halal.date }, made: { date: first! } }))
          : left ? renderBi(msg("agencyRules.issuedShipped", { number: { code: halal.number }, at: { date: halal.date }, etd: { date: left } })) : renderBi(msg("agencyRules.issuedNoEtd", { at: { date: halal.date } })),
        docs: [halal.id] });
    }
  }
  // 5c. a health certificate is for these goods: the batches it names are the packing list's, and it was issued before
  //     they left (PAFN Resolution 6/2023, Art. 19, 54): one for other batches, or dated after the goods shipped, is no
  //     certificate for this consignment
  {
    const hc = docOf(st, s, "HEALTH");
    if (hc) {
      const named = hc.covers?.batches ?? [], packed = [...new Set(batched.lines.map((l) => l.batch?.trim()).filter(Boolean) as string[])];
      const other = packed.length ? named.filter((x) => !packed.includes(x.trim())) : [];
      const left = leftOn(s, tr);
      const late = issuedAfterShipping(st, hc, left);
      // issued after the goods were made: the latest production it says it covers, or the packing list's (or invoice's)
      const made = hc.produced ?? batched.lines.map((l) => l.produced).filter((x): x is string => !!x).sort().pop();
      const early = !!hc.date && !!made && kwDay(hc.date) < kwDay(made);
      // and every food batch shipped is on it, once it names batches
      const goods = goodsLines(st, s);
      const marked = certLines(st, s, "HEALTH");
      const foodBatches = [...new Set(batched.lines.filter((l, i) => { const hs = goods[i]?.hs || l.hs; return !!hs && isFoodBy(lineOf(hs)?.agencies ?? []) && (!marked || marked.has(i + 1)); }).map((l) => l.batch?.trim()).filter((x): x is string => !!x))];
      const leftOut = named.length ? foodBatches.filter((x) => !named.some((n) => n.trim() === x)) : [];
      const cert = { docType: "HEALTH" as const, short: true as const, number: hc.number?.trim() };
      const bad: Msg[] = [
        ...(other.length ? [msg("engine.health.otherBatches", { cert, word: { text: batchWord(other.length) }, other: { list: other.map((x) => ({ code: x })), join: "bare" }, packing: { text: { en: batched.en, ar: batched.ar } }, packed: { list: packed.map((x) => ({ code: x })), join: "bare" } })] : []),
        ...(late ? [other.length ? msg("engine.runChecks.6", { date: { date: hc.date! }, left: { date: left! } })
          : msg("engine.runChecks.7", { number: cert, date: { date: hc.date! }, left: { date: left! } })] : []),
      ];
      // (the certificate named once: what follows says "it")
      const first = () => ({ key: bad.length ? "no" : "yes" });
      if (early) bad.push(msg("engine.runChecks.14", { first: first(), cert, date: { date: hc.date! }, made: { date: made! } }));
      if (leftOut.length) bad.push(msg("engine.health.leftOut", { first: first(), cert, word: { text: batchWord(leftOut.length) }, left: { list: leftOut.map((x) => ({ code: x })), join: "bare" }, packing: { text: { en: batched.en, ar: batched.ar } } }));
      if (packed.length && named.length || left || early) checks.push({ key: "certificate-goods", label: checkLabel("certificate-goods"), state: bad.length ? "fail" : "pass",
        detail: bad.length ? renderBi(msg("check.validity.pass", { certs: { list: bad.map((m) => ({ msg: m })), join: "semi" } }), { s })
          : fragment(msg("engine.health.pass", { number: { code: hc.number ?? "" }, has: { key: named.length ? "yes" : "no" }, batches: { list: named.map((x) => ({ code: x })), join: "bare" }, left: { key: left && hc.date && kwDay(hc.date) <= kwDay(left) ? "yes" : "no" } })),
        docs: [hc.id] });
    }
  }
  // 5c'. and it covers as much of those goods as is shipped: only the goods lines that need it, against the packages and
  //      net weight it states (the owner, 5 December, audit DOP-02: a certificate for 7 of 100 packages passed). A
  //      difference goes back to its sender to adjust, and holds nobody (not a plain error)
  {
    // (said only where the certificate states what it covers: one that states neither is said so on PAFN's desk)
    const c = healthCover(st, s);
    if (c && (c.hc.covers?.packages || c.hc.covers?.netKg || c.hc.covers?.grossKg)) checks.push({ key: CHECK.certificateCover, label: renderBi(msg("engine.n8", { d: { docType: "HEALTH" } })), state: c.short.length ? "fail" : "pass",
      detail: c.shortSaid ?? c.said, docs: [c.hc.id] });
  }
  // 5c''. a food line no health certificate covers, where they say which lines they cover: a certificate is wanted for it,
  //      from the exporting country's authority for those goods (PAFN Resolution 6/2023 Art. 19; audit 228 KRL-01: the
  //      chicken's certificate was failed for the rice beside it). A warning to its sender, never a hold
  {
    const bare = uncoveredFood(st, s), hc = docOf(st, s, "HEALTH");
    if (bare.length && hc) checks.push({ key: CHECK.certificateLines, label: checkLabel(CHECK.certificateLines), state: "warn", docs: [hc.id],
      detail: renderBi(msg("check.certificateLines", { cert: { docType: "HEALTH" }, goods: { list: bare.map((l) => ({ goods: l })) } }), { s }) });
  }
  // 5d. a certificate of analysis reports on one batch: every batch the packing list ships has one naming it, and none
  //     names a batch not shipped (MOH Resolution 340/2025 Art. 3(2): the batch's certificate; PAFN: the batch's analysis).
  //     One document may carry the certificates of several batches
  {
    // (each as last sent: a corrected one stands in place of the first, which stays on the record)
    const on = [...new Set([...s.docs, ...s.checklist.filter((i) => !isAsk(i)).map((i) => i.doc)])].filter((id): id is string => !!id);
    const coas = on.filter((id) => !on.some((o) => st.docs[o]?.supersedes === id)).map((id) => st.docs[id]).filter((d): d is Doc => !!d && d.type === "COA");
    // (only the batches of the goods it is asked for: a file of rice and vitamin tablets asks the tablets' analysis, never
    // the rice's; each line tested against the file's own analysis rules by its tariff line, run C13)
    const under = lineUnder(s, rulesAsking(s, "COA"));
    const at = linesAnswering(s.lines, batched.lines), fileOf = new Map<number, Line>();
    at.forEach((j, i) => { if (j !== undefined) fileOf.set(j, s.lines[i]); });
    const asked = (l: Line, j: number) => under(fileOf.get(j)?.hs || l.hs);
    const packed = [...new Set(batched.lines.filter(asked).map((l) => l.batch?.trim()).filter((x): x is string => !!x))];
    const named = new Set(coas.flatMap((d) => (d.covers?.batches ?? []).map((x) => x.trim()).filter(Boolean)));
    if (coas.length && packed.length && named.size) {
      const without = packed.filter((x) => !named.has(x)), other = [...named].filter((x) => !packed.includes(x));
      const bad = [
        ...(without.length ? [fragment(msg("engine.analysis.without", { coa: { docType: "COA" }, word: { text: batchWord(without.length) }, batches: { list: without.map((x) => ({ code: x })), join: "bare" }, packing: { text: { en: batched.en, ar: batched.ar } }, many: { key: without.length > 1 ? "yes" : "no" } }))] : []),
        ...(other.length ? [fragment(msg("engine.analysis.other", { coa: { docType: "COA" }, word: { text: batchWord(other.length) }, batches: { list: other.map((x) => ({ code: x })), join: "bare" }, packing: { text: { en: batched.en, ar: batched.ar } } }))] : []),
      ];
      checks.push({ key: "analysis-batches", label: checkLabel("analysis-batches"), state: bad.length ? "fail" : "pass",
        detail: bad.length ? renderBi(msg("check.validity.pass", { certs: { list: bad.map((x) => ({ text: x })), join: "semi" } })) : renderBi(msg("engine.batches", { batches: { list: packed.map((x) => ({ code: x })), join: "bare" } })),
        docs: coas.map((d) => d.id) });
    }
  }
  // 5f. paid in advance: the importer's transfer went in the proforma's currency, into the account it names. A
  //     different account is the mark of a payment diverted by a forged e-mail; a flag for the two parties, never a
  //     hold. How much is owed, and when, are the sale's terms: Sila holds no figure for them and checks none (the
  //     owner, 1 November). The seller's word that the money reached its account is what the file waits on
  {
    const first = docOf(st, s, "PROFORMA");
    const transferOf = (it?: ChecklistItem) => (it?.doc ? st.docs[it.doc] : undefined);
    const deposit = transferOf(s.checklist.find((i) => i.type === "SETTLE" && !i.question && !i.part && !!i.doc));
    const acct = plainAccount;
    const check = (key: string, tf: Doc, label: Bi, pf = first) => {
      if (!pf || (tf.total === undefined && !tf.payAccount)) return;
      const cur = (pf.currency ?? "").toUpperCase(), sent = (tf.currency ?? cur).toUpperCase();
      const bad: Bi[] = [];
      if (cur && sent && cur !== sent) bad.push(fragment(msg("engine.runChecks.8", { sent: { code: `${sent}` }, cur: { code: `${cur}` } })));
      if (acct(tf.payAccount) && acct(pf.payAccount) && acct(tf.payAccount) !== acct(pf.payAccount)) bad.push(fragment(msg("engine.runChecks.9", { payAccount: { code: `${tf.payAccount}` }, payAccount2: { code: `${pf.payAccount}` } })));
      checks.push({ key, label, state: bad.length ? "warn" : "pass",
        detail: bad.length ? renderBi(msg("check.validity.pass", { certs: { list: bad.map((x) => ({ text: x })), join: "semi" } }))
          : fragment(msg("engine.transfer.sent", { cur: { code: sent }, total: { code: fmt(tf.total ?? 0) }, account: { code: tf.payAccount ?? "" } })),
        docs: [tf.id, pf.id] });
    };
    if (s.payment === "advance" && deposit) check("transfer", deposit, catalogued("engine.t13"));
    // (a further supplier's, under its own deal, against its own proforma: audit SCN-007)
    if (s.payment === "advance") for (const [seller, d] of Object.entries(s.advances ?? {})) {
      const tf = transferOf(s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && i.part === d.part && !!i.doc));
      const own = transferOf(s.checklist.find((i) => i.type === "PROFORMA" && i.rule === "P-PROFORMA" && i.part === d.part && !!i.doc));
      if (tf && own) check(`transfer-${d.part}`, tf, renderBi(msg("engine.transfer.toSeller", { seller: { org: seller } }), { st }), own);
    }
  }
  // (whether a payment goes to the seller's own account is the importer's and its bank's to check, never Sila's: the
  // owner, 6 November. The seller's verified accounts stay on its company and on its collection instruction)
  // 5e. the Ministry of Health releases on an invoice naming the products' maker (the finished product's manufacturer,
  //     the marketing authorisation holder or the batch release site), and each product's batch and manufacturing and
  //     expiry dates (MOH Resolution 340/2025 Art. 3(1))
  if (inv && s.checklist.some((i) => i.rule === "G-RELREQ")) {
    const maker = nameGiven(inv.producerName), agent = nameGiven(inv.agentName);
    const goods = goodsLines(st, s);
    const medical = (inv.lines ?? []).map((l, i) => ({ l, n: i + 1, hs: goods[i]?.hs || l.hs })).filter((x) => !!x.hs && (lineOf(x.hs)?.agencies ?? []).includes(29));
    const undated = medical.filter((x) => !x.l.batch?.trim() || !x.l.produced || !x.l.expires);
    const lines = listIn(undated.map((x) => x.n), "en", { and: false });
    const gaps = [
      ...(maker ? [] : [catalogued("engine.t14")]),
      // (the local agent, distributor or licensed branch the release is made to: Art. 3(1); audit DOC-009)
      ...(agent ? [] : [catalogued("engine.t15")]),
      ...(undated.length ? [fragment(msg("engine.runChecks.10", { lines: { code: `${lines}` } }))] : []),
    ];
    checks.push({ key: "invoice-maker", label: checkLabel("invoice-maker"), state: gaps.length ? "warn" : "pass",
      detail: gaps.length
        ? renderBi(msg("engine.maker.gaps", { gaps: { list: gaps.map((g) => ({ text: g })) } }))
        : medical.length ? fragment(msg("engine.maker.batches", { maker: { code: maker ?? "" }, batches: { list: medical.map((x) => ({ code: x.l.batch ?? "" })), join: "bare" } })) : b(maker!, maker!),
      docs: [inv.id] });
  }
  // 5g. food in date when it arrives (PAFN Resolution 6/2023 Art. 17, 31): food that runs out before it lands can't be
  //     released, and the seller ships other goods; and the packing list gives every food item's expiry date (Art. 15),
  //     one without them going back to its sender
  {
    const goods = goodsLines(st, s);
    // (each packing list line read as the file's line it answers, by code and goods, never by its place in the list:
    // audit CR12-003)
    // (every lot of a goods line too, each with its own expiry date: lotsAnswering)
    const answers = pl?.lines?.length ? lotsAnswering(goods, pl.lines) : [];
    // (food dated by its packing or harvest, never by an expiry: fresh onions, rice; law.ts noExpiry)
    const foods = (pl?.lines ?? []).filter((l, i) => { const g = answers[i] !== undefined ? goods[answers[i]!] : undefined; const hs = g?.hs || l.hs; return !!hs && isFoodBy(lineOf(hs)?.agencies ?? []) && (!noExpiry(hs) || !!l.expires); });
    const food = foods.filter((l) => !!l.expires), undated = foods.filter((l) => !l.expires);
    if (pl && foods.length) {
      const by = kwDay(s.eta ?? clock());
      const gone = food.filter((l) => kwDay(l.expires!) <= by);
      const soonest = [...food].sort((a, c) => a.expires!.localeCompare(c.expires!))[0];
      const lapsed = gone.length ? fragment(msg("engine.food.lapsed", { items: { list: gone.map((l) => ({ text: fragment(msg("engine.food.runsOut", { goods: { goods: l }, date: { date: l.expires! } })) })), join: "semi" }, arrives: { key: s.eta ? "yes" : "no" }, eta: { date: s.eta } })) : undefined;
      const art15 = citeText(cite("pafn-res-6-2023", "15"));
      // (the goods by their descriptions, each once and three at most, then how many more: a list of 3,000 typed lines is
      // never one sentence; audit t8-06)
      const undatedDescs = [...new Map(undated.map((l) => [l.desc.en, l.desc])).values()];
      const undatedNamed = { msg: msg("said.itemsMore", { items: { list: undatedDescs.slice(0, 3).map((x) => ({ text: x })), join: "semi" }, more: { code: undatedDescs.length > 3 ? `${undatedDescs.length - 3}` : "" } }) };
      const missing = undated.length ? fragment(msg("engine.food.undated", { pl: { docType: "PL" }, items: undatedNamed, art: { text: art15 } })) : undefined;
      const wrong = [lapsed, missing].filter((x): x is Bi => !!x);
      // (the law sets no floor of days left on arrival, so Sila sets none: only expired goods fail; the owner, 31
      // December, audit 228 KRG-06)
      checks.push({ key: "shelf-life", label: checkLabel("shelf-life"), state: wrong.length ? "fail" : "pass",
        detail: wrong.length ? fragment(msg("check.validity.pass", { certs: { list: wrong.map((x) => ({ text: x })), join: "stop" } }))
          : renderBi(msg("engine.runChecks.11", { desc: { goods: soonest }, expires: { date: soonest.expires! } })),
        docs: [pl.id] });
    }
  }
  // 5h. KUCAS goods on an inspection report: from a body PAI approves, covering the consignment's models and quantity,
  //     on a technical evaluation still valid when the goods arrive (2 years from testing, 3 for a CB report) or a GCC
  //     conformity certificate, and inspected before the goods shipped (KUCAS guidelines §1–4). Without a report the
  //     goods take PAI's own inspection at the port: nothing to check here
  {
    const r = docOf(st, s, "KTIR");
    if (r) {
      const kucas = goodsLines(st, s).filter((l) => (lineOf(l.hs)?.agencies ?? []).some((a) => [5, 51, 52].includes(a)) || lineOf(l.hs)?.decree !== undefined);
      const qty = kucas.reduce((n, l) => n + l.qty, 0), models = kucas.map((l) => l.model).filter((x): x is string => !!x);
      const notCovered = r.covers?.models?.length ? models.filter((m) => !r.covers!.models!.includes(m)) : [];
      const tested = r.ter?.tested, years = r.ter?.cb ? 3 : 2;
      const valid = !!tested && validYearsFrom(tested, years, s.eta ?? clock());
      const bad: Bi[] = [
        ...(approvedBody(r.body) ? [] : !r.body?.trim() ? [catalogued("engine.t16")]
          : [fragment(msg("engine.inspection.body", { body: { code: r.body }, bodies: { list: APPROVED_BODIES.map((x) => ({ code: x })), join: "bare" } }))]),
        ...(notCovered.length ? [fragment(msg("engine.inspection.models", { models: { list: notCovered.map((x) => ({ code: x })), join: "bare" } }))] : []),
        ...(r.covers?.qty !== undefined && r.covers.qty < qty ? [fragment(msg("engine.inspection.qty", { covered: { code: r.covers.qty.toLocaleString("en") }, qty: { code: qty.toLocaleString("en") } }))] : []),
        ...(r.gcc ? [] : !r.ter ? [catalogued("engine.t17")]
          : !valid ? [fragment(msg("engine.runChecks.15", { number: { code: `${r.ter.number}` }, tested: { date: tested } }))] : []),
      ];
      const after = !!r.inspectedAt && !!leftOn(s, tr) && kwDay(r.inspectedAt) > kwDay(leftOn(s, tr)!);
      checks.push({ key: "inspection-report", label: checkLabel("inspection-report"), state: bad.length ? "fail" : after ? "warn" : "pass",
        detail: bad.length ? renderBi(msg("engine.inspection.bad", { name: { docType: "KTIR", short: true }, number: { code: r.number ?? "" }, bad: { list: bad.map((x) => ({ text: x })), join: "semi" } }), { st, s })
          : after ? fragment(msg("engine.runChecks.12", { number: { docType: "KTIR", short: true, number: r.number?.trim() }, inspectedAt: { date: r.inspectedAt! }, etd: { date: s.etd! } }), { s })
          : fragment(msg("engine.inspection.pass", { number: { code: r.number ?? "" }, body: { code: approvedBody(r.body) ?? "" }, with: { key: r.gcc ? "gcc" : r.ter ? "ter" : "none" }, ref: { code: r.gcc ?? r.ter?.number ?? "" } })),
        docs: [r.id] });
    }
  }
  // 5i. low-voltage appliances on the Gulf List (2): a notified body's type-examination certificate for the models, in
  //     force when the goods arrive (GSO technical regulation for low-voltage equipment, Art. 20, Annex 4)
  {
    const list2 = goodsLines(st, s).filter((l) => GMARK_LIST2.some((p) => l.hs.replace(/\D/g, "").startsWith(p)));
    const g = docOf(st, s, "GTEC");
    if (list2.length && g) {
      const models = list2.map((l) => l.model).filter((x): x is string => !!x);
      const missing = g.covers?.models?.length ? models.filter((m) => !g.covers!.models!.includes(m)) : [];
      // (a line with no model gives the certificate nothing to match: flagged, never passed unseen)
      const unnamed = !!g.covers?.models?.length && list2.some((l) => !l.model);
      const lapsed = !!g.validUntil && kwDay(g.validUntil) < kwDay(s.eta ?? clock());
      const doc = { doc: g.id, short: true as const, numbered: true as const }, said = { st, s };
      // (one that gives no expiry is never said to be in force: audit DOP-07)
      checks.push({ key: "gmark", label: catalogued("engine.t18"), state: lapsed || missing.length ? "fail" : unnamed || !g.validUntil ? "warn" : "pass",
        detail: renderBi(lapsed ? msg("check.validity.out", { doc, ran: { key: kwDay(g.validUntil!) < kwDay(clock()) ? "yes" : "no" }, until: { date: g.validUntil } })
          : missing.length ? msg("check.models.missing", { doc, models: { list: missing.map((m) => ({ code: m })), join: "bare" } })
            : unnamed ? msg("check.models.unnamed", { doc, models: { list: g.covers!.models!.map((m) => ({ code: m })), join: "bare" } })
            : g.validUntil ? msg("check.validity.one", { doc, until: { date: g.validUntil } }) : msg("check.validity.undated", { doc }), said),
        docs: [g.id] });
    }
  }
  // 5j. telecommunications equipment on a type approval for its models: the certificate covers every unit of the types it
  //     approves, for three years (CITRA Decision 153/2021, Arts. 4, 11; its validity is 5b's)
  {
    const radio = goodsLines(st, s).filter((l) => (lineOf(l.hs)?.agencies ?? []).includes(28));
    const t = docOf(st, s, "TYPE");
    if (radio.length && t?.covers?.models?.length) {
      const approved = t.covers.models;
      const missing = [...new Set(radio.map((l) => l.model).filter((m): m is string => !!m && !approved.includes(m)))];
      // (a line with no model gives the approval nothing to match: flagged, never passed unseen; manual run of 1 December)
      const unnamed = radio.some((l) => !l.model);
      checks.push({ key: "type-approval", label: checkLabel("type-approval"), state: missing.length ? "fail" : unnamed ? "warn" : "pass",
        detail: missing.length ? renderBi(msg("engine.typeApproval.missing", { name: { docType: "TYPE", short: true }, number: { code: t.number ?? "" }, models: { list: missing.map((x) => ({ code: x })), join: "bare" } }), { st, s })
          : unnamed ? renderBi(msg("check.models.unnamed", { doc: { doc: t.id, short: true, numbered: true }, models: { list: approved.map((x) => ({ code: x })), join: "bare" } }), { st, s })
          : fragment(msg("engine.typeApproval.covers", { number: { code: t.number ?? "" }, models: { list: approved.map((x) => ({ code: x })), join: "bare" } })),
        docs: [t.id] });
    }
  }
  // 5k. live animals enter only through a post with a veterinary quarantine (Decree 151/2015, Art. 5): the file's post,
  //     the importer's to change, not a document's. Shown, not held: routing the goods is customs' (the owner, 28 October)
  {
    const live = goodsLines(st, s).filter((l) => (lineOf(l.hs)?.agencies ?? []).includes(24) && onList(LIVE_ANIMALS, l.hs));
    if (live.length && !VET_POSTS.includes(s.post)) {
      checks.push({ key: "entry", label: checkLabel("entry"), state: "fail",
        detail: renderBi(msg("engine.entry.noQuarantine", { post: { post: s.post }, posts: { list: VET_POSTS.map((p) => ({ post: p })) } })), docs: [] });
    }
  }
  // 5d. an approval, permit or release only one body issues names that body as its issuer, or came from it on Sila
  //     (audit DOP-08): one naming another issuer (a test lab, a broker's office, the importer) is flagged and back with
  //     its sender for the body's own. One that names no issuer is left to the body's own release.
  {
    const permits = (Object.keys(ISSUED_ONLY_BY) as DocType[]).map((t) => docOf(st, s, t)).filter((d): d is Doc => !!d);
    const said = permits.map((d) => {
      const id = ISSUED_ONLY_BY[d.type]!, from = authority(st.orgs[d.submittedBy ?? ""]) === id, named = `${d.issuingBody?.en ?? ""}`.trim() || `${d.issuingBody?.ar ?? ""}`.trim();
      return { d, id, ok: from || (!!named && namesBody(named, id)), named, stated: from || !!named };
    }).filter((x) => x.stated);
    if (said.length) {
      const wrong = said.filter((x) => !x.ok);
      checks.push({ key: CHECK.permitIssuer, label: catalogued("engine.t19"), state: wrong.length ? "fail" : "pass",
        detail: renderBi(msg("check.validity.pass", { certs: { list: (wrong.length ? wrong : said).map((x) => {
          const doc = { docType: x.d.type }, number = { code: x.d.number ?? "" }, body = { body: x.id, full: true as const };
          return { msg: x.ok ? msg("engine.permitIssuer.by", { doc, number, body }) : msg("engine.permitIssuer.other", { doc, number, named: { text: { en: x.named, ar: x.named } }, body }) };
        }), join: "semi" } }), { st, s }),
        docs: (wrong.length ? wrong : said).map((x) => x.d.id) });
    }
  }
  // 6. the documents say what the file declares: each line's code on the invoice, the packing list and the certificate
  //    of origin, and its quantity on the invoice (the others state packages and weights; no quantity where the importer
  //    gave estimates when opening the file)
  {
    const label = catalogued("engine.t20");
    const coo = docOf(st, s, "COO");
    // (an invoice shipped in parts lists the whole order: the file declares the part its packing list lists, at the
    // invoice's prices, and the reuse check holds the parts to the invoice)
    // (and invoices in several parts compared once all of them are in)
    const ds = ([inParts(st, s) ? undefined : wholeDocOf(st, s, "INV"), wholeDocOf(st, s, "PL"), wholeDocOf(st, s, "COO")].filter(Boolean) as Doc[]).filter((d) => d.lines?.length);
    if (!inv || !s.lines.length) checks.push({ key: "declared", label, state: "pending", detail: catalogued("bank.t1"), docs: [] });
    else if (!shippedInvoice(st, s)) checks.push({ key: "declared", label, state: "pending", detail: renderBi(msg("engine.n9", { d: { docType: "PL" } })), docs: [] });
    else {
      // (a code that differs is the importer's and its broker's to weigh, never the supplier's to correct: the
      // classification is theirs, so it is flagged and nothing is sent back for it, the owner, 8 November)
      const diffs: GoodsDiff[] = ds.flatMap((d) => goodsDiffs(st, s, d, inv, coo));
      // the shipping marks, where more than one document states them: the invoice's, else the packing list's, against the
      // others' (audit DCT-01: the packing list's other marks went onto the declaration). Compared as printed, without
      // spaces and strokes
      {
        const pl = wholeDocOf(st, s, "PL"), mark = (d?: Doc) => (d?.marks ?? "").toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
        const ref = [inv, pl].find((d) => !!mark(d));
        for (const d of [pl, tr]) if (d && ref && d !== ref && mark(d) && mark(d) !== mark(ref))
          diffs.push({ doc: d.id, text: fragment(msg("engine.declared.marks", { on: { msg: msg("plan.owed.docs", { docs: { list: [{ docType: d.type }] } }) }, ref: { msg: msg("plan.owed.docs", { docs: { list: [{ docType: ref.type }] } }) }, mine: { code: d.marks!.trim() }, other: { code: ref.marks!.trim() } }), { st, s }) });
      }
      // what goes back is only what its sender puts right (a quantity, a line); the codes that differ are said too
      const errs = diffs.filter((x) => !x.code), ordered = [...errs, ...diffs.filter((x) => x.code)];
      const said = (xs: typeof diffs) => { const shown = xs.slice(0, 2), more = xs.length - shown.length; return fragment(msg("said.itemsMore", { items: { list: shown.map((x) => ({ text: x.text })), join: "semi" }, more: { code: more ? `${more}` : "" } })); };
      const sent = [...new Set(errs.flatMap((x) => [x.doc, ...(x.also ?? [])]))];
      checks.push({ key: "declared", label, state: errs.length ? "fail" : diffs.length ? "warn" : "pass",
        detail: diffs.length ? said(ordered)
          : renderBi(msg("engine.declared.agree", { docs: { list: ds.map((d) => ({ docType: d.type })) } }), { st, s }),
        docs: errs.length ? sent : diffs.length ? [...new Set(diffs.flatMap((x) => [x.doc, ...(x.also ?? [])]))] : ds.map((d) => d.id),
        // (each document sent back is told its own errors, not the codes)
        ...(errs.length && errs.length < diffs.length ? { why: Object.fromEntries(sent.map((id) => [id, said(errs.filter((x) => x.doc === id || x.also?.includes(id)))])) } : {}) });
    }
  }
  // 7. origin: the file, the invoice and the certificate of origin name the same country for each line; a duty-free
  //    origin is backed by its certificate and producer; no goods of a boycotted origin
  checks.push(originCheck(st, s, inv));
  { const c = addedCheck(st, s, inv, tr); if (c) checks.push(c); }
  // 8. the exporting country's export declaration, when the file has one, states the goods and value the invoice does
  {
    const c = exportCheck(st, s, inv);
    if (c) checks.push(c);
  }
  // 8b. the invoice is on the deal's delivery terms (rule and named place)
  checks.push(termsOfAll(s, partDocs(st, s, "INV")));
  // 8c. the invoice against the seller's proforma: the same goods at the same unit prices, in the same currency. A
  //     difference is a flag for the importer, its seller and its broker, never a hold: prices change by agreement, and
  //     the importer confirms one it agreed (the owner, 7 November: W5, an invoice at USD 0.58 a cup for the
  //     proforma's 0.85 passed every check, and the declaration would have carried it)
  //     (the proforma is the first supplier's: another supplier's invoice, under its own deal with the importer, has none
  //     to agree with; audit C2)
  {
    const others = new Set(s.suppliers ?? []);
    const c = proformaCheck(st, s, partDocs(st, s, "INV").filter((d) => !s.checklist.some((i) => i.doc === d.id && others.has(i.owner))));
    if (c) checks.push(c);
  }
  // 9. under a letter of credit, each document against the credit's terms as it arrives: the invoice within the credit's
  //    amount, in its currency, stating its number; the goods shipped by its latest shipment date (UCP 600 Art. 18, 20)
  {
    const c = creditCheck(st, s, inv, tr);
    if (c) checks.push(c);
  }
  // 9b. goods returned after repair abroad: the repairer's invoice states the value the importer's exemption records. A
  //     difference is a flag: the duty is estimated on the invoice's (repairAdded); run C28
  {
    const ex = s.dutyExempt;
    if (ex?.basis === "repaired" && ex.added !== undefined) {
      const d = docOf(st, s, "REPAIR"), cur = invoiceCurrency(st, s), dc = d?.currency?.trim().toUpperCase() || cur;
      const goodsValue = inv ? inv.total ?? (inv.lines ?? []).reduce((a, l) => a + (l.value ?? 0), 0) : undefined;
      const label = renderBi(msg("check.repair.label", { doc: { docType: "REPAIR" } }));
      if (!d?.total) checks.push({ key: "repair", label, state: "pending", detail: renderBi(msg("lead.planOf.552", { order: { docType: "REPAIR" }, agentName: { org: s.exporter } }), { st, s }), docs: [] });
      else checks.push({ key: "repair", label, docs: [d.id], ...(dc !== cur
        ? { state: "warn" as const, detail: renderBi(msg("check.repair.currency", { doc: { docType: "REPAIR" }, number: { code: d.number ?? "" }, cur: { code: dc }, inv: { code: cur } })) }
        : Math.abs(d.total - ex.added) > halfUnit(cur)
          ? { state: "warn" as const, detail: renderBi(msg("check.repair.differs", { doc: { docType: "REPAIR" }, number: { code: d.number ?? "" }, amount: { money: d.total, currency: cur }, recorded: { money: ex.added, currency: cur } })) }
          // (a repair dearer than the goods' declared value: the duty falls on the repair's, and the goods' value is
          // worth a look; audit t5-10)
          : goodsValue !== undefined && d.total > goodsValue + halfUnit(cur)
            ? { state: "warn" as const, detail: renderBi(msg("check.repair.above", { doc: { docType: "REPAIR" }, number: { code: d.number ?? "" }, amount: { money: d.total, currency: cur }, value: { money: goodsValue, currency: cur } })) }
            : { state: "pass" as const, detail: renderBi(msg("check.repair.same", { doc: { docType: "REPAIR" }, number: { code: d.number ?? "" }, amount: { money: d.total, currency: cur } })) }) });
    }
  }
  // 10. issuers verified, documents signed and unaltered
  {
    const ds = s.checklist.filter((i) => i.doc && !isAsk(i)).map((i) => st.docs[i.doc!]).filter(Boolean);
    // a sender this file needs verified: the importer's side, a company its eBL passes through (kybNeed). Any other
    // sender signs its documents in Sila and isn't asked to verify: a duty-free origin rests on the certificate of origin,
    // which the chamber that issued it vouches for, not on the producer's papers.
    const chain = s.billKind === "ebl" ? [s.exporter, s.line, s.bl?.issuer, s.agent, ...(throughBanks(s) ? [s.bank, s.sellerBank, s.bankHold?.bank] : [])] : [];
    const needsVerified = (o: string) => o === s.importer || o === s.broker || chain.includes(o);
    const unverified = ds.filter((d) => !d.addedFor && st.orgs[d.submittedBy]?.verified !== "verified" && needsVerified(d.submittedBy));
    // (a sender whose application Sila's reviewer sent back is still being verified, to everyone but itself: view.ts
    // withoutRefusals; its documents wait on it like any other's)
    // each sender Sila hasn't verified yet, with how many of the documents are its own
    const senders = [...new Set(unverified.map((d) => d.submittedBy))];
    const said = { st, s };
    const pending = renderBi(msg("check.issuers.pending", { senders: { list: senders.map((o) => ({ msg: msg("check.issuers.sender", { org: { org: o }, n: { n: unverified.filter((d) => d.submittedBy === o).length } }) })), join: "bare" } }), said);
    // added for a party that didn't send it in Sila: received outside Sila, signed by whoever added it, not by its issuer
    const added = ds.filter((d) => d.addedFor);
    const byWhom = [...new Set(added.map((d) => `${d.submittedBy}>${d.addedFor}`))].map((k) => { const [by, of] = k.split(">"); return { msg: msg("check.issuers.addedBy", { by: { org: by }, of: { org: of } }) }; });
    const outside = renderBi(msg("check.issuers.outside", { docs: { list: added.map((d) => ({ docType: d.type, short: true as const })), join: "bare" }, who: { list: byWhom, join: "semi" } }), said);
    const notes = [...(unverified.length ? [pending] : []), ...(added.length ? [outside] : [])];
    checks.push({ key: "issuer", label: checkLabel("issuer"), state: !ds.length ? "pending" : notes.length ? "warn" : "pass",
      detail: !ds.length ? catalogued("engine.t21")
        : notes.length ? b(notes.map((x) => x.en).join(". "), notes.map((x) => x.ar).join(". "))
          // (no count: the check is the file's, each viewer's list names only the documents released to it)
          : renderBi(msg("check.issuers.pass")), docs: ds.map((d) => d.id) });
  }
  return checks;
}

/** The documents against the letter of credit's terms, once the credit is in: only what its fields state is compared. */
// (and the articles and words many places share, "Mina Al Ahmadi" and "Mina Abdullah": no word of a name, audit CR12-005)
const GENERIC_PLACE = /\b(port|seaport|airport|international|intl|terminal|city|border|container|the|of|al|el|mina)\b/g;
const placeWords = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ")
  .replace(GENERIC_PLACE, " ").split(/\s+/).filter((w) => w.length > 1);
const countryNamed = (x: string) => {
  const t = x.trim().toLowerCase();
  return Object.entries(COUNTRY).find(([k, v]) => k.toLowerCase() === t || v.en.toLowerCase() === t || v.ar === x.trim())?.[0];
};
const isCountry = (x: string) => !!countryNamed(x);
/**
 * The rules that name a place of destination, which can be the buyer's own door (Incoterms 2020: CPT, CIP, DAP, DPU,
 * DDP), against CFR and CIF, which name a port. Under them, a place Sila filled when the file opened (catalog.ts
 * openingPlace) is no place the importer named: the invoice's own place is the deal's ("DDP Hawally,
 * Block 4"), unless it lies in another country (a delivery abroad, which leaves the carriage to Kuwait to the buyer).
 */
const DESTINATION_PLACE = /^(CPT|CIP|DAP|DPU|DDP)$/;
function invoiceNamesPlace(s: Pick<Shipment, "incoterm" | "post" | "termsFrom">, invoicePlace: string): boolean {
  const f = incotermOf(s.incoterm);
  if (!f.place || s.termsFrom === "invoice") return true;
  // (a file opened before 9 November holds the post's name, unmarked)
  if (!DESTINATION_PLACE.test(f.rule) || (s.termsFrom !== "opening" && f.place !== POSTS[s.post]?.name.en)) return false;
  return !invoicePlace.split(",").some((x) => { const c = countryNamed(x); return !!c && c !== "KW"; });
}
/** The country a place lies in, where its name says it: a country itself, one after a comma ("Hamburg, Germany"), or
 * one of Kuwait's posts; else not known. */
const countryOfPlace = (x: string) => countryNamed(x) ?? x.split(",").map((p) => countryNamed(p)).find(Boolean)
  ?? (Object.values(POSTS).some((p) => { const w = placeWords(p.name.en), v = placeWords(x); return w.length > 0 && v.length > 0 && v.every((y) => w.includes(y)); }) ? "KW" : undefined);
/**
 * Two ways of naming the same place: "Jebel Ali" and "Jebel Ali Port", "Shuwaikh" and "Shuwaikh Port". A country
 * stands for any place in it ("FCA Germany" for "FCA Hamburg"), and for none outside it: "CFR China" is no place
 * for Shuwaikh (audit CR12-005); where the other place's country isn't known, it may be in it.
 */
export function samePlace(a: string, b: string) {
  if (isCountry(a) || isCountry(b)) {
    const [c, other] = isCountry(a) ? [countryNamed(a)!, b] : [countryNamed(b)!, a];
    const in_ = countryOfPlace(other);
    return !in_ || in_ === c;
  }
  // (a Kuwaiti post by its Arabic name is the post: "CFR ميناء الشعيبة" names Shuaiba Port, readiness audit ws5-36)
  const x = placeWords(postNamesIn(a)), y = placeWords(postNamesIn(b));
  return !x.length || !y.length || x.some((w) => y.includes(w));
}
/** A place's words with each Kuwaiti post its Arabic names, in English as well. */
const postNamesIn = (x: string) => Object.values(POSTS).reduce((t, p) => (x.includes(p.name.ar) ? `${t} ${p.name.en}` : t), x);

/**
 * The invoice against the seller's proforma: each line's unit price against one proforma line, matched by its tariff code
 * (the line in the same place first, then the first left with the code or its six digits; or, no code matching, by its
 * place when both list as many lines), in the same currency and unit; where no line can be matched, the totals. A lower
 * quantity alone is a part shipment, not a difference. None where there is no proforma with prices.
 */
export function proformaCheck(st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, invs: Doc[]): Check | undefined {
  const pf = docOf(st, s, "PROFORMA");
  if (!pf || !invs.length || (!pf.lines?.some((l) => l.unitPrice > 0) && !pf.total)) return undefined;
  const label = catalogued("engine.t22");
  // (both prices written alike, each with its currency: "USD 1.25 on the invoice, USD 1.10 on the proforma")
  const price = (n: number, c: string) => fmtPrice(n, c, "en");
  const cur = (pf.currency ?? "").trim().toUpperCase();
  // (each difference as words, and as the fact the importer's agreement to it binds to: the prices, never the invoice's
  // version, so a corrected invoice at the same prices keeps it; manual run E1 again)
  const said: Bi[] = [], keys: string[] = [];
  for (const inv of invs) {
    const ic = (inv.currency ?? cur).trim().toUpperCase();
    if (cur && ic && cur !== ic) { said.push(fragment(msg("engine.proformaCheck.1", { ic: { code: `${ic}` }, cur: { code: `${cur}` } }))); keys.push(`currency ${ic} ${cur}`); continue; }
    const pl = (pf.lines ?? []).filter((l) => l.unitPrice > 0), il = (inv.lines ?? []).filter((l) => l.unitPrice > 0);
    // each proforma line answers one invoice line: the one in the same place with the same code, else the first left with
    // the same code, then with the same six digits (two models under one code keep their own prices)
    const used = new Set<Line>(), free = (x: Line) => !used.has(x);
    const same = (x: Line, l: Line, n?: number) => !!x.hs && !!l.hs && (n ? x.hs.slice(0, n) === l.hs.slice(0, n) : x.hs === l.hs);
    const byCode = (l: Line, i: number) => (pl[i] && free(pl[i]) && same(pl[i], l) ? pl[i] : undefined) ?? pl.find((x) => free(x) && same(x, l)) ?? pl.find((x) => free(x) && same(x, l, 6));
    let matched = 0;
    il.forEach((l, i) => {
      // (no code to match by: the proforma line for the same goods, by their description)
      const byGoods = () => { const left = pl.filter(free), j = left.length ? linesAnswering([l], left)[0] : undefined; return j !== undefined && goodsWords(l.desc).size ? left[j] : undefined; };
      const p = byCode(l, i) ?? (pl.length === il.length && free(pl[i]) ? pl[i] : undefined) ?? byGoods();
      // (goods the proforma doesn't list are a difference as a price is: what was agreed is what is invoiced, audit
      // CR12-006)
      if (!p && pl.length) {
        said.push(fragment(msg("engine.price.notListed", { many: { key: il.length > 1 ? "yes" : "no" }, line: { code: `${i + 1}` }, goods: { goods: l }, ic: { code: ic }, price: { code: price(l.unitPrice, ic) }, inv: { docType: "INV", short: true } }), { s }));
        keys.push(`unlisted ${l.hs ?? ""} ${l.desc.en} ${ic} ${l.unitPrice}`);
        return;
      }
      if (!p || (p.unit && l.unit && p.unit.toLowerCase() !== l.unit.toLowerCase())) return;
      used.add(p); matched++;
      if (Math.abs(p.unitPrice - l.unitPrice) > 0.00005) {
        said.push(fragment(msg("engine.price.differs", { many: { key: il.length > 1 ? "yes" : "no" }, line: { code: `${i + 1}` }, ic: { code: ic }, price: { code: price(l.unitPrice, ic) }, inv: { docType: "INV", short: true }, other: { code: price(p.unitPrice, ic) } }), { s }));
        keys.push(`price ${l.hs ?? ""} ${ic} ${l.unitPrice} ${p.unitPrice}`);
      }
    });
    // (nothing to match line by line: the totals, the one figure both give)
    if (!matched && pf.total && inv.total && Math.abs(pf.total - inv.total) > Math.max(0.01, pf.total * 0.0001)) {
      said.push(fragment(msg("engine.proformaCheck.2", { invoice: { money: inv.total, currency: ic }, proforma: { money: pf.total, currency: cur || ic } })));
      keys.push(`total ${ic} ${inv.total} ${pf.total}`);
    }
  }
  const ids = invs.map((d) => d.id);
  // (an agreement recorded before 17 November names the invoices it was given on)
  const pa = s.priceAgreed;
  const agreed = pa && (pa.prices ? keys.every((k) => pa.prices!.includes(k)) : ids.every((id) => pa.invoices.includes(id))) ? pa : undefined;
  if (said.length && !agreed) return { key: "proforma", label, state: "warn", docs: ids, about: keys,
    detail: renderBi(msg("check.validity.pass", { certs: { list: said.map((x) => ({ text: x })), join: "semi" } })) };
  if (said.length) return { key: "proforma", label, state: "pass", docs: ids,
    detail: renderBi(msg("engine.proforma.agreed", { items: { list: said.map((x) => ({ text: x })), join: "semi" }, at: { date: agreed!.at } })) };
  return { key: "proforma", label, state: "pass", docs: ids, detail: renderBi(msg("engine.proforma.same", { number: { code: pf.number ?? "" } })) };
}

/**
 * The supplier's invoice is on the deal's delivery terms: the same Incoterms rule, and the same named place where the
 * importer named one (which decides who pays the transport and the insurance, and so the value customs charges duty on).
 */
/** The delivery terms on every invoice of the file: the first that differs is the check's; each is the same deal. */
function termsOfAll(s: Shipment, invs: Doc[]): Check {
  if (invs.length < 2) return termsCheck(s, invs[0]);
  const each = invs.map((d) => ({ d, c: termsCheck(s, d) }));
  const worst = each.find((x) => x.c.state === "fail") ?? each.find((x) => x.c.state === "warn");
  if (!worst) return { ...each[0].c, docs: invs.map((d) => d.id), detail: fragment(msg("engine.termsOfAll.1", { incoterm: { text: termsWords(s) }, length: { n: invs.length } })) };
  // (the invoice that differs named in the sentence's own subject: termsCheck's `number`)
  return termsCheck(s, worst.d, worst.d.number);
}

function termsCheck(s: Shipment, inv?: Doc, number?: string): Check {
  // (`number`: one of several invoices, named by its number in its own sentence, "Invoice JSF-INV-26-0814 doesn't state
  // its delivery terms", never "Invoice …: the invoice doesn't state…"; audit of 15 November)
  const which = { named: { key: number ? "yes" : "no" }, number: { code: number ?? "" } };
  const label = catalogued("engine.t23");
  if (!inv) return { key: "terms", label, state: "pending", detail: catalogued("bank.t1"), docs: [] };
  const f = incotermOf(s.incoterm), i = incotermOf(inv.incoterm);
  if (!i.rule) return { key: "terms", label, state: "warn", docs: [inv.id],
    detail: renderBi(msg("engine.termsCheck.1", { ...which, incoterm: { text: termsWords(s) } })) };
  if (f.rule && i.rule !== f.rule) return { key: "terms", label, state: "fail", docs: [inv.id],
    detail: renderBi(msg("engine.incoterm.opened", { ...which, said: { text: termsWords({ incoterm: inv.incoterm?.trim() ?? "" }) }, file: { text: termsWords(s) } })) };
  if (f.place && i.place && !invoiceNamesPlace(s, i.place) && !samePlace(f.place, i.place)) return { key: "terms", label, state: "fail", docs: [inv.id],
    detail: renderBi(msg("engine.incoterm.names", { ...which, said: { text: termsWords({ incoterm: inv.incoterm?.trim() ?? "" }) }, file: { text: termsWords(s) } })) };
  // (every Incoterms 2020 rule is named with its place, "FOB Ningbo": a rule alone is a flag, never a hold, and the
  // declaration sheet states the file's place under it; audit 228 KDL-12)
  if (!i.place) return { key: "terms", label, state: "warn", docs: [inv.id],
    detail: renderBi(msg("engine.incoterm.noPlace", { ...which, rule: { code: i.rule }, file: { text: termsWords(s) }, has: { key: f.place && f.rule === i.rule ? "yes" : "no" } })) };
  return { key: "terms", label, state: "pass", docs: [inv.id], detail: fragment(msg("engine.originCheck.2", { where: { list: [{ text: termsWords(s) }] } })) };
}

/**
 * The papers issued for one consignment, each with a number of its own: the seller's invoice, packing list and weight
 * certificate, the document of carriage, the delivery order, the certificate of origin, the official health, veterinary
 * and phytosanitary certificates (written for one consignment, its lots and quantity: Codex CAC/GL 38, WOAH, ISPM 12),
 * the food release, the fumigation and inspection certificates, the insurance certificate and the export declaration.
 * The same number on another file is the same paper used twice. Papers that may cover more than one shipment are not
 * among them: licences and company papers, an open policy, a product's or an establishment's certificate (a halal
 * certificate, a conformity certificate or a permit can be either), the contract, the pro-forma, a credit (which may
 * allow partial shipments).
 */
export const ONCE: DocType[] = ["INV", "PL", "WEIGHT", ...CARRIAGE_TYPES, "DO", "COO", "HEALTH", "VET", "PHYTO", "FOOD", "FUMIGATION", "INSPECTION", "INSCERT", "EXPORTDECL"];
/**
 * Whether a paper of this kind on this file was issued for this consignment alone: the kinds above, and the halal
 * certificate on a file of meat, where it is the halal slaughter certificate, giving the quantities of the consignment
 * it was issued for (PAFN Resolution 6/2023 Art. 23(3)-(4)). A halal certificate for food made with ingredients of
 * animal origin (Art. 26) may be a product's, covering many shipments (audit DOP-04).
 */
export const issuedOnce = (s: Pick<Shipment, "lines">, t: DocType) => ONCE.includes(t) || (t === "HALAL" && s.lines.some((l) => onList(MEAT_HS, l.hs)));
/** Every kind a paper issued for one consignment may be (issuedOnce): the server loads the other files carrying its number. */
export const ONCE_KINDS: DocType[] = [...ONCE, "HALAL"];
const sameKind = (x: DocType, y: DocType) => x === y || (CARRIAGE_TYPES.includes(x) && CARRIAGE_TYPES.includes(y));
/** A paper's number as the checks compare it, however it was typed (paper-number.ts). */
const refOf = (x?: string) => paperNumber(x);
/** When a paper first came to its file: the time its first version with the same number was sent (a corrected copy
 * keeps the paper's place). */
const firstSent = (st: Pick<State, "docs">, d: Doc): string => {
  let at = d.at, cur = d;
  for (let k = 0; cur.supersedes && k < 100; k++) {
    const prev = st.docs[cur.supersedes];
    if (!prev || refOf(prev.number) !== refOf(d.number)) break;
    if (prev.at < at) at = prev.at;
    cur = prev;
  }
  return at;
};
/**
 * Whether another file's copy of a paper came before this file's: by when each was sent, whichever file was opened first
 * (audit DAT-01: a paper sent on a newer file and then again on an older one is the older file's duplicate). Sent at the
 * same moment, the file opened first keeps it. The server takes a lock on the paper's number and sends again after it,
 * so of two files sent it at once, the second waits, sees the first and is the later (core/slice.ts relatedNumbers).
 */
const cameFirst = (st: Pick<State, "docs">, o: Shipment, theirs: Doc, s: Shipment, mine: Doc) => {
  const a = firstSent(st, theirs), b = firstSent(st, mine);
  return a !== b ? a < b : openedBefore(o, s);
};
/**
 * Whether file `a` was opened before file `b`: by when each was opened, and of two opened in the same millisecond, by
 * their numbers, which Sila gives in order (the year, then the count, read as numbers: SF-26-10000 comes after
 * SF-26-9999). Every "which file came first" reads it, so two files are never both first or both later.
 */
export function openedBefore(a: Pick<Shipment, "id" | "createdAt">, b: Pick<Shipment, "id" | "createdAt">): boolean {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt;
  const n = (id: string) => /^[A-Z]+-(\d+)-(\d+)$/.exec(id);
  const x = n(a.id), y = n(b.id);
  if (x && y && (x[1] !== y[1] || x[2] !== y[2])) return Number(x[1]) !== Number(y[1]) ? Number(x[1]) < Number(y[1]) : Number(x[2]) < Number(y[2]);
  return a.id < b.id;
}
/**
 * Two transport documents of one number issued by the same carrier, whoever sent each: an air waybill's number names its
 * airline (its prefix, IATA Resolution 600a); a bill of lading's is the carrier's own for one vessel and voyage, a road
 * consignment note's for one truck. The supplier who sends a bill is recorded as its sender, never the carrier, so a
 * bill copied onto another importer's file from another supplier passed (audit R3-4-008).
 */
const sameCarriage = (x: Doc, xs: Shipment, y: Doc, ys: Shipment) => {
  if (!CARRIAGE_TYPES.includes(x.type) || !CARRIAGE_TYPES.includes(y.type)) return false;
  if (x.type === "AWB" && y.type === "AWB") return true;
  // (the vessel and voyage, or the truck, the document states, else its file's)
  const of = (d: Doc, s: Shipment) => ({ vessel: refOf(d.vessel ?? s.refs.vessel), voyage: refOf(d.voyage ?? s.refs.voyage), plate: refOf(d.plate ?? s.refs.plate) });
  const a = of(x, xs), c = of(y, ys);
  return (!!a.vessel && !!a.voyage && a.vessel === c.vessel && a.voyage === c.voyage) || (!!a.plate && a.plate === c.plate);
};
/**
 * Each paper on the file issued for one consignment that another live file carried first (cameFirst): the same kind and
 * number, from the same supplier, or from the same issuer where both name it (a chamber's certificate, a carrier's bill).
 * Another supplier's invoice that happens to carry the same number is no duplicate; nor is an invoice both files ship in
 * partial shipments (lotsOver holds the parts to it).
 */
export function reusedOn(st: Pick<State, "docs" | "shipments">, s: Shipment): { item: ChecklistItem; doc: Doc; other: Shipment }[] {
  const out: { item: ChecklistItem; doc: Doc; other: Shipment }[] = [];
  for (const item of s.checklist) {
    const doc = item.doc ? st.docs[item.doc] : undefined;
    if (!doc || isAsk(item) || !issuedOnce(s, item.type) || !refOf(doc.number)) continue;
    const body = refOf(doc.issuingBody?.en);
    // (while every file is checked again in turn, only the files carrying a paper of this number: papersIndexed)
    const among = indexed && indexed.st === st ? indexed.byNumber.get(refOf(doc.number)!) ?? [] : st.shipments;
    const other = among.find((o) => o.id !== s.id && !o.cancelled && o.checklist.some((i) => {
      const d = i.doc ? st.docs[i.doc] : undefined;
      if (!d || isAsk(i) || !sameKind(i.type, item.type) || !issuedOnce(o, i.type) || refOf(d.number) !== refOf(doc.number)) return false;
      if (item.type === "INV" && doc.partial && d.partial) return false;
      return (o.exporter === s.exporter || (!!body && refOf(d.issuingBody?.en) === body) || sameCarriage(doc, s, d, o)) && cameFirst(st, o, d, s, doc);
    }));
    if (other) out.push({ item, doc, other });
  }
  return out;
}
/**
 * The files loaded by each paper number they carry, in the files' order, while a run over every file checks each again
 * (a ban's reach, its lift, a withdrawal, a recheck after a release): reusedOn then reads the files carrying a paper's
 * number, not every file for every paper, so checking n files again takes time in a straight line, not n squared
 * (audit R3-5-007: 2,000 files took 100 seconds). Only around runs that change no file's documents or checklist, so the
 * numbers stay as they were indexed.
 */
let indexed: { st: Pick<State, "docs" | "shipments">; byNumber: Map<string, Shipment[]> } | undefined;
export function papersIndexed<T>(st: Pick<State, "docs" | "shipments">, f: () => T): T {
  if (indexed) return f();
  const byNumber = new Map<string, Shipment[]>();
  for (const o of st.shipments) for (const n of new Set(o.checklist.map((i) => (i.doc ? refOf(st.docs[i.doc]?.number) : undefined)).filter((x): x is string => !!x))) {
    const at = byNumber.get(n); if (at) at.push(o); else byNumber.set(n, [o]);
  }
  indexed = { st, byNumber };
  try { return f(); } finally { indexed = undefined; }
}
/** The seller's commercial papers, which it may issue as one PDF: a combined commercial invoice and packing list, with
 * the weights. */
const COMBINED: DocType[] = ["INV", "PL", "WEIGHT"];
const shaOf = (d?: Doc) => d?.file?.sha256 || undefined;
export type SamePdf = { item: ChecklistItem; doc: Doc; theirs: { item: ChecklistItem; doc: Doc }; other?: Shipment };
/**
 * Each paper on the file issued for one consignment whose uploaded PDF (the same bytes, by SHA-256) is already another
 * paper (audit DAT-04): on another live file, which had it first (cameFirst), whatever its number; or on this file as a
 * paper of another kind, sent before it (the invoice's PDF sent as the bill of lading). The seller's invoice, packing
 * list and weight certificate may be one PDF; so may an invoice both files ship in partial shipments.
 */
export function samePdfOn(st: Pick<State, "docs" | "shipments">, s: Shipment): SamePdf[] {
  const out: SamePdf[] = [];
  const mine = s.checklist.filter((i) => i.doc && !isAsk(i) && issuedOnce(s, i.type) && shaOf(st.docs[i.doc]));
  const before = (x: ChecklistItem, y: ChecklistItem) => {
    const a = firstSent(st, st.docs[x.doc!]!), b = firstSent(st, st.docs[y.doc!]!);
    return a !== b ? a < b : s.checklist.indexOf(x) < s.checklist.indexOf(y);
  };
  for (const item of mine) {
    const doc = st.docs[item.doc!]!, sha = shaOf(doc)!;
    const here = mine.find((i) => i !== item && !sameKind(i.type, item.type) && !(COMBINED.includes(i.type) && COMBINED.includes(item.type))
      && shaOf(st.docs[i.doc!]) === sha && before(i, item));
    if (here) { out.push({ item, doc, theirs: { item: here, doc: st.docs[here.doc!]! } }); continue; }
    for (const o of st.shipments) {
      if (o.id === s.id || o.cancelled) continue;
      const i = o.checklist.find((x) => {
        const d = x.doc ? st.docs[x.doc] : undefined;
        return !!d && !isAsk(x) && issuedOnce(o, x.type) && shaOf(d) === sha && !(x.type === "INV" && item.type === "INV" && d.partial && doc.partial) && cameFirst(st, o, d, s, doc);
      });
      if (i) { out.push({ item, doc, other: o, theirs: { item: i, doc: st.docs[i.doc!]! } }); break; }
    }
  }
  return out;
}
/** The parts of an invoice shipped in partial shipments that other live files of the same supplier's were sent first. */
const earlierParts = (st: Pick<State, "docs" | "shipments">, s: Shipment, inv: Doc) => st.shipments
  .filter((o) => o.id !== s.id && !o.cancelled && o.exporter === s.exporter)
  .flatMap((o) => invoicePairs(st, o).filter((p) => p.inv.partial && refOf(p.inv.number) === refOf(inv.number) && cameFirst(st, o, p.inv, s, inv)).map((p) => ({ o, lot: lotOf(p.inv, p.pl) ?? [] })));
/**
 * An invoice shipped in partial shipments, against the parts earlier live files of the same supplier's carry: each of its
 * lines whose parts, this file's with theirs, come to more than the invoice lists.
 */
export function lotsOver(st: Pick<State, "docs" | "shipments">, s: Shipment): { inv: Doc; pl?: Doc; line: Line; shipped: number; earlier: Shipment[] }[] {
  const out: { inv: Doc; pl?: Doc; line: Line; shipped: number; earlier: Shipment[] }[] = [];
  for (const { inv, pl } of invoicePairs(st, s)) {
    const mine = inv.partial && refOf(inv.number) ? lotOf(inv, pl) : undefined;
    if (!mine) continue;
    const before = earlierParts(st, s, inv);
    const qty = (lot: { of: number; line: Line }[], j: number) => lot.filter((x) => x.of === j).reduce((n, x) => n + x.line.qty, 0);
    (inv.lines ?? []).forEach((line, j) => {
      const shipped = qty(mine, j) + before.reduce((n, x) => n + qty(x.lot, j), 0);
      if (shipped > line.qty + 1e-9) out.push({ inv, pl, line, shipped, earlier: [...new Set(before.map((x) => x.o))] });
    });
  }
  return out;
}
/** A paper by the name its row has ("Sea waybill" for a waybill on the bill of lading's row), and its number. */
const paperNamed = (item: ChecklistItem, doc: Doc, first: boolean): Bi => {
  const n = item.type === "INV" ? DOC.INV.short : item.label ?? DOC[item.type].name;
  return docRef(first ? n : b(lowerFirst(n.en), n.ar), doc.number);
};
const listOf = (xs: Bi[]): Bi => listed(xs, "each");
/** Where else a paper is: the file by its number when it is the same importer's; another importer's file is not named. */
const onOther = (s: Shipment, other: Shipment, what: Bi, many: boolean): Bi => other.importer === s.importer
  ? fragment(msg("engine.onOther.1", { many: { key: many ? "yes" : "no" }, what: { text: what }, id: { code: `${other.id}` } }))
  : fragment(msg("engine.onOther.2", { many: { key: many ? "yes" : "no" }, what: { text: what } }));

function reuseCheck(st: Pick<State, "docs" | "shipments">, s: Shipment): Check {
  const label = catalogued("engine.t24");
  const mine = s.checklist.filter((i) => i.doc && !isAsk(i) && issuedOnce(s, i.type) && refOf(st.docs[i.doc]?.number)).map((i) => st.docs[i.doc!]!);
  if (!mine.length) return { key: "duplicate", label, state: "pending", detail: catalogued("bank.t1"), docs: [] };
  const found = reusedOn(st, s), over = lotsOver(st, s);
  // the same PDF as another paper, where the number didn't already say so
  const pdf = samePdfOn(st, s).filter((p) => !found.some((f) => f.doc.id === p.doc.id));
  // an invoice this file ships part of: what its parts come to so far
  const parted = invoicePairs(st, s).map((p) => p.inv).filter((d) => d.partial && refOf(d.number));
  if (!found.length && !over.length && !pdf.length) {
    const lots = parted.map((d) => { const k = new Set(earlierParts(st, s, d).map((x) => x.o.id)).size; return k
      ? renderBi(msg("engine.partial.within", { inv: { docType: "INV", short: true }, number: { code: d.number }, before: { key: k === 1 ? "one" : "more" }, k: { code: `${k}` } }), { s })
      : renderBi(msg("engine.reuseCheck.1", { number: { code: `${d.number}` } })); });
    const rest = mine.filter((d) => !parted.includes(d));
    const alone = !rest.length ? [] : [rest.length === 1 ? fragment(msg("engine.reuseCheck.2", { number: { code: `${rest[0].number}` } }))
      : renderBi(msg("engine.reuse.none", { n: { n: rest.length } }))];
    const said = [...lots, ...alone];
    return { key: "duplicate", label, state: "pass", docs: mine.map((d) => d.id),
      detail: b(said.map((x, i) => (i ? lowerFirst(x.en) : x.en)).join("; "), said.map((x) => x.ar).join("؛ ")) };
  }
  // each paper's row says only its own; the check says them all, by the file they are on
  const why: Record<string, Bi> = {};
  for (const f of found) why[f.doc.id] = onOther(s, f.other, paperNamed(f.item, f.doc, true), false);
  const groups = [...new Set(found.map((f) => f.other.id))].map((id) => found.filter((f) => f.other.id === id));
  const parts = groups.map((g) => onOther(s, g[0].other, listOf(g.map((f, i) => paperNamed(f.item, f.doc, i === 0))), g.length > 1));
  for (const p of pdf) {
    const on = !p.other ? "here" : p.other.importer === s.importer ? "file" : "other";
    const x = fragment(msg("engine.samePdf", { what: { text: paperNamed(p.item, p.doc, true) }, theirs: { text: paperNamed(p.theirs.item, p.theirs.doc, false) }, on: { key: on }, id: { code: p.other?.id ?? "" } }));
    why[p.doc.id] = x;
    parts.push(x);
  }
  // a partial shipment that takes more of a line than the invoice has: back to its packing list, which lists this part
  for (const o of over) {
    const g = b(noStop(o.line.desc.en), noStop(o.line.desc.ar)), k = o.earlier.length, u = o.line.unit;
    const x = fragment(msg("engine.partial.over", { goods: { text: g }, shipped: { code: fmt(o.shipped) }, unit: { code: u }, before: { key: !k ? "none" : k === 1 ? "one" : "more" }, k: { code: `${k}` }, inv: { docType: "INV", short: true }, number: { code: o.inv.number }, qty: { code: fmt(o.line.qty) } }), { s });
    const at = (o.pl ?? o.inv).id;
    why[at] = why[at] ? fragment(msg("check.validity.pass", { certs: { list: [{ text: why[at] }, { text: x }], join: "semi" } })) : x;
    parts.push(x);
  }
  // a paper on another file is replaced, never corrected (reusedHere)
  const reused = [...new Set([...found.map((f) => f.doc.id), ...pdf.filter((p) => p.other).map((p) => p.doc.id)])];
  return { key: "duplicate", label, state: "fail", docs: [...new Set([...found.map((f) => f.doc.id), ...pdf.map((p) => p.doc.id), ...over.map((o) => (o.pl ?? o.inv).id)])], why, ...(reused.length ? { reused } : {}),
    detail: fragment(msg("check.validity.pass", { certs: { list: parts.map((x) => ({ text: x })), join: "semi" } })) };
}

/**
 * A document on another file is replaced, never corrected: a certificate, a bill of lading or an invoice is issued for
 * one shipment, so its sender sends the one issued for this shipment (the owner, 31 October: the issue is reuse).
 */
export const reusedHere = (s: Pick<Shipment, "checks">, it: Pick<ChecklistItem, "doc">) => !!it.doc && s.checks.some((c) => c.key === "duplicate" && c.state === "fail" && !!c.reused?.includes(it.doc!));
/** Under a credit, whom the invoice is made out to, where it says: the applicant, the importer (UCP 600 Art. 18(a)(ii)). */
export function madeOutTo(st: Partial<Pick<State, "orgs">>, s: Shipment, inv?: Doc): { ok: boolean; m: Bi } | undefined {
  const named = inv?.buyerName?.trim(), imp = st.orgs?.[s.importer];
  if (!named || !imp) return undefined;
  return sameCompany(imp, named) ? { ok: true, m: fragment(msg("engine.madeOutTo.1", { imp: { text: imp.name } })) }
    : { ok: false, m: fragment(msg("engine.madeOutTo.2", { named: { code: `${named}` }, imp: { text: imp.name } })) };
}
/**
 * The insurance's sum against the least Incoterms 2020 asks under CIF and CIP (A5): the contract price plus 10 % (110 %),
 * in the contract's currency, the invoice standing for the contract. `currency`: the cover is stated in another currency;
 * `short`: below the least. Undefined while the sum or the invoice's total isn't known.
 */
export function coverShort(s: Pick<Shipment, "currency">, ins: Pick<Doc, "total" | "currency">, inv: Pick<Doc, "total" | "currency"> | undefined) {
  if (ins.total === undefined || !inv?.total) return undefined;
  const contract = inv.currency?.trim().toUpperCase() || s.currency, has = ins.currency?.trim().toUpperCase() || contract;
  const min = roundTo(contract, inv.total * 110 / 100);
  return { total: ins.total, min, contract, currency: has !== contract ? has : undefined, short: has === contract && ins.total + halfUnit(contract) < min };
}
/** The file's insurance document (added beside its checklist too: the latest certificate or policy). */
export const insuranceDoc = (st: Pick<State, "docs">, s: Shipment) =>
  s.docs.map((id) => st.docs[id]).filter((d) => d?.type === "INSCERT" || d?.type === "INSPOL").sort((a, b) => b.at.localeCompare(a.at))[0];
/**
 * The insurance document against the credit, as a bank reads it (UCP 600, art. 28): in the credit's currency (f)(i); for
 * at least the cover the credit calls for, 110 % of the CIF or CIP value where it doesn't say (f)(ii); dated no later
 * than the shipment, unless it shows its cover effective by then (e); and covering the voyage from the country the goods
 * are loaded in to the country they are discharged in, as the transport document gives them (f)(iii): the places
 * themselves, and the risks covered, the bank reads. Each part said where the documents show it, `ok` or not.
 */
export function insuranceAgainst(s: Shipment, ins: Doc | undefined, inv: Doc | undefined, tr: Doc | undefined, credit: { currency: string; cover?: number }): { ok: boolean; m: Bi }[] {
  if (!ins) return [];
  const out: { ok: boolean; m: Bi }[] = [], cur = credit.currency;
  const fmt = (n: number) => fmtAmount(n, cur, "en");
  if (ins.total !== undefined && inv?.total) {
    const pct = credit.cover ?? 110, nc = ins.currency?.trim().toUpperCase() || s.currency, min = roundTo(cur, inv.total * pct / 100);
    if (nc !== cur) out.push({ ok: false, m: fragment(msg("engine.insuranceAgainst.1", { nc: { code: `${nc}` }, cur: { code: `${cur}` } })) });
    else if (ins.total + halfUnit(cur) < min) out.push({ ok: false, m: fragment(msg("engine.insuranceAgainst.2", { total: { money: ins.total, currency: nc }, pct: { n: pct }, min: { money: min, currency: cur } })) });
    else out.push({ ok: true, m: fragment(msg("engine.insuranceAgainst.3", { nc: { code: `${nc}` }, total: { code: `${fmt(ins.total)}` } })) });
  }
  if (tr?.date && ins.date && kwDay(ins.date) > kwDay(shippedOn(tr))) {
    if (ins.effective && kwDay(ins.effective) <= kwDay(shippedOn(tr))) out.push({ ok: true, m: fragment(msg("engine.insuranceAgainst.4", { effective: { date: ins.effective } })) });
    else out.push({ ok: false, m: fragment(msg("engine.insuranceAgainst.5", { date: { date: ins.date }, shipped: { date: shippedOn(tr) } })) });
  }
  // (the countries of the places, by their UN/LOCODE codes: the voyage from where the goods are loaded to where they are discharged)
  for (const k of ["polCode", "podCode"] as const) {
    const a = ins[k]?.slice(0, 2), t = tr?.[k]?.slice(0, 2);
    if (!a || !t || a === t) continue;
    out.push({ ok: false, m: k === "polCode"
      ? fragment(msg("engine.insuranceAgainst.6", { landIn: { msg: landInMsg(a) }, t: { msg: landInMsg(t) } }))
      : fragment(msg("engine.insuranceAgainst.7", { landIn: { msg: landInMsg(a) }, t: { msg: landInMsg(t) } })) });
  }
  return out;
}

function creditCheck(st: Pick<State, "docs" | "orgs" | "shipments">, s: Shipment, inv?: Doc, tr?: Doc): Check | undefined {
  if (s.payment !== "lc") return undefined;
  const lc = creditDoc(st, s);
  // Sila's own comparison, for the supplier and the importer: the bank examines the presentation and decides
  const label = catalogued("engine.t25");
  if (!lc) return undefined;
  // (the credit among its documents: whoever doesn't see the credit doesn't see the check)
  if (!inv && !tr) return { key: "credit", label, state: "pending", detail: catalogued("engine.t26"), docs: [lc.id] };
  const cur = lc.currency?.trim().toUpperCase() || s.currency;
  const bad: { m: Bi; doc: string }[] = [], good: Bi[] = [];
  if (inv) {
    const ic = inv.currency?.trim().toUpperCase() || s.currency;
    if (ic !== cur) bad.push({ m: fragment(msg("engine.creditCheck.1", { ic: { code: `${ic}` }, cur: { code: `${cur}` } })), doc: inv.id });
    // within the credit's amount and its tolerance either way ("about": 10 %, UCP 600 art. 30 (a)). What the importer's
    // other files drew on it through Sila is said, never taken off: a credit may be drawn outside Sila too, and a
    // presentation refused draws nothing, so its bank keeps the balance (the owner, audit 228 KTF-09)
    else if (lc.total !== undefined) {
      const others = drawnElsewhere(st, s).filter((x) => x.amount > 0), drawn = others.reduce((n, x) => n + x.amount, 0);
      const left = lc.total * (1 + (lc.tolerance ?? 0) / 100), on = listIn(others.map((x) => x.file), "en", { and: false });
      if ((inv.total ?? 0) > left + halfUnit(cur)) bad.push({ m: fragment(msg("engine.credit.over", { ic: { code: `${ic}` }, total: { code: fmt(inv.total ?? 0) }, cur: { code: `${cur}` }, credit: { code: fmt(lc.total) }, tol: { code: lc.tolerance ? `${lc.tolerance}` : "" } })), doc: inv.id });
      // (an invoice over the credit's amount within its tolerance is within the amount and the tolerance: said so; run C14)
      else { const more = (inv.total ?? 0) > lc.total + halfUnit(cur);
        good.push(fragment(msg("engine.creditCheck.3", { cur: { code: `${cur}` }, total: { code: fmt(more ? left : lc.total) }, credit: { code: fmt(lc.total) }, tol: { code: `${lc.tolerance ?? 0}` }, more: { key: more ? "yes" : "no" } }))); }
      if (others.length) good.push(fragment(msg("engine.creditCheck.2", { cur: { code: `${cur}` }, drawn: { code: fmt(drawn) }, on: { code: on } })));
    }
    const norm = (x?: string) => (x ?? "").replace(/[\s\-/]/g, "").toUpperCase();
    // a document need not state the credit's number unless the credit asks it to; one that states another credit's
    // conflicts with the credit (UCP 600, art. 14 (d))
    if (!inv.creditRef?.trim()) { /* not stated: not a discrepancy */ }
    else if (norm(inv.creditRef) !== norm(lc.number)) bad.push({ m: fragment(msg("engine.creditCheck.4", { creditRef: { code: `${inv.creditRef}` }, number: { code: `${lc.number}` } })), doc: inv.id });
    else good.push(fragment(msg("engine.creditCheck.5", { number: { code: `${lc.number}` } })));
  }
  const buyer = madeOutTo(st, s, inv);
  if (buyer) { if (buyer.ok) good.push(buyer.m); else bad.push({ m: buyer.m, doc: inv!.id }); }
  const ins = insuranceDoc(st, s);
  for (const x of insuranceAgainst(s, ins, inv, tr, { currency: cur, cover: lc.cover })) if (x.ok) good.push(x.m); else bad.push({ m: x.m, doc: ins!.id });
  if (tr && lc.latestShipment) {
    const on = { shipped: { date: shippedOn(tr), year: false as const }, latest: { date: lc.latestShipment, year: false as const } };
    if (kwDay(shippedOn(tr)) > kwDay(lc.latestShipment)) bad.push({ m: fragment(msg("engine.credit.late", { type: { docType: tr.type, short: true }, ...on }), { st, s }), doc: tr.id });
    else good.push(fragment(msg("engine.credit.shipped", on)));
  }
  if (bad.length) return { key: "credit", label, state: "fail", detail: renderBi(msg("check.validity.pass", { certs: { list: bad.map((x) => ({ text: x.m })), join: "semi" } })), docs: [...new Set([...bad.map((x) => x.doc), lc.id])] };
  return { key: "credit", label, state: !inv || !tr ? "pending" : "pass", detail: renderBi(msg("engine.credit.good", { items: { list: good.map((x) => ({ text: x })), join: "bare" }, waiting: { key: !inv ? "invoice" : !tr ? "transport" : "none" } })), docs: [inv?.id, tr?.id, lc.id].filter((x): x is string => !!x) };
}

// ------------------------------------------------------------------ origin and the export declaration

/** A country by name, in both languages (its code when Sila doesn't name it). */
export const land = (cc: string): Bi => COUNTRY[cc] ?? b(cc, cc);
/** Where the goods leave from: the place, or the country they leave until the place is known. */
/**
 * Where the goods leave from: the place as UN/LOCODE names it, else the country. UNECE writes its places in Latin
 * letters only, and Sila coins no Arabic name for one: in Arabic a place so written carries its country in Arabic
 * ("Ningbo، الصين"), so the reader knows where it is (run C1, N20).
 */
export const leavesFrom = (s: Shipment): Bi => {
  const country = land(s.origin.from ?? s.origin.country), at = s.origin.place && placeInArabic(s.origin.place, s.origin.locode);
  if (!at) return country;
  // (its Arabic name with the country, unless it already says it: "نينغبو-تشوشان، الصين"; one from the place list,
  // "دبي", takes it: run C5)
  return at.ar.includes(country.ar) ? at : { en: at.en, ar: `${at.ar}، ${country.ar}` };
};
/** Where the goods leave from, said under the supplier's name: as the goods' place where the company is elsewhere ("Ships
 * from Brazil" under a free-zone company in Dubai, never "Brazil" read as where the company is; FL-06), the place alone
 * where it is the company's own country. */
export const shipsFromUnder = (s: Shipment, o?: { country?: string }): Bi =>
  o?.country && o.country !== (s.origin.from ?? s.origin.country) ? renderBi(msg("engine.shipsFrom", { place: { text: leavesFrom(s) } })) : leavesFrom(s);
/** A country inside a sentence: "the United Arab Emirates", "Spain". */
export const landInMsg = (cc: string) => msg("word.landIn", { land: { country: cc }, the: { key: ["AE", "GB", "US"].includes(cc) ? "yes" : "no" } });
export const landIn = (cc: string): Bi => fragment(landInMsg(cc));
/** The full bans (regulation/requirements.ts, `full`): the boycott law, the UN's goods bans. */
const FULL_BANS = REQUIREMENTS.filter((r) => r.kind === "prohibition" && r.full);
/**
 * The full ban goods meet, if one does: on their lines (each with its own origin where it has one, else the file's),
 * where they are made, where they are shipped from, and who they are bought from. A ban on codes waits for the lines;
 * one on where the goods come from or who sells them doesn't (audit LW-01, LW-02).
 */
export function fullBanAt(lines: { hs: string; origin?: string }[], facts: FileFacts): Requirement | undefined {
  const kw = lines.map((l) => kwFrom(lineOf(l.hs), l.origin || facts.origin)).filter((l): l is KwLine => !!l);
  return FULL_BANS.find((r) => fileMeets(r.when, kw.length ? kw : undefined, facts) === true);
}
/** The law barring goods of this origin outright (the boycott law), if it does. */
export const barredOrigin = (cc?: string) => (cc ? fullBanAt([], { origin: cc }) : undefined);
/** The countries a file's suppliers are registered in, as the full bans read them. */
export const partyCountries = (st: Pick<State, "orgs">, orgs: (string | undefined)[]) =>
  [...new Set(orgs.map((o) => (o ? st.orgs[o]?.country : undefined)).filter((c): c is string => !!c))];
/** A port a document prints, as its country: by the UN/LOCODE its sender picked or printed (in brackets, or alone). */
const portCountry = (code?: string, said?: string): string | undefined => {
  const c = code && isLocode(code) ? code : /\(([A-Z]{2}[A-Z2-9]{3})\)/.exec(said ?? "")?.[1] ?? (isLocode(said?.trim().toUpperCase()) ? said!.trim().toUpperCase() : undefined);
  return c?.slice(0, 2);
};
/**
 * The countries a file's transport documents say its goods were loaded or transhipped in, whatever the file was opened
 * with: what the bans on where goods are shipped from read (the boycott law: goods shipped from Israel, Law 21/1964;
 * audit KRG-09, where a bill loaded at Haifa passed on a file opened from Shanghai).
 */
export const shippedVia = (st: Pick<State, "docs">, s: Shipment): string[] =>
  [...new Set(CARRIAGE_TYPES.map((t) => docOf(st, s, t)).filter((d): d is Doc => !!d)
    .flatMap((d) => [portCountry(d.polCode, d.pol?.en), portCountry(undefined, d.transhipAt)]).filter((c): c is string => !!c))];
/** What the full bans read on a file: its facts, where its transport documents say the goods were loaded, and the
 * countries its suppliers, and the producer its certificate of origin names, are registered in (the goods and the deal
 * only: vessels, lines and forwarders are customs' to screen; audit 228 KRC-03). */
export const banFacts = (st: Pick<State, "orgs"> & Partial<Pick<State, "docs">>, s: Shipment): FileFacts =>
  ({ ...factsOf(s), ...(st.docs ? { via: shippedVia({ docs: st.docs }, s) } : {}),
    parties: partyCountries(st, [s.exporter, ...(s.suppliers ?? []), st.docs ? docOf({ docs: st.docs }, s, "COO")?.producer : undefined]) });
/** The words a full ban is refused with: what the law bars, and where. */
export const fullBanWords = (r: Requirement) => msg("engine.originCheck.1", { what: { text: r.what }, cite: { text: citeText(r.cite) } });
/** A list of names in one sentence: the shared list builder (i18n.ts listBi). */
export const joinBi = (xs: Bi[]): Bi => listBi(xs);

/**
 * One thing a duty-free origin needs, and where the file stands on it: `ok` shown, `missing` not on the file, `open` not
 * shown either way (worth a check), `fails` the file shows it isn't so. Each with the provision it rests on.
 */
export type OriginProof = { key: string; need: Bi; state: "ok" | "missing" | "open" | "fails"; detail?: Bi; cite: Cite[] };

/**
 * A duty-free origin, as the rule reads: goods of a GCC state enter free as national products (GCC Unified Economic
 * Agreement, Art. 1–3: produced in the State, a certificate of origin authenticated by its competent government agency;
 * Common Customs Law, Art. 25: origin proved by the rules of the agreements in force), and goods of an Arab state under
 * GAFTA's rules of origin with its own certificate. Each requirement is a proof the file shows, lacks, or contradicts;
 * goods that come out of a free zone count as foreign goods (Common Customs Law, Art. 85 and 88). The duty at stake is
 * what each line would carry at the tariff's rate if the claim failed. Customs decides the claim on the declaration.
 */
/**
 * Why a foreign supplier must verify its company, when something requires it: it ships under an electronic bill of
 * lading (title passes only between verified companies). Nothing else does: a duty-free origin rests on the certificate
 * of origin, which its issuing chamber vouches for and customs checks with it; under a letter of credit the banks deal
 * in documents and know their own customers. Sila then asks nothing of it, and screens its name each day.
 */
export function kybNeed(st: Pick<State, "shipments" | "docs" | "orgs">, org: string): "ebl" | undefined {
  const files = st.shipments.filter((s) => s.exporter === org && !s.cancelled);
  if (files.some((s) => s.billKind === "ebl")) return "ebl";
}
/**
 * Whether a foreign supplier is shown "Verify your company": needed where a file requires it (kybNeed), or once it gave
 * something or was refused; otherwise offered, never asked: it may verify of its own accord, and its buyers then see its
 * documents as from a verified company. Nothing for a company that isn't verified this way, or already is.
 */
export function verifyAsk(st: Pick<State, "shipments" | "docs" | "orgs">, o: Org): "needed" | "offered" | undefined {
  if (!o.kyb || kybStatus(o) === "verified") return undefined;
  return kybNeed(st, o.id) || o.kyb.given || o.kyb.refused ? "needed" : "offered";
}

/**
 * The file's certificate of origin in a group's form: of a file with goods of a GCC State and of an Arab State, each
 * group's goods are claimed on their own agreement's certificate (GCC Common Customs Law Art. 25; the GCC Unified
 * Economic Agreement Art. 3(2); GAFTA's rules of origin), so each group reads its own; a certificate in neither form
 * stands for both, for the origin check to say it isn't theirs. Without a group, the file's certificate.
 */
export function cooIn(st: Pick<State, "docs">, s: Shipment, group?: "gcc" | "arab"): Doc | undefined {
  const first = docOf(st, s, "COO");
  if (!group || first?.form === group) return first;
  const own = s.checklist.filter((i) => i.type === "COO" && i.doc && !i.question && !isAsk(i)).map((i) => st.docs[i.doc!])
    .filter((d): d is Doc => d?.form === group).sort((a, c) => c.at.localeCompare(a.at))[0];
  return own ?? (first && first.form !== "gcc" && first.form !== "arab" ? first : undefined);
}

/** Every duty-free origin claim the file makes: the file's own, then the other group's where it has goods of both. */
export function originClaims(st: Pick<State, "docs" | "orgs">, s: Shipment) {
  const first = originClaim(st, s);
  if (!first) return [];
  const other = originClaim(st, s, first.group === "gcc" ? "arab" : "gcc");
  return other ? [first, other] : [first];
}

export function originClaim(st: Pick<State, "docs" | "orgs">, s: Shipment, want?: "gcc" | "arab") {
  // (of an invoice shipped in parts, the part this file carries)
  const inv = docOf(st, s, "INV"), coo = cooIn(st, s, want), shippedLines = inv?.lines ? shippedInvoice(st, s)?.lines ?? [] : undefined;
  const free = (shippedLines ?? linesOf(s)).filter((l) => originGroup(l.origin) !== "other");
  if (!free.length) return undefined;
  // the claim the certificate makes (a GCC certificate for GCC goods), else the shipment's own origin's: goods of the
  // other group in a mixed consignment need their own certificate
  const asked = want ?? (coo?.form === "gcc" || coo?.form === "arab" ? coo.form : originGroup(s.origin.country));
  const mine = free.filter((l) => originGroup(l.origin) === asked);
  if (want && !mine.length) return undefined;
  const lines = mine.length ? mine : free.filter((l) => originGroup(l.origin) === originGroup(free[0].origin));
  const country = lines[0].origin, group = originGroup(country) as "gcc" | "arab";
  const cur = { currency: inv?.lines ? invoiceCurrency(st, s) : s.currency };
  // each line's duty if the claim failed: its value at the rate the file would pay (none under its exemption or on duty
  // paid at the first point of entry), the duty
  const rateOf = stakeRate(st, s);
  // (on the customs value, as the declaration sheet charges it: the freight and insurance the price leaves out added
  // once their documents are in, value.ts valueUplift; run C2, 14 December: the stake was the invoice's alone)
  const cv = customsValue(st, s), uplift = cv.complete && cv.rated ? valueUplift(cv) : 1;
  const goods = lines.map((l) => { const rate = rateOf({ ...l, origin: "" }), c = l.currency ?? cur.currency, kwd = toKwd(l.value, c) * uplift; return { l, rate, kwd: roundTo(HOME.currency.code, kwd * rate / 100), value: roundTo(HOME.currency.code, toKwd(l.value, c)) }; });
  // (to the fils, as every duty figure is said: rounded to the dinar it printed as exact, "KWD 744.000"; audit 228 KDL-10)
  const stake = roundTo(HOME.currency.code, goods.reduce((a, g) => a + g.kwd, 0));
  const producer = coo?.producer ? st.orgs[coo.producer] : undefined;
  const exp = st.orgs[s.exporter];
  const zone = producer?.freeZone ?? (exp?.id === producer?.id || !producer ? exp?.freeZone : undefined);
  const uea = (...a: string[]) => cite("gcc-uea-1981", ...a), ccl = (...a: string[]) => cite("gcc-ccl", ...a), roo = cite("gafta-roo");
  // (the 1981 rule on national products, which the 2001 Agreement keeps applying, Art. 32(3): audit FA-10)
  const rule: Cite[] = group === "gcc" ? [...cite("gcc-ea-2001", "32"), ...uea("1", "2", "3"), ...ccl("25")] : [...roo, ...ccl("25")];
  const at = landIn(country);
  const proofs: OriginProof[] = [];
  // the certificate, in the agreement's form
  // (a national invoice stands for the GCC certificate: Customs Instruction 58/2015, nationalInvoice)
  const national = !coo && group === "gcc" && !!s.gccInvoice;
  proofs.push({ key: "form", cite: group === "gcc" ? [...uea("3.2"), ...ccl("25"), ...(national ? cite("kgac-instr-58-2015") : [])] : [...roo, ...ccl("25")],
    need: group === "gcc" ? renderBi(msg("engine.originNeed.gcc", { coo: { docType: "COO", a: true } }))
      : renderBi(msg("engine.originNeed.arab", { coo: { docType: "COO", a: true } })),
    ...(national ? { state: "ok" as const, detail: renderBi(msg("origin.nationalInvoice", { inv: { docType: "INV" }, at: { text: at } })) }
      : !coo ? { state: "missing" as const }
      : coo.form !== group ? { state: "fails" as const, detail: renderBi(msg("engine.cooForm", { number: { code: coo.number ?? "" }, form: { key: coo.form ?? "general" }, coo: { docType: "COO" } })) }
        // a GCC certificate a chamber of commerce issued: the agreement asks the State's government agency (UEA Art. 3.2;
        // the sheet says so, guide.ts cooIssuer, D458), so it stays to be shown; customs decides whether it takes it
        // (manual run 6, M85)
        : group === "gcc" && coo.issuingBody && CHAMBER_NAME.test(`${coo.issuingBody.en} ${coo.issuingBody.ar}`) ? { state: "open" as const,
          detail: renderBi(msg("origin.chamberIssued", { number: { code: coo.number ?? "" }, issuer: { text: coo.issuingBody } })) }
        : { state: "ok" as const, detail: fragment(msg("engine.originClaim.5", { number: { code: `${coo.number}` }, issuingBody: { text: coo.issuingBody ?? { en: "", ar: "" } }, issuingBody2: { key: coo.issuingBody ? "yes" : "no" } })) }) });
  // issued in the State the goods are of
  if (coo) proofs.push({ key: "issued", cite: group === "gcc" ? uea("3.2") : roo,
    need: renderBi(msg("engine.origin.issuedNeed", { at: { text: at } })),
    ...(!coo.issuedIn ? { state: "open" as const, detail: catalogued("engine.t27") }
      : coo.issuedIn !== country ? { state: "fails" as const, detail: renderBi(msg("engine.origin.issuedIn", { at: { text: landIn(coo.issuedIn) } })) }
        : { state: "ok" as const, detail: land(country) }) });
  // produced there: the producer it names, a plant in that State
  if (coo) proofs.push({ key: "producer", cite: group === "gcc" ? uea("3.1") : roo,
    // (its producer: a plant for goods made there, a farm for produce grown there; manual run 3, Omani tomatoes read "a plant")
    need: renderBi(msg("engine.origin.producerNeed", { at: { text: at } })),
    // a producer that isn't a company on Sila rests on the certificate naming it: the issuing chamber vouches for it
    ...(!producer && nameGiven(coo.producerName) ? { state: "ok" as const, detail: b(nameGiven(coo.producerName)!, nameGiven(coo.producerName)!) }
      : !producer ? { state: "fails" as const, detail: catalogued("engine.t28") }
      : producer.country && producer.country !== country ? { state: "fails" as const, detail: renderBi(msg("engine.origin.producerAbroad", { producer: { org: producer.id }, at: { text: landIn(producer.country) } }), { st }) }
        : { state: "ok" as const, detail: producer.short }) });
  // that the producer makes goods: the chamber that issued the certificate vouches for it, and customs checks with the
  // chamber; Sila adds only what it already knows of the producer's registration, and asks the producer for nothing
  if (coo && producer && producer.activity && (!producer.country || producer.country === country)) proofs.push({ key: "maker", cite: group === "gcc" ? uea("3.1") : roo,
    need: catalogued("engine.t29"),
    ...(producer.activity === "maker" ? { state: "ok" as const, detail: fragment(msg("engine.originClaim.1", { producer: { org: producer.id } }), { st }) }
      : { state: "fails" as const, detail: fragment(msg("engine.originClaim.2", { producer: { org: producer.id } }), { st }) }) });
  // a certificate under GAFTA's rules issued over twelve months before the goods were shipped: said, customs decides
  // (audit 228 KRC-09; which edition of the League's rules applies, and so twelve months or six, is KGAC's to say)
  const shipped = transportDoc(st, s), cooAge = coo?.date && shipped ? (Date.parse(shippedOn(shipped)) - Date.parse(coo.date)) / 86_400_000 : undefined;
  if (coo && group === "arab" && cooAge !== undefined && cooAge > 365) proofs.push({ key: "age", cite: roo,
    need: catalogued("engine.origin.ageNeed"),
    state: "open" as const, detail: renderBi(msg("engine.origin.cooOld", { issued: { date: coo.date }, shipped: { date: shippedOn(shipped!) }, bill: { docType: shipped!.type } }), { s }) });
  // not out of a free zone (said whenever the file or its parties say a free zone, with or without a certificate: goods
  // out of one are foreign and no GCC certificate is asked of them, audit KCF-03). Under GAFTA's rules a free zone
  // doesn't take an Arab origin away by itself: goods made in one have none, and goods only stored or transhipped in one
  // under customs control keep it, shown by a through bill of lading or the zone's customs certificate; customs decides
  // (audit 228 KRC-09)
  const arabZone = (said: Bi): { state: "open"; detail: Bi } => ({ state: "open", detail: renderBi(msg("engine.origin.arabZone", { said: { text: said }, bl: { docType: transportDocType(s) } }), { s }) });
  if (group === "arab" && (coo || s.origin.freeZone || zone)) proofs.push({ key: "zone", cite: roo,
    need: catalogued("engine.origin.arabZoneNeed"),
    ...(producer?.freeZone ? { state: "fails" as const, detail: renderBi(msg("engine.origin.freeZone", { who: { org: producer.id, or: msg("part.seller") }, zone: { text: producer.freeZone } }), { st }) }
      : s.origin.freeZone ? arabZone(renderBi(msg("engine.origin.fileFreeZone", { from: { text: landIn(s.origin.from ?? country) } })))
      : zone || exp?.freeZone ? arabZone(renderBi(msg("engine.origin.freeZone", { who: { org: exp!.id, or: msg("part.seller") }, zone: { text: (zone ?? exp!.freeZone)! } }), { st }))
        : { state: "ok" as const }) });
  else if (coo || s.origin.freeZone || zone) proofs.push({ key: "zone", cite: ccl("85", "88"),
    need: catalogued("engine.t30"),
    // (the file's own answer first: the goods leave from a free zone, whatever the companies' records say; OD-76, M18)
    ...(s.origin.freeZone ? { state: "fails" as const, detail: renderBi(msg("engine.origin.fileFreeZone", { from: { text: landIn(s.origin.from ?? country) } })) }
      : zone ? { state: "fails" as const, detail: renderBi(msg("engine.origin.freeZone", { who: { org: (producer?.freeZone ? producer : exp)?.id ?? "", or: msg("part.seller") }, zone: { text: zone } }), { st }) }
      : exp?.freeZone && producer ? { state: "open" as const, detail: fragment(msg("engine.originClaim.3", { exp: { org: exp.id }, freeZone: { text: exp.freeZone }, producer: { org: producer.id, owns: true } }), { st }) }
        : { state: "ok" as const }) });
  const bad = proofs.filter((p) => p.state === "fails"), unsure = proofs.filter((p) => p.state === "open" || (p.state === "missing" && p.key !== "form"));
  const said = (p: OriginProof): Bi => (p.detail ? renderBi(msg("line.docSays", { doc: { name: p.need }, said: { text: p.detail } })) : p.need);
  return { country, group, lines, goods, stake, producer, proofs, rule,
    problems: bad.map(said), cautions: unsure.map(said),
    // (the claim stands as its proofs do, and on nothing else: it waits while the proof of its form is missing, whatever
    // stands for the certificate. Until 11 December it waited on a certificate alone, beside the proofs, so a national
    // invoice that stood for it (Customs Instruction 58/2015) left the duty reading "None once the certificate of origin
    // backs the duty-free claim"; demo run 5, R5-4)
    // (goods out of a free zone fail the claim whatever else is shown: no certificate is asked of them, audit KCF-03)
    state: bad.some((p) => p.key === "zone") ? ("fail" as const) : proofs.find((p) => p.key === "form")?.state === "missing" ? ("pending" as const) : bad.length ? ("fail" as const) : unsure.length ? ("warn" as const) : ("pass" as const) };
}

/** A chamber of commerce by its name ("Qassim Chamber of Commerce", "غرفة الشرقية"): never the government agency a GCC
 * certificate of origin comes from. */
const CHAMBER_NAME = /\bchambers?\b|غرفة/i;

/**
 * The claim in a line, from its parts: the goods and where they're of, the rule, what isn't shown and why (for a list of
 * findings; the origin card shows each proof).
 */
export function originLine(c: NonNullable<ReturnType<typeof originClaim>>): Bi {
  // (the country before the goods, and the goods apart by semicolons: a description has commas of its own, "tank, 1,000
  // litres, vertical, tank, 2,000 litres" read as one; run D on Test, 10 November)
  const names = [...new Map(c.lines.map((l) => tariffNamed(l)).map((x) => [x.en, x])).values()].slice(0, 2), more = new Set(c.lines.map((l) => tariffNamed(l).en)).size - names.length;
  const what = { msg: msg("said.itemsMore", { items: { list: names.map((x) => ({ text: x, noun: true as const })), join: "semi" }, more: { code: more ? `${more}` : "" } }) };
  // (the goods of their country, then the agreement they come under: "Arab goods of Iraq under GAFTA", never "under GAFTA
  // of Iraq"; in Arabic the noun after بوصفها in the accusative, "سلعاً"; manual run 12, M146)
  const open = c.proofs.filter((p) => p.state !== "ok");
  const said = (claimed: boolean) => renderBi(msg("engine.dutyFree", { claimed: { key: claimed ? "yes" : "no" }, group: { key: c.group === "gcc" ? "gcc" : "arab" }, land: { text: { en: landIn(c.country).en, ar: land(c.country).ar } }, what }));
  const head = said(false);
  if (!open.length) return head;
  // (a claim not yet borne out is said as claimed, never as granted: "Duty-free as … Not met" read as both; manual run 3)
  const claimed = said(true);
  // (a detail can open with a company's name: it keeps its capital)
  const parts = open.map((p) => fragment(msg("engine.originLine.1", { need: { text: p.need, noun: true }, detail: { text: p.detail ?? { en: "", ar: "" } }, cite: { text: citeText(p.cite) }, detail2: { key: p.detail ? "yes" : "no" } })));
  return fragment(msg("engine.dutyFree.open", { claimed: { text: claimed }, state: { key: open.some((p) => p.state === "fails") ? "fails" : "unshown" }, parts: { list: parts.map((x) => ({ text: x })), join: "semi" } }));
}

/** What the origin check waits for: the invoice, the certificate of origin by the name the file asks it (the GCC's, the
 * Arab one), or both (the origin card on customs' page says the same, customs-card.ts). */
export function originWaitWords(s: Parameters<typeof docOn>[0], invoice: boolean, certificate: boolean): Bi {
  const c = { docType: "COO" as const };
  return invoice && certificate ? renderBi(msg("engine.originWaitWords.1", { c }), { s })
    : certificate ? renderBi(msg("engine.originWaitWords.2", { c: { list: [{ docType: "COO" }] } }), { s }) : renderBi(msg("engine.originWaitWords.2", { c: { list: [{ docType: "INV", short: true }] } }));
}

/**
 * Where the importer said its supplier's goods are made, opening the file (correctDetails changes it), when the invoice
 * puts all of them in one other country: flagged to both, never sent back, as a difference from the proforma is (the
 * owner, 7 November), since either the invoice or the file is to be put right. Goods of several origins on one invoice
 * weren't one country's to say. Without it the file took the invoice's origin and the check read "Italy on the file and
 * the invoice" of tiles the file was opened as made in Spain (manual run E1).
 */
function originOpened(s: Shipment, inv: Doc): Check | undefined {
  const said = [...new Set((inv.lines ?? []).filter((l) => (l.part ?? 1) === 1).map((l) => l.origin).filter(Boolean))];
  if (said.length !== 1 || !COUNTRY[s.origin.country] || said[0] === s.origin.country) return undefined;
  return { key: "origin", label: checkLabel("origin"), state: "warn", docs: [inv.id],
    detail: renderBi(msg("engine.originOpened", { said: { country: said[0] }, file: { country: s.origin.country } })) };
}

/**
 * A flag that sends nothing back on its own, where the importer or its broker asks for a corrected copy if the document is
 * wrong, or puts the file right if it is: a code on a document that differs from the file's (the owner, 8 November), and
 * an invoice's origin that differs from where the file was opened as made (originOpened).
 */
export const asksCorrected = (st: Pick<State, "docs">, c: Check) => c.state === "warn"
  && (c.key === CHECK.declared || (c.key === CHECK.origin && c.docs.some((id) => st.docs[id]?.type === "INV")));

/**
 * The file's lines, each with its origin: a line its invoice gives no origin keeps the one the file opened with, where
 * the importer said the goods are made (the certificate standing for the invoice's statement is checked against it;
 * audit C3).
 */
function originFile(s: Shipment, inv?: Doc): Line[] {
  const madeIn = (l: Line) => l.origin || s.opened?.find((o) => (o.part ?? 1) === (l.part ?? 1) && !!o.origin)?.origin || ((l.part ?? 1) === 1 ? s.origin.country : "");
  return (s.lines.length ? s.lines : inv?.lines ?? []).map((l) => (l.origin ? l : { ...l, origin: madeIn(l) }));
}

/** Where the sources part on a line's origin ("Germany on the file and the invoice, Austria on the certificate of origin"),
 *  with the documents that differ from the file. */
function originDiffs(file: Line[], inv: Doc, coo: Doc | undefined): { text: Bi; docs: string[] }[] {
  const diffs: { text: Bi; docs: string[] }[] = [];
  const onCoo = coo ? cooLines(coo, file) : [];
  file.forEach((l, i) => {
    const said = [{ on: catalogued("engine.t31"), cc: l.origin }, { on: catalogued("engine.t8"), cc: inv.lines?.[i]?.origin, doc: inv.id }, ...(coo ? [{ on: fragment(msg("plan.owed.docs", { docs: { list: [{ docType: "COO" }] } })), cc: onCoo[i]?.origin, doc: coo.id }] : [])]
      .filter((x) => x.cc);
    const ccs = [...new Set(said.map((x) => x.cc!))];
    if (ccs.length < 2) return;
    const parts = ccs.map((cc) => ({ cc, on: joinBi(said.filter((x) => x.cc === cc).map((x) => x.on)) }));
    diffs.push({ docs: said.filter((x) => x.doc && x.cc !== l.origin).map((x) => x.doc!),
      // (the goods line named where the file has several: one alone is the file's goods, named beside it already)
      text: (() => { const on = parts.map((p) => fragment(msg("engine.origin.on", { land: { country: p.cc }, on: { text: p.on } })));
        return fragment(msg("engine.origin.lines", { many: { key: file.length > 1 ? "yes" : "no" }, goods: { text: b(noStop(l.desc.en), noStop(l.desc.ar)) }, origins: { text: listed(on, "side") } })); })() });
  });
  return diffs;
}

type GoodsDiff = { text: Bi; doc: string; also?: string[]; code?: true };
/**
 * A document's goods lines against the file's (the declared check, runChecks 6): goods it lists the file doesn't declare,
 * a count that differs, each line's code, the invoice's quantities, the packing list's packing. One comparison for a
 * document on the checklist and for one added beyond it (addedCheck): run S1, a certificate of origin for other goods
 * added by the supplier passed, its lines compared for their origin alone.
 */
function goodsDiffs(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers" | "people">>, s: Shipment, d: Doc, inv: Doc, coo: Doc | undefined): GoodsDiff[] {
  const six = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
  const diffs: GoodsDiff[] = [];
  const on = { msg: msg("plan.owed.docs", { docs: { list: [{ docType: d.type }] } }) };
  // (several invoices or packing lists read as one: a line's difference is the part's that lists it, a
  // count that differs every part's)
  const parts = PARTED.includes(d.type) ? partDocs(st, s, d.type) : [d];
  const from = (i: number) => { let n = i; for (const p of parts) { const k = p.lines?.length ?? 0; if (n < k) return p.id; n -= k; } return d.id; };
  // a GCC or Arab certificate covers only the lines of its own origin: matched by goods, the others aren't its
  // (the origin check says which goods no certificate covers)
  const pref = d.id === coo?.id && (d.form === "gcc" || d.form === "arab") ? cooLines(d, s.lines) : undefined;
  // (so does any certificate of origin: a chamber certifies the goods of its own country, and goods of another
  // origin, which their invoice states, are no line missing from it, Customs Instruction 43/2024; run C13, an Indian
  // chamber's certificate for the rice and tablets was sent back for not listing the Chinese kettles)
  const states = new Set((d.lines ?? []).map((l) => l.origin).filter(Boolean));
  const general = !pref && d.id === coo?.id ? (() => {
    const m = cooLines(d, s.lines), left = s.lines.filter((_, i) => !m[i]);
    return m.filter(Boolean).length === d.lines!.length && left.length > 0 && left.every((l) => !!l.origin && !states.has(l.origin)) ? m : undefined;
  })() : undefined;
  const own = pref ?? general;
  const mine = pref ? s.lines.filter((l, i) => pref[i] || originGroup(l.origin) === d.form).length : general ? s.lines.filter((l, i) => general[i] || states.has(l.origin)).length : s.lines.length;
  // (a packing list may pack a goods line in several lots, each its batch: its lines are read as the lines they
  // pack, and the count differs only where goods are left unpacked or packed that the file doesn't declare)
  const lots = d.type === "PL" ? lotsOf(s.lines, d.lines!) : undefined;
  const lotted = !!lots && lots.every((x) => x.length > 0) && lots.reduce((t, x) => t + x.length, 0) === d.lines!.length;
  if (own && own.filter(Boolean).length < d.lines!.length) diffs.push({ doc: d.id, text: renderBi(msg("engine.declared.notDeclared", { on }), { st, s }) });
  else if (d.lines!.length !== mine && !lotted) diffs.push({ doc: d.id, also: parts.map((p) => p.id), text: fragment(msg("engine.declared.lineCount", { lines: { text: { en: countOf("tariffLine", mine).en, ar: `${mine}` } }, origin: { key: own ? d.form ?? "other" : "other" }, on, n: { n: d.lines!.length } }), { st, s }) });
  // (the invoice's lines are the file's, in its order; any other document's are matched to them by code and goods,
  // never by place: audit DCT-01, a packing list's lines in reverse order passed as agreeing)
  const at = own || d.id === inv.id ? undefined : linesAnswering(s.lines, d.lines!);
  s.lines.forEach((l, i) => {
    const j = at ? at[i] : i;
    const x = own ? own[i] : lotted ? lotsTotal(lots![i]) : j === undefined ? undefined : d.lines![j];
    if (!x) return;
    // (the goods line named where the file has several: one alone is the file's goods, named beside it already)
    const g = b(noStop(l.desc.en), noStop(l.desc.ar)), many = s.lines.length > 1;
    // (a packing list that gives no code for a line has nothing to compare)
    if (x.hs && six(x.hs) !== six(l.hs)) diffs.push({ code: true, doc: own ? d.id : from(j!), text: fragment(many ? msg("engine.runChecks.13", { g: { goods: l }, hs: { code: `${six(l.hs)}` }, hs2: { code: `${six(x.hs)}` }, on }) : msg("engine.runChecks.13b", { hs: { code: `${six(l.hs)}` }, hs2: { code: `${six(x.hs)}` }, on }), { st, s }) });
    if (!l.estimate && d.id === inv.id && x.qty !== l.qty) diffs.push({ doc: from(i), text: fragment(msg("engine.declared.qty", { many: { key: many ? "yes" : "no" }, goods: { text: g }, qty: { code: fmt(l.qty) }, unit: { text: { en: l.unit, ar: unitIn(l.unit, "ar") } }, other: { code: fmt(x.qty) }, on }), { st, s }) });
    // the packing list against the invoice, line by line, where both state it: the quantity, the packages, the net and
    // gross weights (audit DCT-01: every quantity and net weight differed, and every check passed). Its sender is
    // asked for a corrected one; the licensed broker isn't held (open.ts: not a plain error)
    if (d.type === "PL" && !l.estimate) {
      const stated = (k: "qty" | "packages" | "netKg" | "grossKg") => !!l[k] && !!x[k] && (k === "netKg" || k === "grossKg" ? !kgAgree(l[k], x[k]) : l[k] !== x[k]);
      if (stated("qty")) diffs.push({ doc: from(j!), text: fragment(msg("engine.declared.qty", { many: { key: many ? "yes" : "no" }, goods: { text: g }, qty: { code: fmt(l.qty) }, unit: { text: { en: l.unit, ar: unitIn(l.unit, "ar") } }, other: { code: fmt(x.qty) }, on }), { st, s }) });
      for (const k of ["packages", "netKg", "grossKg"] as const) if (stated(k))
        diffs.push({ doc: from(j!), text: fragment(msg("engine.declared.packed", { many: { key: many ? "yes" : "no" }, goods: { text: g }, what: { key: k }, inv: { msg: msg("plan.owed.docs", { docs: { list: [{ docType: "INV" }] } }) }, mine: { code: fmt(l[k]) }, other: { code: fmt(x[k]) }, on }), { st, s }) });
    }
  });
  return diffs;
}

/**
 * A packing list or certificate of origin a party added beyond the checklist (addedDocOf), against the file's own
 * documents: the same comparisons as theirs (weights and packages; each line's origin), flagged only, never sent back
 * and holding nothing; customs doesn't see it, as it doesn't take the document (the owner, 17 November; manual run E1:
 * an added packing list 1,000 kg under the bill of lading read "All passed").
 */
function addedCheck(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers" | "people">>, s: Shipment, inv: Doc | undefined, tr: Doc | undefined): Check | undefined {
  const pl = addedDocOf(st, s, "PL"), coo = addedDocOf(st, s, "COO");
  if (!pl && !coo) return undefined;
  const found: Bi[] = [], docs: string[] = [];
  const states = (d: Doc | undefined): d is Doc => !!d && (kgOf(d) > 0 || pkOf(d) > 0);
  if (states(pl)) {
    const ds = [inParts(st, s) ? undefined : wholeDocOf(st, s, "INV"), s.bulk ? docOf(st, s, "WEIGHT") : undefined, tr].filter(states);
    if (ds.length && !weightsAgree([...ds, pl])) { found.push(weightMismatch(s, [...ds, pl])); docs.push(pl.id); }
  }
  // (each against the file's goods, as a document on the checklist is: goods the file doesn't declare first, then their
  // codes and counts; run S1, a certificate for other goods passed on its origin alone)
  for (const d of [pl, coo]) if (d?.lines?.length && inv && s.lines.length) {
    const diffs = goodsDiffs(st, s, d, inv, d.type === "COO" ? d : undefined);
    if (diffs.length) { found.push(...diffs.map((x) => x.text)); if (!docs.includes(d.id)) docs.push(d.id); }
  }
  if (coo && inv) {
    const diffs = originDiffs(originFile(s, inv), inv, coo);
    if (diffs.length) { found.push(...diffs.map((d) => d.text)); if (!docs.includes(coo.id)) docs.push(coo.id); }
  }
  const label = renderBi(msg("engine.added.label"));
  if (!found.length) return { key: CHECK.added, label, state: "pass", docs: [pl?.id, coo?.id].filter((x): x is string => !!x), detail: renderBi(msg("engine.added.pass")) };
  const shown = found.slice(0, 2), more = found.length - shown.length;
  return { key: CHECK.added, label, state: "warn", docs,
    detail: fragment(msg("said.itemsMore", { items: { list: shown.map((x) => ({ text: x })), join: "semi" }, more: { code: more ? `${more}` : "" } })) };
}

/** Each line's origin on the file, the invoice and the certificate of origin; the documents that differ from the file. */
function originCheck(st: Pick<State, "docs" | "orgs">, s: Shipment, inv?: Doc): Check {
  const coo = docOf(st, s, "COO");
  // (customs needs no certificate of origin but for a duty-free origin: the invoice states the origin, Customs Instruction
  // 43/2024; one asked for anyway, by an agency, a credit or a party, is waited for)
  const owed = !coo && s.checklist.some((i) => i.type === "COO" && !i.question && !isAsk(i) && isOpen(i));
  const label = coo || owed ? catalogued("engine.t32") : catalogued("engine.t33");
  const file = originFile(s, inv);
  const origins = new Set([...file, ...(inv?.lines ?? []), ...(coo?.lines ?? [])].map((l) => l.origin));
  // (a full ban on the goods, where they are made or shipped from, or who sells them: the file's lines and the
  // documents', each origin they state)
  const facts = banFacts(st, s);
  const barred = fullBanAt([...s.lines, ...(inv?.lines ?? []), ...(coo?.lines ?? [])].filter((l) => !!l.hs).map((l) => ({ hs: l.hs, origin: l.origin })), facts)
    ?? [...origins].filter((c): c is string => !!c).map((c) => fullBanAt([], { ...facts, origin: c })).find(Boolean);
  if (barred) return { key: "origin", label, state: "fail", docs: [], ban: true,
    detail: fragment(fullBanWords(barred)),
    bars: catalogued("engine.t34") };
  if (!inv || owed) return { key: "origin", label, state: "pending", docs: [],
    detail: originWaitWords(s, !inv, owed) };
  const diffs = originDiffs(file, inv, coo);
  const onCoo = coo ? cooLines(coo, file) : [];
  if (diffs.length) {
    const shown = diffs.slice(0, 2), more = diffs.length - shown.length;
    return { key: "origin", label, state: "fail", docs: [...new Set(diffs.flatMap((d) => d.docs))],
      detail: fragment(msg("said.itemsMore", { items: { list: shown.map((x) => ({ text: x.text })), join: "semi" }, more: { code: more ? `${more}` : "" } })) };
  }
  const where = joinBi([...new Set(file.map((l) => l.origin))].map(land));
  // without a certificate, the invoice states the origin (Customs Instruction 43/2024)
  if (!coo) {
    const unstated = (inv.lines ?? []).filter((l) => !l.origin);
    if (unstated.length) return { key: "origin", label, state: "warn", docs: [inv.id],
      detail: renderBi(msg("engine.origin.unstated", { inv: { docType: "INV", short: true }, items: { list: unstated.slice(0, 2).map((l) => ({ text: { en: l.desc?.en ? lowerFirst(noStop(l.desc.en)) : l.hs, ar: l.desc?.ar ? noStop(l.desc.ar) : l.hs } })), join: "bare" }, more: { code: unstated.length > 2 ? `${unstated.length - 2}` : "" } }), { s }) };
    return originOpened(s, inv) ?? { key: "origin", label, state: "pass", docs: [inv.id], detail: withParts(fragment(msg("engine.originCheck.2", { where: { list: [...new Set(file.map((l) => l.origin))].map((cc) => ({ country: cc })) } }))) };
  }
  // (of a file with goods of both groups, the claim that falls short, else the file's own: cooIn)
  const claims = originClaims(st, s), claim = claims.find((c) => c.state === "fail") ?? claims.find((c) => c.state === "warn") ?? claims[0];
  // goods a GCC or Arab certificate leaves out, of another origin: no certificate on the file covers them, their own
  // group's included (goods of other origins need none: their invoice states it, Customs Instruction 43/2024)
  const ownCover = (g: string) => { const d = g === "gcc" || g === "arab" ? cooIn(st, s, g) : undefined; return d && d.id !== coo.id && d.form === g ? cooLines(d, file) : []; };
  const covers = { gcc: ownCover("gcc"), arab: ownCover("arab") };
  const left = coo.form === "gcc" || coo.form === "arab" ? file.filter((l, i) => { const g = originGroup(l.origin); return !onCoo[i] && g !== coo.form && g !== "other" && !covers[g][i]; }) : [];
  if (left.length) {
    const each = left.slice(0, 2).map((l) => {
      const arab = originGroup(l.origin) === "arab" && coo.form !== "arab";
      const duty = roundTo(HOME.currency.code, toKwd(l.value, l.currency ?? invoiceCurrency(st, s)) * stakeRate(st, s)({ ...l, origin: "" }) / 100);
      return fragment(msg("engine.origin.leftOut", { goods: { goods: l }, land: { text: landIn(l.origin) }, form: { key: coo.form === "gcc" ? "gcc" : "arab" }, coo: { docType: "COO" }, arab: { key: arab ? "yes" : "no" },
        priced: { key: duty ? "yes" : "no" }, due: { money: duty, digits: 0 } }));
    });
    const more = left.length - each.length;
    return { key: "origin", label, state: "warn", docs: [coo.id],
      detail: fragment(msg("said.itemsMore", { items: { list: each.map((x) => ({ text: x })), join: "semi" }, more: { code: more ? `${more}` : "" } })) };
  }
  // a duty-free claim the certificate doesn't back is customs' to decide: flagged with the duty at stake, the
  // certificate never sent back for it
  // what is in question then is the claim, not the certificate's agreement
  if (claim?.state === "fail" || claim?.state === "warn") return { key: "origin", label: checkLabel("originClaim"), state: "warn", docs: [coo.id], detail: originLine(claim) };
  // (the certificate's form by the claim; its issuer as it says, else the chamber of commerce; who made the goods where a
  // claim names them; and the country it was shipped from, where not the origin)
  const from = s.origin.from && s.origin.from !== s.origin.country ? s.origin.from : undefined;
  const said = { form: { key: claim ? (claim.group === "gcc" ? "gcc" : "arab") : "plain" }, named: { key: coo.issuingBody ? "yes" : "no" }, body: { text: coo.issuingBody ?? { en: "", ar: "" } },
    made: { key: claim?.producer ? "yes" : "no" }, free: { msg: msg("engine.originCheck.3", { producer: { org: claim?.producer?.id ?? "" } }) },
    shipped: { key: from ? "yes" : "no" }, via: { msg: msg("engine.origin.via", { free: { key: s.origin.freeZone ? "yes" : "no" }, land: { text: from ? { en: landIn(from).en, ar: land(from).ar } : { en: "", ar: "" } } }) } };
  const opened = originOpened(s, inv);
  if (opened) return { ...opened, label };
  return { key: "origin", label, state: "pass", docs: [inv.id, coo.id],
    detail: withParts(fragment(msg("engine.originCheck.4", { where: { text: where }, ...said }), { st })) };
}
/** An origin that passes says what the boycott law leaves to customs: parts made in Israel in goods made elsewhere,
 * which no document shows (audit 228 KRC-03). */
const withParts = (d: Bi): Bi => fragment(msg("engine.originCheck.parts", { said: { text: d } }));

/** The exporting country's export declaration on a file: answered on its checklist, or added by its sender, its latest
 * version (a new version replaces the one before: the check, customs' export card, the value signals and the WCO data
 * all read this one; audit FD-01). */
export function exportDeclOf(st: Pick<State, "docs">, s: Shipment): Doc | undefined {
  return docOf(st, s, "EXPORTDECL") ?? s.docs.filter((id) => !s.docs.some((o) => st.docs[o]?.supersedes === id)).map((id) => st.docs[id])
    .filter((d): d is Doc => d?.type === "EXPORTDECL").sort((a, c) => c.at.localeCompare(a.at))[0];
}

/** How much of the cost of getting the goods to the buyer a price on each Incoterms rule includes, from the seller's
 * door (EXW) to the buyer's (DDP); rules on one step include the same costs. */
const COSTS_IN: Record<string, number> = { EXW: 0, FCA: 1, FAS: 2, FOB: 3, CFR: 4, CPT: 4, CIF: 5, CIP: 5, DAP: 6, DPU: 6, DDP: 7 };

/**
 * The export declaration against the invoice, product by product (6-digit HS), on the same basis
 * (docs/build/PRACTICE-REVIEW.md, B3). The values in one currency only (Sila has no exchange rate both documents
 * used), each on its own Incoterms rule: the declaration's, else FOB (an export value is FOB-type: UN IMTS 2010, ch. 4).
 * On rules with the same costs in them the two agree to rounding; a price on a rule that includes more (CIF on the
 * invoice against FOB for export) can't be lower, and one that includes less can't be higher. Quantities in the same
 * unit agree to rounding. The duty at stake is what an invoice under the export value would carry at each line's rate.
 */
export function exportGaps(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment) {
  // (a partial shipment's export declaration is for the part it carries)
  const ed = exportDeclOf(st, s), inv = shippedInvoice(st, s);
  if (!ed?.lines?.length || !inv?.lines?.length) return undefined;
  const cur = (d: Doc) => (d.currency?.trim() || s.currency).toUpperCase();
  const rules = { export: incotermOf(ed.incoterm).rule || "FOB", invoice: incotermOf(inv.incoterm).rule || incotermOf(s.incoterm).rule };
  const valued = cur(ed) === cur(inv) && !!rules.invoice;
  const more = valued ? Math.sign(COSTS_IN[rules.invoice] - COSTS_IN[rules.export]) : 0;
  const six = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
  const kwd = (v: number, c: string) => (hasRate(c) ? toKwd(v, c) : 0);
  // (the duty at stake at the rate the file would pay: none under its exemption or on duty paid at the first point of entry)
  const rateOf = stakeRate(st, s);
  const groups = [...new Set([...ed.lines, ...inv.lines].map((l) => six(l.hs)))].map((hs) => {
    const e = ed.lines!.filter((l) => six(l.hs) === hs), i = inv.lines!.filter((l) => six(l.hs) === hs);
    const sum = (ls: Line[], k: "qty" | "value") => ls.reduce((a, l) => a + l[k], 0);
    const first = i[0] ?? e[0];
    const exportValue = sum(e, "value"), invoiceValue = sum(i, "value"), exportQty = sum(e, "qty"), invoiceQty = sum(i, "qty");
    // rounding: under one unit of the currency, or of the quantity, for each line summed
    const round = Math.max(e.length, i.length, 1);
    const gap = invoiceValue - exportValue;
    const apart = valued && (more > 0 ? gap <= -round : more < 0 ? gap >= round : Math.abs(gap) >= round);
    const units = new Set([...e, ...i].map((l) => l.unit.trim().toLowerCase()));
    const exportKwd = kwd(exportValue, cur(ed)), invoiceKwd = kwd(invoiceValue, cur(inv));
    const rate = rateOf(first);
    return { hs, desc: first.desc, unit: first.unit, exportQty, invoiceQty, exportValue, invoiceValue, exportKwd, invoiceKwd, rate, apart,
      qtyApart: e.length > 0 && i.length > 0 && units.size === 1 && Math.abs(exportQty - invoiceQty) >= round,
      stake: apart && gap < 0 ? roundTo(HOME.currency.code, Math.max(0, exportKwd - invoiceKwd) * rate / 100) : 0 };
  });
  const values = groups.filter((g) => g.apart);
  return { doc: ed, inv, groups, rules, valued, values, under: values.filter((g) => g.invoiceValue < g.exportValue), qty: groups.filter((g) => g.qtyApart) };
}

function exportCheck(st: Pick<State, "docs" | "orgs"> & Partial<Pick<State, "papers">>, s: Shipment, inv?: Doc): Check | undefined {
  const g = exportGaps(st, s);
  if (!g || !inv) return undefined;
  const label = renderBi(msg("engine.n11", { d: { docType: "EXPORTDECL" } }));
  const from = land(s.origin.from ?? s.origin.country);
  const diffs: Msg[] = [
    ...g.qty.map((x) => msg("engine.exportCheck.1", { doc: { docType: "EXPORTDECL" }, desc: { goods: x }, exportQty: { n: x.exportQty }, unit: { code: x.unit }, invoiceQty: { n: x.invoiceQty } })),
    ...g.values.map((x) => {
      if (!x.exportValue || !x.invoiceValue) return msg("engine.exportCheck.only", { desc: { goods: x }, on: { key: x.exportValue ? "export" : "invoice" }, from: { text: from },
        currency: { money: Math.round(x.exportValue || x.invoiceValue), currency: (x.exportValue ? g.doc.currency : g.inv.currency) ?? s.currency }, export: { code: `${g.rules.export}` }, invoice: { code: `${g.rules.invoice}` }, code: { code: `${x.hs.slice(0, 4)}.${x.hs.slice(4)}` } });
      const pct = Math.round(Math.abs(x.invoiceValue / x.exportValue - 1) * 100), lower = x.invoiceValue < x.exportValue;
      return msg("engine.exportCheck.5", { lower: { key: lower ? "yes" : "no" }, desc: { goods: x }, from: { text: from }, currency: { money: Math.round(x.exportValue), currency: g.doc.currency ?? s.currency }, export: { code: `${g.rules.export}` }, currency2: { money: Math.round(x.invoiceValue), currency: g.inv.currency ?? s.currency }, invoice: { code: `${g.rules.invoice}` }, pct: { code: `${pct}` } });
    }),
  ];
  if (diffs.length) return { key: "export", label, state: "fail", detail: renderBi(msg("check.validity.pass", { certs: { list: diffs.map((m) => ({ msg: m })), join: "stop" } }), { s }), docs: [g.doc.id, inv.id] };
  const total = g.groups.reduce((a, x) => a + x.exportValue, 0);
  // in two currencies, or on terms the invoice doesn't state, only the goods and their quantities are compared
  return { key: "export", label, state: "pass", docs: [g.doc.id, inv.id],
    detail: fragment(msg("engine.exportCheck.4", { doc: { docType: "EXPORTDECL" }, from: { text: from, owns: true }, number: { code: g.doc.number ?? "" }, how: { key: g.valued ? "valued" : g.rules.invoice ? "apart" : "none" },
      total: { money: Math.round(total), currency: g.doc.currency ?? s.currency }, rule: { code: g.rules.export ?? "" }, ec: { code: g.doc.currency ?? s.currency }, ic: { code: g.inv.currency ?? s.currency } }), { s }) };
}

/** Which checklist item a failed check sends back for correction. */
function blame(st: Pick<State, "docs">, s: Shipment, c: Check): DocType[] {
  if (c.state !== "fail") return [];
  // (the invoice's own checks send it back only where they name it: a file line that isn't one of Kuwait's is the
  // importer's and its broker's to correct, never the supplier's; run E on Test, D350)
  if (c.key === "hs" || c.key === "math" || c.key === "terms") return c.docs.length ? ["INV"] : [];
  // each paper used on another file, back to whoever sent it: by the row it is on (a sea waybill on the transport row)
  if (c.key === "duplicate") return c.docs.map((id) => s.checklist.find((i) => i.doc === id)?.type).filter((t): t is DocType => !!t);
  if (c.key === "consignee") return TRANSPORT.filter((t) => s.checklist.some((i) => i.type === t));
  // (a transport document naming another port of entry than the file's: back to its sender)
  if (c.key === "place") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => !!t);
  // (a delivery order for another bill or air waybill: back to its issuer for the file's own, check-law.ts, audit
  // CR12-002)
  if (c.key === "delivery-order") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => t === "DO");
  // (a packing list naming containers the transport document doesn't: back to its sender, run C15, N191)
  if (c.key === "packing-boxes") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => t === "PL");
  // a certificate that has run out, or runs out before arrival: a valid one in its place
  // (or a health certificate for other batches, or issued after the goods left, or certificates of analysis that miss a
  // batch shipped or name one that isn't: the ones for these goods in their place)
  if (c.key === "validity" || c.key === "certificate-goods" || c.key === "halal-dates" || c.key === "certificate-cover" || c.key === "analysis-batches") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => !!t);
  // an inspection report or type-examination certificate that isn't for these goods, and food that runs out before it
  // lands: back to the sender, for the right paper or other goods
  // (a permit naming another issuer than the body that issues it: back for the body's own, audit DOP-08)
  if (c.key === "inspection-report" || c.key === "permit-issuer" || c.key === "gmark" || c.key === "type-approval" || c.key === "shelf-life") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => !!t);
  // the documents that differ from what the file declares, or don't back its origin
  if (c.key === "declared" || c.key === "origin") return c.docs.map((id) => st.docs[id]?.type).filter((t): t is DocType => !!t);
  // the invoice states less than the goods were declared for export at
  if (c.key === "export") return ["INV"];
  if (c.key === "weights") {
    // the document that disagrees with the others; with no odd one out (two documents, or three that all differ), every
    // one of them while each is its first version: Sila can't tell which is wrong, so each goes back to its sender with
    // what the other states, and the first corrected clears them all. A document that states neither weight nor
    // packages is no party to it.
    const ds = (["INV", "PL", ...TRANSPORT] as DocType[]).filter((t) => t !== "INV" || !inParts(st, s)).map((t) => wholeDocOf(st, s, t)).filter((d): d is Doc => !!d && (kgOf(d) > 0 || pkOf(d) > 0));
    const odd = oddWeights(ds);
    if (odd) return [odd.type];
    // with none, a document its sender sent again since stands (sent back, and sent again stating the same, its sender
    // stands by it): the ones that differ from the latest of those go back
    const again = ds.filter((d) => d.version > 1).sort((x, y) => y.at.localeCompare(x.at))[0];
    return again ? ds.filter((d) => d !== again && !sameWeights(d, again)).map((d) => d.type) : ds.map((d) => d.type);
  }
  return [];
}

/**
 * A document out for correction holds the declaration's approval when a person sent it back. A check that fails asks
 * the sender for a corrected document too, and holds the approval only when it is a plain error (plainError): any other
 * difference flags, and whether it matters is the licensed broker's call, and customs' (docs/build/PRACTICE-REVIEW.md,
 * decisions of 18 October).
 */
export const holdsApproval = (it: ChecklistItem) => it.state === "needs_correction" && !!it.returnedBy;

/**
 * A failed check that holds the licensed broker's approval: a full ban alone (Check.ban), goods the tariff prohibits
 * outright, a body's ban on them from their origin (GCC Common Customs Law Art. 24) until the body lifts it, or a barred
 * origin. The declaration isn't approved on one (the owner, 5 December: "a full ban is a full ban").
 */
export const plainError = (c: Check) => c.state === "fail" && !!c.ban;

/**
 * The errors that held the approval until 5 December and now flag, like every other finding (the owner: "flag, never
 * block"): the invoice doesn't add up, the consignee isn't the import licence's holder (or the licence lapses before
 * arrival), a certificate runs out before arrival, a health certificate is for other batches or was issued after the
 * goods left, a batch shipped has no certificate of analysis, a document was used on another file, a code isn't a line
 * of Kuwait's tariff. Each is still said, to its sender and on the broker's approval, and recorded once approved over.
 */
export const flaggedError = (c: Check) => c.state === "fail" && !c.ban
  && ["math", "consignee", "licence", "duplicate", "hs", "validity", "certificate-goods", "halal-dates", "analysis-batches"].includes(c.key);

/** The vessel's manifest is likely filed: by sea, four days or less before arrival, or its correction marked (audit 228
 * KDT-07). */
export const manifestFiled = (s: Pick<Shipment, "mode" | "eta" | "manifestFix">, now: number = clock()) =>
  s.mode === "sea" && (!!s.manifestFix || (!!s.eta && kwDays(s.eta, now) <= 4));

/** The reason a transport document is back for correction once the manifest is likely filed and its correction not yet
 * accepted: what the forwarder or the carrier's agent marks the manifest's correction against (audit 228 KDT-07). */
export const manifestToFix = (s: Shipment, now: number = clock()): Bi | undefined => {
  if (!manifestFiled(s, now) || s.manifestFix?.state === "accepted") return undefined;
  return s.checklist.find((i) => CARRIAGE_TYPES.includes(i.type) && i.state === "needs_correction" && !!i.reason)?.reason;
};

/** Re-run the checks and set item states: submitted items become checked, or need correction with the reason. */
export function recheck(st: Pick<State, "docs" | "orgs" | "shipments" | "papers">, s: Shipment) {
  // a party's view without every document keeps the checks the server ran on all of them (docs/adr/0014)
  if (s.checklist.some((i) => i.held)) return;
  s.checks = runChecks(st, s);
  if (isDeclared(s)) return; // the file's history stays as it was
  // what the checks catch before the declaration stays on the file once put right (not the check against the credit:
  // that is the sale's parties' and their banks', view.ts)
  for (const c of s.checks) if (c.state === "fail" && !meant(c).parties && !s.caught?.[c.key]) s.caught = { ...s.caught, [c.key]: new Date(clock()).toISOString() };
  const reasons = new Map<DocType, Bi>();
  // a check that sends several documents back gives each its own reason where it has one
  const whyOf = (c: Check, t: DocType) => { const id = c.docs.find((d) => s.checklist.some((i) => i.doc === d && i.type === t)); return (id && c.why?.[id]) || c.detail; };
  // and a document more than one check sends back carries every reason, so its sender puts all of them right at once
  const cut = (x: string) => x.replace(/[.\s]+$/, "");
  const join = (a: Bi, b: Bi): Bi => fragment(msg("check.validity.pass", { certs: { list: [{ text: { en: cut(a.en), ar: cut(a.ar) } }, { text: b }], join: "stop" } }));
  // (of several invoices and their packing lists or certificates, the declared check names the ones that differ: only
  // those go back, each to its own supplier; any other check sends back every one of the type)
  const only = new Map<DocType, Set<string> | "all">();
  for (const c of s.checks) for (const t of blame(st, s, c)) {
    const was = reasons.get(t), why = whyOf(c, t); reasons.set(t, was && was.en !== why.en ? join(was, why) : was ?? why);
    const named = c.key === "declared" && PARTED.includes(t) ? c.docs.filter((id) => st.docs[id]?.type === t) : [];
    const had = only.get(t);
    only.set(t, !named.length || had === "all" ? "all" : new Set([...(had ?? []), ...named]));
  }
  for (const it of s.checklist) {
    if (!it.doc) continue;
    if (it.state === "in_review") continue;
    if (it.returnedBy && it.state === "needs_correction") continue; // returned by the broker by hand
    // a document asked beyond the checklist is in once received: no check reads it, nor sends it back with the file's own
    // of its kind (the owner, 9 November)
    if (isAsk(it)) { it.state = "checked"; it.reason = undefined; continue; }
    const scope = only.get(it.type);
    const r0 = scope === "all" || scope?.has(it.doc) ? reasons.get(it.type) : undefined;
    // (a transport document sent back once the vessel's manifest is likely filed, four days or less before arrival or
    // its correction marked: the reason says the manifest is the carrier's agent's to correct; audit 228 KDT-07)
    const r = r0 && CARRIAGE_TYPES.includes(it.type) && manifestFiled(s) ? join(r0, renderBi(msg("rule.manifestFiled", { fix: { key: s.manifestFix?.state ?? "none" }, ref: { code: s.manifestFix?.ref ?? "" } }))) : r0;
    if (r) { it.state = "needs_correction"; it.reason = r; }
    else if (it.state === "needs_correction") { it.state = "checked"; if (it.addedBy !== "customs") it.reason = undefined; }
    else it.state = "checked";
  }
}

// ------------------------------------------------------------------ documents

/**
 * The container numbers the bill of lading shows, as read: the file's own when it has them; for a full container, the
 * owner's prefix and a serial (illustrative here); none when a forwarder consolidates the cargo in a shared container.
 */
/**
 * Container numbers as written on a document: ISO 6346's owner code, six digits and the check digit, with or without
 * the space and the dash ("CSNU 690331-0" is one container, CSNU6903310); anything else, one per comma or line.
 */
/** ISO 6346's check digit for a container's first ten characters: each letter's value (A is 10, skipping multiples of
 * 11) and each digit, weighted by its place's power of two, summed, and taken modulo 11 then 10. */
export function containerDigit(c: string) {
  const v = (ch: string) => (/\d/.test(ch) ? +ch : [10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38][ch.charCodeAt(0) - 65]);
  return ([...c.slice(0, 10)].reduce((t, ch, i) => t + v(ch) * 2 ** i, 0) % 11) % 10;
}
export const containerOk = (c: string) => /^[A-Z]{4}\d{7}$/.test(c) && containerDigit(c) === +c[10];
/** IATA: an air waybill's eight-digit serial, its eighth digit the first seven's remainder by seven (the one rule: the
 * file's check, the form and the reader). */
export const awbDigit = (serial: string) => Number(serial.slice(0, 7)) % 7;
export const awbOk = (serial: string) => /^\d{8}$/.test(serial) && awbDigit(serial) === +serial[7];
/**
 * A container number typed on a form that fails its own check digit: a mistyped character, said beside the field as the
 * file's check says it once the document is in (the issuer decides; manual run 4, M43).
 */
export function containerSlip(no: string): Bi | undefined {
  const c = no.replace(/[\s-]/g, "").toUpperCase();
  return /^[A-Z]{4}\d{7}$/.test(c) && !containerOk(c) ? renderBi(msg("engine.containerSlip.1", { c: { code: `${containerDigit(c)}` } })) : undefined;
}

/**
 * An air waybill number typed on a form that fails its own check digit (the serial's first seven digits modulo 7, IATA
 * Resolution 600a): said beside the field, as the file's check says it once the document is in (manual run of 1
 * December, no commercial value by air).
 */
export function awbSlip(no: string): Bi | undefined {
  const d = no.replace(/\D/g, ""), serial = d.length === 11 ? d.slice(3) : "";
  return serial && !awbOk(serial) ? renderBi(msg("engine.awbSlip.1", { d: { code: `${awbDigit(serial)}` } })) : undefined;
}

const ISO_BOX = /\b([A-Z]{4})\s*(\d{6})\s*-?\s*(\d)\b/g;
/** What may stand beside a container's number without being one: a remark in brackets, its size and type ("40HC",
 * "20' GP", ISO 6346's "45G1"), "and". */
const BESIDE = /\([^)]*\)|\b(?:20|40|45)\s*'?\s*(?:GP|HC|HQ|DV|DC|RF|RH|OT|FR|ST|PL|TK|NOR)\b|\b\d{2}[A-Z]\d\b|\bAND\b|&/g;
/**
 * Every container the sender typed, in its order: a number in ISO 6346's form as one (with or without the space and the
 * dash); anything else kept as typed, one per comma or line, for the references check to say it isn't a container
 * number (audit DAT-08: a mistyped one was dropped once another matched, and the check said the references held).
 */
export function containerList(text?: string): string[] {
  const out: string[] = [];
  for (const piece of (text ?? "").toUpperCase().split(/[,;\n]+/)) {
    for (const m of piece.matchAll(ISO_BOX)) out.push(`${m[1]}${m[2]}${m[3]}`);
    const left = piece.replace(ISO_BOX, " ").replace(BESIDE, " ").replace(/\s+/g, " ").trim();
    if (/[A-Z0-9]/.test(left)) out.push(left);
  }
  return [...new Set(out)];
}

/** The containers the file's goods fill, as its transport document gives them: a food packing list names the one each
 * item is in where there is more than one (PAFN Resolution 6/2023 Art. 18(6); audit DOC-008). */
export const fileContainers = (s: Pick<Shipment, "refs">) => containerList(s.refs.container);

export function readContainers(s: Shipment) {
  if (s.refs.container) return s.refs.container;
  if (!fabricating()) return "";
  // (no containers on a chartered vessel: its cargo is in the hold, mode-words.ts carriageOf)
  if (carriageOf(s) !== "sea" || s.forwarder) return "";
  const n = [...s.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9_000_000, 7) + 1_000_000;
  return `MSKU${n}`;
}

/**
 * What the delivery order still waits for, by sea: the agent's charges paid, then the bill of lading handed in,
 * surrendered as an eBL or released by telex. Nothing, once both are done (or by air and road).
 */
/**
 * Goods consigned to a bank that it hasn't released yet: the bank recorded no release, and the endorsed original bills
 * of lading it holds haven't reached the importer (handing them over is how a bank releases goods shipped on paper).
 * When it released them: its record, else the day the importer received the originals from it.
 */
/** The importer's record of a release, made from the notice of a bank that works on Sila, the bank not having confirmed it
 * yet: the record is only the importer's word until then (audit KWF-03). */
export const releaseToConfirm = (s: Partial<Pick<Shipment, "bankRelease">>) => s.bankRelease?.onSila && !s.bankRelease.confirmed ? s.bankRelease : undefined;
export const bankReleasedAt = (s: Partial<Pick<Shipment, "bankHold" | "bankRelease" | "originals">>): string | undefined =>
  s.bankHold?.released?.at
  // (its release of the documents, recorded by the importer from its notice: the bill endorsed to it, or its release letter)
  ?? (s.bankHold && s.bankRelease?.bank === s.bankHold.bank ? s.bankRelease.on : undefined)
  ?? (s.bankHold && s.originals?.how === "bank" ? s.originals.receivedAt : undefined);
/**
 * Outside the banks, by sea on a paper bill (an eBL switched to paper included): the delivery order is collected with an
 * original, which comes to the importer by courier from whoever holds it (originals.ts), and the importer records them
 * received. Released by telex, none is needed. By sea and land under one multimodal bill from origin, the same: the
 * goods are delivered at the border against an original (manual run 8, M128: the supplier was asked to courier them, and
 * the importer had no step to record them in). (What the shipment's own fields tell: originalsOwed reads the bill itself.)
 */
export const billsOut = (s: Pick<Shipment, "mode"> & Partial<Pick<Shipment, "billKind" | "payment" | "originals" | "multimodal" | "guarantee">> & { checklist?: ChecklistItem[] }) =>
  paperBills(s) && !throughBanks(s)
  && !s.originals?.receivedAt && !originalsHandedIn(s) && !!s.checklist?.some((i) => ORIGINALS_BILLS.includes(i.type) && (!!i.doc || !!i.held));
/** A company handed the sending of its documents on this file to another (handOver): who handed. */
export const handedBy = (s: Pick<Shipment, "handedTo">, org: string) => !!s.handedTo?.some((h) => h.from === org);
/**
 * An original bill was handed in to the line's agent: the delivery order is issued against one (whoever handed it in had
 * the originals by then), or the agent gave the bank's shipping guarantee back for one. The one answer for where the
 * originals are (bills.ts originalsAt) and whether they are still on their way (billsOut): manual run E1, the importer
 * was asked to "Record the originals received" while the key facts, rightly, had one with the agent.
 */
export const originalsHandedIn = (s: Partial<Pick<Shipment, "guarantee">> & { checklist?: ChecklistItem[] }) =>
  !!s.guarantee?.back || (!s.guarantee && !!s.checklist?.some((i) => i.type === "DO" && !!i.doc));
/** Until they are in, there is none to hand in, unless the importer's bank's shipping guarantee stands in. */
export const billsAwaited = (s: Parameters<typeof billsOut>[0] & Partial<Pick<Shipment, "guarantee">>) => billsOut(s) && !s.guarantee;
/**
 * Goods consigned to a bank that hasn't released them yet. By sea, the bank's shipping guarantee to the carrier stands in
 * for its release: the agent delivers against it (canRecordGuarantee).
 */
export const heldByBank = (s: Pick<Shipment, "bankHold" | "mode"> & Partial<Pick<Shipment, "bankRelease" | "originals" | "guarantee">>) =>
  !!s.bankHold && !bankReleasedAt(s) && !(s.mode === "sea" && !!s.guarantee);

/**
 * How the bill of lading should be issued, from how the goods are paid: paid in advance, nobody needs to hold title
 * (a sea waybill); on open account the supplier holds an eBL until paid; under cash against documents or a letter
 * of credit the banks hold title, on paper until banks join Sila (research/13 §2).
 */
/**
 * A bill of lading ready to go to the shipper or to be issued: its number, booking, vessel, voyage, port of loading,
 * date, goods, and either its containers with their seals or the issuer's word that the goods share one (never assumed
 * from a gap); bulk in a chartered vessel's hold has none. The port of loading is one of the particulars the bill must
 * state (Maritime Commercial Law Art. 176(3)).
 */
/** What a bill's form still lacks before it can be sent or issued, by its fields, in the form's order: one rule, read by
 * the command that refuses it and by the button that waits for it (bill-ui.ts BL_FIELD names each). */
export type BlField = "number" | "booking" | "vessel" | "voyage" | "pol" | "onBoard" | "eta" | "goods" | "containers";
export const blMissing = (f: Pick<BlForm, "number" | "booking" | "vessel" | "voyage" | "pol" | "onBoard" | "eta" | "goods" | "containers" | "shared">, bulk = false): BlField[] => [
  ...(!f.number.trim() ? ["number" as const] : []), ...(!fabricating() && !f.booking?.trim() ? ["booking" as const] : []),
  ...(!f.vessel.trim() ? ["vessel" as const] : []), ...(!f.voyage.trim() ? ["voyage" as const] : []), ...(!f.pol?.trim() ? ["pol" as const] : []),
  ...(!f.onBoard ? ["onBoard" as const] : []), ...(!fabricating() && !f.eta ? ["eta" as const] : []),
  ...(!f.goods.length || !f.goods.every((g) => g.desc.trim() && g.packages > 0) ? ["goods" as const] : []),
  ...(!bulk && !(f.shared === true ? f.containers.length === 0 : f.containers.length > 0 && f.containers.every((c) => c.no.trim() && c.seal.trim())) ? ["containers" as const] : []),
];
export const blComplete = (f: Parameters<typeof blMissing>[0], bulk = false) => blMissing(f, bulk).length === 0;

/**
 * How a bill is issued: as the buyer and seller agreed, when the importer recorded it on the file. A file without it
 * (opened before the choice) is suggested by how the goods are paid for: a sea waybill for goods paid in advance; an
 * eBL to order on open account; under a collection or a credit the banks hold title, so an eBL when every bank named
 * on the file can hold one in Sila (`ready`: verified), else on paper.
 */
export const suggestKind = (s: Pick<Shipment, "billKind" | "payment" | "bank" | "sellerBank" | "bankHold">, ready?: (org: string) => boolean): BlKind => {
  if (s.billKind) return s.billKind;
  // (paid in advance, or nothing to pay: nobody needs to hold title)
  if (s.payment === "advance" || s.payment === "ncv") return "swb";
  // (where Sila issues no eBLs, as a bill no bank holds title through: a sea waybill)
  if (!throughBanks(s)) return eblOn() ? "ebl" : "swb";
  const banks = [s.bank, s.sellerBank, s.bankHold?.bank].filter((x): x is string => !!x);
  return eblOn() && ready && s.bank && banks.every(ready) ? "ebl" : "paper";
};

/** The date of shipment a transport document gives: its on-board notation where it has one (an eBL issued in Sila, one
 * from another platform), else its date (UCP 600 Art. 19–23: the date of issuance, unless a notation states another). */
export const shippedOn = (d: Pick<Doc, "date" | "onBoard" | "ebl">) => d.onBoard ?? d.ebl?.dcsa?.onBoard ?? d.date;
/** The day the goods left, as the checks compare certificates with it: the transport document's, once it is in (UCP 600
 * Art. 20, its on-board notation; audit 228 KRL-09), whatever the file's ship date says; before it, the file's. */
export const leftOn = (s: Pick<Shipment, "etd">, tr?: Pick<Doc, "date" | "onBoard" | "ebl">) => (tr ? shippedOn(tr) : undefined) ?? s.etd;
/** The ship date asked moves off the day the transport document in shows the goods shipped (UCP 600 Art. 20), and the
 * one moving it is not the carrier who issued it: a reason is given, and the history keeps it (audit 228 KRL-09). */
export const offTheBill = (st: Pick<State, "docs"> & Partial<Pick<State, "papers">>, s: Shipment, org: string, etd?: string) => {
  const tr = transportDoc(st, s), on = tr ? shippedOn(tr) : undefined;
  return !!etd && !!on && kwDay(etd) !== kwDay(on) && ![transportRow(s)?.owner, s.line, s.agent].includes(org);
};

/** A new bill of lading, pre-filled from the file: the parties, ports, goods from the invoice, containers, freight. */
export function blDraft(st: Pick<State, "orgs" | "docs">, s: Shipment, issuer: string, source: BlForm["source"] = "form"): BlForm {
  const house = st.orgs[issuer]?.kind !== "carrier";
  const initials = (st.orgs[issuer]?.short.en.match(/\b[A-Za-z]/g) ?? ["S"]).slice(0, 3).join("").toUpperCase();
  // the shipper's own papers, as its shipping instructions: never a document someone else sent (docs/adr/0014)
  // (a line or forwarder sees the shipper's packing list on the file without its checklist row: found among the file's
  // documents then)
  const own = (t: DocType) => {
    const d = docOf(st, s, t) ?? s.docs.map((id) => st.docs[id]).filter((x) => x?.type === t).sort((a, b) => a.at.localeCompare(b.at)).pop();
    return d && d.submittedBy === s.exporter ? d : undefined;
  };
  const plDoc = fabricating() ? docOf(st, s, "PL") : own("PL");
  // the goods as the invoice describes them, with the packages and weights it gives (Customs Instruction 43/2024) or else
  // the packing list counts
  const inv = own("INV")?.lines ?? [], pl = plDoc?.lines ?? [];
  const counted = inv.map((l, i) => {
    const p = pl.length === inv.length ? pl[i] : pl.find((x) => x.hs === l.hs && x.desc.en === l.desc.en);
    return p ? { ...l, packages: l.packages || p.packages, grossKg: l.grossKg || p.grossKg, kind: l.kind || p.kind } : l;
  });
  const lines = fabricating() ? (s.lines.length ? s.lines : pl) : counted.length ? counted : pl;
  const goods = lines.length
    // the real product leaves the volume to the issuer, and the kind of package where the shipper's papers don't give it:
    // nothing guessed onto a bill (the kind they give is the shipper's instruction: run C10, "40 cartons" left blank)
    ? lines.map((l) => ({ desc: l.desc.en, packages: l.packages, kind: (l.kind && PACKAGE_KINDS[l.kind]?.name.en.toLowerCase()) || (fabricating() ? "cartons" : ""), grossKg: l.grossKg, cbm: fabricating() ? Math.round(l.grossKg / 18) / 10 : 0, hs: l.hs.slice(0, 6) }))
    : [{ desc: s.goods.en, packages: plDoc?.packages ?? 0, kind: fabricating() ? "packages" : "", grossKg: plDoc?.grossKg ?? 0, cbm: 0, hs: "" }];
  const boxes = containerList(readContainers(s));
  const kind = suggestKind(s, (b) => eblReady(st, b));
  // under FOB and FAS the named place is the port the goods are loaded at
  const terms = incotermOf(s.incoterm), atPort = /^(FOB|FAS)$/.test(terms.rule) ? terms.place : "";
  const asked = s.payment === "lc" ? creditDoc(st, s)?.consigneeAsked : undefined;
  return {
    issuer, house, source, state: "draft", number: fabricating() ? `${initials}${house ? "H" : ""}${s.id.slice(-4)}26` : "",
    // under a letter of credit, to the order of the bank that issued it (it endorses the bill to the importer once paid);
    // under a collection, to the shipper's own order, endorsed through the banks (a bank is consignee only with its
    // agreement, URC 522, Art. 10(a)); the parties may agree otherwise, and the issuer writes what they instructed
    // (or as the credit asks it, field 46A: to the shipper's order, or the applicant; B6, 8 November)
    shipper: s.exporter, consignee: s.payment === "lc" ? (asked === "order_shipper" && kind !== "swb" ? s.exporter : asked === "applicant" ? s.importer : creditBank(st, s) ?? s.importer) : s.payment === "cad" && kind !== "swb" ? s.exporter : s.importer, toOrder: kind !== "swb",
    // the importer, the holder of the import licence: a credit's applicant, as credits ask ("notify applicant"), and the
    // name a bill to order must carry where it names no one else of the importer's (audit 228 KDT-01)
    notify: s.importer,
    vessel: s.refs.vessel ?? "", voyage: s.refs.voyage ?? "", pol: s.origin.place?.en || atPort || "", ...(s.origin.locode ? { polCode: s.origin.locode } : atPort && s.termsCode ? { polCode: s.termsCode } : {}), pod: s.post, onBoard: s.etd ?? "", eta: s.eta ?? "",
    containers: boxes.map((no, i) => ({ no, seal: fabricating() ? `SL${(hash(s.id + no + i).replace(/\D/g, "") + "0000000").slice(0, 7)}` : "" })),
    // containers the file knows are the goods' own; with none known, the issuer says (the demo's story has its own)
    shared: boxes.length ? false : fabricating() ? true : undefined,
    // (the marks as the shipper's own invoice or packing list prints them, as its goods are: manual run 4, M42)
    goods, marks: fabricating() ? `${st.orgs[s.importer]?.short.en ?? ""} / ${s.id}`.toUpperCase() : own("INV")?.marks?.trim() || plDoc?.marks?.trim() || "",
    freight: sellerCarries(s.incoterm) ? "prepaid" : "collect", kind, notes: [], version: 1,
    // on paper, the usual full set of three originals, which the issuer changes to what it issues
    ...(kind !== "ebl" && kind !== "swb" ? { originals: 3 } : {}),
    // a full container is taken at the yard; cargo in a shared one at the freight station
    ...(boxes.length || fabricating() ? { receipt: boxes.length ? "CY" as const : "CFS" as const, delivery: boxes.length ? "CY" as const : "CFS" as const } : {}),
    booking: fabricating() ? `BK${hash(`${s.id}bk`).replace(/\D/g, "").slice(0, 8)}` : "", terms: st.orgs[issuer]?.carrier?.terms ?? "",
  };
}

/** The request went out when the file opened: chasing it within 12 hours is too soon. */
export const justAsked = (s: Shipment, now = clock()) => now - new Date(s.createdAt).getTime() < PERIODS.freshFileHours * 3_600_000;
/** A party asked for documents on the file within the last day: by the file's opening, or by its own request since. */
export const askedRecently = (requests: Request[], s: Shipment, org: string, now = clock()) =>
  justAsked(s, now) || requests.some((r) => r.shipment === s.id && r.to === org && now - new Date(r.at).getTime() < 864e5);
/** Someone on the buyer's side (or Sila, as things fell due) reminded this party in the last day: a request Sila made as
 * the file moved on (the credit came in, the agent was named) is no reminder. */
export const remindedToday = (requests: Request[], s: Shipment, org: string, now = clock()) =>
  requests.some((r) => r.shipment === s.id && r.to === org && !!r.reminded && now - new Date(r.reminded).getTime() < 864e5);

export { arrivalAhead, arrivalCome, datesInOrder, datesInReach, hasArrived } from "./arrival";

/**
 * The goods travel under a forwarder's house bill (a house air waybill by air): the forwarder's agent at arrival takes
 * them from the carrier against the master bill and releases them to the consignee against the house bill, so the
 * delivery order is its to issue, not the carrier's agent's; so under a multimodal bill into a Kuwaiti port or the
 * airport. Known once the bill is in, or drafted in Sila.
 */
export function underHouseBill(st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist">): boolean {
  if (s.bl) return s.bl.house;
  const row = transportRow(s), d = row?.doc ? st.docs[row.doc] : undefined, by = d ? st.orgs[d.issuer] : undefined;
  // (its sender said whose it is: the forwarder's own house bill, or the carrier's it passes on; audit t3-08)
  if (d?.issuedAs) return d.issuedAs === "house";
  // (a multimodal bill is the forwarder's own, whoever sent it in: its agent at arrival takes the goods from the last
  // carrier and releases them against it, UCP 600 Art. 19)
  return !!d && (HOUSE_BILLS.includes(d.type) || d.type === "FBL" || (by?.kind === "trading" && by.profile === "forwarder"));
}
/**
 * The file's transport document will be a forwarder's house bill: it is under one already, or its row is the file's
 * forwarder's to send (a forwarder issuing its own bill; run J: the forwarder's air waybill form asked it for the
 * airline's cargo agent, where the delivery order comes from its own agent at the airport).
 */
export function houseBillExpected(st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist"> & Partial<Pick<Shipment, "forwarder">>): boolean {
  if (underHouseBill(st, s)) return true;
  const row = transportRow(s), by = row ? st.orgs[row.owner] : undefined;
  return !!row && !row.doc && (row.type === "FBL" || (!!s.forwarder && row.owner === s.forwarder && by?.kind === "trading" && by.profile === "forwarder"));
}
/** Who issues the file's delivery order at arrival, by role (catalog.ts agentName). */
// (a forwarder's own bill counts as one before it is in: the agent it names is told so as the bill comes in, run J)
export const agentOf = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist" | "mode"> & Partial<Pick<Shipment, "forwarder" | "bulk">>): Bi => agentName(s, houseBillExpected(st, s));
/** Who issues the file's delivery order, by role, as a message (agentOf's words). */
export const agentPartOf = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist" | "mode"> & Partial<Pick<Shipment, "forwarder" | "bulk">>) => agentPart(s, houseBillExpected(st, s));
/** The file's agent as a message value: the company once the file names one, its part (agentOf) until then. */
export const agentIs = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist" | "mode" | "agent"> & Partial<Pick<Shipment, "forwarder" | "bulk">>) =>
  ({ org: s.agent ?? "", or: agentPart(s, houseBillExpected(st, s)) });
/** A step's or a row's party when the file doesn't name it yet: the carrier's agent, before the booking names one
 * (named for a reader by agentOf). */
/**
 * The file's agent as it opens: by sea or air, a forwarder in Kuwait issues the delivery order for its own bill at arrival;
 * one abroad has an agent here, whom its transport document names. One rule for the opening (actions.ts createShipment)
 * and the new-file wizard's preview of who is asked for what.
 */
export const agentAtOpening = (mode: Mode, forwarder: string | undefined, country: string | undefined): string | undefined =>
  hasAgent(mode) && forwarder && country === HOME.country ? forwarder : undefined;
export const UNNAMED_AGENT = "~agent";
/** A customs broker the file has yet to name: the declaration's acts are a broker's whoever names it (OD-12; audit run
 * 2 t3-17), never the importer's while none is named */
export const UNNAMED_BROKER = "~broker";
/** What the carrier's agent gives the file as the goods arrive: the arrival notice, the delivery order, the papers of a
 * transit or a temporary entry, the master bill under a house bill. */
export const AGENT_ISSUES: DocType[] = ["ARRIVAL", "DO", "PRE", "TEMP", "MASTER"];
/**
 * Who issues an item into the file. What the carrier's agent issues is held, until the file names the agent, by whoever
 * collects it meanwhile (ownerOf: the broker or the importer, who may upload it), yet it is still the agent's to issue:
 * every reader that says who sends a row asks this, never the row's holder (manual run 1, 15 November: the broker's
 * preview said the importer sends the delivery order where the importer's own file says the shipping agent does).
 */
export const issuerOf = (s: Pick<Shipment, "agent">, i: Pick<ChecklistItem, "type" | "owner" | "doc">): string =>
  !s.agent && !i.doc && AGENT_ISSUES.includes(i.type) ? UNNAMED_AGENT : i.owner;
/** Who sends a row, as every screen names it: the agent at arrival until the file names it (issuerOf), else the company
 * its holder handed it to, else its holder (rowSender). A screen never reads a row's holder to say who sends it. */
export const senderOf = (s: Pick<Shipment, "agent" | "handedTo" | "billKind"> & Partial<Pick<Shipment, "importer" | "broker" | "clientOff">>, i: Pick<ChecklistItem, "type" | "owner" | "doc" | "key" | "question">): string =>
  issuerOf(s, i) === UNNAMED_AGENT ? UNNAMED_AGENT : rowSender(s, i);
/** The company a row is asked of (its holder): who may hand it over, or have it added for it. Who issues it is issuerOf,
 * who sends it senderOf, who owes it owedBy. */
export const heldBy = (i: Pick<ChecklistItem, "owner">, org: string) => i.owner === org;
/** The file's agent at arrival as a role, as the parties are listed: under a forwarder's house bill the forwarder's agent,
 * else the carrier's ("Airline's cargo agent", "Shipping agent"); run J, 10 November. */
export const agentRoleOf = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "bl" | "checklist" | "mode"> & Partial<Pick<Shipment, "forwarder" | "bulk">>): Bi =>
  s.mode !== "land" && houseBillExpected(st, s) ? houseAgentRole(s) : agentRole(s);

export const uid = (p: string) => newId(p);

const sumBy = (ls: Line[], k: keyof Line) => ls.reduce((a, l) => a + (l[k] as number), 0);

/**
 * The document Sila reads from a submitted file. In the prototype a "file" is generated from the shipment's goods,
 * carrying the demo flaws until the sender corrects them.
 */
/**
 * The seller's bank a document asks, where money moves on it: the proforma's paid in advance (the importer pays into its
 * account, TRADE-FLOWS P1.1) or under a credit (advised and paid through it, P4.2); the commercial invoice's on open
 * account (paid against it on its due date, P2.4). Nowhere else: under a collection the banks pay.
 */
export const asksBank = (type: DocType, payment?: Payment) => (type === "PROFORMA" && (payment === "advance" || payment === "lc")) || (type === "INV" && payment === "open");
/**
 * What a credit calls for unless the applicant ticks more, as its request to its bank (TRADE-FLOWS P4.2: the applicant
 * names the documents and their wording on its bank's form): the commercial invoice, worded so it gives what stands for
 * the certificate of origin and the packing list at customs (Customs Instruction 43/2024, creditInvoiceWording), the
 * transport document, the insurance certificate under CIF and CIP; a certificate of origin only for a duty-free origin
 * (the GCC's, the Arab one), a packing list only for food, each owed whatever the invoice gives (the owner, 31 October).
 * A credit the applicant asked available by acceptance calls for the beneficiary's draft too, drawn on the bank that
 * accepts it: that acceptance is how the credit is honoured (UCP 600 Art. 2 "honour" (c), 6(c), 7(a)(iv); FE-106).
 */
export function creditCallsFor(st: Pick<State, "docs"> | undefined, s: Pick<Shipment, "mode" | "incoterm" | "origin" | "billKind" | "payment" | "collection" | "lines" | "checklist" | "category" | "id" | "creditAsked"> & { multimodal?: true; bulk?: boolean }): DocType[] {
  const transport = transportDocType(s);
  const food = st ? foodOnFile(st, s as Shipment) : s.category === "food" || s.category === "meat";
  // in bulk, the weight certificate stands where the packing list would (the file asks it in its place, B-WEIGHT): the
  // credit calls for it, never for packages a bulk cargo hasn't (manual run 18)
  return ["INV", ...(s.bulk ? ["WEIGHT" as DocType] : food ? ["PL" as DocType] : []), ...(originGroup(s.origin.country) !== "other" ? ["COO" as DocType] : []), transport, ...(termsOf(s.incoterm)?.insures === "seller" ? ["INSCERT" as DocType] : []),
    ...(s.payment === "lc" && s.creditAsked?.availableBy === "acceptance" ? ["BOE" as DocType] : [])];
}
/** The documents a collection usually lists, or a credit may call for: the commercial set and the transport document. */
export function bankDocsFor(s: Pick<Shipment, "mode" | "incoterm" | "origin" | "billKind" | "payment" | "collection"> & { multimodal?: true }): DocType[] {
  const transport = transportDocType(s);
  // against acceptance, the draft the buyer accepts goes with the documents (URC 522 Art. 7); against payment, the sight
  // draft, where the seller drew one (a collection lists only what is on its file: bank.ts bankCalls)
  return ["INV", "PL", "COO", transport, ...(termsOf(s.incoterm)?.insures === "seller" ? ["INSCERT" as DocType] : []), ...(s.payment === "cad" ? ["BOE" as DocType] : [])];
}

export function readDocument(
  s: Shipment, type: DocType, submittedBy: string, person: string, at: string,
  opts: { flaws?: string[]; number?: string; issuer?: string; source?: Doc["source"]; extra?: Partial<Doc> } = {},
): Doc {
  // the demo's made-up documents date themselves from the file's dates, or from today while they aren't known
  const etd = s.etd ?? new Date(clock()).toISOString(), eta = s.eta ?? addDays(etd, 21);
  // the real product: the document holds what its sender stated, and nothing made up
  if (!fabricating()) {
    const rid = uid("DOC");
    return {
      id: rid, type, number: opts.number ?? "", shipment: s.id, issuer: opts.issuer ?? submittedBy, submittedBy, person, at, version: 1,
      fingerprint: digest(`${rid}|${type}|${s.id}|${at}`), source: opts.source ?? "member", date: at, ...opts.extra,
    };
  }
  const flaws = opts.flaws ?? [];
  // a document states its own lines: no stand-in marks
  const lines: Line[] = linesOf(s).map(({ estimate: _, ...l }, i) => (flaws.includes("hs") && i === 0 ? { ...l, hs: l.hs.slice(0, 10) } : l));
  const total = sumBy(lines, "value");
  const packages = sumBy(lines, "packages");
  const gross = sumBy(lines, "grossKg");
  const net = sumBy(lines, "netKg");
  const id = uid("DOC");
  const base: Doc = {
    id, type, number: opts.number ?? docNumber(s, type), shipment: s.id, issuer: opts.issuer ?? submittedBy, submittedBy, person, at, version: 1,
    fingerprint: digest(`${id}|${type}|${s.id}|${at}|${flaws.join(",")}`), source: opts.source ?? "member", date: at,
  };
  // food: the packing list gives each item's batch, production and expiry dates; the health certificate covers them
  const food = lines.map((l, i) => (isFoodBy(lineOf(l.hs)?.agencies ?? []) && !l.batch
    ? { ...l, batch: `${l.hs.slice(0, 4)}-${hash(`${l.hs}|${s.id}|${i}`).slice(-5).toUpperCase()}`, produced: addDays(etd, -30 - i * 7), expires: addDays(etd, 365 - i * 60) } : l));
  const kucasQty = lines.reduce((n, l) => n + l.qty, 0);
  // a transport document, the sea waybill as much as the bills (catalog.ts TRANSPORT_ITEMS): its vessel and voyage on one by
  // sea (SEA_BILLS), its flight on an air waybill; where the goods are discharged, the file's post (the sheet's box 20 read
  // "—" on every file made here: manual run 4.4)
  if (TRANSPORT_ITEMS.includes(type))
    return { ...base, packages, grossKg: gross, consignee: flaws.includes("consignee") ? s.forwarder ?? s.exporter : s.importer, pol: leavesFrom(s), ...(POSTS[s.post] ? { pod: { ...POSTS[s.post].name } } : {}), container: s.refs.container, plate: s.refs.plate, vessel: SEA_BILLS.includes(type) ? s.refs.vessel ?? VESSEL[s.id.length % VESSEL.length] : undefined, voyage: SEA_BILLS.includes(type) ? s.refs.voyage : undefined, flight: type === "AWB" ? s.refs.flight ?? "KU 382" : undefined,
      // (a bill of title under a credit or a collection, made out to order as those usually ask: audit DCT-03)
      ...(TITLE_BILLS.includes(type) && throughBanks(s) ? { madeOut: "to_order" as const } : {}), ...opts.extra };
  switch (type) {
    case "INV": return { ...base, currency: s.currency, incoterm: s.incoterm, lines, total, packages, grossKg: gross, netKg: net, ...(s.payment === "lc" ? { creditRef: docNumber(s, "LC") } : {}), ...opts.extra };
    case "PL": return { ...base, lines: food, packages, grossKg: flaws.includes("weight") ? gross - 360 : gross, netKg: net, ...opts.extra };
    case "HEALTH": {
      const covered = food.filter((l) => l.batch);
      return { ...base, issuingBody: FOOD_AUTHORITY[s.origin.country] ?? catalogued("engine.t35"), verifyRef: `HC-${s.origin.country}-${hash(`${s.id}hc`).slice(-6).toUpperCase()}`,
        produced: covered.map((l) => l.produced!).sort().pop(), covers: { packages, netKg: net, batches: covered.map((l) => l.batch!) }, ...opts.extra };
    }
    case "COO": {
      // a GCC or Arab certificate, for goods of those origins, names the exporter as the producer
      const where = lines[0]?.origin ?? s.origin.country, group = originGroup(where);
      // (a GCC certificate from the State's government agency, never a chamber: UEA Art. 3.2, guide.ts cooIssuer)
      const issuer = group === "gcc" ? (where === "SA" ? catalogued("engine.t36") : catalogued("engine.t37"))
        : CHAMBER[where] ?? catalogued("engine.t38");
      return { ...base, lines, legalised: !flaws.includes("legalisation"), issuingBody: issuer,
        form: group === "other" ? "general" : group, issuedIn: where, ...(group !== "other" ? { producer: s.exporter } : {}), ...opts.extra };
    }
    case "EXPORTDECL": {
      // the exporting country's declaration: values usually free on board, so below an invoice that includes freight
      const cc = s.origin.from ?? s.origin.country, fob = sellerCarries(s.incoterm) ? 0.96 : 1;
      const out = lines.map((l) => ({ ...l, value: Math.round(l.value * fob * 100) / 100 }));
      const eu = ["ES", "DE", "IT", "FR", "NL", "BE", "PL", "PT"].includes(cc);
      const ref = hash(`${s.id}ex`).slice(-12).toUpperCase();
      return { ...base, number: eu ? `26${cc}${ref.slice(0, 4)}E${ref.slice(4)}7` : `EX-${cc}-26-${ref.slice(-8)}`, issuingBody: EXPORT_CUSTOMS[cc] ?? renderBi(msg("engine.readDocument.1", { cc: { country: cc } })),
        currency: s.currency, lines: out, total: sumBy(out, "value"), packages, grossKg: gross, netKg: net, date: addDays(etd, -2), ...opts.extra };
    }
    case "KTIR": {
      const body = INSPECTION_BODY[s.origin.country] ?? "SGS";
      return { ...base, body, issuingBody: fragment(msg("engine.readDocument.2", { body: { code: `${body}` } })), inspectedAt: at,
        covers: { models: lines.map((l) => l.model).filter(Boolean) as string[], qty: kucasQty }, ter: { number: `TER-${hash(`${s.id}ter`).slice(-6).toUpperCase()}`, tested: addDays(at, -240) }, ...opts.extra };
    }
    case "GTEC": {
      const body = NOTIFIED_BODY[s.origin.country] ?? "Intertek";
      return { ...base, issuingBody: fragment(msg("engine.readDocument.3", { body: { code: `${body}` } })),
        verifyRef: `GCTS-${hash(`${s.id}gcts`).slice(-10).toUpperCase()}`, validUntil: addDays(at, 365), covers: { models: lines.map((l) => l.model).filter(Boolean) as string[] }, ...opts.extra };
    }
    case "DO": return { ...base, issuingBody: catalogued("engine.t39"), validUntil: addDays(eta, 10), ...opts.extra };
    // the importer's copy of its credit: a little over the goods' value, shipment soon after the sailing, expiry after arrival
    case "LC": return { ...base, issuingBody: catalogued("engine.t40"), currency: s.currency, total: Math.ceil((total * 1.05) / 100) * 100,
      latestShipment: addDays(etd, 2), validUntil: addDays(eta, 15), calls: bankDocsFor(s), ...opts.extra };
    // the forwarder's freight to Kuwait, in the file's currency: a share of the goods' value (illustrative)
    case "FREIGHT": return { ...base, issuingBody: catalogued("engine.t41"), currency: s.currency, total: Math.round(total * (s.mode === "air" ? 0.12 : 0.06)), ...opts.extra };
    case "INSCERT": case "INSPOL": return { ...base, currency: s.currency, premium: Math.round(total * 1.1 * 0.0015 * 100) / 100, ...opts.extra };
    case "ARRIVAL": {
      const boxes = (s.refs.container ?? "").split(",").filter((x) => x.trim()).length || 1;
      const fils = (parseInt(hash(s.id + "an").slice(0, 4), 16) % 40) * 250; // the agent's figure, to the fils
      return { ...base, vessel: s.refs.vessel ?? VESSEL[s.id.length % VESSEL.length], charges: 145 + boxes * 95 + fils / 1000, arrives: eta, freeUntil: addDays(eta, 5), returnBy: addDays(eta, 14), ...opts.extra };
    }
    // the GCC declaration at the first point of entry: its duty's entitlement number, from its barcode
    case "ENTRYDECL": return { ...base, lines, entitlement: hash(`${s.id}|entitlement`).replace(/\D/g, "").padEnd(10, "7").slice(0, 10), ...opts.extra };
    default: return { ...base, ...opts.extra };
  }
}

const VESSEL = ["COSCO Shipping Taurus", "MSC Aurora", "Al Murabba", "Maersk Kensington"];
/** Who issues food export health certificates, by exporting country. */
const FOOD_AUTHORITY: Record<string, Bi> = {
  IN: catalogued("engine.t42"),
  SA: catalogued("engine.t43"),
  CN: catalogued("engine.t44"),
  TR: catalogued("engine.t45"),
};
/** The GSO notified body that certified the models, by exporting country (demo). */
const NOTIFIED_BODY: Record<string, string> = { CN: "SGS", TR: "Intertek", ES: "Bureau Veritas", TH: "Intertek", AE: "Intertek", DE: "TÜV Rheinland" };
/** The PAI-approved body that usually inspects KUCAS goods before shipment, by exporting country (demo). */
const INSPECTION_BODY: Record<string, string> = { CN: "SGS", ES: "Bureau Veritas", TH: "Intertek", TR: "TÜV SÜD", AE: "Intertek", DE: "TÜV Rheinland" };

/**
 * The goods on a file. Opened without them (the importer doesn't have the invoice yet), they come from the
 * supplier's invoice; in the prototype, from a stand-in line built from the description and the type of goods.
 */
export function linesOf(s: Shipment): Line[] {
  if (s.lines.length || !fabricating()) return s.lines;
  return standInLines(s.id, s.goods, s.origin.country, [GOODS[s.category].line]);
}

/**
 * Goods lines for codes the importer gave when it opened the file (or the usual line for the type of goods), with
 * quantities and weights to stand in for the supplier's; the value, when the importer gave one, spread across them.
 */
/** A value spread over n lines in whole cents, the last taking what is left, so the lines add up to it exactly (run C13:
 *  USD 45,400 over three lines read back as 45,399.99). */
export function spread(value: number | undefined, n: number, i: number): number {
  if (!value || n < 1) return 0;
  const cents = Math.round(value * 100), each = Math.floor(cents / n);
  return (i === n - 1 ? cents - each * (n - 1) : each) / 100;
}
export function standInLines(id: string, goods: Bi, origin: string, codes: string[], value?: number): Line[] {
  // the real product: only what the importer gave (the codes, the origin, the value spread across them)
  if (!fabricating()) return codes.map((hs, i) => ({
    // each line by its name in Kuwait's tariff; a code it doesn't hold, by the goods and its place
    desc: lineOf(hs) ? lineName(lineOf(hs)!) : codes.length > 1 ? fragment(msg("word.numbered", { goods: { text: goods }, n: { code: `${i + 1}` } })) : goods, hs, qty: 0, unit: "", unitPrice: 0,
    value: spread(value, codes.length, i), netKg: 0, grossKg: 0, packages: 0, origin, estimate: true as const,
  }));
  return codes.map((hs, i) => {
    const h = parseInt(hash(i ? `${id}${i}` : id).slice(0, 6), 16);
    const packages = 40 + (h % 160), qty = packages * 10;
    const unitPrice = value ? Math.round((value / codes.length / qty) * 100) / 100 : 8 + (h % 40);
    const desc = codes.length > 1 ? fragment(msg("word.numbered", { goods: { text: goods }, n: { code: `${i + 1}` } })) : goods;
    return { desc, hs, qty, unit: "pcs", unitPrice, value: Math.round(qty * unitPrice * 100) / 100, netKg: packages * 22, grossKg: packages * 25, packages, origin, estimate: true as const };
  });
}

/** The type of goods the agencies in Kuwait's tariff point to, for a file whose codes are known. */
export function goodsOf(kw: KwLine[]): Goods {
  // the kinds the lines' approving bodies mark them as (law.ts), the most demanding first
  const kinds = new Set(kw.flatMap((l) => l.agencies.map(goodsOfNumber)));
  if (kinds.has("food")) return kw.some((l) => onList(MEAT_HS, l.code)) ? "meat" : "food";
  for (const g of ["agri", "medical", "radio", "chemicals"] as const) if (kinds.has(g)) return g;
  if (kinds.has("regulated") || kw.some((l) => l.decree !== undefined)) return "regulated";
  return "general";
}
/** The customs administration that takes export declarations, by exporting country. */
const EXPORT_CUSTOMS: Record<string, Bi> = {
  ES: catalogued("engine.t46"),
  TH: catalogued("engine.t47"),
  CN: catalogued("engine.t44"),
  TR: catalogued("engine.t48"),
  IN: catalogued("engine.t49"),
  DE: catalogued("engine.t50"),
  AE: catalogued("engine.t51"),
  SA: catalogued("engine.t52"),
};
const CHAMBER: Record<string, Bi> = {
  CN: catalogued("engine.t53"),
  IN: catalogued("engine.t54"),
  TR: catalogued("engine.t55"),
  AE: catalogued("engine.t56"),
  SA: catalogued("engine.t57"),
  DE: catalogued("engine.t58"),
  TH: catalogued("engine.t59"),
  ES: catalogued("engine.t60"),
  EG: catalogued("engine.t61"),
  JO: catalogued("engine.t62"),
  OM: catalogued("engine.t63"),
};

export function docNumber(s: Shipment, type: DocType) {
  const k = s.id.slice(-4);
  // (a bill of lading, an eBL or a multimodal bill: numbered from the bill's reference, catalog.ts TITLE_BILLS)
  if (TITLE_BILLS.includes(type)) return s.refs.bl ?? `BL${k}`;
  switch (type) {
    case "INV": return s.refs.invoice ?? `${s.exporter.slice(0, 3).toUpperCase()}-INV-26-${k}`;
    case "PL": return (s.refs.invoice ?? `${s.exporter.slice(0, 3).toUpperCase()}-INV-26-${k}`).replace("INV", "PL");
    case "COO": return `CO-${s.origin.country}-26-${hash(s.id + "co").slice(-6).toUpperCase()}`;
    case "ARRIVAL": return `AN-${s.refs.bl ?? k}`;
    case "AWB": return s.refs.awb ?? `229-${k}`;
    case "CMR": return s.refs.cmr ?? `CMR-${k}`;
    case "DO": return s.refs.do ?? `DO-${s.post.slice(0, 3).toUpperCase()}-26-${k}`;
    case "PRE": return s.refs.pre ?? `PC-26-${k}`;
    case "LC": return `LC-26-QB-${hash(s.id + "lc").replace(/\D/g, "").slice(-5).padStart(5, "0")}`;
    default: return `${type}-26-${hash(s.id + type).slice(-6).toUpperCase()}`;
  }
}

/** Events are hash-chained, as in the existing ledger component. */
export function addEvent(s: Shipment, at: string, action: Bi, actor: Bi & { org?: string }, audience?: LedgerEvent["audience"], docType?: DocType) {
  const prev = s.events[s.events.length - 1]?.hash ?? "0".repeat(64);
  s.events.push({ seq: s.events.length + 1, at, action, actor: { en: actor.en, ar: actor.ar }, ...(actor.org ? { by: actor.org } : {}), hash: digest(prev + at + action.en), anchored: false, ...(audience ? { audience } : {}), ...(docType ? { docType } : {}) });
}
