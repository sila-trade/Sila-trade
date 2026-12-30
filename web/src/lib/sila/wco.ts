import { docOn, incotermOf, originGroup, POSTS, TRANSPORT_ITEMS } from "./catalog";
import { HOME } from "./home";
import { nowIso } from "./env";
import { docOf, exportDeclOf, goodsLines, leavesFrom, shippedInvoice } from "./engine";
import { filingDocs, importerIds, marksDoc, type Packed, packedLines, producerOf, sheetDuty, tariffQty, tariffUnitNamed } from "./filing";
import { atRates, hasRate, lineOf, toKwd } from "./tariff";
import { declRates } from "./stage";
import type { Doc, DocType, Line, Shipment, State } from "./types";
import { replacedIn, rowDocId } from "./rows";
import { kgPer } from "./units";

/**
 * A file as a goods declaration for import, laid out on the WCO Data Model (the classes customs systems built on it
 * share: Declaration, GoodsShipment, Consignment, GovernmentAgencyGoodsItem, Commodity, Origin, AdditionalDocument).
 * It is what a customs system would take in instead of the broker retyping the file; Sila's own evidence (each
 * document's fingerprint and the checks) travels alongside. Nothing in it is filed: the broker still files in MicroClear.
 */

/** UN/EDIFACT document name codes (1001) for the documents a declaration cites. */
const DOC_CODE: Partial<Record<DocType, string>> = {
  INV: "380", PL: "271", COO: "861", BL: "705", EBL: "705", SWB: "710", AWB: "740", CMR: "730", EXPORTDECL: "830", IL: "911", PHYTO: "851",
  HEALTH: "852", VET: "853",
};
/** The documents the declaration's boxes are filled from; the rest of the filing package (certificates, permits,
 * approvals) goes with the goods items it is for (box 44: audit RUN-008). */
const BOX_DOCS: DocType[] = ["INV", "PL", "COO", "DO", "PRE", "WEIGHT", ...TRANSPORT_ITEMS];
/** UN/ECE Recommendation 19 transport mode codes. */
const MODE: Record<Shipment["mode"], string> = { sea: "1", land: "3", air: "4" };
/**
 * UN/ECE Recommendation 20 unit codes for the tariff's units (audit DEC-09, REF-05): a quantity in the data carries the
 * code, never Sila's name for the unit. A count of units or of packages is "one" (C62); a thousand pieces T3; a thousand
 * kWh a megawatt hour (MWH); a carat the metric carat (CTM).
 */
export const REC20: Record<string, string> = {
  kg: "KGM", unit: "C62", packages: "C62", litre: "LTR", metre: "MTR", "m²": "MTK", "m³": "MTQ", pairs: "PR", carat: "CTM", "1,000 pieces": "T3", "1,000 kWh": "MWH",
};
/** The Rec. 20 code of an invoice's own unit, where Sila reads one in it ("pcs", "cbm", "kg", "MT"). */
const invoiceUnitCode = (text?: string): string | undefined => {
  const named = tariffUnitNamed(text);
  return named ? REC20[named] : kgPer(text) === 1000 ? "TNE" : undefined;
};

export function wcoDataset(st: State, s: Shipment) {
  // (of an invoice shipped in partial shipments, the part this file carries)
  const inv = shippedInvoice(st, s), coo = docOf(st, s, "COO");
  const tr = TRANSPORT_ITEMS.map((t) => docOf(st, s, t)).find(Boolean);
  // (the goods and their packages, weights and totals as the declaration sheet reads them, one reading for both: audit
  // DEC-09, the transport document's gross here against the packing list's on the sheet)
  const lines = goodsLines(st, s);
  const packed = packedLines(st, s, lines);
  const party = (id?: string, licensed?: boolean) => {
    const o = id ? st.orgs[id] : undefined;
    // (the declarant by its customs broker licence, the one customs accepts declarations under; others by their registration)
    // (never Sila's own key for the company: a party with no number of its own on record goes without one, final audit
    // round 2 FB-107, where a foreign supplier's ID read "shaoxing")
    const ID = (licensed ? o?.ids.brokerLicence : undefined) ?? o?.ids.cr ?? o?.ids.brokerLicence ?? o?.kyb?.checks.registry.ref;
    return o ? { Name: o.name.en, ID, Address: { Line: o.city.en, CountryCode: o.country } } : undefined;
  };
  const docs = [...new Set([...s.checklist.map((i) => rowDocId(i)), ...s.docs])].filter(Boolean).map((id) => st.docs[id!]).filter((d): d is Doc => !!d)
    .filter((d) => !replacedIn(Object.values(st.docs), d.id));
  const exported = exportDeclOf(st, s);
  // the duties as the declaration sheet estimates them, box by box (declaration-form.ts): each item's value in dinars
  // (box 28), its customs duty (29, 31) and its anti-dumping duty apart (37A, 37B), the totals (48, 48C). Never VAT or
  // excise (48A, 48B): Kuwait levies no VAT and its excise isn't announced yet (home.ts EXCISE). Sila's estimates: customs
  // assesses the duty.
  const est = inv?.lines?.length ? sheetDuty(st, s) : undefined, home = HOME.currency.code;
  const cur = inv?.currency?.trim().toUpperCase() || s.currency;
  // (each line in its own invoice's currency, where the file's invoices are in more than one: audit CR6-003)
  const lineCur = (l: Line) => (l.currency ?? cur).trim().toUpperCase();
  // (the terms the sheet declares and values on: the invoice's where it states them, audit DT-08)
  const terms = incotermOf(inv?.incoterm).rule ? inv!.incoterm! : s.incoterm;
  const currencies = [...new Set(lines.map(lineCur))];
  const rateOf = (c: string) => (c !== home ? atRates(declRates(s), () => (hasRate(c) ? +toKwd(1, c).toPrecision(6) : undefined)) : undefined);
  // the certificates, permits and approvals of the filing package, each with the goods items whose agencies it is for
  const papers = filingDocs(st, s).filter((d) => !BOX_DOCS.includes(d.type));
  // (each item's producer, which the customs system asks: Customs Instruction 143/2017, audit LKW-017)
  const producer = producerOf(st, s);
  const rowOf = (d: Doc) => s.checklist.find((i) => rowDocId(i) === d.id);
  const papersFor = (l: Line) => papers.filter((d) => { const ag = rowOf(d)?.agencies; return !ag?.length || ag.some((a) => lineOf(l.hs)?.agencies.includes(a)); })
    .map((d) => ({ ID: d.number, ...(DOC_CODE[d.type] ? { TypeCode: DOC_CODE[d.type] } : {}), Name: docOn(s, d.type).en }));
  const kwd = (x?: number) => (x !== undefined && Number.isFinite(x) ? { value: x, currencyID: home } : undefined);
  return {
    dataModel: "WCO Data Model, goods declaration for import",
    source: { system: "Sila", file: s.id, generatedAt: nowIso() },
    Declaration: {
      FunctionCode: "9",
      FunctionalReferenceID: s.id,
      IssueDateTime: nowIso(),
      GoodsItemQuantity: lines.length,
      TotalPackageQuantity: packed.total.packages || undefined,
      // (one amount in one currency: none where the invoices are in more than one)
      InvoiceAmount: currencies.length > 1 ? undefined : { value: inv?.total ?? lines.reduce((a, l) => a + l.value, 0), currencyID: currencies[0] ?? cur },
      // (boxes 26 and 27: each invoice currency at the rate the sheet converts it by)
      CurrencyExchange: currencies.flatMap((c) => { const r = rateOf(c); return r ? [{ CurrencyTypeCode: c, RateNumeric: r }] : []; }),
      // each post by its UN/LOCODE (catalog.ts POSTS); the land posts have none, and are named until Kuwait Customs' own
      // office codes replace these
      DeclarationOffice: { ID: POSTS[s.post]?.locode, Name: POSTS[s.post]?.name.en },
      Declarant: party(s.broker, true),
      Agent: s.broker ? { ...party(s.broker, true), FunctionCode: "2" } : undefined,
      Exporter: party(s.exporter),
      // (the numbers the declaration states: filing.ts importerIds)
      Importer: { ...party(s.importer), ImportLicenceID: importerIds(st, s).importLicence, CustomsCodeID: importerIds(st, s).customsCode },
      BorderTransportMeans: { ModeCode: MODE[s.mode], ID: s.refs.vessel ?? s.refs.flight ?? s.refs.plate, JourneyID: s.refs.voyage },
      GoodsShipment: {
        ExportCountry: { ID: s.origin.from ?? s.origin.country },
        Destination: { CountryCode: HOME.country },
        TradeTerms: { ConditionCode: incotermOf(terms).rule || terms.split(" ")[0], LocationName: incotermOf(terms).place || terms.split(" ").slice(1).join(" ") },
        Invoice: inv ? { ID: inv.number, IssueDateTime: inv.date } : undefined,
        Consignment: {
          ArrivalTransportMeans: { ModeCode: MODE[s.mode] },
          LoadingLocation: { Name: leavesFrom(s).en },
          TransportContractDocument: tr ? { ID: tr.number, TypeCode: DOC_CODE[tr.type] } : undefined,
          TransportEquipment: (s.refs.container ?? "").split(/,\s*/).filter(Boolean).map((id, i) => ({ SequenceNumeric: i + 1, ID: id.replace(/\s/g, "") })),
          GrossMassMeasure: { value: packed.total.grossKg || undefined, unitCode: "KGM" },
        },
        PreviousDocument: exported ? [{ ID: exported.number, TypeCode: DOC_CODE.EXPORTDECL, IssuingCountryCode: s.origin.from ?? s.origin.country }] : [],
        GovernmentAgencyGoodsItem: lines.map((l, i) => ({
          SequenceNumeric: i + 1,
          StatisticalValueAmount: { value: l.value, currencyID: lineCur(l) },
          Commodity: {
            Description: l.desc.en,
            Classification: [{ ID: l.hs, IdentificationTypeCode: "TSP" }],
            GoodsMeasure: { GrossMassMeasure: { value: packed.lines[i].grossKg, unitCode: "KGM" }, NetNetWeightMeasure: { value: packed.lines[i].netKg, unitCode: "KGM" }, TariffQuantity: tariffQuantity(l, packed.lines[i]) },
            InvoiceLine: { ItemChargeAmount: { value: l.value, currencyID: lineCur(l) } },
          },
          Origin: { CountryCode: l.origin, TypeCode: originGroup(l.origin) === "other" ? "1" : "2" },
          Manufacturer: producer(l, i) ? { Name: producer(l, i) } : undefined,
          Packaging: [{ SequenceNumeric: 1, QuantityQuantity: packed.lines[i].packages, TypeCode: packed.lines[i].kind, MarksNumbersID: marksDoc(st, s)?.marks }],
          AdditionalDocument: [...(coo ? [{ ID: coo.number, TypeCode: DOC_CODE.COO, CategoryCode: coo.form === "general" ? "N" : "P" }] : []), ...papersFor(l)],
          // (box 28, and the duties by their UN/EDIFACT 5153 codes: CUD the customs duty, boxes 29 and 31; ADD the
          // anti-dumping duty, box 37B)
          CustomsValueAmount: kwd(est?.each[i]?.cifKwd),
          DutyTaxFee: est?.each[i] ? [
            { TypeCode: "CUD", TaxRateNumeric: est.each[i].rate, AdValoremTaxBaseAmount: kwd(est.each[i].cifKwd), Payment: { TaxAssessedAmount: kwd(est.each[i].dutyKwd) } },
            ...(est.each[i].antiDumping ? [{ TypeCode: "ADD", TaxRateNumeric: est.each[i].antiDumping!.rate, AdValoremTaxBaseAmount: kwd(est.each[i].cifKwd), Payment: { TaxAssessedAmount: kwd(est.each[i].antiDumpingKwd) } }] : []),
          ] : [],
        })),
      },
      AdditionalDocument: docs.filter((d) => DOC_CODE[d.type] && d.type !== "COO").map((d) => ({ ID: d.number, TypeCode: DOC_CODE[d.type], Name: docOn(s, d.type).en, EffectiveDateTime: d.date })),
    },
    sila: {
      documents: docs.map((d) => ({ type: d.type, name: docOn(s, d.type).en, number: d.number, version: d.version, signedBy: st.orgs[d.submittedBy]?.name.en, signedAt: d.at, fingerprint: d.fingerprint })),
      checks: s.checks.map((c) => ({ check: c.label.en, result: c.state, detail: c.detail.en })),
      // the customs declaration's boxes for the duties, as the sheet shows them (Customs Instruction 19/2024's form);
      // estimates, the binding amounts are customs'
      declarationBoxes: est ? {
        estimate: true,
        items: est.each.map((e, i) => ({ item: i + 1, "28": kwd(e.cifKwd), "29": e.rate, "31": kwd(e.dutyKwd),
          ...(e.antiDumping ? { "37A": e.bulletin ?? null, "37B": kwd(e.antiDumpingKwd), measure: e.antiDumping.law, rate: e.antiDumping.rate } : {}) })),
        "48": kwd(est.dutyKwd), "48A": null, "48B": null, "48C": est.antiDumpingKwd > 0 ? kwd(est.antiDumpingKwd) : null,
      } : undefined,
    },
  };
}

/** An item's quantity in its tariff unit, by the unit's Rec. 20 code; else the invoice's, where its unit is one Sila
 * reads; else none, rather than a unit customs can't read. */
function tariffQuantity(l: Line, packed: Packed) {
  const q = tariffQty(l, packed);
  if (q && REC20[q.unit.en]) return { value: q.qty, unitCode: REC20[q.unit.en] };
  const code = invoiceUnitCode(l.unit);
  return code && l.qty ? { value: l.qty, unitCode: code } : undefined;
}

/** The dataset as a JSON file to download. */
export const wcoFile = (st: State, s: Shipment) => ({ name: `${s.id}-wco.json`, body: JSON.stringify(wcoDataset(st, s), null, 2) });
