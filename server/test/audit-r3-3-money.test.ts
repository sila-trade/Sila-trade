import { beforeAll, describe, expect, it } from "vitest";
import { sheetDuty } from "@core/filing";
import { lineOf, setRates } from "@core/tariff";
import { customsValue } from "@core/value";
import { valuationOf } from "@core/valuation";
import { runChecks } from "@core/engine";
import { againstTerms, nextActs, presentBy } from "@core/bank";
import { roundTo } from "../../web/src/lib/format";
import { chargeFile, fileFee, topUp } from "@core/billing";
import { setEnv } from "@core/env";
import type { BankSet, Doc, Shipment, State } from "@core/types";
import { boot, fileWith, fresh, line, ship, vary } from "./audit-r3-3/kit";

// Round-3 audit, agent 3: property 3, right amounts. Invariants in audit-r3/3/invariants.md (I3-xx), each written from
// its source before the code was read. Every figure below is worked by hand.

const HS = "841451100001"; // fans, 5% in Kuwait's tariff
beforeAll(() => { boot(); });

describe("I3-01 customs value by Incoterms rule, by hand (GCC CCL Art. 26; Rules of Implementation Art. 1 I.5)", () => {
  // invoice USD 7,000 + 3,000, freight invoice USD 800, premium USD 40 (the importer insured), USD 1 = KWD 0.30695:
  // invoice KWD 3,069.500, freight 245.560, premium 12.278
  const HAND: Record<string, { value: number; items: [number, number]; duty: number }> = {
    // price + freight + insurance: 3,327.338; items 70% and 30%: 2,329.137 and 998.201; duty 116.457 + 49.910
    EXW: { value: 3327.338, items: [2329.137, 998.201], duty: 166.367 },
    FCA: { value: 3327.338, items: [2329.137, 998.201], duty: 166.367 },
    FAS: { value: 3327.338, items: [2329.137, 998.201], duty: 166.367 },
    FOB: { value: 3327.338, items: [2329.137, 998.201], duty: 166.367 },
    // price + insurance: 3,081.778; items 2,157.245 and 924.533; duty 107.862 + 46.227
    CFR: { value: 3081.778, items: [2157.245, 924.533], duty: 154.089 },
    CPT: { value: 3081.778, items: [2157.245, 924.533], duty: 154.089 },
    // the price: 3,069.500; items 2,148.650 and 920.850; duty 107.433 + 46.043 (each half up)
    CIF: { value: 3069.5, items: [2148.65, 920.85], duty: 153.476 },
    CIP: { value: 3069.5, items: [2148.65, 920.85], duty: 153.476 },
    DAP: { value: 3069.5, items: [2148.65, 920.85], duty: 153.476 },
    DPU: { value: 3069.5, items: [2148.65, 920.85], duty: 153.476 },
    DDP: { value: 3069.5, items: [2148.65, 920.85], duty: 153.476 },
  };
  it("the tariff rates the code at 5%", () => { expect(lineOf(HS)?.rate).toBe(5); });
  it("each of the eleven rules, with a freight invoice and a premium on the file whatever the rule", () => {
    const st0 = fresh(), id = fileWith(st0, [{ hs: HS, value: 7000 }, { hs: HS, value: 3000 }]);
    const wrong: string[] = [];
    for (const [rule, hand] of Object.entries(HAND)) {
      const { st, s } = vary(st0, id, (s, inv, add) => {
        s.incoterm = `${rule} Shuwaikh` as Shipment["incoterm"]; inv.incoterm = `${rule} Shuwaikh`; s.insured = true;
        add("FREIGHT", { total: 800, currency: "USD" });
        add("INSCERT", { premium: 40, premiumCurrency: "USD", currency: "USD", total: 11000 } as Partial<Doc>);
      });
      const v = customsValue(st, s), d = sheetDuty(st, s);
      const got = { value: v.kwd, items: d.each.map((x) => x.cifKwd), duty: d.kwd };
      if (JSON.stringify(got) !== JSON.stringify({ value: hand.value, items: hand.items, duty: hand.duty })) wrong.push(`${rule}: ${JSON.stringify(got)} against ${JSON.stringify(hand)}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("I3-02 fils half up (ISO 4217: KWD to 3 decimals)", () => {
  it("rounds the float traps up at the half", () => {
    expect([roundTo("KWD", 1.0005), roundTo("KWD", 2.0045), roundTo("KWD", 0.0565), roundTo("KWD", 1.13 * 0.05), roundTo("USD", 1.005)]).toEqual([1.001, 2.005, 0.057, 0.057, 1.01]);
  });
  it("the duty at stake on a value signal is rounded half up too: (1.113 - 1.000) a kilo x 10 kg x 5% = KWD 0.0565, so 0.057", () => {
    fresh(); setRates({ USD: 1 }, { date: "2026-10-01", source: "a fixed table" });
    const l = line({ hs: HS, value: 10, netKg: 10, qty: 10, unit: "PCE" });
    const v = valuationOf({ ...l, currency: undefined } as never, { currency: "KWD", rate: 5 }, { [`${HS.slice(0, 6)}-CN`]: { usdKg: 1.113, years: "2024" } });
    expect(v?.declared).toBe(1);
    expect(v?.stake).toBe(0.057);
  });
});

describe("I3-03 the duty does not depend on the order of the invoice's lines (metamorphic)", () => {
  // two lines of the same price, one of GCC origin (duty-free), one of Chinese (5%): the fils the rounding leaves
  // over goes to the first of the largest (tariff.ts cifsTo), so the order decides which line carries it
  it("over 400 prices, the same lines in either order give the same duty", () => {
    const st0 = fresh(), id = fileWith(st0, [{ hs: HS, value: 100 }, { hs: HS, value: 100, origin: "SA" }]);
    const differ: string[] = [];
    for (let c = 10000; c < 10400; c++) {
      const v = c / 100;
      const order = (first: string, second: string) => {
        const { st, s } = vary(st0, id, (s, inv) => { inv.lines = [line({ hs: HS, value: v, origin: first }), line({ hs: HS, value: v, origin: second })]; inv.total = Math.round(2 * v * 100) / 100; s.lines = inv.lines; });
        return sheetDuty(st, s).kwd;
      };
      const a = order("CN", "SA"), b = order("SA", "CN");
      if (a !== b) differ.push(`USD ${v} twice: ${a} one way, ${b} the other`);
    }
    expect(differ).toEqual([]);
  });
});

describe("I3-04 one item split in two of the same code, origin and price (metamorphic)", () => {
  it("gives the same box 28 and the duty within one fils", () => {
    const st0 = fresh(), id = fileWith(st0, [{ hs: HS, value: 100 }]);
    const wrong: string[] = [];
    for (let c = 100000; c < 100300; c += 3) {
      const v = c / 100;
      const one = vary(st0, id, (s, inv) => { inv.lines = [line({ hs: HS, value: v })]; inv.total = v; s.lines = inv.lines; });
      const two = vary(st0, id, (s, inv) => { const h = Math.round((v / 2) * 100) / 100; inv.lines = [line({ hs: HS, value: h }), line({ hs: HS, value: Math.round((v - h) * 100) / 100 })]; inv.total = v; s.lines = inv.lines; });
      const a = sheetDuty(one.st, one.s), b = sheetDuty(two.st, two.s);
      if (a.cifKwd !== b.cifKwd || Math.abs(a.kwd - b.kwd) > 0.0011) wrong.push(`USD ${v}: one item ${a.cifKwd}/${a.kwd}, two ${b.cifKwd}/${b.kwd}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("I3-05 the same goods invoiced in dinars give the same value and duty (metamorphic)", () => {
  it("USD lines against the same lines converted to KWD", () => {
    const st0 = fresh();
    const usd = fileWith(st0, [{ hs: HS, value: 1234.56 }, { hs: HS, value: 789.01 }]);
    const kwd = fileWith(st0, [{ hs: HS, value: roundTo("KWD", 1234.56 * 0.30695) }, { hs: HS, value: roundTo("KWD", 789.01 * 0.30695) }], { currency: "KWD" });
    const a = customsValue(st0, ship(st0, usd)), b = customsValue(st0, ship(st0, kwd));
    expect(Math.abs(a.kwd - b.kwd)).toBeLessThanOrEqual(0.002);
    expect(Math.abs(sheetDuty(st0, ship(st0, usd)).kwd - sheetDuty(st0, ship(st0, kwd)).kwd)).toBeLessThanOrEqual(0.002);
  });
});

describe("I3-10 carriage after import shown apart is not in the value, whatever the rule that brings it (WTO Valuation Agreement note to Art. 1, GCC Rules Art. 1 I.5, I.8)", () => {
  // a CIP price to a place inside Kuwait, by road from Saudi Arabia: the invoice shows USD 500 for the carriage from the
  // border post to Kuwait City apart; the value is USD 10,000 (KWD 3,069.500), as it is under DAP
  // (open: R3-3-003, the inland carriage under C rules)
  it.fails("CIP Kuwait City with the inland carriage apart is valued as DAP Kuwait City is", () => {
    const st0 = fresh(), id = fileWith(st0, [{ hs: HS, value: 7000 }, { hs: HS, value: 3000 }]);
    const under = (rule: string) => { const { st, s } = vary(st0, id, (s, inv) => { s.incoterm = `${rule} Kuwait City` as Shipment["incoterm"]; inv.incoterm = `${rule} Kuwait City`; inv.afterImport = 500; inv.total = 10500; }); return customsValue(st, s).kwd; };
    expect(under("DAP")).toBe(3069.5);
    expect(under("CIP")).toBe(3069.5);
  });
  it.fails("the same CIP invoice adds up: its lines and the carriage beside them make its total (the arithmetic check)", () => {
    const st0 = fresh(), id = fileWith(st0, [{ hs: HS, value: 7000 }, { hs: HS, value: 3000 }]);
    const math = (rule: string) => { const { st, s } = vary(st0, id, (s, inv) => { s.incoterm = `${rule} Kuwait City` as Shipment["incoterm"]; inv.incoterm = `${rule} Kuwait City`; inv.afterImport = 500; inv.total = 10500; }); return runChecks(st, s).find((c) => c.key === "math")?.state; };
    expect({ DAP: math("DAP"), CIP: math("CIP"), CPT: math("CPT") }).toEqual({ DAP: "pass", CIP: "pass", CPT: "pass" });
  });
});

describe("I3-11 Sila's file fee (billing.ts; OD-42)", () => {
  it("in whole fils, once per file, never below zero; a top-up counted once", () => {
    const st = fresh(); setEnv({ fabricate: false, now: () => Date.parse("2026-10-01T09:00:00Z"), billing: { fee: 2500, free: 1 } } as never);
    expect(fileFee(st, "gulf")).toMatchObject({ kind: "free" });
    chargeFile(st, "gulf", "F1", "2026-10-01T09:00:00Z");
    expect(fileFee(st, "gulf")).toMatchObject({ kind: "short", fee: 2500, balance: 0 });
    expect(topUp(st, "gulf", { ref: "T1", amount: 5000, method: "knet" }, "2026-10-01T09:00:00Z")).toBe(true);
    expect(topUp(st, "gulf", { ref: "T1", amount: 5000, method: "knet" }, "2026-10-01T09:00:00Z")).toBe(false);
    chargeFile(st, "gulf", "F2", "2026-10-01T09:00:00Z"); chargeFile(st, "gulf", "F3", "2026-10-01T09:00:00Z"); chargeFile(st, "gulf", "F4", "2026-10-01T09:00:00Z");
    const o = st.orgs.gulf.billing!;
    expect(o).toEqual({ files: 3, balance: 0 });
    expect(Number.isInteger(o.balance)).toBe(true);
  });
});

/** The seeded file under a letter of credit, its credit and invoice set for a case. */
function underCredit(f: (k: Doc, inv: Doc, s: Shipment, st: State) => void) {
  const st0 = fresh(), s0 = st0.shipments.find((x) => x.payment === "lc")!;
  const kId = s0.checklist.find((i) => i.type === "LC" && i.doc)?.doc ?? s0.docs.find((d) => st0.docs[d]?.type === "LC")!;
  const st = { ...st0, docs: { ...st0.docs } } as State, s = structuredClone(s0) as Shipment;
  st.shipments = st0.shipments.map((x) => (x.id === s.id ? s : x));
  const k = (st.docs[kId] = structuredClone(st0.docs[kId]) as Doc);
  const invId = s.checklist.find((i) => i.type === "INV" && i.doc)?.doc;
  let inv: Doc;
  if (invId) inv = st.docs[invId] = structuredClone(st0.docs[invId]) as Doc;
  else { inv = { ...k, id: "a3-inv", type: "INV", number: "INV-1", lines: [] } as Doc; st.docs[inv.id] = inv; s.docs = [...s.docs, inv.id]; s.checklist = s.checklist.map((i) => (i.type === "INV" ? { ...i, doc: inv.id, state: "checked" } as typeof i : i)); }
  f(k, inv, s, st);
  return { st, s };
}

describe("I3-13 an invoice under a credit within its amount and tolerance (UCP 600 Art. 18(b), 30(a))", () => {
  it("a dinar credit of KWD 10,000.000: an invoice of KWD 10,000.004 is over it", () => {
    const { st, s } = underCredit((k, inv) => { k.currency = "KWD"; k.total = 10000; k.tolerance = 0; inv.currency = "KWD"; inv.total = 10000.004; });
    const row = againstTerms(st, s).find((r) => r.docs.includes(s.docs.find((d) => st.docs[d]?.type === "INV") ?? "") && /amount/i.test(r.label.en));
    expect(row?.ok).toBe(false);
  });
  it("a dollar credit of USD 100,000 at 10%: USD 110,000.00 is within, USD 110,000.01 over", () => {
    const at = (total: number) => { const { st, s } = underCredit((k, inv) => { k.currency = "USD"; k.total = 100000; k.tolerance = 10; inv.currency = "USD"; inv.total = total; }); return againstTerms(st, s).find((r) => /amount/i.test(r.label.en))?.ok; };
    expect([at(110000), at(110000.01)]).toEqual([true, false]);
  });
});

describe("I3-16 the last day to present (UCP 600 Art. 14(c), 29(a))", () => {
  it("21 days after the bill's on-board date, never past the expiry; a Friday moves to Sunday", () => {
    const day = (shipped: string, expiry: string) => {
      const { st, s } = underCredit((k, _inv, s, st) => {
        k.validUntil = expiry; delete (k as { presentationDays?: number }).presentationDays; delete (k as { availableWith?: string }).availableWith;
        const tr = s.docs.map((d) => st.docs[d]).find((d) => d && ["BL", "SWB", "AWB", "FBL", "CMR", "EBL"].includes(d.type));
        if (tr) { st.docs[tr.id] = { ...tr, date: shipped, onBoard: shipped } as Doc; }
        else { const id = "a3-bl"; st.docs[id] = { ...k, id, type: "BL", number: "BL-1", date: shipped, onBoard: shipped } as Doc; s.docs = [...s.docs, id]; s.checklist = s.checklist.map((i) => (i.type === "BL" || i.type === "SWB" ? { ...i, doc: id, state: "checked" } as typeof i : i)); }
      });
      return presentBy(st, s)?.slice(0, 10);
    };
    // shipped Sunday 1 November 2026: the 21st day Sunday 22 November, a banking day
    expect(day("2026-11-01T06:00:00.000Z", "2026-12-31T20:00:00.000Z")).toBe("2026-11-22");
    // shipped Friday 30 October: the 21st day Friday 20 November, banks closed: Sunday 22 November
    expect(day("2026-10-30T06:00:00.000Z", "2026-12-31T20:00:00.000Z")).toBe("2026-11-22");
    // the expiry before the 21st day: the expiry
    expect(day("2026-11-01T06:00:00.000Z", "2026-11-15T20:00:00.000Z")).toBe("2026-11-15");
  });
});

describe("I3-17..20 who acts on the bank's side, by the rulebook (UCP 600 Art. 14-16; URC 522 Art. 7, 12, 26)", () => {
  const set = (acts: { kind: string; at?: string; maturity?: string }[]): Pick<BankSet, "id" | "shipment" | "to" | "acts" | "replacedBy" | "presentedAt" | "declined" | "received"> =>
    ({ id: "S1", shipment: "F", to: "bank", presentedAt: "2026-11-01T06:00:00Z", received: { at: "2026-11-02T06:00:00Z" } as never, acts: acts.map((a) => ({ ref: "R", by: "p", at: a.at ?? "2026-11-03T06:00:00Z", ...a })) as BankSet["acts"] });
  const lc = { payment: "lc" } as Shipment, dp = { payment: "cad", collection: "dp" } as Shipment, da = { payment: "cad", collection: "da" } as Shipment;
  it("under a credit: complying or discrepant first, never presented, accepted or unpaid; released only after complying", () => {
    expect(nextActs(lc, set([]))).toEqual(["complying", "discrepant"]);
    expect(nextActs(lc, set([{ kind: "complying" }]))).toEqual(["released"]);
    expect(nextActs(lc, set([{ kind: "discrepant" }]))).not.toContain("released");
  });
  it("under a collection: presented only, never complying or discrepant (URC 522 Art. 12)", () => {
    for (const s of [dp, da]) { const all = [set([]), set([{ kind: "presented" }]), set([{ kind: "presented" }, { kind: "unpaid" }])].flatMap((x) => nextActs(s, x)); expect(all.filter((k) => k === "complying" || k === "discrepant")).toEqual([]); }
    expect(nextActs(dp, set([{ kind: "presented" }]))).toEqual(["released", "unpaid"]);
    expect(nextActs(da, set([{ kind: "presented" }]))).toEqual(["accepted", "unpaid"]);
  });
  it("an accepted draft is dishonoured only at or after its maturity; unpaid documents go back without instruction only 60 days after the advice", () => {
    expect(nextActs(da, set([{ kind: "presented" }, { kind: "accepted", maturity: "2026-12-31T06:00:00Z" }]), [], "2026-12-30T06:00:00Z")).toEqual(["paid"]);
    expect(nextActs(da, set([{ kind: "presented" }, { kind: "accepted", maturity: "2026-12-31T06:00:00Z" }]), [], "2026-12-31T06:00:00Z")).toEqual(["paid", "dishonoured"]);
    const unpaid = set([{ kind: "presented" }, { kind: "unpaid", at: "2026-11-03T06:00:00Z" }]);
    expect(nextActs(dp, unpaid, [], "2026-12-31T06:00:00Z")).not.toContain("returned");
    expect(nextActs(dp, unpaid, [], "2027-01-03T06:00:00Z")).toContain("returned");
  });
});

describe("I3-15 the insurance covers 110% of the CIF value (UCP 600 Art. 28(f)(ii))", () => {
  it("cover of USD 10,999.99 on a CIF invoice of USD 10,000 falls short; USD 11,000 is enough", () => {
    const at = (cover: number) => {
      const { st, s } = underCredit((k, inv, s, st) => {
        k.currency = "USD"; k.total = 20000; inv.currency = "USD"; inv.total = 10000; delete (k as { cover?: number }).cover;
        const id = "a3-ins"; st.docs[id] = { ...inv, id, type: "INSCERT", number: "INS-1", currency: "USD", total: cover, lines: [] } as Doc; s.docs = [...s.docs, id];
      });
      return againstTerms(st, s).find((r) => r.docs.includes("a3-ins"))?.ok;
    };
    expect([at(10999.99), at(11000)]).toEqual([false, true]);
  });
});

describe("I3-06 each item's duties are on the item's box 28 (form boxes 28, 31, 37B)", () => {
  // Chinese ceramic tiles, 5% and the GCC anti-dumping duty of 76% (Customs Instruction 22/2025), in dollars: the fils
  // the rounding leaves over goes to the largest item's box 28 (tariff.ts cifsTo); its boxes 31 and 37B must be that
  // box 28's 5% and 76%, each half up
  it("over 300 prices, box 31 and 37B are the rates on box 28 as stated", () => {
    const TILES = "690722000000", st0 = fresh(), id = fileWith(st0, [{ hs: TILES, value: 100 }, { hs: TILES, value: 50 }]);
    const wrong: string[] = [];
    for (let c = 100000; c < 100300; c++) {
      const v = c / 100;
      const { st, s } = vary(st0, id, (s, inv) => { inv.lines = [line({ hs: TILES, value: v }), line({ hs: TILES, value: 333.33 })]; inv.total = Math.round((v + 333.33) * 100) / 100; s.lines = inv.lines; });
      for (const e of sheetDuty(st, s).each) {
        if (!e.antiDumping) { wrong.push(`USD ${v}: no anti-dumping duty found`); break; }
        const d31 = roundTo("KWD", e.cifKwd * e.rate / 100), d37 = roundTo("KWD", e.cifKwd * e.antiDumping.rate / 100);
        if (e.dutyKwd !== d31 || e.antiDumpingKwd !== d37) wrong.push(`USD ${v}: box 28 ${e.cifKwd}, box 31 ${e.dutyKwd} (5%: ${d31}), box 37B ${e.antiDumpingKwd} (76%: ${d37})`);
      }
    }
    expect(wrong.slice(0, 8)).toEqual([]);
  });
});
