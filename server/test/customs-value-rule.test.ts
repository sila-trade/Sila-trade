import { beforeAll, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty } from "@core/filing";
import { insuranceInPrice, sellerCarries } from "@core/catalog";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { Doc, Shipment, State } from "@core/types";
import { customsValue, valueAwaits, valueWithoutKey } from "@core/value";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The customs value's rules held over every case they cover (GCC Common Customs Law Art. 1; its Rules of Implementation
// Art. 1 IV: the freight and the insurance to the place of import, the insurance only as incurred, IV.B.1(viii) and
// IV.B.2; what a D-term price includes after import and the invoice shows apart, left out once; the owner's decision 19),
// for every Incoterms rule, every answer on insurance, the freight and insurance papers in or not, and a D-term invoice's
// after-import charge priced into its lines or written beside them:
// - the value is complete exactly when every part its terms leave out is known (round 2, FA-101);
// - what an incomplete value says it is without is what it waits for (FA-102);
// - the items' values in dinars add up to the value row, so the duty is on the customs value (FA-103).
const RULES = ["EXW", "FCA", "FAS", "FOB", "CFR", "CPT", "CIF", "CIP", "DAP", "DPU", "DDP"];
const R = { USD: 0.30695 };
let st0: State; let base: Shipment;
beforeAll(() => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st0 = seed("2026-12-21T09:00:00.000Z"); setEnv({ fabricate: false });
  setRates(R, { date: "2026-12-21", source: "a fixed table" });
  base = st0.shipments.find((s) => s.checklist.some((i) => i.type === "INV" && i.doc && st0.docs[i.doc]?.lines?.length))!;
});
type C = { rule: string; insured?: boolean; freight: boolean; premium: boolean; after: "none" | "with" | "apart" };
const cases: C[] = RULES.flatMap((rule) => [true, false, undefined].flatMap((insured) => [true, false].flatMap((freight) => [true, false].flatMap((premium) =>
  (/^D/.test(rule) ? ["none", "with", "apart"] as const : ["none"] as const).map((after) => ({ rule, insured, freight, premium, after }))))));
function build(c: C) {
  const st = structuredClone(st0) as State; const s = structuredClone(base) as Shipment;
  s.id = `SF-RULE-${cases.indexOf(c)}`; s.incoterm = c.rule as Shipment["incoterm"]; s.currency = "USD";
  if (c.insured === undefined) delete (s as { insured?: boolean }).insured; else s.insured = c.insured;
  const inv = st.docs[s.checklist.find((i) => i.type === "INV" && i.doc)!.doc!] as Doc, tmpl = inv.lines![0];
  const goods = [7000, 3000], off = c.after === "none" ? undefined : 500;
  inv.incoterm = c.rule; inv.currency = "USD"; inv.afterImport = off;
  inv.lines = goods.map((value, i) => ({ ...tmpl, hs: "851660000001", value: c.after === "with" ? value + (i ? 150 : 350) : value, qty: 1, unitPrice: value, origin: "CN" }));
  inv.total = goods[0] + goods[1] + (off ?? 0);
  s.lines = inv.lines;
  const other = ["FREIGHT", "INSCERT", "INSPOL"];
  s.docs = s.docs.filter((id) => !other.includes(st.docs[id]?.type)); s.checklist = s.checklist.map((i) => (other.includes(i.type) ? { ...i, doc: undefined } : i));
  const add = (type: Doc["type"], extra: Partial<Doc>) => { const id = `d-${type}-${s.id}`; st.docs[id] = { ...inv, id, type, lines: [], ...extra } as Doc; s.docs = [...s.docs, id]; };
  if (c.freight) add("FREIGHT", { total: 800, currency: "USD" });
  if (c.premium) add("INSCERT", { premium: 40, premiumCurrency: "USD", currency: "USD" } as Partial<Doc>);
  st.shipments = [...st.shipments.filter((x) => x.id !== s.id), s];
  return { st, s };
}

describe("the customs value, over every Incoterms rule, insurance answer, paper and after-import charge", () => {
  it(`${cases.length} cases: complete only when every part the terms leave out is known (FA-101), and said so (FA-102)`, () => {
    const wrong: string[] = [];
    for (const c of cases) {
      const { st, s } = build(c); const v = customsValue(st, s);
      const freightKnown = sellerCarries(c.rule) || c.freight;
      const insuranceKnown = insuranceInPrice(c.rule) || c.insured === false || c.premium;
      if (v.complete !== (freightKnown && insuranceKnown)) wrong.push(`${JSON.stringify(c)}: complete ${v.complete}`);
      const w = valueAwaits(v), key = valueWithoutKey(v);
      if (w.freight !== !freightKnown || !!w.insurance !== !insuranceKnown) wrong.push(`${JSON.stringify(c)}: awaits ${JSON.stringify(w)}`);
      if (key !== (v.complete ? "in" : w.freight && w.insurance ? "both" : w.freight ? "without" : "insurance")) wrong.push(`${JSON.stringify(c)}: says ${key}`);
    }
    expect(wrong).toEqual([]);
  });
  it(`${cases.length} cases: the items' values add up to the value row, to the fils (FA-103)`, () => {
    const wrong: string[] = [];
    for (const c of cases) {
      const { st, s } = build(c); const v = customsValue(st, s), d = sheetDuty(st, s);
      if (Math.abs(d.cifKwd - v.kwd) > 0.0005) wrong.push(`${JSON.stringify(c)}: items ${d.cifKwd} against the value ${v.kwd}`);
    }
    expect(wrong).toEqual([]);
  });
});
