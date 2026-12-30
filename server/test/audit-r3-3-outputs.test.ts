import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { Entered } from "@core/actions";
import { dutySaid, sheetDuty, sheetRows } from "@core/filing";
import { customsValue } from "@core/value";
import { lineOf } from "@core/tariff";
import { wcoDataset } from "@core/wco";
import { COUNTRY, POSTS } from "@core/catalog";
import type { Doc, Shipment, State } from "@core/types";
import { FORM } from "./form";
import { boot, en, fileWith, fresh, ship, vary } from "./audit-r3-3/kit";

// Round-3 audit, agent 3: property 15, outputs agree with inputs. Invariants in audit-r3/3/invariants.md (I15-xx).

const HS = "841451100001";
beforeAll(() => { boot(); });
const fils = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const box = (st: State, s: Shipment, b: string) => sheetRows(st, s, st.orgs.mirqab, en).find((r) => r.box?.includes(b as never));

describe("I15-01, I15-02 the sheet's boxes add up and agree with the value (Customs Instruction 19/2024 form)", () => {
  it("over every rule and three invoice currencies: box 28 is the customs value, the items add up to it, box 48 is the items' box 31", () => {
    const st0 = fresh(), wrong: string[] = [];
    for (const currency of ["USD", "EUR", "KWD"]) {
      const id = fileWith(st0, [{ hs: HS, value: 1234.567 }, { hs: HS, value: 89.99 }, { hs: HS, value: 0.333 }], { currency });
      for (const rule of ["EXW", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DDP"]) {
        const { st, s } = vary(st0, id, (s, inv, add) => { s.incoterm = `${rule} Shuwaikh` as Shipment["incoterm"]; inv.incoterm = `${rule} Shuwaikh`; s.insured = true;
          add("FREIGHT", { total: 210.5, currency }); add("INSCERT", { premium: 7.25, premiumCurrency: currency, currency } as Partial<Doc>); });
        const v = customsValue(st, s), d = sheetDuty(st, s), r28 = box(st, s, "28"), r48 = box(st, s, "48");
        const sum = (xs: number[]) => Math.round(xs.reduce((a, x) => a + x, 0) * 1000) / 1000;
        if (!r28?.v.includes(fils(v.kwd))) wrong.push(`${currency} ${rule}: box 28 "${r28?.v}" against ${fils(v.kwd)}`);
        if (sum(d.each.map((x) => x.cifKwd)) !== v.kwd) wrong.push(`${currency} ${rule}: items ${sum(d.each.map((x) => x.cifKwd))} against ${v.kwd}`);
        if (sum(d.each.map((x) => x.dutyKwd)) !== d.dutyKwd) wrong.push(`${currency} ${rule}: box 31s ${sum(d.each.map((x) => x.dutyKwd))} against box 48 ${d.dutyKwd}`);
        if (!r48?.v.includes(fils(d.dutyKwd))) wrong.push(`${currency} ${rule}: box 48 "${r48?.v}" against ${fils(d.dutyKwd)}`);
        // box 26/27: the rate stated converts the invoice into its dinars (CIF, nothing added)
        if (rule === "CIF" && currency !== "KWD") {
          const rate = Number(box(st, s, "27")?.v.match(/= ([\d.]+) KWD/)?.[1]);
          if (Math.abs(Math.round(1324.89 * rate * 1000) / 1000 - v.kwd) > 0.0005) wrong.push(`${currency}: box 27 rate ${rate} gives ${1324.89 * rate}, box 28 ${v.kwd}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe("I15-03..06 every code from its list", () => {
  it("currencies ISO 4217, countries ISO 3166-1, posts UN/LOCODE in Kuwait, codes 12 digits of the tariff", () => {
    const st = fresh(), id = fileWith(st, [{ hs: HS, value: 100 }]), s = ship(st, id);
    const iso4217 = new Set((Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("currency"));
    const region = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
    const wco = wcoDataset(st, s);
    const bad: string[] = [];
    for (const c of wco.Declaration.CurrencyExchange) if (!iso4217.has(c.CurrencyTypeCode)) bad.push(`currency ${c.CurrencyTypeCode}`);
    for (const g of wco.Declaration.GoodsShipment.GovernmentAgencyGoodsItem) {
      if (!region.of(g.Origin.CountryCode)) bad.push(`origin ${g.Origin.CountryCode}`);
      for (const k of g.Commodity.Classification) if (!/^\d{12}$/.test(k.ID) || !lineOf(k.ID)) bad.push(`code ${k.ID}`);
    }
    for (const c of Object.keys(COUNTRY)) if (!/^[A-Z]{2}$/.test(c) || !region.of(c)) bad.push(`COUNTRY ${c}`);
    // (each post's UN/LOCODE among Kuwait's places in UNECE's list, as Sila holds it: web/public/data/locode/KW.json)
    const kw = JSON.parse(fs.readFileSync(new URL("../../web/public/data/locode/KW.json", import.meta.url), "utf8")) as { places: unknown };
    const listed = JSON.stringify(kw.places);
    for (const [k, p] of Object.entries(POSTS)) if (p.locode && (!/^KW[A-Z2-9]{3}$/.test(p.locode) || !listed.includes(`"${p.locode.slice(2)}"`))) bad.push(`post ${k} ${p.locode}`);
    expect(bad).toEqual([]);
  });
});

describe("I15-07 nothing read with low confidence reaches a declaration before its sender confirms it (CLAUDE.md; research/21, the owner 8 December)", () => {
  // the reader leaves a field it isn't sure of empty for the sender to fill before signing: no command puts a signed
  // document's row back "to confirm" (the review after signing was removed), so a declaration is only ever made from
  // what its senders signed
  it("no command sets a row to in_review", () => {
    const src = ["actions.ts", "engine.ts", "store.ts", "merge.ts"].map((f) => fs.readFileSync(new URL(`../../web/src/lib/sila/${f}`, import.meta.url), "utf8")).join("\n");
    expect(src.match(/state\s*[:=]\s*"in_review"/g) ?? []).toEqual([]);
  });
});

describe("I15-09 the WCO dataset carries what the sheet states, from the checked documents", () => {
  it("the vessel and voyage of the sea waybill the line sent, as box 11 and 14 state them", () => {
    const st = fresh(), id = fileWith(st, [{ hs: HS, value: 100 }]), s = ship(st, id);
    const it = s.checklist.find((i) => ["SWB", "BL"].includes(i.type) && !i.question)!;
    const owner = { org: it.owner, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id };
    FORM.submitDocument(st, owner, id, it.key, { name: "swb.pdf", size: 1000, sha256: "ab".repeat(32) }, "link", undefined,
      { number: "SWB-0042", vessel: "MSC ARINA", voyage: "VA246E", date: "2026-09-29", onBoard: "2026-09-29" } as Entered);
    const f = ship(st, id), rows = sheetRows(st, f, st.orgs.mirqab, en);
    const vessel = rows.find((r) => r.box?.includes("11" as never) || r.box?.includes("14" as never));
    const w = wcoDataset(st, f).Declaration.BorderTransportMeans;
    expect(vessel?.v).toMatch(/MSC ARINA/);
    expect({ ID: w.ID, JourneyID: w.JourneyID }).toEqual({ ID: "MSC ARINA", JourneyID: "VA246E" });
  });
});

describe("I15-10 the duty the importer is told is the sheet's (one figure)", () => {
  // GCC-origin goods (Saudi), CIF, USD 7,000 + 3,000, no certificate yet: if the claim isn't shown, the duty is the
  // tariff's 5% on the customs value, KWD 107.433 + 46.043 = 153.476, as the sheet itemises it (I3-01)
  it("what the claim would cost, said to the fils, is the fils figure", () => {
    const st = fresh(), id = fileWith(st, [{ hs: HS, value: 7000, origin: "SA" }, { hs: HS, value: 3000, origin: "SA" }]), s = ship(st, id);
    const said = dutySaid(st, s, en) ?? "";
    expect(said).toMatch(/153\.476/);
  });
});

describe("I15-12 the bank set's schedule states the amount the set asks (URC 522 Art. 4(b)(v); UCP 600 Art. 18; ISO 4217)", () => {
  const pdfOf = async (st: State, s: Shipment, docs: string[]) => {
    const { bankSetPdf } = await import("../src/pdf/bank-set");
    const { pdfText } = await import("../src/reader/text");
    const set = { id: "BDS-A3-1", shipment: s.id, org: s.exporter!, by: Object.values(st.people).find((p) => p.org === s.exporter)!.id, at: "2026-10-01T09:00:00.000Z", docs, terms: [] };
    const made = await bankSetPdf(st, set as never, async () => null, "https://sila-trading.com");
    return (await pdfText(Buffer.from(made.bytes)))!.text.replace(/\s+/g, " ");
  };
  it("a collection whose draft is for less than the invoice: the draft's amount, as the bank's request states it", async () => {
    const st = fresh(), s = st.shipments.find((x) => x.payment === "cad")!;
    const inv = { id: "a3-c-inv", type: "INV", number: "INV-77", currency: "USD", total: 50000, lines: [], at: "2026-09-30T09:00:00Z", version: 1, issuer: s.exporter, submittedBy: s.exporter } as unknown as Doc;
    const boe = { ...inv, id: "a3-c-boe", type: "BOE", number: "BOE-77", total: 35000 } as Doc;
    st.docs[inv.id] = inv; st.docs[boe.id] = boe;
    const { collectionDue } = await import("@core/bank");
    expect(collectionDue(st, { docs: [inv.id, boe.id] })).toMatch(/35,000/);
    expect(await pdfOf(st, s, [inv.id, boe.id])).toMatch(/Amount USD 35,000/);
  });
  it("a dinar amount keeps its fils", async () => {
    const st = fresh(), s = st.shipments.find((x) => x.payment === "cad")!;
    s.currency = "KWD";
    const inv = { id: "a3-k-inv", type: "INV", number: "INV-78", currency: "KWD", total: 12345.678, lines: [], at: "2026-09-30T09:00:00Z", version: 1, issuer: s.exporter, submittedBy: s.exporter } as unknown as Doc;
    st.docs[inv.id] = inv;
    expect(await pdfOf(st, s, [inv.id])).toMatch(/Amount KWD 12,345\.678/);
  });
});

describe("I15-13 the filed declaration converts at the rate of its registration day (GCC CCL Art. 13; Rules of Implementation Art. 1 I.4 as amended: \"the registration date of customs declaration shall be the date approved for currency exchange rate\")", () => {
  it("a new rate table between the approval and the recorded filing: the filed sheet converts at the filing day's", async () => {
    const { COMMANDS } = await import("@core/actions");
    const { keptRatesNow } = await import("@core/actions");
    const { setRates } = await import("@core/tariff");
    const st = fresh(), id = fileWith(st, [{ hs: HS, value: 7000 }, { hs: HS, value: 3000 }]), s = ship(st, id);
    const b = (s.broker ?? s.awaitingBroker)!; s.broker = b; delete (s as { awaitingBroker?: string }).awaitingBroker;
    const broker = { org: b, person: Object.values(st.people).find((p) => p.org === b && !p.left && !!p.licence)!.id };
    s.declaration = { ...s.declaration, state: "approved", approvedBy: broker.person, approvedAt: "2026-10-01T09:00:00.000Z", ...keptRatesNow(st, s) };
    const approved = { value: customsValue(st, s).kwd, duty: sheetDuty(st, s).kwd, rate: box(st, s, "27")?.v };
    expect(approved.value).toBe(3069.5);
    setRates({ USD: 0.31 }, { date: "2026-10-04", source: "Central Bank of Kuwait" });
    // (the goods in and the delivery order checked: the filing's own conditions, procedure.ts beforeGoods)
    const doRow = s.checklist.find((i) => i.type === "DO");
    if (doRow) { st.docs["a3-do"] = { id: "a3-do", type: "DO", number: "DO-1", version: 1, at: "2026-09-30T09:00:00.000Z", issuer: doRow.owner, submittedBy: doRow.owner, lines: [] } as unknown as Doc; s.docs.push("a3-do"); doRow.doc = "a3-do"; doRow.state = "checked"; }
    try { COMMANDS.recordFiled(st, broker, id, "TD-2026-112233"); } catch (e) { throw new Error(`recordFiled refused: ${(e as Error).message}`); }
    const f = ship(st, id);
    expect(f.declaration.state).toBe("filed");
    expect({ value: customsValue(st, f).kwd, duty: sheetDuty(st, f).kwd, rate: box(st, f, "27")?.v?.match(/= ([\d.]+) KWD/)?.[1] }).toEqual({ value: 3100, duty: 155, rate: "0.31" });
  });
});

describe("I15-09 (corrected) the WCO dataset follows the corrected transport document", () => {
  it("a sea waybill corrected to another vessel: box 11 and the WCO data both name the corrected one", () => {
    const st = fresh(), id = fileWith(st, [{ hs: HS, value: 100 }]), s = ship(st, id);
    const it = s.checklist.find((i) => ["SWB", "BL"].includes(i.type) && !i.question)!;
    const owner = { org: it.owner, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id };
    const send = (n: number, vessel: string) => FORM.submitDocument(st, owner, id, it.key, { name: `swb${n}.pdf`, size: 1000, sha256: String(n).repeat(64).slice(0, 64) }, "link", undefined,
      { number: "SWB-0042", vessel, voyage: "VA246E", date: "2026-09-29", onBoard: "2026-09-29" } as Entered);
    send(1, "MSC ARINA");
    // (sent back for correction, as the broker or a check does, then sent again: the vessel rolled over to another)
    const row = ship(st, id).checklist.find((i) => i.key === it.key)!; row.state = "needs_correction" as typeof row.state; row.reason = { en: "vessel", ar: "vessel" } as never;
    send(2, "MSC GULSUN");
    const f = ship(st, id), rows = sheetRows(st, f, st.orgs.mirqab, en);
    expect(rows.find((r) => r.box?.includes("11" as never))?.v).toMatch(/MSC GULSUN/);
    expect(wcoDataset(st, f).Declaration.BorderTransportMeans.ID).toBe("MSC GULSUN");
  });
});

describe("U-09 the integrity brief counts what the files show (07 §8.2; brief.ts)", () => {
  it("the goods' origin as the confirmed invoice states it, not the country typed at opening", async () => {
    const { briefOf } = await import("@core/brief");
    // (three files: a country fewer files came from is folded into "others", audit 228 KGV-10)
    const st = fresh(), files = [0, 1, 2].map(() => ship(st, fileWith(st, [{ hs: HS, value: 100, origin: "TR" }, { hs: HS, value: 50, origin: "TR" }])));
    expect(files.map((s) => s.origin.country)).toEqual(["CN", "CN", "CN"]);
    const b = briefOf(st, files, Date.parse("2026-10-01T09:00:00Z"));
    expect(b.files).toBe(3);
    expect(b.origins).toEqual([["TR", 3]]);
  });
  it("the PDF prints the figures it was given", async () => {
    const { briefOf } = await import("@core/brief");
    const { briefPdf } = await import("../src/pdf/brief");
    const { pdfText } = await import("../src/reader/text");
    const st = fresh(), files = st.shipments.filter((x) => !x.cancelled).slice(0, 6);
    const figures = briefOf(st, files, Date.parse("2026-10-01T09:00:00Z"));
    const made = await briefPdf(st, { id: "BR-A3", post: "shuwaikh", month: "2026-09", figures, at: new Date("2026-10-01T09:00:00Z") }, "https://sila-trading.com");
    const t = ((await pdfText(Buffer.from((made as { bytes: Uint8Array }).bytes ?? (made as unknown as Uint8Array))))?.text ?? "").replace(/\s+/g, " ");
    expect(t).toContain(String(figures.files));
    for (const [c, n] of figures.origins.slice(0, 3)) expect(t, `origin ${c}`).toMatch(new RegExp(`${n}`));
  });
});
