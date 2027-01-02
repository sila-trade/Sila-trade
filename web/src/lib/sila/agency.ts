import { msg, renderBi, fragment, counted, type Msg } from "./msg";
import { spellOut, spelled } from "./spell";
import { kwDay, kwDays, validYearsFrom } from "../format";
import { agenciesOn, clock, deskActs, deskOn, deskPreview, sideShared } from "./env";
import { type Bi, arFem, lowerFirst, unitIn } from "../i18n";
import { certLines, docOf, exceptedWords, MADE_FROM, fileContainers, openedBefore, hasArrived, healthCover, isDeclared, isOpen, issuedAfterShipping, landIn, measuresOn, RELEASED_BY, ruleApplies, CHECK, wholeBan } from "./engine";
import { called, DESK, type Desk, type DeskCheck, GERMPLASM, MEDICAL_DEVICES, type Step, VET_POSTS } from "./desk";
export { PLAN_RULES } from "./desk";
import { approvedBody, DOC, GMARK_LIST2, HALAL_HS, insuresAtChoice, MEAT_HS, onList, RULES, VEHICLES } from "./catalog";
import { CHILLED_MEAT, GC_TOYS, HIGH_RISK, KUCAS_GROUP_III, LIVE_ANIMALS } from "./regulation/lists";
import { meets, type Trigger } from "./regulation/trigger";
import { agencyOwn } from "./gov";
import { docsOf, REQUIREMENTS } from "./regulation";
import { authoritiesOf, authority, authorityOf, desksOf, type BodyId, bodyName, bodyOf, type Cite, cite, citeText, decisionLaw, INSTRUMENTS, isFoodBy, noExpiry } from "./law";
import { dotted, goodsName, lineOf, tariffNamed, type KwLine } from "./tariff";
import { invoiceStatesUnderCredit } from "./bank";
import { reachesBodies } from "./reach";
import { finalOutcome, type AgencyPath, type AgencySide, type ChecklistItem, type DocType, type Line, type Measure, type Org, type Outcome, type Shipment, type State } from "./types";
import { catalogued } from "./catalogued";



// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

// The agencies that approve goods besides customs see what is coming to them before it arrives: the files whose goods
// Kuwait's tariff sends to them, with their documents checked against the agency's own rules, so they can have
// mistakes corrected before the goods land, and plan the inspection so the importer and broker know what is coming.
// Their decisions (the warehouse release, the release itself) are made in their own systems; Sila carries the
// importer's request and records the decision with the agency's reference.
//
// PAFN: Ministerial Resolution 6/2023 on imported food (in force 1 Sep 2023): documents (Art. 15, 18–27), inspection
// (Art. 29–31), the path by risk (Art. 1, 6, 32), samples and the lab (Art. 34–42), temporary release (Art. 46, 49, 56),
// seizure grounds (Art. 54).
// PAI: the Kuwait Conformity Assurance Scheme (KUCAS) guidelines: the inspection report from an approved body before
// shipment, the technical evaluation behind it (2 years; 3 for CB reports), clearance approval on documents or local
// inspection and testing, temporary clearance while tests run, exemptions.

export { bodyOf } from "./law";

/**
 * How a body checks and decides on the goods it approves: its desk (desk.ts), the one model every desk runs on. An
 * agency put on Sila before its desk was written (OWN) sees the files that reach it, asks for what it needs, and
 * records the release or refusal its own system decided, with its reference.
 */
type Regime = Omit<Desk, "scheme"> & { scheme: Desk["scheme"] | "own" };
const OWN: Regime = {
  scheme: "own", desk: catalogued("agency.t1"), uses: ["AGENCY"], certificates: [], bookOnDocuments: true, measures: false, decreeLines: false, paths: {}, plan: [], checks: [],
  onDocuments: catalogued("agency.t2"),
  outcomes: { released: { name: catalogued("agency.t3"), final: true }, refused: { name: catalogued("agency.t4"), final: true } },
  decides: (o) => msg("agency.decidesOwn", { o: { text: called(o) } }),
};
/** An agency's desk: by the authority it is, whatever its record's id; OWN for an agency without one. */
export const regimeOf = (o?: Pick<Org, "id" | "agencies">): Regime | undefined => (o?.agencies?.length ? DESK[authority(o)] ?? OWN : undefined);

/** Another body's permits and approvals an agency's rules may name (PAAF's permit for fish PAFN releases): read on the file it is asked on (gov.ts lawAsks), not the agency's own certificates. */
const PERMITS: DocType[] = ["PAAF", "TYPE", "CHEM", "MOH", "COC", "FOOD", "AGENCY"];
/** What each agency approves and looks at in a file, and how it checks the goods at the port. */
const approves = (o: Pick<Org, "id" | "agencies">) => (Object.keys(RELEASED_BY) as DocType[]).filter((t) => RELEASED_BY[t] === bodyOf(o));
const SCOPES = new Map<string, ReturnType<typeof scopeOf>>();
export const agencyScope = (o: Pick<Org, "id" | "agencies">) => {
  // (it follows from the body alone: worked out once per body, as every view of a file asks it per document)
  const k = `${o.id}|${o.agencies?.join(",") ?? ""}`;
  if (!SCOPES.has(k)) SCOPES.set(k, scopeOf(o));
  return SCOPES.get(k);
};
function scopeOf(o: Pick<Org, "id" | "agencies">) {
  const r = regimeOf(o);
  // a body without its own scheme here reads its own permits and certificates (gov.ts)
  // with every document its requirements ask of a file (regulation/requirements.ts): PAFN reads the temperature records,
  // PAAF's permit for fish, the Sudan-dye certificate and the CITES permit for caviar as well as its health certificate
  const law = docsOf(authority(o)).filter((t) => t !== "INV" && t !== "PL" && !PERMITS.includes(t));
  if (!r) return undefined;
  const certificates = r.scheme === "own" ? agencyOwn(o) : [...new Set([...r.certificates, ...law])];
  // what it reads: its certificates, and every other document its desk takes (EPA's release takes the bill of lading)
  return { approves: approves(o), certificates, reads: [...new Set([...certificates, ...r.uses])], paths: Object.keys(r.paths) as AgencyPath[] };
}

/** The plan for the goods on arrival, in the agency's own terms. */
export const pathName = (o: Pick<Org, "id" | "agencies">, p: AgencyPath) => regimeOf(o)?.paths[p] ?? b(p, p);
/** A day and place to expect: always for food (the visual inspection is at the port too); for KUCAS goods unless cleared on documents. */
export const needsBooking = (o: Pick<Org, "id" | "agencies">, p: AgencyPath) => p !== "documents" || (regimeOf(o)?.bookOnDocuments ?? true);
export const bookingKind = (p: AgencyPath): "sample" | "inspection" => (p === "sample" ? "sample" : "inspection");

export const BOOKING: Record<"sample" | "inspection", Bi> = { sample: catalogued("agency.t5"), inspection: catalogued("agency.t6") };

/** Where the agency checks the goods: the importer's warehouse is the other choice, for goods released under undertaking. */
export const PLACES: Bi[] = [catalogued("agency.t7"), catalogued("agency.t8")];

export { APPROVED_BODIES, approvedBody } from "./catalog";

/** The goods lines as the invoice gives them, or the file's own until it arrives. */
// (the file's goods as declared, the codes the importer or its broker corrected among them, before the supplier's invoice
// as it came: an agency's file is one whose declared goods are its own; audit RUN-010)
const linesOf = (st: Pick<State, "docs">, s: Shipment): Line[] => (s.lines.length ? s.lines : docOf(st, s, "INV")?.lines ?? []);
const hs6 = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
/** A sentence carried into another, its first word lower-cased: never a number or a code ("BV-ES-26-1187 was used"). */

/** The agencies Kuwait's tariff names for a file's goods, by KGAC's numbers. */
export function agenciesOf(st: Pick<State, "docs">, s: Shipment): number[] {
  const fromLines = linesOf(st, s).flatMap((l) => lineOf(l.hs)?.agencies ?? []);
  // (a row a rule asked keeps its agency only while that rule still applies to the goods declared: a health certificate
  // sent for dates is no longer the food authority's once the file declares lamps; audit RUN-010)
  const kw = linesOf(st, s).map((l) => lineOf(l.hs)).filter((x): x is KwLine => !!x);
  const asked = (i: ChecklistItem) => { const r = i.addedBy === "rules" && i.rule ? RULES.find((x) => x.id === i.rule) : undefined; return !r || ruleApplies(r, s, kw); };
  const fromItems = s.checklist.filter(asked).flatMap((i) => i.agencies ?? []);
  return [...new Set([...fromLines, ...fromItems])];
}

/** The file needs this agency: one of its goods lines, or an approval on its checklist, is the agency's. */
// (a document another body asked for is that body's question, not this agency's goods)
export const forAgency = (st: Pick<State, "docs">, s: Shipment, o?: Org) => !!o && deskOn(authority(o)) && agencyGoods(st, s, o);
/** This agency acts on Sila (checks, plans, asks, records): its desk's own setting, or the switch (env.ts). */
export const deskActsFor = (o?: Pick<Org, "id" | "agencies">) => !!o && deskActs(authority(o));
/** The agency's own work on a file reaches the other parties (env.ts sideShared); otherwise it stays on its desk. */
export const sideSharedFor = (o?: Pick<Org, "id" | "agencies">) => !!o && sideShared(authority(o));
export { itemOnSila } from "./gov";
/** The file's goods are the agency's, whether or not agencies are on Sila: one of its goods lines, or an approval on its checklist. */
// (the desk the numbers reach by law.ts desksOf, never the numbers its record was given: an EPA desk added with the chemicals'
// number alone sees the waste lines too; audit t6-04)
export const agencyGoods = (st: Pick<State, "docs">, s: Shipment, o?: Org) =>
  !!o?.agencies && (reaches(o, agenciesOf(st, s)) || agencyLines(st, s, o).length > 0
    || s.checklist.some((i) => agencyScope(o)?.approves.includes(i.type) && (!i.question || s.customs.questions.find((q) => q.id === i.question)?.org === o.id)));
/** These tariff agency numbers reach the agency's desk (law.ts desksOf). */
export const reaches = (o: Pick<Org, "id" | "agencies">, numbers: number[]) => desksOf(numbers).includes(authority(o));

/**
 * The bodies whose release the file's goods need besides customs, one per authority: the agencies on Sila the file
 * reaches, and each other body the tariff names for its goods (CCL Art. 24: restricted goods are released only on the
 * competent authority's approval), whether or not it works on Sila.
 */
export function deciders(st: Pick<State, "docs" | "orgs">, s: Shipment): { id: string; org?: Org; name: Bi }[] {
  // (none in the MVP: no agency on Sila, and what a body decides after the filing isn't Sila's to know)
  if (!agenciesOn()) return [];
  const onSila = Object.values(st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(st, s, o));
  const theirs = new Set(onSila.map((o) => authority(o)));
  const others = authoritiesOf(agenciesOf(st, s)).filter((id) => !theirs.has(id)).map((id) => {
    const o = Object.values(st.orgs).find((x) => x.kind === "agency" && !x.removed && authority(x) === id);
    return { id, org: o, name: o?.short ?? bodyName(id as BodyId) };
  });
  return [...onSila.map((o) => ({ id: authority(o), org: o, name: o.short })), ...others];
}

/** What a decision that doesn't end the desk's part means for the goods meanwhile. */
const HELD: Partial<Record<Outcome, Bi>> = {
  temporary: catalogued("agency.t9"),
  released: catalogued("agency.t10"),
  quarantine: catalogued("agency.t11"),
  treat: catalogued("agency.t12"),
  retest: catalogued("agency.t13"),
  relabel: catalogued("agency.t14"),
};

/** A body's decision on the goods as the file holds it, and who put it there. */
export type Decision = { kind: Outcome; ref?: string; on: string; at: string; by: string; org: string; note?: string; from: "desk" | "record" | "release" };
/**
 * A body's decision on the goods: recorded by the broker or the importer from its notice, or by the body on its desk where
 * it works on Sila; the later record stands (its release on the file, however it came, where neither is).
 */
export function decisionOf(st: Pick<State, "docs">, s: Shipment, x: { id: string; org?: { id: string } }): Decision | undefined {
  const desk = x.org ? s.agencies?.[x.org.id]?.outcome : undefined, mine = s.after?.[`decision:${x.id}`];
  if (desk && (!mine || desk.at >= mine.at)) return { kind: desk.kind, ref: desk.ref, on: desk.at, at: desk.at, by: desk.by, org: x.org!.id, note: desk.note, from: "desk" };
  if (mine) return { kind: mine.kind ?? "released", ref: mine.ref, on: mine.on, at: mine.at, by: mine.by, org: mine.org, note: mine.note, from: "record" };
  const it = s.checklist.find((i) => !!i.doc && !!RELEASED_BY[i.type] && authorityOf(RELEASED_BY[i.type]!) === x.id), doc = it ? st.docs[it.doc!] : undefined;
  return doc ? { kind: "released", ref: doc.number, on: doc.at, at: doc.at, by: doc.person ?? "", org: doc.submittedBy ?? "", from: "release" } : undefined;
}

/**
 * Who decides on the goods after the declaration, one line per body: each in its own system (PAFN's Imported Food
 * Department takes the original health certificate). Who opens an agency's transaction is the importer's or its
 * broker's business there, so the wording stays neutral on it.
 */
export function agencyDecidesSaid(st: Pick<State, "docs" | "orgs">, s: Shipment): Msg[] {
  // a body that recorded its decision from its system: what it decided, with its reference; a re-test or a release under
  // undertaking keeps the goods held until the results
  return deciders(st, s).map((d): Msg => {
    const out = decisionOf(st, s, d);
    if (!out) return (d.org ? regimeOf(d.org) ?? OWN : OWN).decides({ short: d.name, name: d.org?.name }, s);
    const what = outcomeName(d.org, out.kind);
    const then = finalFor(d.org, out.kind) ? undefined : HELD[out.kind] ?? HELD.retest!;
    return msg("agency.decided", { o: { text: { en: called({ short: d.name, name: d.org?.name }).en, ar: d.name.ar } }, what: { text: what, noun: true }, ref: { code: `${out.ref}` }, has: { key: then ? "yes" : "no" }, then: { text: then ?? b("", "") } });
  });
}

/** The files an agency sees: ones that reached it before arrival (policy: atAgency), not cancelled, with goods it approves. */
export const agencyFiles = (st: State, o: Org) => st.shipments.filter((s) => (s.customs.shared && !!s.customs.agencies?.includes(o.id) && !s.cancelled && forAgency(st, s, o)) || previewDesk(st, s, o));
/**
 * A file on an agency's desk in the preview (env.ts agencyPreview): one customs has, whose goods are the agency's, read
 * with the documents customs sees. Nothing goes to the agency on the trade's record: no release, no notice.
 */
export const previewDesk = (st: Pick<State, "docs">, s: Shipment, o?: Org) =>
  !!o && deskPreview(authority(o)) && o.kind === "agency" && !o.removed && !s.cancelled && !!s.customs?.shared && !!s.customs.reachedAt && agencyGoods(st, s, o);

/** The goods lines that need the agency (all of them for KUCAS goods the tariff lists under a decree). */
export function agencyLines(st: Pick<State, "docs">, s: Shipment, o: Org) {
  return linesOf(st, s).filter((l) => { const kw = lineOf(l.hs); return reaches(o, kw?.agencies ?? []) || (!!regimeOf(o)?.decreeLines && kw?.decree !== undefined); });
}

/** The file's goods as `reader` reads them, by the one formula that names a file's goods (tariff.ts goodsName): an
 * agency, those it releases (the meat for PAFN, not the lamps on the same file; manual run, 29 November); everyone else,
 * and an agency with none of its own on the file, the file's name. `whole`: not cut short (the file's own title). */
export function goodsFor(st: Pick<State, "docs">, s: Shipment, reader?: Pick<Org, "kind" | "agencies" | "id"> & Partial<Org>, whole = false): Bi {
  const own = reader?.kind === "agency" ? agencyLines(st, s, reader as Org) : [];
  // (every line its own: the file's goods are its goods, by the file's name; round 2 FD-117)
  const kw = own.length < linesOf(st, s).length ? own.map((l) => lineOf(l.hs)).filter((x): x is NonNullable<typeof x> => !!x) : [];
  return kw.length ? goodsName(kw, whole) : whole ? s.goodsWhole ?? s.goods : s.goods;
}

/** The checklist items the agency approves, and the certificates it looks at, in that order. */
export function agencyItems(s: Shipment, o: Org) {
  const a = agencyScope(o);
  if (!a) return { approvals: [], certificates: [] };
  const approvals = s.checklist.filter((i) => a.approves.includes(i.type) || (i.type === "AGENCY" && reaches(o, i.agencies ?? [])));
  const certificates = s.checklist.filter((i) => a.certificates.includes(i.type));
  return { approvals, certificates };
}

/**
 * A desk gets a file when customs does (the owner, 14 December: "agencies see goods the same way customs does, same
 * trigger"): the file shared with customs, once the commercial set is in (the supplier's invoice, and its packing list
 * where the file asks one), which confirms the goods and their value (view.ts reachesBodies). One moment for every
 * body, so customs and the agencies never look at a file at different stages (run C1: PAI's desk was promised the
 * file when the goods shipped while its preview got it with customs).
 */
export const agencyDue = (s: Shipment, _o?: Org): boolean => reachesBodies(s);

/** When the desk gets the file, in words for the importer and its broker, or to the desk itself (`own`: "You get each
 * file", never its own name in the third person, manual run of 30 November). */
export const agencyWhen = (st: Pick<State, "orgs">, o: Org, own = false): Bi =>
  spelled(fragment(msg("agencyRules.agencyWhen.2", { you: { key: own ? "yes" : "no" }, o: { org: o.id } }), { st }));

/** The agency's own approval on the file (food release, conformity certificate) already issued: nothing left to plan. */
export function releaseOf(s: Shipment, o: Org) {
  const { approvals } = agencyItems(s, o);
  return approvals.length > 0 && approvals.every((i) => !isOpen(i)) ? approvals[0] : undefined;
}

/** The agency's release or decision on the file recorded by the agency itself, not for it by the importer's side from
 * its notice (audit KWF-01: the desk said "Released" on what the importer had marked). */
export function agencyOwnRecord(st: Pick<State, "docs">, s: Shipment, o: Org) {
  const rel = releaseOf(s, o), decided = s.after?.[`decision:${authority(o)}`];
  if (rel) return !!rel.doc && st.docs[rel.doc]?.submittedBy === o.id;
  return !!decided && decided.org === o.id;
}

/**
 * A file the agency still acts on: live, its goods not decided by the agency, and its own approval not issued yet. Its
 * desk's open files, and written on each file for the counts by post (server: core/rows.ts).
 */
export const agencyLive = (s: Shipment, o: Org) => {
  const out = s.agencies?.[o.id]?.outcome;
  return !s.cancelled && !(out && finalFor(o, out.kind)) && !releaseOf(s, o) && !s.after?.[`decision:${authority(o)}`];
};

/** The agency plans the goods' arrival on Sila (its scheme is written here); any other body decides in its own system. */
export const agencyPlans = (o: Pick<Org, "id" | "agencies">) => (agencyScope(o)?.paths.length ?? 0) > 0;

/**
 * Where a file sits on the agency's desk: still to check (and plan, for an agency that plans), checked (and planned),
 * or decided. A body that doesn't plan on Sila is done with a file before arrival once its documents are checked.
 */
export function deskTab(s: Shipment, o: Org, now = clock()): "todo" | "planned" | "finished" {
  if (!agencyLive(s, o)) return "finished";
  // only viewing on Sila: by where the goods stand (arriving, arrived), until its decision is on the file
  if (!deskActs(authority(o))) return hasArrived(s, now) ? "planned" : "todo";
  const side = s.agencies?.[o.id];
  return side?.checked && (side.plan || !agencyPlans(o)) ? "planned" : "todo";
}

/** The agencies working on an approval on the file (its documents checked, or a plan made). */
export function sidesFor(st: Pick<State, "orgs">, s: Shipment, it: ChecklistItem): { o: Org; side: AgencySide }[] {
  return Object.entries(s.agencies ?? {}).flatMap(([id, side]) => {
    const o = st.orgs[id];
    // its approvals, and the certificates of its own it reads (the inspection report, the health certificate)
    const a = o && agencyScope(o);
    const mine = o && (a?.approves.includes(it.type) || (it.type !== "COO" && a?.certificates.includes(it.type)) || (it.type === "AGENCY" && it.agencies?.some((x) => o.agencies?.includes(x))));
    return mine && (side.checked || side.booked || side.plan) ? [{ o, side }] : [];
  });
}

// ------------------------------------------------------------------ PAFN: how risky the food is

/** Resolution 6/2023's risk classes (Art. 1), and "unset" for a food its examples don't name: PAFN's system sets its path (Art. 32). */
export type Risk = "high" | "medium" | "low" | "unset";
export const RISK: Record<Risk, Bi> = { high: catalogued("agency.t15"), medium: catalogued("agency.t16"), low: catalogued("agency.t17"), unset: catalogued("agency.t18") };

/**
 * By type, as Resolution 6/2023 Art. 1 names the classes, by example: high, meat of all kinds and their products, birds,
 * poultry, fish, dairy and its products; medium, fruit and vegetables of all kinds, fresh, processed, frozen or chilled,
 * chocolate, pasteurised milk; low, soft drinks, fats and oils, sweets, dry grains and pulses. A kind it doesn't name
 * gets no class here.
 */
export function riskByType(hs: string, desc?: string): { risk: Risk; kind: Bi } {
  const c = hs.replace(/\D/g, "");
  if (/^0401/.test(c) && /pasteuri[sz]ed/i.test(desc ?? "")) return { risk: "medium", kind: catalogued("agency.t19") };
  if (onList(HIGH_RISK, c)) return { risk: "high", kind: catalogued("agency.t20") };
  if (/^(0713|100[1-8])/.test(c)) return { risk: "low", kind: catalogued("agency.t21") };
  if (/^(07|08|20)/.test(c) && !/^(0801|0802)/.test(c)) return { risk: "medium", kind: catalogued("agency.t22") };
  if (/^1806/.test(c)) return { risk: "medium", kind: catalogued("agency.t23") };
  if (/^15/.test(c)) return { risk: "low", kind: catalogued("agency.t24") };
  if (/^1704/.test(c)) return { risk: "low", kind: catalogued("agency.t25") };
  if (/^2202/.test(c)) return { risk: "low", kind: catalogued("agency.t26") };
  return { risk: "unset", kind: catalogued("agency.t27") };
}

/**
 * Whether the importer has brought this product (its 6-digit code) in before, on record: its record from before Sila,
 * and its files declared that were opened before this one (those the viewer sees, and those an agency's projection
 * lists), never this file nor a later one.
 */
function importedBefore(st: Pick<State, "orgs" | "shipments" | "docs">, s: Shipment, l: Line) {
  const imp = st.orgs[s.importer];
  const earlier = (x: { id: string; at: string }) => x.id !== s.id && x.at < s.createdAt;
  return new Set([...(imp?.imported ?? []),
    ...(imp?.declaredFiles ?? []).filter((x) => earlier({ id: x.file, at: x.at })).flatMap((x) => x.hs),
    ...st.shipments.filter((x) => x.importer === s.importer && earlier({ id: x.id, at: x.createdAt }) && isDeclared(x)).flatMap((x) => linesOf(st, x).map((y) => hs6(y.hs)))]).has(hs6(l.hs));
}

/**
 * A line's risk as Resolution 6/2023 sets it: high whatever the food when it is imported for the first time (Art. 6.1)
 * or its records show repeated non-compliance (Art. 6.2: more than one consignment from this supplier refused by PAFN
 * on record); otherwise by its type (Art. 1).
 */
export function lineRisk(st: Pick<State, "orgs" | "shipments" | "docs">, s: Shipment, l: Line, o: Pick<Org, "id">): { risk: Risk; reason: Bi } {
  const t = riskByType(l.hs, l.desc.en);
  const failed = refusals(st, s.exporter, o.id);
  const raised = [
    ...(importedBefore(st, s, l) ? [] : [fragment(msg("agencyRules.firstImport", { imp: { org: s.importer, or: msg("part.importer") } }), { st })]),
    ...(failed.length > 1 ? [fragment(msg("agencyRules.refusedBefore", { n: { n: failed.length }, exp: { org: s.exporter, or: msg("part.supplier") }, last: { date: failed[0].at } }), { st })] : []),
  ];
  return raised.length ? { risk: "high", reason: b(raised.map((x) => x.en).join("; "), raised.map((x) => x.ar).join("؛ ")) } : { risk: t.risk, reason: t.kind };
}

// ------------------------------------------------------------------ measures and outcomes

/**
 * A supplier's consignments the agency refused, newest first: its whole record on Sila. Resolution 6/2023 Art. 6 makes
 * high risk the foods whose record shows repeated non-conformity, and sets no period.
 */
export const refusals = (st: Pick<State, "orgs">, exporter: string, org: string) =>
  (st.orgs[exporter]?.refused ?? []).filter((r) => r.org === org).sort((x, y) => y.at.localeCompare(x.at));

/** Whether an agency's rules provide precautionary measures on products (PAFN Resolution 6/2023 Art. 57–58). */
export const takesMeasures = (o?: Pick<Org, "id" | "agencies">) => !!regimeOf(o)?.measures;

/** The outcomes an agency decides in its own system (PAFN Art. 40–42, 47, 50; KUCAS), recorded on the file. */
export const outcomesOf = (o?: Pick<Org, "id" | "agencies">) => Object.keys(regimeOf(o)?.outcomes ?? {}) as Outcome[];
const OUTCOME_WORDS: Record<Outcome, Bi> = { released: catalogued("agency.t3"), temporary: catalogued("agency.t28"), retest: catalogued("agency.t29"), reexport: catalogued("agency.t30"), destroy: catalogued("agency.t31"), refused: catalogued("agency.t4"),
  quarantine: catalogued("agency.t32"), treat: catalogued("agency.t33"), circulation: catalogued("agency.t34"), relabel: catalogued("agency.t35") };
export const outcomeName = (o: Pick<Org, "id" | "agencies"> | undefined, k: Outcome): Bi => regimeOf(o)?.outcomes[k]?.name ?? OUTCOME_WORDS[k];
/** The article an outcome rests on in the body's own rules ("PAFN Resolution 6/2023, Art. 47"), where its desk names one. */
export const outcomeLaw = (o: Pick<Org, "id" | "agencies"> | undefined, k: Outcome): Bi | undefined => {
  const c = regimeOf(o)?.outcomes[k]?.cite;
  return c?.length ? citeText(c) : undefined;
};
/** What follows an outcome's colon in its name ("…: re-export within 30 days"), said beside the badge that names the
 * outcome; none where its name has no colon. Taken from the name as written, before any screen sets its parts apart. */
export const outcomeDetail = (o: Pick<Org, "id" | "agencies"> | undefined, k: Outcome): Bi | undefined => {
  const n = outcomeName(o, k), part = (x: string) => x.split(":").slice(1).join(":").trim(), en = part(n.en), ar = part(n.ar);
  return en && ar ? { en, ar } : undefined;
};
/**
 * The decision ends the desk's part on the goods: by its own law (the Ministry of Health's release to the licensed
 * warehouse leaves the permission to circulate to come), else as the kind reads (a hold or a re-test doesn't).
 */
export const finalFor = (o: Pick<Org, "id" | "agencies"> | undefined, k: Outcome) => regimeOf(o)?.outcomes[k]?.final ?? finalOutcome(k);
/** The same two, by the body (its authority) whether or not it works on Sila: its law says what a decision means. */
export const outcomeAt = (body: string, k: Outcome): Bi => DESK[body]?.outcomes[k]?.name ?? OUTCOME_WORDS[k];
export const finalAt = (body: string, k: Outcome) => DESK[body]?.outcomes[k]?.final ?? finalOutcome(k);
export const isRefusal = (k: Outcome) => k === "reexport" || k === "destroy" || k === "refused";

const lower = (x: Bi): Bi => ({ en: lowerFirst(x.en), ar: x.ar });
/** A measure in words: "Every consignment of dried chillies from India is sampled for aflatoxins". */
export function measureText(st: Pick<State, "orgs">, m: Measure): Bi {
  // (where from: the exporter the measure names, its country, or any)
  const where = { from: { key: m.exporter && st.orgs[m.exporter] ? "exp" : m.country ? "land" : "any" }, exp: { org: m.exporter ?? "" }, land: { text: m.country ? m.regions?.length ? fragment(msg("word.regionsIn", { regions: { list: m.regions.map((r) => ({ text: r })) }, land: { text: landIn(m.country) } })) : landIn(m.country) : { en: "", ar: "" } } };
  const p = lower(m.product);
  return m.action === "ban"
    ? spelled(renderBi(msg("agencyRules.measureText.1", { p: { text: p }, ...where, hazard: { text: lower(m.hazard) }, ex: { key: m.except ? "yes" : "no" }, exText: { text: m.except ? exceptedWords(m.except) : { en: "", ar: "" } } }), { st }))
    : spelled(renderBi(msg("agencyRules.measureText.2", { p: { text: p }, ...where, hazard: { text: lower(m.hazard) } }), { st }));
}

/** The instrument a measure rests on, where the corpus registers it (MOCI 216/2026), and the customs instruction that
 * relays it at the border (Customs Instruction 18/2026): named on its card (audit CR9-009). */
export function measureLaw(m: Pick<Measure, "org" | "issuer" | "ref">): Bi | undefined {
  const law = decisionLaw(m.issuer ?? m.org, m.ref);
  if (!law) return undefined;
  const relays = INSTRUMENTS.filter((i) => i.relays?.includes(law)).map((i) => i.id);
  return citeText([law, ...relays].flatMap((id) => cite(id)));
}

/** The measures in force on a file's goods (engine.ts measuresOn), of one agency where named. */
export const measuresFor = (st: Pick<State, "docs" | "measures">, s: Shipment, org?: string): Measure[] => measuresOn(st, s).filter((m) => !org || m.org === org);

// ------------------------------------------------------------------ PAI: the KUCAS class

/** Process products (batch-made: chemicals, paints, cement, steel, ceramics, tissue, melamine) are sampled often; the rest seldom. */
export function kucasClass(hs: string): "process" | "non_process" {
  return /^(25|27|32|34|38|3924|48|69|72|73)/.test(hs.replace(/\D/g, "")) ? "process" : "non_process";
}
export const CLASS: Record<"process" | "non_process", Bi> = { process: catalogued("agency.t36"), non_process: catalogued("agency.t37") };

// ------------------------------------------------------------------ the checks

/** `fixed`: a corrected document can put it right (not so for the goods themselves, such as their shelf life). */
export type AgencyCheck = { key: string; label: Bi; state: "pass" | "warn" | "fail" | "pending"; detail: Bi; rule: Bi; cite: Cite[]; doc?: DocType; fixed?: false };

/** Resolution 6/2023's articles, as the corpus holds them (the Arabic text, as gazetted) */
const art6 = (...a: string[]): Cite[] => cite("pafn-res-6-2023", ...a);
const res = (...a: string[]) => citeText(art6(...a));
/** the KUCAS guidelines' sections */
const ks = (...sec: string[]) => cite("kucas-guidelines", ...sec);
/** a check's legal basis: the citations, and the same in words */
const by = (cs: Cite[]) => ({ cite: cs, rule: citeText(cs) });
const waiting = (t: DocType, form: "short" | "name" = "short"): Bi => renderBi(msg("engine.originWaitWords.2", { c: { list: [form === "short" ? { docType: t, short: true } : { docType: t }] } }));
const unitOf = (u?: string): Bi => ({ en: u ?? "", ar: unitIn(u ?? "", "ar") });


function pafnChecks(st: State, s: Shipment, o: Org): AgencyCheck[] {
  const pl = docOf(st, s, "PL"), hc = docOf(st, s, "HEALTH");
  // food lines by their HS codes; a packing list that gives no code for a line counts it as food when the file's goods are
  const isFood = (hs: string) => isFoodBy(lineOf(hs)?.agencies ?? []);
  const fileFood = linesOf(st, s).some((l) => isFood(l.hs));
  const food = (pl?.lines ?? linesOf(st, s)).filter((l) => (l.hs ? isFood(l.hs) : fileFood));
  const out: AgencyCheck[] = [];
  // the packing list gives each item's batch and expiry; food the Gulf standards date by its packing or harvest, that
  // date instead (law.ts noExpiry: fresh onions, rice), by the file's goods for a line that gives no code
  const fileFresh = fileFood && linesOf(st, s).filter((l) => isFood(l.hs)).every((l) => noExpiry(l.hs));
  const fresh = (l: { hs?: string }) => (l.hs ? noExpiry(l.hs) : fileFresh);
  const missing = food.filter((l) => !l.batch || !(fresh(l) ? l.produced || l.expires : l.expires));
  const dated = (ls: { hs?: string }[]) => ({ key: ls.every(fresh) ? "fresh" : ls.some(fresh) ? "both" : "expiry" });
  out.push({ key: "pl", doc: "PL", ...by([...art6("15", "54.1"), ...(food.some(fresh) ? cite("gso-150-2") : [])]), label: renderBi(msg("agencyRules.plDated", { pl: { docType: "PL" }, dated: dated(food) })),
    ...(!pl ? { state: "pending" as const, detail: waiting("PL") }
      : missing.length ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.noBatchExpiry", { items: { list: missing.map((l) => ({ goods: l, n: (pl?.lines ?? linesOf(st, s)).indexOf(l) + 1 })) }, dated: dated(missing) }))) }
        : { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.itemsBatches", { count: counted("item", food.length), batches: { list: food.map((l) => l.batch ?? "").map((x) => ({ code: x })), join: "bare" } }))) }) });
  // where the goods fill more than one container, the packing list names the one each food item is in (Art. 18(6);
  // audit DOC-008): an item without one, or with one not on the file, is the packing list's to correct
  const boxes = fileContainers(s);
  if (boxes.length > 1 && pl && food.length) {
    const off = food.filter((l) => !l.container || !boxes.includes(l.container.toUpperCase().replace(/[\s-]+/g, "")));
    out.push({ key: "pl-containers", doc: "PL", ...by(art6("18", "54.1")), label: renderBi(msg("agency.n1", { d: { docType: "PL" } })),
      ...(off.length ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.noContainer", { items: { list: off.map((l) => ({ goods: l, n: (pl?.lines ?? linesOf(st, s)).indexOf(l) + 1 })) }, boxes: { list: boxes.map((x) => ({ code: x })) } }))) }
        : { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.itemsContainers", { count: counted("item", food.length), boxes: { list: [...new Set(food.map((l) => l.container!.toUpperCase().replace(/[\s-]+/g, "")))].map((x) => ({ code: x })), join: "bare" } }))) }) });
  }
  // the health certificate covers the batches on the packing list
  // (where the certificates say which lines they cover, those lines' batches: audit 228 KRL-01)
  const marked = certLines(st, s, "HEALTH");
  const batches = (pl?.lines ?? linesOf(st, s)).filter((l, i) => food.includes(l) && (!marked || marked.has(i + 1))).map((l) => l.batch).filter(Boolean) as string[];
  const uncovered = hc?.covers?.batches ? batches.filter((x) => !hc.covers!.batches!.includes(x)) : [];
  const cover = healthCover(st, s);
  out.push({ key: "hc-match", doc: "HEALTH", ...by(art6("19", "54.2")), label: renderBi(msg("agency.n2", { d: { docType: "HEALTH" } })),
    ...(!hc ? { state: "pending" as const, detail: waiting("HEALTH") }
      // a certificate that names no batches can't be matched to the packing list's: not met (Arts. 19, 54.2; audit 228
      // KGV-15), the agency's to decide on
      : batches.length && !hc.covers?.batches?.length ? { state: "fail" as const, detail: renderBi(msg("agency.n3", { d: { docType: "PL" } })) }
      : uncovered.length ? { state: "fail" as const, detail: renderBi(msg("agencyRules.batchesNotOnList", { batches: { list: uncovered.map((x) => ({ code: x })), join: "bare" }, list: { docType: "PL" } })) }
        // (and as much of the goods that need it as is shipped: audit DOP-02, a certificate for 7 of 100 packages passed)
        : cover?.shortSaid ? { state: "fail" as const, detail: cover.shortSaid }
        : { state: "pass" as const, detail: renderBi(msg("agencyRules.hcPackages", { number: { code: `${hc.number}` }, all: { key: hc.covers?.packages == null ? "yes" : "no" }, packages: { code: `${hc.covers?.packages ?? ""}` } })) }) });
  // it can be verified with the authority that issued it
  out.push({ key: "hc-verify", doc: "HEALTH", ...by(art6("19", "54.3")), label: renderBi(msg("agency.n4", { d: { docType: "HEALTH" } })),
    ...(!hc ? { state: "pending" as const, detail: waiting("HEALTH") }
      : hc.verifyRef ? { state: "pass" as const, detail: renderBi(msg("agency.verifiedRef", { body: { key: hc.issuingBody ? "named" : "none" }, name: { text: hc.issuingBody ?? { en: "", ar: "" } }, ref: { code: `${hc.verifyRef}` } })) }
        : { state: "fail" as const, detail: catalogued("agency.t80") }) });
  // issued after the goods were made and before they shipped
  const made = hc?.produced ?? food.map((l) => l.produced).filter(Boolean).sort().pop();
  // (a certificate still being entered may have no date yet: nothing to compare)
  const early = hc?.date && made && kwDay(hc.date) < kwDay(made), late = !!hc && issuedAfterShipping(st, hc, s.etd);
  out.push({ key: "hc-dates", doc: "HEALTH", ...by(art6("19", "54.4", "54.5")), label: renderBi(msg("agency.n5", { d: { docType: "HEALTH" } })),
    ...(!hc ? { state: "pending" as const, detail: waiting("HEALTH") }
      : early ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.issuedBeforeMade", { at: { date: hc.date }, made: { date: made } }))) }
        : late ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.issuedAfterShipped", { at: { date: hc.date }, etd: { date: s.etd! } }))) }
          : { state: "pass" as const, detail: renderBi(msg("agencyRules.issuedMadeShipped", { at: { date: hc.date }, made: { date: made }, etd: { date: s.etd } })) }) });
  // meat, poultry and animal-origin ingredients: a halal certificate
  if (food.some((l) => onList(HALAL_HS, l.hs))) {
    const halal = docOf(st, s, "HALAL");
    out.push({ key: "halal", doc: "HALAL", ...by(art6("23", "26", "54.7", "54.8")), label: renderBi(msg("agency.n6", { d: { docType: "HALAL" } })),
      // (present, and who issued it: whether Kuwait accredits that body isn't something Sila checks, audit EAA-03; the owner,
      // 5 December: say only what Sila checks)
      ...(halal ? { state: "pass" as const, detail: renderBi(msg("agencyRules.halalPresent", { number: { code: halal.number }, issuer: halal.issuingBody ? { text: halal.issuingBody } : { text: b("", "") }, named: { key: halal.issuingBody ? "yes" : "no" } })) } : { state: "pending" as const, detail: waiting("HALAL") }) });
    // its dates (Art. 54.5–54.6): issued by the day the goods shipped; for meat, the halal slaughter certificate issued by
    // the day the meat was produced (no meat produced before it)
    if (halal?.date) {
      const meat = food.filter((l) => onList(MEAT_HS, l.hs)), first = meat.map((l) => l.produced).filter(Boolean).sort()[0];
      // (issued after the meat was produced, as Art. 23 and 26 require of it, and by the day it shipped: Art. 54.6 lists
      // "the production date before the halal slaughter certificate's date", which read as written is the case Art. 23
      // requires; read with it, the ground is a certificate dated before the meat it certifies, as 54.4 says of the health
      // certificate; research/29_WAVE1_DESKS.md)
      const late = issuedAfterShipping(st, halal, s.etd), early = !!first && kwDay(halal.date) < kwDay(first);
      out.push({ key: "halal-dates", doc: "HALAL", ...by(art6("54.5", ...(meat.length ? ["23", "54.6"] : []))),
        label: meat.length ? catalogued("agency.t38") : renderBi(msg("agency.n7", { d: { docType: "HALAL" } })),
        ...(late ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.issuedAfterShipped", { at: { date: halal.date }, etd: { date: s.etd! } }))) }
          : early ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.issuedBeforeMeat", { at: { date: halal.date }, made: { date: first } }))) }
          : { state: "pass" as const, detail: s.etd ? renderBi(msg("agencyRules.issuedShipped", { number: { code: halal.number }, at: { date: halal.date }, etd: { date: s.etd } })) : renderBi(msg("agencyRules.issuedNoEtd", { at: { date: halal.date } })) }) });
    }
  }
  // shelf life left when the goods land
  const expiring = food.filter((l) => l.expires);
  if (pl && expiring.length) {
    // on arrival, or from today while the arrival date isn't known
    const short = expiring.map((l) => ({ l, left: kwDays(l.expires!, s.eta ?? new Date(clock()).toISOString()) })).sort((a, c) => a.left - c.left)[0];
    out.push({ key: "shelf", doc: "PL", fixed: false, ...by(art6("17", "31")), label: catalogued("agency.t39"),
      // (expired before it lands: not released, Art. 17; the law sets no floor of days left, so Sila sets none: the
      // owner, 31 December, audit 228 KRG-06)
      state: short.left <= 0 ? "fail" : "pass",
      detail: short.left <= 0 ? renderBi(msg("agencyRules.expiresBefore", { goods: { goods: short.l }, on: { date: short.l.expires } }))
        : renderBi(msg("agencyRules.shelfLeft", { goods: { goods: short.l }, n: { n: short.left }, more: { key: expiring.length > 1 ? "yes" : "no" } })) });
  }
  // a precautionary measure on the goods: imports suspended, or every consignment sampled
  const ms = measuresFor(st, s, o.id);
  // (a ban the goods may be excepted from, or on regions or a condition the file doesn't show, is the desk's to decide on
  // the certificate: a warning, as the trade's own check reads it, engine.ts wholeBan; audit AG-01)
  const ban = ms.find((m) => m.action === "ban" && wholeBan(st, s, m));
  out.push({ key: "measure", fixed: false, ...by(art6("57", "58")), label: catalogued("agency.t40"),
    state: ban ? "fail" : ms.length ? "warn" : "pass",
    detail: ms.length ? renderBi(msg("check.validity.pass", { certs: { list: ms.map((m) => ({ msg: msg("word.numbered", { goods: { text: measureText(st, m) }, n: { code: `${m.ref}` } }) })), join: "semi" } })) : catalogued("agency.t41") });
  return out;
}

function paiChecks(st: State, s: Shipment, o: Org): AgencyCheck[] {
  const r = docOf(st, s, "KTIR");
  const lines = agencyLines(st, s, o);
  const out: AgencyCheck[] = [];
  out.push({ key: "tir", doc: "KTIR", ...by(ks("1", "3")), label: catalogued("agency.t42"),
    ...(!r ? { state: "pending" as const, detail: waiting("KTIR") }
      : approvedBody(r.body) ? { state: "pass" as const, detail: spelled(fragment(msg("settingsPage.settingsPage.1", { platform: { code: `${r.body}` }, id: { code: `${r.number}` } }))) }
        : { state: "fail" as const, detail: renderBi(msg("agencyRules.bodyNotApproved", { named: { key: r.body ? "yes" : "no" }, body: { code: r.body ?? "" } })) }) });
  // one report per consignment: the same report on another file
  const other = r && st.shipments.find((x) => x.id !== s.id && openedBefore(x, s) && docOf(st, x, "KTIR")?.number === r.number);
  const otherDoc = other ? docOf(st, other, "KTIR") : undefined;
  const qty = lines.reduce((n, l) => n + l.qty, 0);
  const models = lines.map((l) => l.model).filter(Boolean) as string[];
  const notCovered = r?.covers?.models?.length ? models.filter((m) => !r.covers!.models!.includes(m)) : [];
  out.push({ key: "tir-covers", doc: "KTIR", ...by(ks("3", "4")), label: catalogued("agency.t43"),
    ...(!r ? { state: "pending" as const, detail: waiting("KTIR") }
      : other ? { state: "fail" as const, detail: renderBi(msg("agencyRules.usedBefore", { number: { code: `${r.number}` }, known: { key: forAgency(st, other, o) ? "yes" : "no" }, other: { code: other.id }, hasQty: { key: otherDoc?.covers?.qty ? "yes" : "no" }, qty: { n: otherDoc?.covers?.qty ?? 0 }, unit: { text: unitOf(lines[0]?.unit) } })) }
        : notCovered.length ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.modelsNotCovered", { fem: { key: arFem(DOC.KTIR.name.ar) ? "yes" : "no" }, models: { list: notCovered.map((x) => ({ code: x })), join: "bare" } }))) }
          : r.covers?.qty !== undefined && r.covers.qty < qty ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.coversQty", { covered: { code: r.covers.qty.toLocaleString("en") }, qty: { code: qty.toLocaleString("en") } }))) }
            : { state: "pass" as const, detail: renderBi(msg("agencyRules.linesQty", { all: { key: models.length ? "no" : "yes" }, models: { list: models.map((x) => ({ code: x })), join: "bare" }, qty: { n: qty }, unit: { text: unitOf(lines[0]?.unit) } })) }) });
  // the technical evaluation behind it, or an exemption
  const valid = r?.ter?.tested ? validYearsFrom(r.ter.tested, r.ter.cb ? 3 : 2, s.eta ?? clock()) : false;
  out.push({ key: "ter", doc: "KTIR", ...by(ks(r?.gcc ? "D" : "2")), label: catalogued("agency.t44"),
    ...(!r ? { state: "pending" as const, detail: waiting("KTIR") }
      : r.gcc ? { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.paiChecks.2", { gcc: { code: `${r.gcc}` } }))) }
        : !r.ter ? { state: "fail" as const, detail: catalogued("agency.t45") }
          : valid ? { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.terValid", { number: { code: `${r.ter.number}` }, tested: { date: r.ter.tested! }, cb: { key: r.ter.cb ? "yes" : "no" } }))) }
            : { state: "fail" as const, detail: renderBi(msg("agencyRules.terExpires", { number: { code: `${r.ter.number}` }, tested: { date: r.ter.tested } })) }) });
  // List 2 of the Gulf low-voltage regulation, and children's toys: a notified body's certificate for the models, in force
  // when the goods land (GSO BD-142004-01 Art. 20, Annex 4; KUCAS: List 2 goods bear the GCC mark; GSO BD-131704-01
  // Art. 6, 18 for toys, audit 228 KRG-01)
  const under = (list: string[]) => lines.filter((l) => list.some((p) => l.hs.replace(/\D/g, "").startsWith(p)));
  const lv = under(GMARK_LIST2), toys = under(GC_TOYS), list2 = [...lv, ...toys];
  const gmarkCite = [...(lv.length ? cite("gso-lvd") : []), ...(toys.length ? cite("gso-toys", "6", "18") : [])];
  if (list2.length) {
    const g = docOf(st, s, "GTEC");
    const gModels = list2.map((l) => l.model).filter(Boolean) as string[];
    const gMissing = g?.covers?.models?.length ? gModels.filter((m) => !g.covers!.models!.includes(m)) : [];
    const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(s.eta ?? new Date(clock()).toISOString());
    out.push({ key: "gmark", doc: "GTEC", ...by(gmarkCite), label: catalogued("agency.t81"),
      ...(!g ? { state: "pending" as const, detail: waiting("GTEC", "name") }
        : lapsed ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.runsOut", { fem: { key: arFem(DOC.GTEC.name.ar) ? "yes" : "no" }, number: { code: `${g.number}` }, until: { date: g.validUntil! } }))) }
          : gMissing.length ? { state: "fail" as const, detail: spelled(renderBi(msg("agencyRules.modelsNotCoveredShort", { models: { list: gMissing.map((x) => ({ code: x })), join: "bare" } }))) }
            // (one that gives no expiry is never said to be in force: audit DOP-07)
            : !g.validUntil ? { state: "warn" as const, detail: spelled(renderBi(msg("check.validity.undated", { doc: { doc: g.id, numbered: true } }), { st, s })) }
            : { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.gmarkPass", { number: { code: `${g.number}` }, hasBody: { key: g.issuingBody ? "yes" : "no" }, body: { text: g.issuingBody ?? { en: "", ar: "" } }, until: { date: g.validUntil } }))) }) });
  }
  // inspected before the goods left
  out.push({ key: "tir-before", doc: "KTIR", ...by(ks("1")), label: catalogued("agency.t46"),
    ...(!r ? { state: "pending" as const, detail: waiting("KTIR") }
      : r.inspectedAt && !s.etd ? { state: "pending" as const, detail: spelled(renderBi(msg("agencyRules.inspectedNoEtd", { at: { date: r.inspectedAt } }))) }
      : r.inspectedAt && kwDay(r.inspectedAt) <= kwDay(s.etd!) ? { state: "pass" as const, detail: spelled(renderBi(msg("agencyRules.inspectedShipped", { at: { date: r.inspectedAt }, etd: { date: s.etd! } }))) }
        : { state: "warn" as const, detail: renderBi(msg("agencyRules.inspectedAfter", { dated: { key: r.inspectedAt ? "yes" : "no" }, at: { date: r.inspectedAt }, etd: { date: s.etd } })) }) });
  // the report is the importer's choice (KUCAS takes the goods through the authority's own inspection without one): a
  // file that didn't ask for it has nothing of it to check, and nothing to wait for
  return !r && !reportAsked(s) ? out.filter((c) => c.doc !== "KTIR") : out;
}

/** The importer asked for an inspection report on this file. */
const reportAsked = (s: Shipment) => s.checklist.some((i) => i.type === "KTIR");

/** The agency's checks on a file's documents, before arrival: the ones its desk names, each built from its kind. */
export function agencyChecks(st: State, s: Shipment, o: Org): AgencyCheck[] {
  // (a check whose law governs only some of the desk's goods (`on`) runs where they are on the file, whatever its kind;
  // the same check under two laws, for a file with goods of both, is one check citing both: the plant permit read
  // against the veterinary regulation too, the simulation, SIM-S3-015)
  const lines = agencyLines(st, s, o), out: AgencyCheck[] = [];
  for (const c of regimeOf(o)?.checks ?? []) {
    if (c.on && !lines.some((l) => onStep(c.on!, l))) continue;
    for (const x of CHECKS[c.kind](st, s, o, c)) {
      const same = out.find((y) => y.key === x.key);
      if (!same) { out.push(x); continue; }
      const cite = [...same.cite, ...x.cite.filter((n) => !same.cite.some((m) => m.law === n.law && m.art === n.art && m.item === n.item))];
      Object.assign(same, by(cite));
    }
  }
  return out;
}

// ------------------------------------------------------------------ the checks a desk's record names, by kind

const asked = (s: Shipment, t?: DocType) => !!t && s.checklist.some((i) => i.type === t);
const arrival = (s: Shipment) => s.eta ?? new Date(clock()).toISOString();
/** the goods lines of the agency's, as the invoice gives them */
// (`c.on`: those of the department the check's law governs: Resolution 340/2025's batch dates are the medicines', not the tobacco's)
const invLines = (st: State, s: Shipment, o: Org, c?: DeskCheck) => { const mine = new Set(agencyLines(st, s, o).filter((l) => !c?.on || onStep(c.on, l)).map((l) => l.hs)); return (docOf(st, s, "INV")?.lines ?? []).filter((l) => mine.has(l.hs)); };
const check = (c: DeskCheck, x: Omit<AgencyCheck, "key" | "label" | "rule" | "cite" | "doc">): AgencyCheck => ({ key: `${c.kind}-${(c.doc ?? "file").toLowerCase()}`, label: c.label, doc: c.doc, ...by(c.cite), ...x });

const CHECKS: Record<DeskCheck["kind"], (st: State, s: Shipment, o: Org, c: DeskCheck) => AgencyCheck[]> = {
  pafn: (st, s, o) => pafnChecks(st, s, o),
  pai: (st, s, o) => paiChecks(st, s, o),
  // a permit, licence or approval in force when the goods arrive
  "in-force": (st, s, _o, c) => {
    if (!asked(s, c.doc)) return [];
    const d = docOf(st, s, c.doc!), name = DOC[c.doc!].name;
    return [check(c, !d ? { state: "pending", detail: waiting("KTIR") }
      : !d.validUntil ? { state: "warn", detail: catalogued("agency.t47") }
        : kwDay(d.validUntil) < kwDay(arrival(s)) ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.runsOut", { fem: { key: arFem(name.ar) ? "yes" : "no" }, number: { code: `${d.number}` }, until: { date: d.validUntil } }))) }
          : { state: "pass", detail: spelled(renderBi(msg("agencyRules.validTo", { fem: { key: arFem(name.ar) ? "yes" : "no" }, number: { code: `${d.number}` }, until: { date: d.validUntil } }))) })];
  },
  // a certificate issued before the goods shipped
  "before-shipping": (st, s, _o, c) => {
    if (!asked(s, c.doc)) return [];
    const d = docOf(st, s, c.doc!);
    return [check(c, !d ? { state: "pending", detail: waiting("KTIR") }
      : !d.date ? { state: "warn", detail: catalogued("agency.t48") }
        : !s.etd ? { state: "pending", detail: spelled(renderBi(msg("agencyRules.issuedNoEtd", { at: { date: d.date } }))) }
          : kwDay(d.date) > kwDay(s.etd) ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.issuedAfterShipped", { at: { date: d.date }, etd: { date: s.etd } }))) }
            : { state: "pass", detail: spelled(renderBi(msg("agencyRules.issuedShipped", { number: { code: `${d.number}` }, at: { date: d.date }, etd: { date: s.etd } }))) })];
  },
  // a certificate made to meet a permit's conditions, issued on or after the permit (engine.ts MADE_FROM: the
  // phytosanitary or veterinary certificate after PAAF's import permit)
  "after-permit": (st, s, _o, c) => {
    const from = MADE_FROM[c.doc!];
    if (!asked(s, c.doc) || !from || !asked(s, from)) return [];
    const d = docOf(st, s, c.doc!), p = docOf(st, s, from);
    return [check(c, !d || !p ? { state: "pending", detail: waiting(!p ? from : c.doc!, "name") }
      : !d.date || !p.date ? { state: "warn", detail: renderBi(msg("agencyRules.permitUndated", { doc: { docType: !d.date ? c.doc! : from } })) }
        : kwDay(d.date) < kwDay(p.date) ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.issuedBeforePermit", { at: { date: d.date }, permit: { docType: from }, number: { code: `${p.number}` }, on: { date: p.date } }))) }
          : { state: "pass", detail: spelled(renderBi(msg("agencyRules.issuedAfterPermit", { number: { code: `${d.number}` }, at: { date: d.date }, permit: { code: `${p.number}` }, on: { date: p.date } }))) })];
  },
  // the invoice gives each of the agency's lines its batch and its manufacturing and expiry dates
  "lines-give": (st, s, o, c) => {
    if (c.on && !agencyLines(st, s, o).some((l) => onStep(c.on!, l))) return [];
    const inv = docOf(st, s, "INV"), lines = invLines(st, s, o, c);
    const missing = lines.filter((l) => !l.batch || !l.produced || !l.expires);
    return [check(c, !inv ? { state: "pending", detail: waiting("INV") }
      : missing.length ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.noBatchDates", { items: { list: missing.map((l) => ({ goods: l, n: lines.indexOf(l) + 1 })) } }))) }
        : { state: "pass", detail: spelled(renderBi(msg("agencyRules.itemsBatches", { count: counted("item", lines.length), batches: { list: lines.map((l) => l.batch ?? "").map((x) => ({ code: x })), join: "bare" } }))) })];
  },
  // a certificate covers every batch the invoice gives
  "covers-batches": (st, s, o, c) => {
    if (!asked(s, c.doc)) return [];
    const d = docOf(st, s, c.doc!);
    const batches = invLines(st, s, o).map((l) => l.batch).filter(Boolean) as string[];
    const uncovered = d?.covers?.batches ? batches.filter((x) => !d.covers!.batches!.includes(x)) : [];
    return [check(c, !d ? { state: "pending", detail: waiting("KTIR") }
      : batches.length && !d.covers?.batches?.length ? { state: "warn", detail: catalogued("agency.t49") }
        : uncovered.length ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.batchesNotCovered", { batches: { list: uncovered.map((x) => ({ code: x })), join: "bare" } }))) }
          : { state: "pass", detail: spelled(renderBi(msg("agencyRules.numberWith", { number: { code: `${d.number}` }, has: { key: batches.length ? "yes" : "no" }, items: { list: batches.map((x) => ({ code: x })), join: "bare" } }))) })];
  },
  // an approval covers the models the invoice gives
  "covers-models": (st, s, o, c) => {
    if (!asked(s, c.doc)) return [];
    const d = docOf(st, s, c.doc!), name = DOC[c.doc!].name;
    const models = [...new Set((invLines(st, s, o).length ? invLines(st, s, o) : agencyLines(st, s, o)).map((l) => l.model).filter(Boolean) as string[])];
    const notCovered = d?.covers?.models?.length ? models.filter((m) => !d.covers!.models!.includes(m)) : [];
    return [check(c, !d ? { state: "pending", detail: waiting("KTIR") }
      : models.length && !d.covers?.models?.length ? { state: "warn", detail: catalogued("agency.t50") }
        : notCovered.length ? { state: "fail", detail: spelled(renderBi(msg("agencyRules.modelsNotCovered", { fem: { key: arFem(name.ar) ? "yes" : "no" }, models: { list: notCovered.map((x) => ({ code: x })), join: "bare" } }))) }
          : { state: "pass", detail: spelled(renderBi(msg("agencyRules.numberWith", { number: { code: `${d.number}` }, has: { key: models.length ? "yes" : "no" }, items: { list: models.map((x) => ({ code: x })), join: "bare" } }))) })];
  },
  // a document its law asks is on the file
  "on-file": (st, s, _o, c) => {
    if (!asked(s, c.doc)) return [];
    const d = docOf(st, s, c.doc!);
    return [check(c, d ? { state: "pass", detail: b(d.number, d.number) } : { state: "pending", detail: waiting(c.doc!, "name") })];
  },
  // live animals come in only at a post with a veterinary quarantine (the file's post: not a document to correct)
  entry: (st, s, o, c) => {
    const live = agencyLines(st, s, o).filter((l) => onList(LIVE_ANIMALS, l.hs));
    if (!live.length) return [];
    return [check(c, VET_POSTS.includes(s.post) ? { state: "pass", detail: spelled(renderBi(msg("agencyRules.CHECKS.1", { post: { post: s.post } }))) }
      : { state: "fail", fixed: false, detail: renderBi(msg("engine.entry.noQuarantine", { post: { post: s.post }, posts: { list: VET_POSTS.map((p) => ({ post: p })) } })) })];
  },
};

/** What the checks add up to: problems that would stop the goods on arrival, things still to come, the rest fine. */
export function checkSummary(checks: AgencyCheck[]) {
  return { fail: checks.filter((c) => c.state === "fail").length, warn: checks.filter((c) => c.state === "warn").length, pending: checks.filter((c) => c.state === "pending").length, total: checks.length };
}

// ------------------------------------------------------------------ what the law asks a document to state

/**
 * The fields a document must state under the rules that apply to the goods on this file, as the sender fills it in:
 * the form marks them required and won't sign without them, saying why. Fixed rules (research/21_AI_SCOPE.md). `key`
 * is the form's (a goods line's as `lines.<i>.<field>`), every one that applies, filled or not.
 */
/**
 * What this file requires a document to state beyond its own form: what the law asks of these goods (lawRequires), and
 * what the credit asks the invoice to state (bank.ts invoiceStatesUnderCredit). The form marks the same fields and won't
 * sign without them, and the server holds a document sent any other way to them (actions.ts lawStated).
 */
export function formRequires(st: Pick<State, "docs" | "orgs">, s: Shipment, type: DocType, e: { lines?: Line[] }, seller = false): { key: string; why: Bi }[] {
  if (type !== "INV" || s.payment !== "lc") return lawRequires(st, s, type, e, seller);
  const states = invoiceStatesUnderCredit(st, s), lines = e.lines ?? [];
  const why = catalogued("agency.t51");
  const credit = [
    ...(states.origin ? lines.map((_, i) => ({ key: `lines.${i}.origin`, why })) : []),
    ...(states.packing ? lines.flatMap((_, i) => [...(s.bulk ? [] : [`lines.${i}.packages`]), `lines.${i}.netKg`, `lines.${i}.grossKg`].map((key) => ({ key, why }))) : []),
    ...(states.packing && !s.bulk ? [{ key: "marks", why }] : []),
  ];
  return [...lawRequires(st, s, type, e, seller), ...credit];
}
/** `seller`: the document is the seller's (it sends it), whose own insurance isn't the buyer's premium. */
export function lawRequires(st: Pick<State, "docs" | "orgs">, s: Shipment, type: DocType, e: { lines?: Line[] }, seller = false): { key: string; why: Bi }[] {
  const out: { key: string; why: Bi }[] = [];
  // a vehicle's year of manufacture, on the invoice: by the file's code for its line, or the invoice's own
  if (type === "INV") {
    const goods = linesOf(st, s);
    const why = catalogued("agency.t52");
    (e.lines ?? []).forEach((l, i) => { const code = goods[i]?.hs || l.hs; if (code && onList(VEHICLES, code)) out.push({ key: `lines.${i}.year`, why }); });
    // a medical, health or cosmetic product: its batch and manufacturing and expiry dates
    const med = catalogued("agency.t53");
    const moh = (e.lines ?? []).map((l, i) => ({ i, code: goods[i]?.hs || l.hs })).filter((x) => !!x.code && (lineOf(x.code)?.agencies ?? []).includes(29));
    for (const { i } of moh) out.push({ key: `lines.${i}.batch`, why: med }, { key: `lines.${i}.produced`, why: med }, { key: `lines.${i}.expires`, why: med });
    // and the products' maker, by the same article: asked before signing, as the batches are, never only flagged after
    // (manual run 5, M62: the invoice signed without it, then read "on an invoice that gives the maker")
    if (moh.length) out.push({ key: "producerName", why: catalogued("agency.t54") });
  }
  // the premium of insurance the buyer took, where the terms leave the insurance to it: customs adds it to the value,
  // only to the extent incurred, on objective and quantifiable data (GCC Rules of Implementation, Art. 1 IV.B.1(viii) and
  // IV.B.2; the owner's decision 19). The buyer's own insurance only: a certificate the seller sends (a credit may ask it
  // for one under any terms) states the seller's cover, not a premium the buyer paid (release run 493: the seller under a
  // CFR credit couldn't sign the certificate the bank asked for)
  if ((type === "INSCERT" || type === "INSPOL") && insuresAtChoice(s.incoterm) && !seller) out.push({ key: "premium", why: catalogued("agency.premium") });
  // food, by the tariff's numbers for the food authority (Resolution 6/2023 is its), whether or not it works on Sila
  const isFood = (hs: string) => isFoodBy(lineOf(hs)?.agencies ?? []);
  if (!isFoodBy(agenciesOf(st, s))) return out;
  if (type === "PL") {
    // each food item: by the file's code for its line, or the list's own, or else by the file's goods
    const goods = linesOf(st, s), fileFood = goods.some((l) => isFood(l.hs));
    const why = catalogued("agency.t55");
    // (Art. 15 lists each item's number of packages, package size, net weight, expiry and batch, and the gross weight:
    // the packages and weights are every packing list's, the batch and expiry the food's. The package size is asked,
    // never required: it is usually part of the goods' description ("24 x 400 g"), and Art. 54 holds a consignment for
    // a missing packing list, not for one without it (the owner, 11 December))
    // (food the Gulf standards date by its packing or harvest gives that date, never an expiry: GSO 150-2 §4.5, law.ts
    // noExpiry; run C3, 14 December, fresh onions)
    const fileFresh = fileFood && goods.filter((l) => isFood(l.hs)).every((l) => noExpiry(l.hs));
    const fresh = catalogued("agency.t56");
    (e.lines ?? []).forEach((l, i) => { const code = goods[i]?.hs || l.hs; if (code ? isFood(code) : fileFood) { const dateless = code ? noExpiry(code) : fileFresh; out.push({ key: `lines.${i}.batch`, why }, dateless ? { key: `lines.${i}.produced`, why: fresh } : { key: `lines.${i}.expires`, why }); } });
  }
  if (type === "HEALTH") out.push({ key: "verifyRef", why: catalogued("agency.t57") });
  return out;
}

/**
 * The plan for the goods, from the agency's rules in a fixed order: the first rule that applies sets it. `set`: the
 * rule fixes the plan; otherwise it gives the default, and `alt` is the other plan the rules allow on the condition they
 * name (`altWhen`). No `path`: the goods can't come in at all (a ban).
 *
 * What a screen shows from it: `required`, what the law asks on arrival; `triggers`, what on this file brings the rule in,
 * each with its article; `seizure`, the document problems that are grounds to seize the consignment until they are put
 * right; `always`, what the agency does on every consignment whatever the plan. `why` and `basis` say it in one line.
 */
export type Reason = { text: Bi; cite: Cite[] };
export type PlanCall = {
  path?: AgencyPath; alt?: AgencyPath; altWhen?: Reason; set: boolean;
  /** the plan step that set it (desk.ts): what on the file brought it in (conformity.ts arrivalOf reads it) */
  step?: string;
  why: Bi; basis: Bi; cite: Cite[];
  required?: Bi; triggers?: Reason[]; seizure?: Reason[]; always?: Reason[];
  /** the goods lines it is the plan for (a department's step, or a step for the goods it names: the live animals) */
  lines?: Line[];
  /** where the file's lines go to different plans (one department's goods, another's): each plan with its own lines; the
   * file's own plan then has no path of its own unless they all agree (audit run 2, t7-02) */
  parts?: PlanCall[];
};

/** The document problems Resolution 6/2023 makes grounds to seize a consignment (Art. 54), by the check that finds them. */
const SEIZURE: Record<string, { cite: Cite[]; text: Bi }> = {
  "pl": { cite: art6("15", "54.1"), text: fragment(msg("agency.n8", { d: { docType: "PL" } })) },
  "pl-containers": { cite: art6("18", "54.1"), text: fragment(msg("agency.n8", { d: { docType: "PL" } })) },
  "hc-match": { cite: art6("54.2"), text: fragment(msg("agency.n9", { d: { docType: "HEALTH" } })) },
  "hc-verify": { cite: art6("54.3"), text: fragment(msg("agency.n10", { d: { docType: "HEALTH" } })) },
  "hc-dates": { cite: art6("54.4", "54.5"), text: fragment(msg("agency.n11", { d: { docType: "HEALTH" } })) },
  "halal-dates": { cite: art6("54.5", "54.6"), text: fragment(msg("agency.n11", { d: { docType: "HALAL" } })) },
};

/**
 * The plan for the goods: the first step of the desk's plan (desk.ts) that applies sets it. Each step's condition is one
 * of the vocabulary below; a step the desk's record gives in full (its plan, the law's words) is built from that record,
 * and PAFN's and PAI's steps from the risk and the inspection report as their schemes read.
 */
/** The path an agency's inspection plan starts on: the plan already set, Sila's suggestion, or the agency's only path;
 * with several and neither, none, for the inspector to choose (never the first offered). */
export const pathAtStart = (st: State, s: Shipment, o: Org): AgencyPath | undefined => {
  const paths = agencyScope(o)?.paths ?? [];
  return s.agencies?.[o.id]?.plan?.path ?? suggestPath(st, s, o)?.path ?? (paths.length === 1 ? paths.at(0) : undefined);
};
/**
 * The plans for the file's goods, each for its own lines: the first step of the desk's plan that applies to a line sets
 * that line's plan. A department's step (Step.on) reads its own lines alone, and a step for the goods it names (the live
 * animals, the germplasm, a measure's goods) sets the plan of those alone; the rest of the file's lines go on down the
 * plan. A step for the whole file (a food's risk, a KUCAS report) sets it for every line still open. One department's
 * plan never becomes the file's (audit t7-08, and run 2 t7-02: bulbs, timber, semen and feed sent to the live animals'
 * quarantine by one line of sheep).
 */
export function planParts(st: State, s: Shipment, o: Org): PlanCall[] {
  const lines = agencyLines(st, s, o);
  const d = regimeOf(o);
  if (!lines.length || !d) return [];
  const x: Ctx = { st, s, o, lines, d };
  const out: PlanCall[] = [];
  let open = lines;
  for (const step of d.plan) {
    if (!open.length) break;
    const own = step.on ? open.filter((l) => onStep(step.on!, l)) : open;
    if (!own.length) continue;
    const call = STEPS[step.if]?.({ ...x, lines: own }, step);
    if (!call) continue;
    const mine = call.lines?.length ? call.lines : own;
    out.push({ ...call, step: step.if, lines: mine });
    open = open.filter((l) => !mine.includes(l));
  }
  return out;
}
/** The file's plan with the agency: its goods' one plan, or, where they go to different plans, none of its own (the
 * inspector chooses), with each plan under `parts` and every reason and law of them. */
export function suggestPath(st: State, s: Shipment, o: Org): PlanCall | undefined {
  const parts = planParts(st, s, o);
  if (parts.length <= 1) return parts[0];
  const all = <T extends { text: Bi }>(xs: (T[] | undefined)[]) => [...new Map(xs.flatMap((y) => y ?? []).map((y) => [y.text.en, y])).values()];
  const cite = [...new Map(parts.flatMap((p) => p.cite).map((c) => [JSON.stringify(c), c])).values()];
  const merged = { triggers: all(parts.map((p) => p.triggers)), seizure: all(parts.map((p) => p.seizure)), always: all(parts.map((p) => p.always)), cite, parts, lines: parts.flatMap((p) => p.lines ?? []) };
  const [first] = parts;
  if (parts.every((p) => p.path === first.path && p.set === first.set && p.alt === first.alt && p.required?.en === first.required?.en)) return { ...first, ...merged };
  return { set: false, why: first.why, basis: first.basis, ...merged };
}
/** A goods line a department's step or check is for (desk.ts Step.on), by its tariff line. */
const onStep = (t: Trigger, l: Line) => { const k = lineOf(l.hs); return !!k && meets(t, k, {}) === true; };

type Ctx = { st: State; s: Shipment; o: Org; lines: Line[]; d: Regime };
/** A step the desk's record gives in full, with what brings it in on this file. */
const stepCall = (x: Ctx, step: Step, triggers: Reason[]): PlanCall => ({
  lines: x.lines,
  path: step.path, alt: step.alt, set: !!step.set || !step.path, altWhen: step.altWhen,
  why: triggers[0]?.text ?? step.rule.when, basis: step.rule.basis, cite: step.rule.cite, required: step.required ?? step.rule.then, triggers,
  always: step.always ?? x.d.always?.filter((a) => !a.on || x.lines.some((l) => onStep(a.on!, l))),
});
/** A measure on one of these goods lines (its code a start of the line's). */
const measureOn = (m: Measure, lines: Line[]) => { const c = m.hs.replace(/\D/g, ""); return lines.some((l) => l.hs.replace(/\D/g, "").startsWith(c)); };
const lineAs = (l: Line, what: Bi): Bi => spelled(fragment(msg("agencyRules.lineAs.1", { desc: { goods: l }, hs: { code: `${dotted(l.hs)}` }, what: { text: what, noun: true } })));
const measureReason = (st: State, m: Measure, cs: Cite[]): Reason => ({ text: spelled(fragment(msg("notice.answerQuestion.1", { id: { code: `${m.ref}` }, text: { text: measureText(st, m) } }))), cite: cs });

const STEPS: Record<string, (x: Ctx, step: Step) => PlanCall | undefined> = {
  // ---- any desk: its circulars' measures, and the plan its law gives otherwise
  // (a step for some goods alone, a department's law governing them, reads the measures on them: r2 FG-105)
  ban: (x, step) => { const m = measuresFor(x.st, x.s, x.o.id).find((y) => y.action === "ban" && wholeBan(x.st, x.s, y) && (!step.on || measureOn(y, x.lines))); return m ? stepCall({ ...x, lines: step.on ? x.lines.filter((l) => measureOn(m, [l])) : x.lines }, step, [measureReason(x.st, m, step.rule.cite)]) : undefined; },
  "every-sampled": (x, step) => { const m = measuresFor(x.st, x.s, x.o.id).find((y) => y.action !== "ban" && (!step.on || measureOn(y, x.lines))); return m ? stepCall({ ...x, lines: step.on ? x.lines.filter((l) => measureOn(m, [l])) : x.lines }, step, [measureReason(x.st, m, step.rule.cite)]) : undefined; },
  default: (x, step) => stepCall(x, step, x.lines.map((l) => ({ text: lineAs(l, step.rule.when), cite: step.rule.cite }))),
  // ---- PAAF: live animals to the quarantine; semen, embryos and hatching eggs sampled
  "live-animals": (x, step) => { const ls = x.lines.filter((l) => onList(LIVE_ANIMALS, l.hs)); return ls.length ? stepCall({ ...x, lines: ls }, step, ls.map((l) => ({ text: lineAs(l, step.rule.when), cite: step.rule.cite }))) : undefined; },
  germplasm: (x, step) => { const ls = x.lines.filter((l) => onList(GERMPLASM, l.hs)); return ls.length ? stepCall({ ...x, lines: ls }, step, ls.map((l) => ({ text: lineAs(l, step.rule.when), cite: step.rule.cite }))) : undefined; },
  // ---- the Ministry of Health: a repeat batch, and devices that may need no examination
  "repeat-batch": (x, step) => {
    if (!x.lines.every((l) => importedBefore(x.st, x.s, l))) return undefined;
    return stepCall(x, step, x.lines.map((l) => ({ text: spelled(fragment(msg("agencyRules.STEPS.1", { desc: { goods: l }, hs: { code: `${dotted(l.hs)}` }, imp: { org: x.s.importer, or: msg("part.importer") } }), { st: x.st })), cite: step.rule.cite })));
  },
  devices: (x, step) => (x.lines.every((l) => onList(MEDICAL_DEVICES, l.hs)) ? stepCall(x, step, x.lines.map((l) => ({ text: lineAs(l, step.rule.when), cite: step.rule.cite }))) : undefined),
  // ---- CITRA: no equipment without its type approval
  "type-fails": (x, step) => {
    const bad = agencyChecks(x.st, x.s, x.o).filter((c) => c.doc === "TYPE" && c.state === "fail");
    return bad.length ? stepCall(x, step, bad.map((c) => ({ text: renderBi(msg("line.docSays", { doc: { name: c.label }, said: { text: c.detail, noun: true } })), cite: c.cite }))) : undefined;
  },
  // ---- PAFN (Resolution 6/2023)
  "pafn-ban": (x) => { const f = pafnFacts(x); return f.ban ? { why: f.text(f.ban), basis: res("57", "58"), cite: art6("57", "58"), set: true, required: catalogued("agency.t58"), triggers: [{ text: f.text(f.ban), cite: art6("57", "58") }], seizure: f.seizure, always: f.always } : undefined; },
  "pafn-every": (x) => { const f = pafnFacts(x); return f.every ? { path: "sample", set: true, why: f.text(f.every), basis: res("6", "32", "34"), cite: art6("6", "32", "34", "49"), required: f.sampled, triggers: [{ text: f.text(f.every), cite: art6("6", "32") }], seizure: f.seizure, always: f.always } : undefined; },
  // high risk whatever the food (Art. 6) or by its kind (Art. 1): every reason on this file, each with its article
  "pafn-high": (x) => {
    const f = pafnFacts(x), { st, s, o, lines } = x;
    const triggers: Reason[] = [];
    for (const l of lines.filter((y) => !importedBefore(st, s, y))) {
      // (the goods by the tariff's own name for them, as the record goes by their subheading: importedBefore)
      triggers.push({ text: spelled(renderBi(msg("agencyRules.STEPS.2", { desc: { text: tariffNamed(l), noun: true }, hs: { code: dotted(hs6(l.hs)) }, imp: { org: s.importer, or: msg("part.importer") } }), { st })), cite: art6("6") });
    }
    const failed = refusals(st, s.exporter, o.id);
    if (failed.length > 1) triggers.push({ text: fragment(msg("agencyRules.refusedByPafn", { n: { n: failed.length }, exp: { org: s.exporter, or: msg("part.supplier") }, last: { date: failed[0].at } }), { st }), cite: art6("6") });
    for (const y of lines.map((l) => ({ l, ...riskByType(l.hs, l.desc.en) })).filter((y) => y.risk === "high")) triggers.push({ text: spelled(fragment(msg("agencyRules.STEPS.3", { desc: { text: tariffNamed(y.l) }, hs: { code: dotted(hs6(y.l.hs)) }, kind: { text: y.kind } }))), cite: art6("1") });
    if (!triggers.length) return undefined;
    // the articles in their order in the resolution, each once
    const arts = (...more: string[]) => [...new Set([...triggers.flatMap((t) => t.cite.map((c) => c.art!)), ...more])].sort((p, q) => parseFloat(p) - parseFloat(q));
    return { path: "sample", set: true, why: triggers[0].text, basis: res(...arts("34")), cite: art6(...arts("34", "49")), required: f.sampled, triggers, seizure: f.seizure, always: f.always };
  },
  "pafn-default": (x) => {
    const f = pafnFacts(x);
    const typed = x.lines.map((l) => ({ l, ...riskByType(l.hs, l.desc.en) }));
    const top = typed.find((y) => y.risk === "medium") ?? typed.find((y) => y.risk === "low") ?? typed[0];
    const classedOf = (y: (typeof typed)[number]): Reason => y.risk !== "unset"
      ? { text: fragment(msg("agencyRules.foodRisk", { desc: { text: tariffNamed(y.l) }, hs: { code: dotted(hs6(y.l.hs)) }, kind: { text: y.kind }, risk: { text: RISK[y.risk], noun: true } })), cite: art6("1") }
      : { text: spelled(fragment(msg("agencyRules.STEPS.4", { desc: { text: tariffNamed(y.l) }, hs: { code: dotted(hs6(y.l.hs)) } }))), cite: art6("1", "32") };
    const classed = classedOf(top);
    // (each food's own class beside the one that sets the plan, each subheading once: the card of the tests says each
    // kind of goods by its own reason, conformity.ts arrivalOf)
    const others = [...new Map(typed.filter((y) => hs6(y.l.hs) !== hs6(top.l.hs)).map((y) => [hs6(y.l.hs), y])).values()].map(classedOf);
    return {
      path: "sample", alt: "documents", set: false, why: classed.text, basis: res("32", "34", "35"), cite: art6("32", "34", "35"), required: f.sampled,
      altWhen: { text: catalogued("agency.t59"), cite: art6("32", "35") },
      triggers: [classed, ...others], seizure: f.seizure, always: f.always,
    };
  },
  // ---- PAI (KUCAS)
  // Group III goods (new tyres, motor vehicles) and instruments only PAI's laboratory releases: its local procedure at the
  // port, no report from abroad asked or missing (audit AGT-001; the owner, 14 December: customs and the desk read one plan)
  // (an instrument is no Group III good: its line is the laboratory's release, in the requirement's own words and law,
  // and the KUCAS guidelines are cited only for the Group III goods; r2 FG-101's sibling)
  "pai-local": (x) => {
    if (!kucasLocal(x.lines)) return undefined;
    const lab = REQUIREMENTS.find((r) => r.id === "pai-calibration")!, groupIII = x.lines.some((l) => !calibrationOnly(l));
    const cs = groupIII ? [...ks("1", "4"), ...(x.lines.some(calibrationOnly) ? lab.cite : [])] : lab.cite;
    return { path: "inspection", set: true, why: groupIII ? catalogued("agency.t60") : lab.what, basis: groupIII ? paiRule("pai-local").basis : citeText(cs), cite: cs, required: PAI_LOCAL_TESTED,
      triggers: x.lines.map((l) => (calibrationOnly(l) ? { text: lineAs(l, lab.what), cite: lab.cite } : { text: lineAs(l, catalogued("agency.t61")), cite: ks("1") })), always: x.d.always };
  },
  "pai-gmark": (x) => {
    const g = paiChecks(x.st, x.s, x.o).find((c) => c.key === CHECK.gmark);
    // (a certificate not on the file yet, its supplier still to send it before the goods ship, is no certificate found
    // wanting: the step says "no valid" only of one sent that fails or gives no expiry; r2 FG-102)
    return g && (g.state === "fail" || g.state === "warn") ? { path: "inspection", set: true, why: renderBi(msg("agency.n13", { d: { docType: "GTEC", short: true } })), basis: paiRule("pai-gmark").basis, cite: cite("gso-lvd"),
      required: PAI_LOCAL, triggers: [{ text: renderBi(msg("line.docSays", { doc: { name: g.label }, said: { text: g.detail, noun: true } })), cite: g.cite }], always: x.d.always } : undefined;
  },
  // a report that fails a check decides it, whatever is still to check on it
  "pai-fails": (x) => {
    const fails = paiChecks(x.st, x.s, x.o).filter((c) => c.state === "fail");
    return fails.length ? { path: "sample", set: true, why: renderBi(msg("agencyRules.reportFails", { detail: { text: fails[0].detail, noun: true } })), basis: paiRule("pai-fails").basis, cite: paiRule("pai-fails").cite,
      required: catalogued("agency.t62"),
      // (the check by its name: what it found is said once, under the documents; PAI's desk read it twice, 30 November)
      triggers: fails.map((c) => ({ text: fragment(msg("agencyRules.checkNotMet", { label: { name: c.label } })), cite: c.cite })), always: x.d.always } : undefined;
  },
  // no report on the file and none asked for: the importer takes the goods through the local route; one not yet checkable
  "pai-no-report": (x) => {
    const { st, s, o } = x, tir = docOf(st, s, "KTIR");
    const base = { path: "inspection" as const, set: true, basis: paiRule("pai-no-report").basis, cite: paiRule("pai-no-report").cite, required: PAI_LOCAL, always: x.d.always };
    if (!reportAsked(s) && !tir) return { ...base, why: catalogued("agency.t63"), triggers: [] };
    const pending = paiChecks(st, s, o).filter((c) => c.state === "pending");
    if (!pending.length) return undefined;
    return { ...base, why: tir ? catalogued("agency.t64")
      : catalogued("agency.t65"),
    triggers: pending.map((c) => ({ text: renderBi(msg("line.docSays", { doc: { name: c.label }, said: { text: c.detail, noun: true } })), cite: c.cite })) };
  },
  "pai-in-order": (x) => {
    const proc = x.lines.filter((l) => kucasClass(l.hs) === "process");
    const select = { text: catalogued("agency.t66"), cite: ks("3") };
    const triggers: Reason[] = (proc.length ? proc : x.lines).map((l) => ({ text: fragment(msg("agencyRules.lineAs.1", { desc: { goods: l }, hs: { code: `${dotted(l.hs)}` }, what: { text: CLASS[kucasClass(l.hs)], noun: true } })), cite: ks("1", "3") }));
    return proc.length
      ? { path: "sample", alt: "documents", set: false, why: renderBi(msg("agencyRules.reportInOrder", { cls: { text: CLASS.process, noun: true } })), basis: paiRule("pai-in-order").basis, cite: paiRule("pai-in-order").cite,
        required: catalogued("agency.t67"),
        altWhen: { text: catalogued("agency.t68"), cite: ks("3", "4") }, triggers, always: x.d.always }
      : { path: "documents", alt: "sample", set: false, why: renderBi(msg("agencyRules.reportInOrder", { cls: { text: CLASS.non_process, noun: true } })), basis: paiRule("pai-in-order").basis, cite: paiRule("pai-in-order").cite,
        required: catalogued("agency.t69"), altWhen: select, triggers, always: x.d.always };
  },
};

/** KUCAS Group III goods only (new tyres, motor vehicles): PAI clears them under its local procedure at the port, with
 * no technical inspection report from abroad (audit AGT-001); and weighing and measuring instruments, which only PAI's
 * Measurement and Calibration Laboratory releases (the tariff's 53 alone; Customs Instruction 95/2021, audit AGT-020).
 * One rule for the desk's plan and for what customs reads of it (conformity.ts). */
const calibrationOnly = (l: Line) => { const a = lineOf(l.hs)?.agencies ?? []; return a.includes(53) && !a.some((x) => x === 5 || x === 51 || x === 52); };
export const kucasLocal = (lines: Line[]) => lines.length > 0 && lines.every((l) => KUCAS_GROUP_III.some((p) => l.hs.replace(/\D/g, "").startsWith(p)) || calibrationOnly(l));

/** A PAI plan step's rule by its id, never by its place in the plan (desk.ts DESK.pai.plan). */
const paiRule = (id: string) => DESK.pai.plan.find((x) => x.if === id)!.rule;

/** The local route under KUCAS: the Conformity Unit's inspection at the port. */
/** Group III goods under the local procedure: inspected and tested at the port. */
const PAI_LOCAL_TESTED = catalogued("agency.t70");
const PAI_LOCAL = catalogued("agency.t71");

/** What PAFN's steps share: the measures, what it does on every consignment, and the documents that are grounds to seize. */
function pafnFacts(x: Ctx) {
  const { st, s, o, lines } = x;
  const ms = measuresFor(st, s, o.id);
  const text = (m: Measure) => spelled(fragment(msg("notice.answerQuestion.1", { id: { code: `${m.ref}` }, text: { text: measureText(st, m) } })));
  // what PAFN does on every consignment, whatever the path
  // (the chilled carcasses and cuts, poultry and birds Art. 31(12) names, by the one list the requirement reads too:
  // frozen sheep and goat meat is no chilled carcass; audit CR9-006, r2 FG-103)
  const chilled = lines.some((l) => onList(CHILLED_MEAT, l.hs));
  const always: Reason[] = [
    { text: catalogued("agency.t72"), cite: art6("29", "30") },
    { text: catalogued("agency.t73"), cite: art6("31") },
    ...(chilled ? [{ text: catalogued("agency.t74"), cite: art6("31") }] : []),
  ];
  // documents that are grounds to seize the consignment until they are put right
  const seizure: Reason[] = pafnChecks(st, s, o).filter((c) => c.state === "fail" && SEIZURE[c.key]).map((c) => ({ text: fragment(msg("check.place.same", { doc: { text: SEIZURE[c.key].text }, here: { text: c.detail, noun: true } })), cite: SEIZURE[c.key].cite }));
  // meat, poultry and birds without their halal slaughter certificate: ground (7) (a meat product's halal certificate, Art. 26, is required but not listed as a ground)
  if (!docOf(st, s, "HALAL") && lines.some((l) => onList(MEAT_HS, l.hs))) seizure.push({ text: catalogued("agency.t75"), cite: art6("23", "54.7") });
  return {
    // (a ban outright only where the goods can't be excepted from it; one they may be, or on regions or a condition, is
    // sampled to decide: audit AG-01)
    ban: ms.find((m) => m.action === "ban" && wholeBan(st, s, m)), every: ms.find((m) => m.action !== "ban") ?? ms.find((m) => m.action === "ban" && !wholeBan(st, s, m)), text, always, seizure,
    sampled: spelled(renderBi(msg("agencyRules.pafnFacts.2"))),
  };
}

/** For the importer and broker: what the agency's plan means for them. */
export function planMeaning(o: Pick<Org, "id" | "agencies">, p: AgencyPath): Bi {
  if (p === "sample") return catalogued("agency.t76");
  if (p === "inspection") return catalogued("agency.t77");
  if (p === "quarantine") return catalogued("agency.t78");
  return regimeOf(o)?.onDocuments ?? catalogued("agency.t79");
}

