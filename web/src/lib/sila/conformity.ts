import { msg, renderBi, fragment,  } from "./msg";
import { spellOut, spelled } from "./spell";
import { listBi, lowerFirst, upperFirst, type Bi } from "../i18n";
import { kwDay } from "../format";
import { agencyLines, kucasClass, kucasLocal, lineRisk, measuresFor, needsBooking, pathName, regimeOf, suggestPath } from "./agency";
import { authority, type BodyId, bodyName, bodyShort, DESKS } from "./law";
import { DOC, docRef, HALAL_HS, onList } from "./catalog";
import { docOf, factsOf } from "./engine";
import { GROUPS, type Group, requirementsAt, type TariffLine, type TestItem } from "./regulation";
import { testShort } from "./regulation/tests";
import { dotted, lineOf, tariffNamed } from "./tariff";
import { clock } from "./env";
import type { AgencyPath, AgencyResult, DocType, Line, Org, Shipment, State } from "./types";
import { termOf } from "./mode-words";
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

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

// the groups and their tests live with the requirements (regulation/tests.ts)
export { GROUPS, type Group, type Scheme, type Source, type TestItem } from "./regulation";

const digits = (hs: string) => hs.replace(/\D/g, "");
/** Meat and the animal-origin ingredients that need a halal certificate. */
const halalGoods = (hs: string) => onList(HALAL_HS, hs);

/**
 * The proof Kuwait accepts for each way of showing conformity, in the order an officer weighs it: an international or
 * Gulf scheme's certificate first, test reports only where the scheme asks for them. What is on the file and what is
 * missing are judged against these (standingOf).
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
    case "law": return group.accepts ?? [];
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
export type Proof = { doc?: DocType; what: Bi; detail?: Bi };
/**
 * Where a group stands: `missing` the proof Kuwait accepts that isn't on the file (what needs attention), `onFile` what
 * is, `testing` when the agency tests, in a line, and `tests` whether the tests below are the way to conformity
 * (`needed`) or only what a sample would be checked for (`if-sampled`).
 */
export type Standing = { group: Group; lines: Line[]; missing: Proof[]; onFile: Proof[]; testing: Bi; tests: "needed" | "if-sampled"; held?: true;
  /** KUCAS Group III goods: PAI inspects and tests them at the port under its local procedure, no report asked */
  local?: true };
/** The consignment as a whole (KUCAS: one technical inspection report per consignment), then each kind of goods. */
export type Conformity = { consignment?: { missing?: Proof; onFile?: Proof }; groups: Standing[] };

// (KUCAS Group III goods and instruments PAI's laboratory alone releases: agency.ts kucasLocal, read by the desk's plan too)
const localProcedure = kucasLocal;

const yearsAfter = (iso: string, n: number) => { const d = new Date(iso); d.setUTCFullYear(d.getUTCFullYear() + n); return d.toISOString(); };

/** A file's goods lines as the tariff has them, for the requirements' triggers. */
const tariffOf = (lines: Line[]): TariffLine[] => lines.flatMap((l) => { const k = lineOf(l.hs); return k ? [k] : []; });

/** The documents an agency's requirements ask for these lines (requirements.ts): on the file, or missing. */
function askedProofs(st: State, s: Shipment, auth: string, lines: Line[], skip: DocType[] = []) {
  const missing: Proof[] = [], onFile: Proof[] = [];
  const seen = new Set<DocType>(skip);
  for (const { r } of requirementsAt(auth, tariffOf(lines), factsOf(s))) {
    if (!r.doc || !r.ask || r.onList || seen.has(r.doc)) continue;
    seen.add(r.doc);
    const name = r.ask.label ?? DOC[r.doc].name;
    const d = docOf(st, s, r.doc);
    if (d) onFile.push({ doc: r.doc, what: spelled(docRef(name, d.number)) });
    else missing.push({ doc: r.doc, what: name });
  }
  return { missing, onFile };
}

export function standingOf(st: State, s: Shipment, o: Org): Conformity {
  const arrival = s.eta ?? new Date(clock()).toISOString();
  const tir = docOf(st, s, "KTIR");
  const auth = authority(o);
  // (every desk has groups of its own, regulation/tests.ts, and an agency on Sila is a desk: conformity.test.ts)
  const all = groupsOn(auth, agencyLines(st, s, o));
  // each KUCAS consignment: inspected before shipping by a PAI-approved body, or by PAI at the port
  const consignment = regimeOf(o)?.scheme !== "conformity" || !all.length || (!tir && localProcedure(all.flatMap((g) => g.lines))) ? undefined : tir
    ? { onFile: { doc: "KTIR" as const, what: spelled(renderBi(msg("conformity.standingOf.1", { number: { code: `${tir.number}` } }))),
      ...(tir.body ?? tir.issuingBody ? { detail: b(tir.body ?? tir.issuingBody?.en ?? "", tir.body ?? tir.issuingBody?.ar ?? "") } : {}) } }
    : { missing: { doc: "KTIR" as const, what: catalogued("conformity.t9"), detail: spelled(renderBi(msg("conformity.standingOf.2", { arrivalAt: termOf(s, "arrivalAt") }))) } };
  const groups = all.map(({ group, lines }): Standing => {
    const missing: Proof[] = [], onFile: Proof[] = [];
    const sampled = () => kucasClass(lines[0].hs) === "process"
      ? catalogued("conformity.t10")
      : catalogued("conformity.t11");
    if ((group.scheme === "kucas" || group.scheme === "gcc") && localProcedure(lines))
      return { group, lines, missing, onFile, tests: "needed" as const, local: true as const,
        testing: spelled(renderBi(msg("conformity.localProcedure", { arrivalAt: termOf(s, "arrivalAt") }))) };
    if (group.scheme === "gmark") {
      const g = docOf(st, s, "GTEC");
      const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(arrival);
      if (g && !lapsed) onFile.push({ doc: "GTEC", what: renderBi(msg("check.doc", { doc: { doc: g.id, numbered: true } }), { st, s }),
        detail: renderBi(msg("conformity.bodyValidTo", { hasBody: { key: g.issuingBody ? "yes" : "no" }, body: { text: g.issuingBody ?? b("", "") }, both: { key: g.issuingBody && g.validUntil ? "yes" : "no" }, until: { date: g.validUntil } })) });
      else missing.push({ doc: "GTEC", what: DOC.GTEC.short,
        detail: lapsed ? renderBi(msg("conformity.expiredOn", { fem: { key: "yes" }, number: { code: `${g!.number}` }, on: { date: g!.validUntil } })) : undefined });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        testing: ok ? catalogued("conformity.t12") : catalogued("conformity.t13") };
    }
    if (group.scheme === "gcc" && tir?.gcc) {
      onFile.push({ doc: "KTIR", what: spelled(renderBi(msg("conformity.standingOf.4", { gcc: { code: `${tir.gcc}` } }))) });
      return { group, lines, missing, onFile, tests: "if-sampled" as const, testing: catalogued("conformity.t12") };
    }
    if (group.scheme === "kucas" || group.scheme === "gcc") {
      const ter = tir?.ter;
      const until = ter ? yearsAfter(ter.tested, ter.cb ? 3 : 2) : undefined;
      if (ter && until && kwDay(until) >= kwDay(arrival)) onFile.push({ doc: "KTIR", what: renderBi(msg("conformity.terNumbered", { cb: { key: ter.cb ? "yes" : "no" }, number: { code: `${ter.number}` } })),
        detail: renderBi(msg("conformity.terValidTo", { until: { date: until } })) });
      else missing.push({ doc: "KTIR", what: group.scheme === "gcc" ? catalogued("conformity.t14") : catalogued("conformity.t15"),
        detail: ter ? renderBi(msg("conformity.expiredOn", { fem: { key: "no" }, number: { code: `${ter.number}` }, on: { date: until } })) : undefined });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        // (what PAI does without it is its plan's, the one its desk and every party read: agency.ts suggestPath)
        testing: ok ? sampled() : suggestPath(st, s, o)?.required ?? catalogued("conformity.t16") };
    }
    // any other body: what its law asks of the goods; the tests, where its law sets them, are its own, in its system
    if (group.scheme === "law") {
      const asked = askedProofs(st, s, auth, lines);
      return { group, lines, ...asked, tests: "if-sampled" as const,
        testing: group.tests.length ? catalogued("conformity.t17") : catalogued("agency.t2") };
    }
    // food: the documents are the proof; sampling by risk, PAFN's decision
    const hc = docOf(st, s, "HEALTH");
    if (hc) onFile.push({ doc: "HEALTH", what: renderBi(msg("check.doc", { doc: { doc: hc.id, numbered: true } }), { st, s }),
      ...(hc.issuingBody ? { detail: hc.issuingBody } : {}) });
    else missing.push({ doc: "HEALTH", what: DOC.HEALTH.name });
    if (lines.some((l) => halalGoods(l.hs))) {
      const h = docOf(st, s, "HALAL");
      if (h) onFile.push({ doc: "HALAL", what: renderBi(msg("check.doc", { doc: { doc: h.id, numbered: true } }), { st, s }) });
      else missing.push({ doc: "HALAL", what: renderBi(msg("diligence.paperNamed", { doc: { docType: "HALAL", a: true } })) });
    }
    // the other documents PAFN's rules ask of these goods (temperature records, PAAF's permit for fish, the Sudan-dye
    // certificate, the CITES permit for caviar)
    const more = askedProofs(st, s, auth, lines, ["HEALTH", "HALAL", "PL", "INV", "COO"]);
    missing.push(...more.missing); onFile.push(...more.onFile);
    const coa = docOf(st, s, "COA");
    if (coa && !onFile.some((p) => p.doc === "COA")) onFile.push({ doc: "COA", what: spelled(renderBi(msg("conformity.standingOf.8", { number: { code: `${coa.number}` } }))) });
    const risks = lines.map((l) => lineRisk(st, s, l, o));
    const top = risks.find((r) => r.risk === "high") ?? risks.find((r) => r.risk === "medium") ?? risks.find((r) => r.risk === "low") ?? risks[0];
    const every = measuresFor(st, s, o.id).find((m) => m.action !== "ban");
    // as the plan's rules read (agency.ts PLAN_RULES): a measure or high risk has the food sampled and held (Art. 6, 34,
    // 49); otherwise samples after the visual inspection (Art. 34), or that inspection alone where PAFN's risk programme
    // for the food provides for it (Art. 35)
    const testing = every ? catalogued("conformity.t18")
      : top.risk === "high" ? renderBi(msg("conformity.highRisk", { reason: { text: { en: sentence(top.reason.en), ar: sentence(top.reason.ar) } } }))
        : top.risk === "unset" ? spelled(renderBi(msg("conformity.standingOf.9")))
          : renderBi(msg("conformity.riskLevel", { level: { key: top.risk === "medium" ? "medium" : "low" } }));
    return { group, lines, missing, onFile, testing, tests: "if-sampled" as const, ...(every || top.risk === "high" ? { held: true as const } : {}) };
  });
  return { consignment, groups };
}

/** The importer's and its broker's card of the agencies: the tests the law has the agencies make in Kuwait (testsOwed; OD-56). */
export type AgencyTestsCard = { tests: Bi[] };
/** The goods a line is said of, by their names: three at most, then how many more. */
function goodsNamed(lines: Line[]) {
  const names = [...new Map(lines.map((l) => tariffNamed(l)).map((x) => [x.en, x])).values()], shown = names.slice(0, 3), more = names.length - shown.length;
  return msg("said.itemsMore", { items: { list: shown.map((x) => ({ text: x })), join: "semi" }, more: { code: more ? `${more}` : "" } });
}
/**
 * The card of the tests a file's goods need (the owner, 21 December: "which tests are necessary, in clear red, concise:
 * what and why"; "the tests required are directly correlated with the shipment's set-up"): one row per kind of goods an
 * agency covers, from the plan its desk reads for this file (agency.ts suggestPath) and what is on the file
 * (standingOf). `required`: the plan has the goods sampled or quarantined, or the proof Kuwait accepts in place of
 * testing is missing; `covered`: a conformity certificate or report on the file stands for the tests (KUCAS, the GCC
 * certificate, the G-mark); `selected`: tested only where the plan's condition is met; `none`: the plan releases the
 * goods without tests. `why`: the plan's reason, or the certificate's validity. The decision stays the agency's.
 */
export type TestsRow = { agency: BodyId; who: Bi; goods: Bi; state: "required" | "covered" | "selected" | "none"; tests: Bi[]; list?: Bi; line?: Bi; why?: Bi };
/** The card of a file's tests, as its page carries it (customs-page.ts, agency-page.ts). */
export type TestsCardModel = TestsRow[];
const opening = (x: Bi): Bi => ({ en: upperFirst(x.en), ar: x.ar });
const CERTIFIED = new Set(["kucas", "gcc", "gmark"]);
export function testsRows(st: State, s: Shipment, o: Org): TestsRow[] {
  const body = authority(o) as BodyId;
  if (!body) return [];
  const call = suggestPath(st, s, o);
  const lab = call?.path === "sample" || call?.path === "quarantine";
  return standingOf(st, s, o).groups.map((g): TestsRow => {
    const tests = [...new Map(g.group.tests.map(testShort).map((x) => [x.en, x])).values()];
    // (a bare list: the names hold "and" of their own)
    const base = { agency: body, who: bodyShort(body), goods: spelled(fragment(goodsNamed(g.lines))), tests, list: tests.length ? opening(listBi(tests, { and: false })) : undefined };
    if (!tests.length) return { ...base, state: "none", tests: [], list: undefined, line: catalogued("conformity.tests.none"), why: call?.why };
    // (the plan's reason that names these goods by their subheading; a reason naming other goods by theirs isn't theirs,
    // and one naming none, a measure's, is the whole plan's)
    const named = (t: { text: Bi }) => /\(\d{4}\.\d{2}/.test(t.text.en);
    const why = call?.triggers?.find((t) => g.lines.some((l) => t.text.en.includes(`(${dotted(l.hs.replace(/\D/g, "").slice(0, 6))}`)))?.text
      ?? (call?.triggers?.some(named) ? undefined : call?.why);
    if (g.tests === "needed" || (lab && call?.set)) return { ...base, state: "required", why: why ?? g.testing };
    if (CERTIFIED.has(g.group.scheme) && !g.missing.length && g.onFile.length) {
      const [p] = g.onFile;
      return { ...base, state: "covered", tests: [], list: undefined, line: spelled(fragment(msg("conformity.tests.covered", { proof: { text: p.what } }))), why: p.detail };
    }
    if (lab) return { ...base, state: "required", why };
    if (call?.alt === "sample" && call.altWhen) return { ...base, state: "selected", line: spelled(fragment(msg("conformity.tests.onlyWhere", { when: { text: call.altWhen.text } }))), why };
    return { ...base, state: "none", tests: [], list: undefined, line: catalogued("conformity.tests.none"), why: call?.why };
  });
}
/** Every agency's rows on the file, for customs (and the trade): the same rows each desk reads (testsRows). */
export const testsRowsAll = (st: State, s: Shipment): TestsRow[] => Object.keys(DESKS).flatMap((id) => testsRows(st, s, deskOrg(id as BodyId)));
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
    const call = suggestPath(st, s, o);
    // (only what no document answers: a plan that clears the goods on their documents without touching them, or leaves it to
    // the desk's risk system with that as one way (a KUCAS report in order), owes no test yet; the desk's page still shows
    // it. A food desk's "documents" path is a visual inspection at the port all the same: needsBooking)
    const untouched = (p?: AgencyPath) => !!p && !needsBooking(o, p);
    if (!call?.required || untouched(call.path) || (!call.set && untouched(call.alt))) continue;
    const goods = { msg: goodsNamed(all) };
    const alt = call.alt && call.altWhen ? { text: ((n) => ({ ...n, en: lowerFirst(n.en) }))(pathName(o, call.alt)) } : undefined;
    out.push(spelled(fragment(msg("conformity.testsOwed.plan", { goods, who: { text: who }, what: { text: call.required }, alt: alt ?? { text: { en: "", ar: "" } },
      when: { text: call.altWhen?.text ?? { en: "", ar: "" } }, or: { key: alt ? "yes" : "no" } }))));
  }
  return [...new Map(out.map((x) => [x.en, x])).values()];
}

// a reason as its own sentence: capital first, one full stop
function sentence(t: string): string {
  const x = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(x) ? x : `${x}.`;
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
