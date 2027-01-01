import { msg, renderBi, fragment,  } from "./msg";
import { spelled } from "./spell";
import { listBi, lowerFirst, upperFirst, type Bi } from "../i18n";
import { agencyChecks, agencyLines, measuresFor, measureText, needsBooking, pathName, riskByType, suggestPath, type PlanCall, type Reason } from "./agency";
import { authority, authorityOf, type BodyId, bodyName, bodyShort, type Cite, DESKS } from "./law";
import { DOC, HALAL_HS, onList } from "./catalog";
import { docsAsked, GROUPS, REQUIREMENTS, type Group, type Requirement, type TestItem } from "./regulation";
import { meets } from "./regulation/trigger";
import { factsOf } from "./engine";
import { testShort } from "./regulation/tests";
import { dotted, lineOf, tariffLines, tariffNamed } from "./tariff";
import type { AgencyPath, AgencyResult, Line, Org, Shipment, State } from "./types";
import { catalogued } from "./catalogued";

// Proof of conformity: for each kind of regulated goods on a file, the rule Kuwait applies, the proof it accepts in
// place of testing again, what of it is on the file and what is missing. Testing is the exception: Kuwait accepts the
// international schemes it recognises, and the agency tests where the proof is missing, or by its own risk system.
//
// - PAI (KUCAS, Public Authority for Industry guidelines and Bureau Veritas' KUCAS data sheet rev. 8.2, 2022): goods
//   conform to Kuwaiti, then Gulf, then international, then national standards, in that order, with Kuwait's national
//   deviations; shown by test reports from an ISO/IEC 17025 accredited laboratory or one PAI recognises. Full tests give
//   a technical evaluation valid 2 years, 3 for an IECEE CB report; each consignment then needs a technical inspection
//   report from a PAI-approved body. Without them, PAI samples on arrival and tests at its laboratory. The Kuwait
//   Quality Mark exempts; tyres with a GCC conformity certificate need no technical evaluation.
// - Gulf low-voltage regulation (GSO BD-142004-01, List (2) TC143307-01; GSO's customs guidance): the listed
//   appliances need a notified body's type-examination certificate and the G-mark with its tracking QR. The certificate
//   and the declaration of conformity are the proof for routine import inspection; test reports are asked for only
//   where there is reason to doubt them.
// - PAFN (Ministerial Resolution 6/2023): a health certificate from the exporting country's competent authority, halal
//   certificates from bodies Kuwait accredits for meat and animal-origin ingredients (Art. 18–26). After the visual
//   inspection the inspector samples for PAFN's laboratories or those it accredits (Art. 34), or keeps to the visual
//   inspection where PAFN's risk programme provides for it (Art. 35); high-risk food is sampled and held (Art. 1, 6, 49).
//   What the laboratory looks for is what Art. 2–4 make food harmful, spoiled or adulterated for, against the Gulf
//   standards that set the limits (Art. 5(5): Kuwaiti, then Gulf, then international standards).
//
// Every judgement here is a fixed rule on the codes and the documents' confirmed fields. What is sampled and tested,
// and the release, are the agency's, in its own system.

// the groups and their tests live with the requirements (regulation/tests.ts)
export { GROUPS, type Group, type Scheme, type Source, type TestItem } from "./regulation";

const digits = (hs: string) => hs.replace(/\D/g, "");
/** Meat and the animal-origin ingredients that need a halal certificate. */
const halalGoods = (hs: string) => onList(HALAL_HS, hs);

/**
 * The proof Kuwait accepts for each way of showing conformity, in the order an officer weighs it: an international or
 * Gulf scheme's certificate first, test reports only where the scheme asks for them: the rule behind a tests card
 * (arrivalOf).
 */
export function acceptedFor(group: Group, lines: Line[]): Bi[] {
  switch (group.scheme) {
    case "gmark": return [
      renderBi(msg("conformity.n1", { d: { docType: "GTEC", short: true } })),
      catalogued("conformity.t1"),
      catalogued("conformity.t2"),
    ];
    case "kucas": return [
      catalogued("conformity.t3"),
      catalogued("conformity.t4"),
      catalogued("conformity.t21"),
      catalogued("conformity.t5"),
    ];
    case "gcc": return [
      catalogued("conformity.t6"),
      catalogued("conformity.t7"),
      catalogued("conformity.t5"),
    ];
    case "food": return [
      renderBi(msg("conformity.healthFrom", { hc: { docType: "HEALTH", a: true } })),
      ...(lines.some((l) => halalGoods(l.hs)) ? [renderBi(msg("diligence.paperNamed", { doc: { docType: "HALAL", a: true } }))] : []),
      catalogued("conformity.t8"),
    ];
    // (a body's own law: the documents its requirements ask of these goods, as its desk takes them; audit t7-04)
    case "law": return group.accepts ?? docsAsked(group.agency, lines.flatMap((l) => { const k = lineOf(l.hs); return k ? [k] : []; }), {}).map((t) => DOC[t].name);
  }
}

/** The group for one goods line at one agency: the most specific code that matches, else the agency's general rules. */
export function groupFor(agency: string, hs: string): Group | undefined {
  const code = digits(hs);
  const longest = (g: Group) => Math.max(0, ...g.hs.filter((p) => code.startsWith(p)).map((p) => p.length));
  const hit = GROUPS.filter((g) => g.agency === agency && longest(g) > 0).sort((a, c) => longest(c) - longest(a))[0];
  return hit ?? GROUPS.find((g) => g.agency === agency && g.hs.length === 0);
}

/** Each group a file's goods fall in at an agency, with the lines in it. */
export function groupsOn(agency: string, lines: Line[]): { group: Group; lines: Line[] }[] {
  const out = new Map<string, { group: Group; lines: Line[] }>();
  for (const l of lines) {
    const g = groupFor(agency, l.hs);
    if (!g) continue;
    const x = out.get(g.id) ?? { group: g, lines: [] };
    x.lines.push(l);
    out.set(g.id, x);
  }
  return [...out.values()];
}

// ------------------------------------------------------------------ what the file holds

/** One piece of proof: on the file (with its reference and what makes it good), or missing (and what it would be). */

/** The importer's and its broker's card of the agencies: the tests the law has the agencies make in Kuwait (testsOwed; OD-56). */
export type AgencyTestsCard = { tests: Bi[] };
/** The goods a line is said of, by their names: three at most, then how many more. */
function goodsNamed(lines: Line[]) {
  const names = [...new Map(lines.map((l) => tariffNamed(l)).map((x) => [x.en, x])).values()], shown = names.slice(0, 3), more = names.length - shown.length;
  return msg("said.itemsMore", { items: { list: shown.map((x) => ({ text: x })), join: "semi" }, more: { code: more ? `${more}` : "" } });
}
/**
 * The tests a shipment's goods need before they are cleared, and only where this shipment calls for them (the owner, 21
 * December: "show required tests where they're necessary for certain shipments"; "surface only what is triggered by this
 * specific shipment": the kind of goods and where they come from; "not some reused conformity report: that is customs'";
 * "don't surface things which don't need to be surfaced"). A kind of goods is listed when the agency's plan for the file
 * (agency.ts suggestPath) samples or quarantines it for a reason its goods or origin give:
 * - a ban or a measure on the goods or their origin (`ban`, `every-sampled`, `pafn-ban`, `pafn-every`);
 * - food high-risk (`pafn-high`): by its kind (Art. 1), its first import by this importer or its supplier's record
 *   (Art. 6), as the plan the importer is told reads it (testsOwed): one rule, so customs, the desk and the trade read
 *   the same samples (audit run 2, t7-01);
 * - goods the law has tested at the port (`pai-local`: KUCAS Group III and instruments; `live-animals`; `germplasm`);
 * - goods the agency's law samples on every consignment (a `default` step that samples: the Ministry of Health's
 *   medicines for their permission to circulate).
 * Never a test the agency may make by its own risk system or on a finding, and never a document's state (a report
 * missing, failing or used before, a certificate's dates: the documents' checks say those). `why`: what on this
 * shipment calls for it. The decision stays the agency's.
 */
export type TestsRow = { agency: BodyId; who: Bi; goods: Bi; tests: Bi[]; list: Bi; why?: Bi };
/** One agency's goods it bars (`ban`) and the tests the shipment calls for (`rows`), with the rule behind a click. */
export type ArrivalCard = {
  agency: BodyId; who: Bi; ban?: Reason; rows: TestsRow[];
  rule: { plan?: Bi; cite: Cite[]; always: Reason[]; groups: { goods: Bi; tests: TestItem[]; accepts: Bi[] }[] };
};
/** The cards of a file's tests, as its page carries them (customs-page.ts, agency-page.ts). */
export type TestsCardModel = ArrivalCard[];
const opening = (x: Bi): Bi => ({ en: upperFirst(x.en), ar: x.ar });
/** A reason without the goods it opens on ("Dried dates (0804.10): …"): its row names them already. */
const GOODS_OPENING = /^[^:]*?\([\d\u0660-\u0669][\d\u0660-\u0669.٫]*\):\s*/;
const ownWords = (x: Bi): Bi => ({ en: upperFirst(x.en.replace(GOODS_OPENING, "")), ar: x.ar.replace(GOODS_OPENING, "") });
const LAB = new Set<AgencyPath | undefined>(["sample", "quarantine"]);
const hs6 = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
/** The plan steps the goods or their origin bring in (above). */
const BY_THE_GOODS = new Set(["ban", "every-sampled", "pafn-ban", "pafn-every", "pai-local", "live-animals", "germplasm", "default"]);
export function arrivalOf(st: State, s: Shipment, o: Org): ArrivalCard | undefined {
  const body = authority(o) as BodyId;
  if (!body || !agencyLines(st, s, o).length) return undefined;
  const call = suggestPath(st, s, o), who = bodyShort(body);
  const groups = groupsOn(body, agencyLines(st, s, o));
  // (each plan on its own goods: one department's plan is never the file's, agency.ts planParts; audit run 2, t7-02)
  const parts = call?.parts ?? (call ? [call] : []);
  // (a plan with no path, set: the goods may not come in at all)
  const barred = parts.find((p) => !p.path && p.set);
  const ban = barred ? { text: barred.required ?? barred.why, cite: barred.cite } : undefined;
  const rows = ban ? [] : parts.flatMap((p) => rowsOf(st, s, o, body, who, p, p.lines ? groupsOn(body, p.lines) : groups));
  if (!ban && !rows.length) return undefined;
  return {
    agency: body, who, ban, rows,
    rule: {
      plan: call?.path ? call.required ?? pathName(o, call.path) : undefined, cite: call?.cite ?? [],
      always: call?.always ?? [],
      groups: groups.map((g) => ({ goods: spelled(fragment(goodsNamed(g.lines))), tests: g.group.tests, accepts: acceptedFor(g.group, g.lines) })),
    },
  };
}
/** The tests one plan calls for on its goods (arrivalOf). */
function rowsOf(st: State, s: Shipment, o: Org, body: BodyId, who: Bi, call: PlanCall, groups: ReturnType<typeof groupsOn>): TestsRow[] {
  // (sampled or quarantined; and Group III goods, which PAI inspects and tests at the port under its local procedure)
  const lab = LAB.has(call.path) || call.step === "pai-local";
  return !lab ? [] : groups.flatMap((g): TestsRow[] => {
    const tests = [...new Map(g.group.tests.map(testShort).map((x) => [x.en, x])).values()];
    if (!tests.length) return [];
    const base = { agency: body, who, goods: spelled(fragment(goodsNamed(g.lines))), tests, list: opening(listBi(tests, { and: false })) };
    // food high-risk by its kind: these goods' own lines, said by their kind
    if (call.step === "pafn-high") {
      const high = g.lines.map((l) => ({ l, ...riskByType(l.hs, l.desc.en) })).find((y) => y.risk === "high");
      if (high) return [{ ...base, why: ownWords(spelled(fragment(msg("agencyRules.STEPS.3", { desc: { text: tariffNamed(high.l) }, hs: { code: dotted(hs6(high.l.hs)) }, kind: { text: high.kind } })))) }];
      // (else the plan's reason naming these goods, their first import; else its own, the supplier's record)
      const named = call.triggers?.find((t) => g.lines.some((l) => t.text.en.includes(`(${dotted(hs6(l.hs))}`)))?.text;
      return [{ ...base, why: named ? ownWords(named) : call.why }];
    }
    if (!BY_THE_GOODS.has(call.step ?? "")) return [];
    // a measure: the goods it covers, by its own name for them, and the hazard it has them tested for, never the rest of
    // their kind's tests
    if (call.step === "pafn-every" || call.step === "every-sampled") {
      return measuresFor(st, s, o.id).filter((m) => m.action !== "ban").flatMap((m) => {
        const covered = g.lines.filter((l) => l.hs.replace(/\D/g, "").startsWith(m.hs.replace(/\D/g, "")));
        if (!covered.length) return [];
        return [{ ...base, goods: m.product, tests: [m.hazard], list: opening(m.hazard),
          why: spelled(fragment(msg("notice.answerQuestion.1", { id: { code: `${m.ref}` }, text: { text: measureText(st, m) } }))) }];
      });
    }
    // the plan's reason naming these goods by their subheading, else the plan's own (a measure names no goods line)
    const mine = call.triggers?.find((t) => g.lines.some((l) => t.text.en.includes(`(${dotted(hs6(l.hs))}`)))?.text;
    return [{ ...base, why: mine ? ownWords(mine) : call.why }];
  });
}
/** The checks of the documents an agency uses, as its desk shows them: a measure on the goods is said once, on the card of
 * the tests the shipment calls for (arrivalOf), never again as a document's check. */
export const documentChecks = (st: State, s: Shipment, o: Org) => {
  const card = arrivalOf(st, s, o);
  return agencyChecks(st, s, o).filter((c) => c.key !== "measure" || !(card?.ban || card?.rows.length));
};
/** The rows alone, for one agency. */
export const testsRows = (st: State, s: Shipment, o: Org): TestsRow[] => arrivalOf(st, s, o)?.rows ?? [];
/** Every agency's card on the file, for customs: the same cards each desk reads (arrivalOf). */
export const arrivalAll = (st: State, s: Shipment): ArrivalCard[] => Object.keys(DESKS).flatMap((id) => { const c = arrivalOf(st, s, deskOrg(id as BodyId)); return c ? [c] : []; });
/** How many kinds of goods are tested: the count on the card's title. */
export const testsOwedCount = (cards: ArrivalCard[]) => cards.reduce((n, c) => n + c.rows.length, 0);
/** An agency's desk as an organisation, for reading its plan where it isn't on Sila. */
const deskOrg = (body: BodyId) => ({ id: body, kind: "agency", name: bodyName(body), short: bodyShort(body), agencies: DESKS[body as keyof typeof DESKS], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;

/**
 * Which goods on the file face what on arrival, by each agency's own plan for them (agency.ts suggestPath, the desk's
 * plan with its law): one short line per agency, naming its goods, for every party to the file, customs included, for
 * its information (the owner, 2 November and 10 December). The one plan the agency's own desk shows, so customs, the
 * trade and the agency never read two different tests for the same goods (run C1, 14 December: customs read a PAI lab
 * test the desk's plan didn't have). Released on the documents alone, nothing is said. What the law asks, never what an
 * agency did on its desk: that stays with the agency (env.ts sideShared).
 */
export function testsOwed(st: State, s: Shipment): Bi[] {
  const out: Bi[] = [];
  for (const [id, numbers] of Object.entries(DESKS)) {
    const body = id as BodyId, who = bodyShort(body);
    const o = { id, kind: "agency", name: bodyName(body), short: who, agencies: numbers, country: "KW", city: { en: "", ar: "" } } as unknown as Org;
    const all = agencyLines(st, s, o);
    if (!all.length) continue;
    const whole = suggestPath(st, s, o);
    // (each plan on its own goods: agency.ts planParts)
    for (const call of whole?.parts ?? (whole ? [whole] : [])) {
      // (only what no document answers: a plan that clears the goods on their documents without touching them, or leaves it
      // to the desk's risk system with that as one way (a KUCAS report in order), owes no test yet; the desk's page still
      // shows it. A food desk's "documents" path is a visual inspection at the port all the same: needsBooking)
      const untouched = (p?: AgencyPath) => !!p && !needsBooking(o, p);
      if (!call.required || untouched(call.path) || (!call.set && untouched(call.alt))) continue;
      const goods = { msg: goodsNamed(whole?.parts ? call.lines ?? all : all) };
      const alt = call.alt && call.altWhen ? { text: ((n) => ({ ...n, en: lowerFirst(n.en) }))(pathName(o, call.alt)) } : undefined;
      out.push(spelled(fragment(msg("conformity.testsOwed.plan", { goods, who: { text: who }, what: { text: call.required }, alt: alt ?? { text: { en: "", ar: "" } },
        when: { text: call.altWhen?.text ?? { en: "", ar: "" } }, or: { key: alt ? "yes" : "no" } }))));
    }
  }
  // the bodies with no desk on Sila: what their own rules ask of these goods, one line a body, in the rules' words
  for (const x of deskless(s)) out.push(spelled(fragment(msg("conformity.testsOwed.deskless", { goods: { msg: goodsNamed(x.lines) }, who: { text: bodyShort(x.body as BodyId) },
    rules: { list: x.rules.map((r) => ({ text: r.what })), join: "semi" } }))));
  return [...new Map(out.map((x) => [x.en, x])).values()];
}

/** The importer's licence: its own paper, checked on every file it needs one (engine.ts, the licence check). */
const OWN_PAPER = ["import-licence"];
/**
 * The rules of each body with no desk on Sila that this file's goods meet, and the lines they meet them on (audit r2
 * FG-107: the Precious Metals Department's hallmarking, the antiquity's report to NCCAL, the printed matter's deposit and
 * the artistic works' approval with the Ministry of Information, the Interior's and the Fire Force's releases, the
 * other agency the tariff marks): read nowhere else on the importer's page. Not customs' own (the declaration's), not a
 * rule the checklist answers with its document, not a ban (the checks say it), not the importer's licence.
 */
export function deskless(s: Pick<Shipment, "lines" | "mode" | "origin">): { body: string; lines: Line[]; rules: Requirement[] }[] {
  const facts = factsOf(s), by = new Map<string, { lines: Line[]; rules: Requirement[] }>();
  for (const r of REQUIREMENTS) {
    const body = authorityOf(r.body);
    if (body === "kgac" || body in DESKS || r.doc || r.kind === "prohibition" || r.kind === "origin" || OWN_PAPER.includes(r.id)) continue;
    const lines = s.lines.filter((l) => { const k = tariffLines([l])?.[0]; return !!k && meets(r.when, k, facts) === true; });
    if (!lines.length) continue;
    const x = by.get(body) ?? { lines: [], rules: [] };
    x.rules.push(r);
    x.lines = [...new Set([...x.lines, ...lines])];
    by.set(body, x);
  }
  return [...by].map(([body, x]) => ({ body, ...x }));
}

// ------------------------------------------------------------------ the desk's samples and results

/** Where the agency's groups list no test for the goods: the laboratory's analysis, as its own report says it. */
const ANALYSIS: TestItem = { what: catalogued("conformity.t19"), basis: "" };
/** Where the agency's groups list no inspection point: the goods inspected against the documents. */
const INSPECTED: Bi = catalogued("conformity.t20");

/** The group a goods line falls in at the agency: its own groups (regulation/tests.ts). */
const groupOfLine = (o: Org, l: Line): Group | undefined => groupFor(authority(o), l.hs);

export type DeskTest = { test: Bi; result?: AgencyResult };
/**
 * Where the agency's own work on the goods stands (agency-page.ts): each sample drawn, with the tests its goods line is
 * checked for and what the laboratory found on each; each point the inspector checks on the consignment (when the plan
 * has an inspection or sampling at the goods), with what was found; the tests that failed; and how many are still to come.
 * A test the laboratory repeated reads by its latest result.
 */
export function deskWork(st: State, s: Shipment, o: Org) {
  const side = s.agencies?.[o.id], lines = agencyLines(st, s, o), results = side?.results ?? [];
  const resultOf = (sample: number | undefined, test: Bi) => results.filter((r) => r.sample === sample && r.test === test.en).at(-1);
  const samples = (side?.samples ?? []).map((x) => {
    const line = lines[x.line], g = line ? groupOfLine(o, line) : undefined;
    const tests = g?.tests.length ? g.tests : [ANALYSIS];
    return { sample: x, line, tests: tests.map((t): DeskTest => ({ test: t.what, result: resultOf(x.no, t.what) })) };
  });
  const points = [...new Map(lines.flatMap((l) => groupOfLine(o, l)?.inspect ?? []).map((p) => [p.en, p])).values()];
  const inspected = !!side?.booked;
  const inspection = (points.length ? points : [INSPECTED]).map((p): DeskTest => ({ test: p, result: resultOf(undefined, p) }));
  const all = [...samples.flatMap((x) => x.tests), ...(inspected ? inspection : [])];
  return { lines, samples, inspection: inspected ? inspection : [], failed: all.filter((t) => t.result && !t.result.pass), pending: all.filter((t) => !t.result).length };
}
