import { msg, renderBi, type Msg } from "./msg";
import type { Bi } from "../i18n";
import { type Cite, cite, citeText, nameWithShort } from "./law";
import { CARRIAGE_TYPES, DOC } from "./catalog";
import type { AgencyPath, DocType, Org, Outcome, Shipment } from "./types";
import { catalogued } from "./catalogued";
import { GERMPLASM, MEDICAL_DEVICES, MOH_OH_RELEASE } from "./regulation/lists";
import type { Trigger } from "./regulation/trigger";
import { VET_GOODS } from "./regulation/requirements";

// Every desk on Sila as data (docs/build/STAGE-B-PLAN.md §2): the six bodies that act on a file before the goods arrive,
// one model for each. A desk's record says what it reads, the plans its law gives for the goods on arrival, the rules
// that choose one (first that applies), the checks Sila runs on its documents for the trade, its decisions in its own
// terms and which of them end its part, and where its law lets the goods in. agency.ts runs any desk from its record,
// with one vocabulary of rule conditions and checks; a desk's law is in its citations.
//
// PAFN: Ministerial Resolution 6/2023 on imported food. PAI: the Kuwait Conformity Assurance Scheme (KUCAS). PAAF: the
// GCC veterinary quarantine law and Decree 151/2015 (animals and their products), the GCC agricultural quarantine law
// (plants). The Ministry of Health: Resolution 340/2025 (medicines, health and cosmetic products, medical devices). The
// Environment Public Authority: Law 42/2014 and its chemical release procedure. CITRA: Decision 153/2021 (type approval).

// initials of a body spelled out the first time a text uses them (spell.ts)

const art6 = (...a: string[]): Cite[] => cite("pafn-res-6-2023", ...a);
const ks = (...sec: string[]) => cite("kucas-guidelines", ...sec);
const vet = (...a: string[]) => cite("gcc-vet-quarantine", ...a);
const vetReg = (...a: string[]) => cite("kw-decree-151-2015", ...a);
const agri = (...a: string[]) => cite("gcc-agri-quarantine", ...a);
const moh = (...a: string[]) => cite("moh-340-2025", ...a);
const epa = (...a: string[]) => cite("kw-law-42-2014", ...a);
// (the tariff's mark and the customs law's article behind a release no text of the body's describes: regulation/requirements.ts release)
const marked = [...cite("gcc-ccl", "24"), ...cite("kw-tariff")];
// (the EPA's own page, §2: the release, where its qualified company samples and checks the goods; held since 21 December 2026)
const epaRelease = cite("epa-chem-release", "2");
const citra = (...a: string[]) => cite("citra-153-2021", ...a);

/** A rule for the plan, as the desk's law reads: what brings it in, what follows, where it is written. */
export type PlanRule = { when: Bi; then: Bi; cite: Cite[]; basis: Bi };
/**
 * A step of the plan: the condition that brings it in (`if`, from agency.ts's vocabulary), and, for a step agency.ts
 * builds from its data alone, the plan it sets. `path` none: the goods can't come in. `set`: the rule fixes the plan;
 * otherwise it is the default, and `alt` the other plan the law allows where `altWhen` says.
 */
export type Step = {
  if: string; rule: PlanRule;
  path?: AgencyPath; alt?: AgencyPath; set?: boolean; required?: Bi; altWhen?: { text: Bi; cite: Cite[] };
  /** the goods lines the step is for, where a department's law governs only its own (the Ministry of Health's medicines
   * by Resolution 340/2025, its tobacco by the Occupational Health Department; PAAF's plants by the agricultural law, its
   * animal products by the veterinary law): read on the tariff line, the step skipped when the file has none (audit
   * t7-08, t7-14) */
  on?: Trigger;
  /** what the department does on every consignment, where not the desk's `always` */
  always?: Always[];
};
/** What a department does on every consignment, under its law; `on`, the goods that law governs where the desk's laws
 * part by goods (PAAF's plants by the agricultural law, its animals by the veterinary law: r2 FG-105). */
export type Always = { text: Bi; cite: Cite[]; on?: Trigger };
/** A check Sila runs on one of the desk's documents for the trade: its kind (agency.ts), the document, and its law. */
export type DeskCheck = { kind: "pafn" | "pai" | "in-force" | "before-shipping" | "after-permit" | "lines-give" | "covers-batches" | "covers-models" | "on-file" | "entry"; doc?: DocType; label: Bi; cite: Cite[];
  /** the goods lines the check reads, where its law governs only some of the desk's (Step.on) */
  on?: Trigger };

export type Desk = {
  scheme: "food" | "conformity" | "quarantine" | "medicines" | "chemicals" | "telecom";
  /** its desk, by what it does */
  desk: Bi;
  /** one account, several views: each view's numbers in the tariff */
  views?: { id: string; name: Bi; numbers: number[] }[];
  /** the documents it reads besides the invoice and the packing list (gov.ts: what goes to it) */
  uses: DocType[];
  /** the certificates and approvals it reads on the file, shown with its approvals */
  certificates: DocType[];
  /** the plans it may make for the goods on arrival, in its own words */
  paths: Partial<Record<AgencyPath, Bi>>;
  /** what the plan on documents means for the importer */
  onDocuments: Bi;
  /** a plan on documents still needs a day and place (the food inspection is at the port either way) */
  bookOnDocuments: boolean;
  /** its decisions in its own terms; `final`: the decision ends its part (a hold or a release to the warehouse doesn't) */
  outcomes: Partial<Record<Outcome, { name: Bi; final: boolean; cite?: Cite[] }>>;
  /** its rules provide precautionary measures on products */
  measures: boolean;
  /** goods the tariff lists under a decree it administers are its, whatever their line says */
  decreeLines: boolean;
  /** the steps of its plan, in the order its law applies them */
  plan: Step[];
  /** what it does on every consignment, whatever the plan */
  always?: Always[];
  /** its checks on the documents, for the trade, before the goods arrive */
  checks: DeskCheck[];
  /** where it decides, after the declaration, and what it takes there */
  decides: (o: Pick<Org, "short"> & { name?: Bi }, s: Shipment) => Msg;
};

const rule = (when: Bi, then: Bi, cs: Cite[]): PlanRule => ({ when, then, cite: cs, basis: citeText(cs) });
/** an agency as a sentence names it: in full, with the abbreviation it goes by */
export const called = (o: { name?: Bi; short: Bi }): Bi => (!o.name || o.short.en === o.name.en || o.short.en.includes("(") ? o.short
  : nameWithShort(o.name, o.short.en));

const RELEASED = catalogued("agency.t3");
const REFUSED = catalogued("agency.t4");
const SAMPLED = catalogued("desk.t1");

/** A body's ban, from its circular: the goods can't come in (any desk whose circulars carry measures). */
const banStep = (body: Bi, then: Bi, cs: Cite[]): Step => ({ if: "ban", rule: rule(renderBi(msg("desk.banCovers", { body: { text: body } })), then, cs) });
/** A body's measure sampling every consignment of the goods. */
const everyStep = (body: Bi, cs: Cite[]): Step => ({ if: "every-sampled", path: "sample", set: true, required: SAMPLED,
  rule: rule(renderBi(msg("desk.everySampled", { body: { text: body } })), SAMPLED, cs) });

export const DESK: Record<string, Desk> = {
  pafn: {
    scheme: "food", desk: DOC.FOOD.short,
    uses: ["COO", "HEALTH", "HALAL", "VET", "COA", "FREESALE", "FUMIGATION", "PHYTO", "FOOD", "DO"],
    certificates: ["HEALTH", "HALAL", "PHYTO", "COO"], bookOnDocuments: true, measures: true, decreeLines: false,
    paths: { documents: catalogued("desk.t2"), sample: SAMPLED },
    onDocuments: catalogued("desk.t3"),
    outcomes: {
      // (each with the article of Resolution 6/2023 it rests on; the re-test is the owner's request, Art. 47: audit AGT-007)
      released: { name: RELEASED, final: true, cite: art6("40") },
      // (released under undertaking pending the results: Art. 49, the hold until PAFN decides; Art. 56 is the release to
      // meet a requirement other than food safety within 15 days, audit R3-2-025)
      temporary: { name: catalogued("desk.t4"), final: false, cite: art6("49") },
      retest: { name: catalogued("desk.t5"), final: false, cite: art6("47") },
      relabel: { name: catalogued("desk.t6"), final: false, cite: art6("14") },
      reexport: { name: catalogued("desk.t7"), final: true, cite: art6("41", "42") },
      destroy: { name: catalogued("agency.t31"), final: true, cite: art6("41", "48") },
    },
    plan: [
      { if: "pafn-ban", rule: rule(catalogued("desk.t8"), catalogued("agency.t58"), art6("5", "57", "58")) },
      { if: "pafn-every", rule: rule(catalogued("desk.t9"), catalogued("desk.t10"), art6("6", "32", "34")) },
      { if: "pafn-high", rule: rule(catalogued("desk.t11"), catalogued("desk.t12"), art6("6", "34", "49")) },
      { if: "pafn-high", rule: rule(catalogued("desk.t13"), catalogued("desk.t14"), art6("1", "34", "49")) },
      { if: "pafn-default", rule: rule(catalogued("desk.t15"), catalogued("desk.t16"), art6("1", "32", "34", "35")) },
    ],
    checks: [{ kind: "pafn", label: catalogued("desk.t17"), cite: art6("15", "19", "54") }],
    // (Art. 18 items 6–7: the original health certificate, and the halal certificate where the goods need one)
    decides: (o, s) => msg("desk.decidesFood", { o: { text: called(o) }, halal: { key: s.checklist.some((i) => i.type === "HALAL") ? "yes" : "no" } }),
  },

  pai: {
    scheme: "conformity", desk: catalogued("desk.t18"),
    uses: ["KTIR", "GTEC", "COC", "INSPECTION"],
    certificates: ["KTIR", "COO"], bookOnDocuments: false, measures: false, decreeLines: true,
    paths: { documents: catalogued("desk.t19"), inspection: catalogued("desk.t20"), sample: catalogued("desk.t21") },
    onDocuments: catalogued("desk.t22"),
    outcomes: {
      released: { name: RELEASED, final: true },
      // (KUCAS §4: a temporary clearance on the importer's undertaking; PAI's Tabeq guide §1 and §4 to §5: on a declaration and
      // undertaking, samples drawn at the port or at the importer's warehouse)
      temporary: { name: catalogued("desk.t23"), final: false, cite: [...ks("4"), ...cite("pai-tabeq", "1", "4", "5")] },
      retest: { name: catalogued("agency.t29"), final: false },
      reexport: { name: catalogued("desk.t24"), final: true },
    },
    plan: [
      { if: "pai-local", rule: rule(catalogued("desk.t25"), catalogued("agency.t70"), ks("1", "4")) },
      { if: "pai-gmark", rule: rule(renderBi(msg("desk.n1", { d: { docType: "GTEC", short: true } })), catalogued("desk.t26"), cite("gso-lvd")) },
      { if: "pai-fails", rule: rule(catalogued("desk.t27"), catalogued("desk.t28"), ks("1", "2", "4")) },
      { if: "pai-no-report", rule: rule(catalogued("desk.t29"), catalogued("desk.t30"), ks("1", "3", "4")) },
      { if: "pai-in-order", rule: rule(catalogued("desk.t31"), catalogued("desk.t32"), ks("3", "4")) },
    ],
    always: [{ text: catalogued("desk.t33"), cite: ks("4") }],
    checks: [{ kind: "pai", label: catalogued("desk.t34"), cite: ks("1", "3", "4") }],
    // (KUCAS §4: on the application made on PAI's portal with the declaration's details, the inspection report's and the undertakings)
    decides: (o) => msg("desk.decidesPortal", { o: { text: called(o) } }),
  },

  paaf: {
    scheme: "quarantine", desk: catalogued("desk.t35"),
    views: [{ id: "veterinary", name: catalogued("desk.t36"), numbers: [1, 24] }, { id: "agricultural", name: catalogued("desk.t37"), numbers: [26] }],
    uses: ["COO", "PHYTO", "PAAF", "VET", "FUMIGATION", "HEALTH", "CITES", "MASTER"],
    certificates: ["PAAF", "VET", "PHYTO", "COO", "CITES", "MASTER"], bookOnDocuments: true, measures: true, decreeLines: false,
    paths: {
      quarantine: catalogued("desk.t38"),
      sample: SAMPLED,
      inspection: catalogued("desk.t39"),
    },
    onDocuments: catalogued("desk.t40"),
    outcomes: {
      released: { name: RELEASED, final: true },
      quarantine: { name: catalogued("desk.t41"), final: false },
      treat: { name: catalogued("desk.t42"), final: false },
      reexport: { name: catalogued("desk.t43"), final: true },
      destroy: { name: catalogued("desk.t44"), final: true },
    },
    plan: [
      // (a measure's step under the law of the goods it is on: the veterinary regulation's ban on animals, the
      // agricultural law's on plants; r2 FG-105)
      { ...banStep(catalogued("desk.t45"), catalogued("desk.t46"), vetReg("9")), on: VET_GOODS },
      { ...banStep(catalogued("desk.t45"), catalogued("desk.t46"), agri("18")), on: { kgac: [26] } },
      // (the animals the veterinary law's requirements read, VET_GOODS: bees, PAAF's 26 alone, are the agricultural
      // quarantine's, plant-bees; r2 FG-101's sibling)
      { if: "live-animals", on: VET_GOODS, path: "quarantine", set: true, required: catalogued("desk.t47"),
        rule: rule(catalogued("desk.t48"), catalogued("desk.t49"), [...vetReg("7"), ...vet("4", "8")]) },
      { if: "germplasm", path: "sample", set: true, required: SAMPLED,
        rule: rule(catalogued("desk.t50"), SAMPLED, vet("16", "17")) },
      { ...everyStep(catalogued("desk.t45"), vet("4")), on: VET_GOODS },
      { ...everyStep(catalogued("desk.t45"), agri("21")), on: { kgac: [26] } },
      // (plants by the agricultural law in its words, animal products by the veterinary law: never both laws on rice; audit t7-14)
      { if: "default", on: { kgac: [26] }, path: "inspection", alt: "sample", required: catalogued("desk.t51"),
        altWhen: { text: catalogued("desk.t52"), cite: agri("18", "21") },
        rule: rule(catalogued("desk.paaf.plants"), catalogued("desk.t54"), agri("17", "18", "21")) },
      // (the veterinary law's goods alone, as its requirements read them: PAAF's own number on fish traps or disinfectants
      // is no animal product, and their file gets no veterinary examination; audit r2 FG-101)
      { if: "default", on: VET_GOODS, path: "inspection", alt: "sample", required: catalogued("desk.paaf.animalRequired"),
        altWhen: { text: catalogued("desk.paaf.animalSuspect"), cite: vet("4", "18") },
        rule: rule(catalogued("desk.paaf.animal"), renderBi(msg("desk.paaf.animalThen", { d: { docType: "HEALTH" } })), vet("4", "5")) },
    ],
    always: [
      { on: { kgac: [26] }, text: renderBi(msg("desk.paaf.always", { d: { docType: "PHYTO" }, d2: { docType: "PAAF", short: true } })), cite: agri("17") },
      { on: VET_GOODS, text: renderBi(msg("desk.paaf.always", { d: { docType: "VET" }, d2: { docType: "PAAF", short: true } })), cite: vet("5") },
    ],
    checks: [
      // (the permit by the law of its goods: plants by the agricultural quarantine law, animals and their products by the
      // veterinary regulation, never both laws on dates; the simulation, SIM-S3-015, as the steps above, audit t7-14)
      { kind: "in-force", doc: "PAAF", label: catalogued("desk.t55"), cite: agri("15"), on: { kgac: [26] } },
      { kind: "in-force", doc: "PAAF", label: catalogued("desk.t55"), cite: vetReg("2"), on: { kgac: [24] } },
      { kind: "before-shipping", doc: "VET", label: renderBi(msg("desk.n3", { d: { docType: "HEALTH" } })), cite: vet("5") },
      { kind: "before-shipping", doc: "PHYTO", label: renderBi(msg("desk.n4", { d: { docType: "PHYTO" } })), cite: agri("15") },
      // (made to meet the permit's conditions, so issued once the permit is: one dated before it can't meet them; run C3)
      { kind: "after-permit", doc: "PHYTO", label: renderBi(msg("desk.n5", { d: { docType: "PHYTO" }, d2: { docType: "PAAF", short: true } })), cite: agri("15") },
      { kind: "after-permit", doc: "VET", label: renderBi(msg("desk.n6", { d: { docType: "HEALTH" }, d2: { docType: "PAAF", short: true } })), cite: [...vetReg("2"), ...vet("5")] },
      { kind: "entry", label: catalogued("desk.t56"), cite: vetReg("5") },
    ],
    decides: (o) => msg("desk.decidesAtEntry", { o: { text: called(o) } }),
  },

  moh: {
    scheme: "medicines", desk: catalogued("desk.t57"),
    uses: ["COO", "MOH", "COA", "FREESALE", "RELREQ"],
    certificates: ["COA", "RELREQ", "COO", "FREESALE"], bookOnDocuments: false, measures: false, decreeLines: false,
    paths: {
      sample: catalogued("desk.t58"),
      inspection: catalogued("desk.t59"),
      documents: catalogued("desk.t60"),
    },
    onDocuments: catalogued("desk.t61"),
    outcomes: {
      released: { name: catalogued("desk.t62"), final: false },
      circulation: { name: catalogued("agency.t34"), final: true },
      reexport: { name: catalogued("agency.t30"), final: true },
      destroy: { name: catalogued("agency.t31"), final: true },
    },
    plan: [
      banStep(catalogued("desk.t63"), catalogued("desk.t64"), moh("16", "17")),
      // (Resolution 340/2025 is the drug administration's (29): its steps read its lines alone; the Ministry's other
      // departments release on their own licence or through the customs system; audit t7-08)
      { if: "repeat-batch", on: { kgac: [29] }, path: "inspection", alt: "sample", required: catalogued("desk.t65"),
        altWhen: { text: catalogued("desk.t66"), cite: moh("4") },
        rule: rule(catalogued("desk.t67"), catalogued("desk.t68"), moh("4")) },
      { if: "devices", on: { kgac: [29] }, path: "inspection", alt: "documents", required: catalogued("desk.t69"),
        altWhen: { text: catalogued("desk.t70"), cite: moh("5") },
        rule: rule(catalogued("desk.t71"), catalogued("desk.t72"), moh("4", "5")) },
      { if: "default", on: { kgac: [29] }, path: "sample", alt: "inspection", required: catalogued("desk.t73"),
        altWhen: { text: catalogued("desk.t74"), cite: moh("4") },
        rule: rule(catalogued("desk.t75"), catalogued("desk.t76"), moh("4")) },
      { if: "default", on: { hs: MOH_OH_RELEASE }, path: "documents", set: true, always: [], required: catalogued("desk.moh.ohThen"),
        rule: rule(catalogued("desk.moh.oh"), catalogued("desk.moh.ohThen"), cite("kgac-instr-26-2026")) },
      { if: "default", on: { kgac: [37] }, path: "documents", set: true, always: [], required: catalogued("desk.moh.rodentThen"),
        rule: rule(catalogued("desk.moh.rodent"), catalogued("desk.moh.rodentThen"), cite("egov-moh-pesticides")) },
      { if: "default", on: { kgac: [38] }, path: "documents", set: true, always: [], required: catalogued("desk.moh.radiationThen"),
        rule: rule(catalogued("desk.moh.radiation"), catalogued("desk.moh.radiationThen"), cite("egov-moh-radiation")) },
      { if: "default", path: "documents", set: true, always: [], required: catalogued("desk.moh.approvalThen"),
        rule: rule(catalogued("desk.moh.approval"), catalogued("desk.moh.approvalThen"), marked) },
    ],
    always: [{ text: catalogued("desk.t77"), cite: moh("4") }],
    checks: [
      { kind: "lines-give", doc: "INV", label: catalogued("desk.t78"), cite: moh("3"), on: { kgac: [29] } },
      { kind: "covers-batches", doc: "COA", label: renderBi(msg("desk.n7", { d: { docType: "COA" } })), cite: moh("3") },
      { kind: "on-file", doc: "RELREQ", label: catalogued("desk.t79"), cite: moh("3") },
    ],
    decides: (o) => msg("desk.releasesInvoice", { o: { text: called(o) } }),
  },

  epa: {
    scheme: "chemicals", desk: catalogued("desk.t80"),
    // (its chemical release takes the bill of lading with the invoice and the licence: its own published procedure)
    uses: ["CHEM", "SDS", "NODISPOSE", "DGD", ...CARRIAGE_TYPES],
    certificates: ["CHEM", "SDS", "NODISPOSE"], bookOnDocuments: false, measures: false, decreeLines: false,
    paths: {
      documents: catalogued("desk.t81"),
      sample: catalogued("desk.t82"),
    },
    onDocuments: renderBi(msg("desk.epa.onDocuments", { chem: { docType: "CHEM", short: true } })),
    outcomes: { released: { name: RELEASED, final: true }, refused: { name: REFUSED, final: true } },
    plan: [
      banStep(catalogued("desk.t83"), catalogued("desk.t84"), epa("21")),
      everyStep(catalogued("desk.t83"), epa("23")),
      // (the chemical release is the Chemical Safety Department's (30); ozone and waste lines are released on the authority's
      // approval under their own articles; audit t6-04, t6-05)
      { if: "default", on: { kgac: [30] }, path: "documents", alt: "sample", required: renderBi(msg("desk.epa.required", { chem: { docType: "CHEM", short: true } })),
        altWhen: { text: catalogued("desk.t85"), cite: [...epa("23"), ...epaRelease] },
        rule: rule(renderBi(msg("desk.epa.listed", { chem: { docType: "CHEM", short: true } })), catalogued("desk.t86"), [...epa("23"), ...epaRelease]) },
      { if: "default", on: { kgac: [31] }, path: "documents", set: true, required: catalogued("desk.epa.approvalThen"),
        rule: rule(catalogued("desk.epa.ozone"), catalogued("desk.epa.approvalThen"), epa("58", "59", "62")) },
      { if: "default", path: "documents", set: true, required: catalogued("desk.epa.wasteThen"),
        rule: rule(catalogued("desk.epa.waste"), catalogued("desk.epa.wasteThen"), epa("25", "27")) },
    ],
    checks: [
      { kind: "in-force", doc: "CHEM", label: renderBi(msg("desk.epa.inForce", { chem: { docType: "CHEM", short: true } })), cite: [...epa("23"), ...epaRelease] },
      { kind: "on-file", doc: "SDS", label: catalogued("desk.t87"), cite: epaRelease },
    ],
    decides: (o) => msg("desk.signsInvoice", { o: { text: called(o) }, licence: { docType: "IL" } }),
  },

  citra: {
    scheme: "telecom", desk: catalogued("desk.t88"),
    uses: ["TYPE", "DOCONF"],
    certificates: ["TYPE", "DOCONF"], bookOnDocuments: false, measures: false, decreeLines: false,
    paths: { documents: catalogued("desk.t89"), sample: catalogued("desk.t90") },
    onDocuments: catalogued("desk.t91"),
    outcomes: { released: { name: RELEASED, final: true }, refused: { name: REFUSED, final: true } },
    plan: [
      banStep(catalogued("desk.t92"), catalogued("desk.t84"), citra("4", "15")),
      { if: "type-fails", rule: rule(catalogued("desk.t93"), catalogued("desk.t94"), citra("11", "15")) },
      { if: "default", path: "documents", alt: "sample", required: catalogued("desk.t95"),
        altWhen: { text: catalogued("desk.t96"), cite: citra("6") },
        rule: rule(catalogued("desk.t97"), catalogued("desk.t98"), citra("6", "11")) },
    ],
    checks: [
      { kind: "covers-models", doc: "TYPE", label: catalogued("desk.t99"), cite: citra("11") },
      { kind: "in-force", doc: "TYPE", label: catalogued("desk.t100"), cite: citra("11") },
    ],
    decides: (o) => msg("desk.decidesTypeApproval", { o: { text: called(o) } }),
  },
};

/** Each desk's plan rules, in the order applied (what a screen lists under "All the rules"). */
export const PLAN_RULES: Record<string, PlanRule[]> = Object.fromEntries(Object.entries(DESK).map(([id, d]) => [id, d.plan.map((x) => x.rule)]));

/** The posts with a veterinary quarantine, where live animals enter (Decree 151/2015, Art. 5). */
export const VET_POSTS = ["airport", "salmi", "nuwaiseeb", "abdali", "doha", "shuwaikh"];
/** Semen, embryos and hatching eggs: sampled on every consignment (GCC veterinary quarantine law, Art. 16): regulation/lists.ts. */
export { GERMPLASM };
/** Medical devices, supplies and consumables: regulation/lists.ts. */
export { MEDICAL_DEVICES };
