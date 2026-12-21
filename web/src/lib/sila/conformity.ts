import { msg, renderBi, fragment,  } from "./msg";
import { spellOut, spelled } from "./spell";
import { listBi, lowerFirst, upperFirst, type Bi } from "../i18n";
import { kwDay } from "../format";
import { agencyChecks, agencyLines, kucasClass, kucasLocal, lineRisk, measuresFor, measureText, needsBooking, pathName, regimeOf, riskByType, suggestPath, type Reason } from "./agency";
import { authority, type BodyId, bodyName, bodyShort, type Cite, DESKS } from "./law";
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
 * The tests a shipment's goods need before they are cleared, and only where this shipment calls for them (the owner, 21
 * December: "show required tests where they're necessary for certain shipments"; "surface only what is triggered by this
 * specific shipment": the kind of goods and where they come from; "not some reused conformity report: that is customs'";
 * "don't surface things which don't need to be surfaced"). A kind of goods is listed when the agency's plan for the file
 * (agency.ts suggestPath) samples or quarantines it for a reason its goods or origin give:
 * - a ban or a measure on the goods or their origin (`ban`, `every-sampled`, `pafn-ban`, `pafn-every`);
 * - food high-risk by its kind (`pafn-high`, its lines Art. 1 names high-risk; a first import or a supplier's record alone
 *   is the importer's and the supplier's, not the goods');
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
  const groups = standingOf(st, s, o).groups;
  // (a plan with no path, set: the goods may not come in at all)
  const ban = call && !call.path && call.set ? { text: call.required ?? call.why, cite: call.cite } : undefined;
  // (sampled or quarantined; and Group III goods, which PAI inspects and tests at the port under its local procedure)
  const lab = !!call && (LAB.has(call.path) || call.step === "pai-local");
  const rows = ban || !lab ? [] : groups.flatMap((g): TestsRow[] => {
    const tests = [...new Map(g.group.tests.map(testShort).map((x) => [x.en, x])).values()];
    if (!tests.length) return [];
    const base = { agency: body, who, goods: spelled(fragment(goodsNamed(g.lines))), tests, list: opening(listBi(tests, { and: false })) };
    // food high-risk by its kind: these goods' own lines, said by their kind
    if (call.step === "pafn-high") {
      const high = g.lines.map((l) => ({ l, ...riskByType(l.hs, l.desc.en) })).find((y) => y.risk === "high");
      return high ? [{ ...base, why: ownWords(spelled(fragment(msg("agencyRules.STEPS.3", { desc: { text: tariffNamed(high.l) }, hs: { code: dotted(hs6(high.l.hs)) }, kind: { text: high.kind } })))) }] : [];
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
/** The checks of the documents an agency uses, as its desk shows them: a measure on the goods is said once, on the card of
 * the tests the shipment calls for (arrivalOf), never again as a document's check. */
export const documentChecks = (st: State, s: Shipment, o: Org) => {
  const card = arrivalOf(st, s, o);
  return agencyChecks(st, s, o).filter((c) => c.key !== "measure" || !(card?.ban || card?.rows.length));
};
/** The rows alone, for one agency (testsRowsAll for every agency on the file). */
export const testsRows = (st: State, s: Shipment, o: Org): TestsRow[] => arrivalOf(st, s, o)?.rows ?? [];
/** Every agency's card on the file, for customs: the same cards each desk reads (arrivalOf). */
export const arrivalAll = (st: State, s: Shipment): ArrivalCard[] => Object.keys(DESKS).flatMap((id) => { const c = arrivalOf(st, s, deskOrg(id as BodyId)); return c ? [c] : []; });
export const testsRowsAll = (st: State, s: Shipment): TestsRow[] => arrivalAll(st, s).flatMap((c) => c.rows);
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
