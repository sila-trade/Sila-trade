import type { Bi } from "../i18n";
import { type Cite, cite } from "./law";
import { catalogued } from "./catalogued";
import { msg, renderBi } from "./msg";


/**
 * The rule each of Sila's document checks applies, in one line, and the law it rests on (docs/build/MVP-PLAN.md Step 3):
 * shown with the check, so whoever reads it sees where it comes from. A check that applies a decision of practice rather
 * than a text (the transfer against the proforma, decided 20 October: PRACTICE-REVIEW.md) says so in `practice`. A
 * check whose law varies with the goods (a body's ban, a certificate's own regime) cites the general rule here and each
 * text in its own detail.
 */
export const CHECK_LAW: Record<string, { rule: Bi; cite: Cite[]; practice?: Bi }> = {
  weights: { rule: renderBi(msg("checkLaw.n1", { d: { docType: "PL" } })),
    cite: [...cite("gcc-ccl", "30", "48"), ...cite("kgac-instr-43-2024")] },
  hs: { rule: catalogued("checkLaw.t1"),
    cite: [...cite("kgac-instr-57-2024"), ...cite("kw-tariff")] },
  math: { rule: catalogued("checkLaw.t2"),
    cite: cite("gcc-ccl", "27") },
  "vehicle-age": { rule: catalogued("checkLaw.t3"),
    cite: cite("moci-59-2010") },
  "model-year": { rule: catalogued("checkLaw.t4"),
    cite: [...cite("kgac-instr-57-2024"), ...cite("kw-tariff")] },
  measures: { rule: catalogued("checkLaw.t5"),
    cite: cite("gcc-ccl", "24") },
  conditions: { rule: catalogued("checkLaw.t6"),
    cite: cite("gcc-ccl", "24") },
  // (who may import, Art. 1; the import licence the Minister grants for a year, Art. 2; customs neither releases nor
  // clears goods imported against the law, Art. 6: Art. 1 alone says nothing of a licence or the day it is in force,
  // audit r2 FA-120 and FH-104)
  consignee: { rule: renderBi(msg("checkLaw.consignee", { il: { docType: "IL", a: true } })),
    cite: cite("kw-law-43-1964", "1", "2", "6") },
  licence: { rule: renderBi(msg("checkLaw.licence", { il: { docType: "IL", a: true } })),
    cite: cite("kw-law-43-1964", "2", "6") },
  duplicate: { rule: catalogued("checkLaw.t7"),
    cite: cite("gcc-ccl", "27") },
  issuer: { rule: catalogued("checkLaw.t8"),
    cite: [...cite("kw-law-20-2014"), ...cite("gcc-ccl", "27")] },
  export: { rule: renderBi(msg("checkLaw.n2", { d: { docType: "EXPORTDECL" } })),
    cite: cite("gcc-ccl", "27", "58") },
  repair: { rule: catalogued("checkLaw.t9"),
    cite: cite("gcc-ccl", "105.3") },
  declared: { rule: renderBi(msg("checkLaw.n3", { d: { docType: "COO" }, d2: { docType: "PL" } })),
    cite: cite("gcc-ccl", "27", "48") },
  terms: { rule: catalogued("checkLaw.t10"),
    cite: [...cite("gcc-ccl", "27"), ...cite("icc-incoterms-2020")] },
  // (the manifest names the port the goods are discharged at, and goods are brought to the customs office there: by sea
  // and by land, the first customs office they reach; manual run 8, M122)
  // (and by air: aircraft land only at airports with a customs office, Art. 37, their cargo on the captain's manifest,
  // Art. 38; the check reads an air waybill's airport too, audit r2 FH-104)
  place: { rule: catalogued("checkLaw.t11"),
    cite: cite("gcc-ccl", "30", "36", "37", "38") },
  // (audit DCT-07: the unified guide isn't in the law table yet; its rule is said as practice)
  "packing-codes": { rule: renderBi(msg("checkLaw.n4", { d: { docType: "PL" } })),
    cite: [], practice: renderBi(msg("checkLaw.n5", { d: { docType: "PL" } })) },
  // (a delivery order releases the goods the transport document it names carries: audit DCT-05)
  // (data in the documents of one shipment that must not conflict: run C15, N191)
  "packing-boxes": { rule: renderBi(msg("checkLaw.n6", { d: { docType: "PL" } })),
    cite: cite("icc-ucp600", "14"), practice: renderBi(msg("checkLaw.containersPractice", { pl: { docType: "PL", a: true }, bl: { docType: "BL" } })) },
  "delivery-order": { rule: renderBi(msg("checkLaw.n7", { d: { docType: "DO" } })),
    cite: cite("gcc-ccl", "48"), practice: renderBi(msg("checkLaw.n8", { d: { docType: "BL" }, d2: { docType: "DO" }, d3: { docType: "AWB" } })) },
  "permit-issuer": { rule: catalogued("checkLaw.t12"),
    cite: [], practice: catalogued("checkLaw.t13") },
  "release-early": { rule: catalogued("checkLaw.releaseEarly"),
    cite: cite("gcc-ccl", "63") },
  "release-unconfirmed": { rule: catalogued("checkLaw.releaseUnconfirmed"),
    cite: cite("icc-urc522", "7") },
  loading: { rule: catalogued("checkLaw.loading"),
    cite: cite("kw-law-21-1964", "2"), practice: catalogued("checkLaw.loadingPractice") },
  stop: { rule: catalogued("checkLaw.stop"),
    cite: cite("gcc-ccl", "85", "88") },
  "certificate-lines": { rule: renderBi(msg("checkLaw.certificateLines", { cert: { docType: "HEALTH" } })),
    cite: cite("pafn-res-6-2023", "19") },
  "ban-list": { rule: catalogued("checkLaw.banList"),
    cite: cite("gcc-ccl", "24") },
  "entry-balance": { rule: renderBi(msg("checkLaw.entryBalance", { doc: { docType: "ENTRYDECL" } })),
    cite: cite("gcc-ccl", "69", "73") },
  "kw-return": { rule: renderBi(msg("checkLaw.kwReturn", { exp: { docType: "EXPORTDECL" } })),
    cite: cite("gcc-ccl", "105") },
  landed: { rule: renderBi(msg("checkLaw.n9", { d: { docType: "DO" } })),
    cite: cite("gcc-ccl", "33", "34") },
  references: { rule: catalogued("checkLaw.t14"),
    cite: cite("gcc-ccl", "30") },
  origin: { rule: renderBi(msg("checkLaw.origin", { coo: { docType: "COO", a: true } })),
    cite: [...cite("kgac-instr-43-2024"), ...cite("gcc-ccl", "25"), ...cite("gcc-ea-2001", "32"), ...cite("gcc-uea-1981", "3"), ...cite("gafta-roo")] },
  credit: { rule: catalogued("checkLaw.t15"),
    cite: cite("icc-ucp600", "14") },
  transfer: { rule: catalogued("checkLaw.t16"),
    cite: [], practice: catalogued("checkLaw.t17") },
  proforma: { rule: catalogued("checkLaw.t18"),
    cite: [], practice: renderBi(msg("checkLaw.n10", { d: { docType: "INV" } })) },
  added: { rule: renderBi(msg("checkLaw.n11", { d: { docType: "COO" }, d2: { docType: "PL" } })),
    cite: [...cite("gcc-ccl", "30", "48"), ...cite("kgac-instr-43-2024")] },
  validity: { rule: catalogued("checkLaw.t19"),
    cite: cite("gcc-ccl", "48") },
  "certificate-goods": { rule: renderBi(msg("checkLaw.n12", { d: { docType: "HEALTH" } })),
    cite: cite("pafn-res-6-2023", "19", "54") },
  "insurance-clauses": { rule: catalogued("checkLaw.t25"),
    cite: cite("icc-incoterms-2020") },
  "halal-dates": { rule: renderBi(msg("checkLaw.n13", { d: { docType: "HALAL" } })),
    cite: cite("pafn-res-6-2023", "23", "26", "54") },
  "certificate-cover": { rule: renderBi(msg("checkLaw.n14", { d: { docType: "HEALTH" } })),
    cite: cite("pafn-res-6-2023", "19", "54") },
  "shelf-life": { rule: renderBi(msg("checkLaw.n15", { d: { docType: "PL" } })),
    cite: cite("pafn-res-6-2023", "15", "17") },
  "invoice-maker": { rule: catalogued("checkLaw.t20"),
    cite: cite("moh-340-2025", "3") },
  "analysis-batches": { rule: renderBi(msg("checkLaw.analysisBatches", { coa: { docType: "COA", a: true }, pl: { docType: "PL" } })),
    cite: [...cite("moh-211-2022", "3"), ...cite("moh-340-2025", "3")] },
  "inspection-report": { rule: catalogued("checkLaw.t21"),
    cite: cite("kucas-guidelines", "1", "3") },
  gmark: { rule: catalogued("checkLaw.t22"),
    cite: cite("gso-lvd") },
  "type-approval": { rule: catalogued("checkLaw.t23"),
    cite: cite("citra-153-2021", "4", "11", "15") },
  entry: { rule: catalogued("checkLaw.t24"),
    cite: cite("gcc-vet-quarantine", "4") },
};
