import { describe, expect, it } from "vitest";
import { GROUPS, groupFor, groupsOn, standingOf, testsRows, testsRowsAll } from "@core/conformity";
import { hasShort, testShort } from "@core/regulation/tests";
import { DESKS, numbersOf } from "@core/law";
import { loadTariffFile, tariffPath } from "../src/core/env";
import { factsOf } from "@core/engine";
import { requirementsAt } from "@core/regulation";
import { lineOf } from "@core/tariff";
import { seed } from "@core/seed";
import type { Line, State } from "@core/types";

// Proof of conformity: each kind of regulated goods is matched to the way Kuwait accepts proof for it (the Gulf
// low-voltage regulation's List 2, KUCAS, a GCC conformity certificate, PAFN's documents), and the file's documents are
// read against it: what is on the file, what is missing, and whether testing is the way to conformity or only what a
// sample would be checked for.

const line = (hs: string): Line => ({ hs, desc: { en: hs, ar: hs }, qty: 1, unit: "pcs", unitPrice: 1, netKg: 1, grossKg: 1, packages: 1 } as Line);

describe("the groups", () => {
  it("matches by the tariff code, the most specific first", () => {
    expect(groupFor("pafn", "0910.30.10.0000")?.id).toBe("spices");
    expect(groupFor("pai", "853952000001")?.id).toBe("lamps");
    expect(groupFor("pai", "841810000000")?.id).toBe("fridges");
    expect(groupFor("pai", "845011000000")?.id).toBe("list2");
    expect(groupFor("pai", "853669200001")?.id).toBe("list2-plugs");
    expect(groupFor("pai", "401110100000")?.id).toBe("tyres");
    expect(groupFor("pai", "841459200000")?.id).toBe("kucas"); // fans for vehicles are not on List 2
  });

  it("falls back to each agency's general rules", () => {
    expect(groupFor("pafn", "190531000000")?.id).toBe("food");
    expect(groupFor("pai", "732111000000")?.id).toBe("kucas");
    expect(groupFor("customs", "091030100000")).toBeUndefined();
    expect(groupsOn("pafn", [line("091030100000"), line("090421000000"), line("200989110000")]).map((x) => [x.group.id, x.lines.length])).toEqual([["spices", 2], ["syrups", 1]]);
  });

  it("gives every test its basis, every check and test both languages, every group a source", () => {
    for (const g of GROUPS) {
      expect(g.sources.length, g.id).toBeGreaterThan(0);
      for (const x of g.sources) expect(x.url, g.id).toMatch(/^https:\/\//);
      for (const x of g.tests) { expect(x.basis, g.id).not.toBe(""); expect(x.what.en && x.what.ar, g.id).toBeTruthy(); }
      expect(g.inspect.length, g.id).toBeGreaterThan(0);
      for (const x of g.inspect) expect(x.en && x.ar, g.id).toBeTruthy();
    }
    // every desk has a general group for any other line of its goods
    // (every desk: an agency on Sila is one of the desks, so its standing is read from its own groups, never without
    // them; a desk added without a general group fails here)
    expect(GROUPS.filter((g) => g.hs.length === 0).map((g) => g.agency).sort()).toEqual(Object.keys(DESKS).sort());
  });
});

describe("on the example files", () => {
  const st: State = seed();
  const at = (id: string, org: string) => standingOf(st, st.shipments.find((s) => s.id === id)!, st.orgs[org]).groups;

  it("the fridges: the G-mark certificate and the inspection report are the proof; nothing to test unless sampled", () => {
    const [g] = at("SF-26-0377", "pai");
    expect(g.group.scheme).toBe("gmark");
    expect(g.missing).toEqual([]);
    expect(g.onFile.map((p) => p.doc)).toEqual(["GTEC"]);
    expect(standingOf(st, st.shipments.find((s) => s.id === "SF-26-0377")!, st.orgs.pai).consignment?.onFile?.doc).toBe("KTIR");
    expect(g.tests).toBe("if-sampled");
  });

  it("without the certificate, it is missing and the type examination's tests are the way", () => {
    const s = structuredClone(st.shipments.find((x) => x.id === "SF-26-0377")!);
    s.checklist = s.checklist.map((i) => (i.type === "GTEC" ? { ...i, doc: undefined } : i));
    const [g] = standingOf(st, s, st.orgs.pai).groups;
    expect(g.missing.map((p) => p.doc)).toEqual(["GTEC"]);
    expect(g.tests).toBe("needed");
  });

  it("KUCAS goods with a technical evaluation in date need no tests; tyres with a GCC certificate need no evaluation; the inspection report is the consignment's, said once", () => {
    const lamps = standingOf(st, st.shipments.find((s) => s.id === "SF-26-0412")!, st.orgs.pai);
    expect(lamps.consignment?.missing?.doc).toBe("KTIR");
    for (const g of lamps.groups) expect(g.missing.filter((p) => p.what.en.startsWith("Inspection report"))).toEqual([]);
    for (const g of at("SF-26-0412", "pai")) expect([g.group.scheme, g.tests]).toEqual(["kucas", g.missing.length ? "needed" : "if-sampled"]);
    const [tyres] = at("SF-26-0415", "pai");
    expect(tyres.group.scheme).toBe("gcc");
  });

  it("KUCAS Group III, new tyres and motor vehicles: PAI's local procedure at the port; no inspection report asked or missing (audit AGT-001)", () => {
    loadTariffFile(tariffPath());
    const tyres = st.shipments.find((s) => s.id === "SF-26-0415")!;
    const c = standingOf(st, tyres, st.orgs.pai);
    expect(c.consignment).toBeUndefined();
    expect(c.groups.map((g) => [g.group.id, g.local, g.missing.length, g.testing.en])).toEqual([["tyres", true, 0, "No report from abroad: Public Authority for Industry (PAI) inspects and tests them at the arrival port, under its local procedure."]]);
    const facts = factsOf(tyres);
    const asks = (hs: string) => requirementsAt("pai", [lineOf(hs)!], facts).some((x) => x.r.id === "pai-report");
    expect(["401110100000", "870323110001", "871120000001", "870421110000"].map(asks)).toEqual([false, false, false, false]);
    expect(asks("853952000001")).toBe(true);
  });

  it("food: the health certificate is the proof, and the risk says when PAFN samples", () => {
    const [spices] = at("SF-26-0398", "pafn");
    expect(spices.group.id).toBe("spices");
    expect(spices.tests).toBe("if-sampled");
    expect(spices.testing.en).toMatch(/risk|measure/i);
  });

  it("medicines are the Ministry of Health's group for medicines, from its resolution", () => {
    // medicines: the Ministry of Health's own requirements and its drug department's, decided at one desk
    loadTariffFile(tariffPath());
    const base = structuredClone(st.shipments.find((x) => x.id === "SF-26-0398")!);
    const s = { ...base, lines: [{ ...line("300410000001"), origin: "JO" }], checklist: base.checklist.filter((i) => i.type !== "INV") };
    const moh = { ...structuredClone(st.orgs.pafn), id: "org-moh", agencies: numbersOf("moh") };
    const groups = standingOf(st, s, moh).groups;
    expect(groups.map((g) => g.group.goods.en)).toEqual(["Medicines"]);
    expect(groups[0].group.tests.map((t) => t.cite?.[0]?.law)).toEqual(["moh-340-2025", "moh-340-2025"]);
  });

  it("says why a consignment is high risk as a sentence of its own: a capital first, one full stop", () => {
    const s = structuredClone(st.shipments.find((x) => x.id === "SF-26-0398")!);
    // a supplier's company name ending in a full stop, its first import of the goods
    const st2 = structuredClone(st);
    st2.orgs[s.exporter] = { ...st2.orgs[s.exporter], short: { en: "Spice Co. W.L.L.", ar: "شركة التوابل ذ.م.م." } };
    st2.shipments = st2.shipments.filter((x) => x.id === s.id || x.importer !== s.importer);
    st2.measures = [];
    const [g] = standingOf(st2, s, st2.orgs.pafn).groups;
    expect(g.testing.en).toMatch(/^High risk: samples for the lab; the food held until the results\. [A-Z]/);
    for (const t of [g.testing.en, g.testing.ar]) expect(t).not.toMatch(/\.\.$/);
  });
});

// The card of the tests a file needs (the owner, 21 December: the tests follow the file's set-up and its documents): one
// row per kind of goods, from each agency's plan for the file and what is on it.
describe("the tests a file needs", () => {
  const st: State = seed();
  const rows = (id: string) => testsRowsAll(st, st.shipments.find((s) => s.id === id)!);

  it("every test has its short name, in both languages", () => {
    for (const g of GROUPS) for (const t of g.tests) { expect(hasShort(t), t.what.en).toBe(true); expect(testShort(t).ar, t.what.en).toMatch(/[\u0600-\u06FF]/); }
  });

  it("a certificate that stands for the tests: no tests, the certificate and its validity said instead", () => {
    const [fridges] = rows("SF-26-0377");
    expect(fridges).toMatchObject({ who: { en: "PAI" }, state: "covered", tests: [] });
    expect(fridges.line?.en).toMatch(/^No tests: .*GTEC-26-8E31F3/);
    expect(fridges.why?.en).toMatch(/valid to/);
    expect(rows("SF-26-0353")[0]).toMatchObject({ state: "covered" });
  });

  it("the same goods with their report used on another consignment: the tests required, and why", () => {
    const [tiles] = rows("SF-26-0416");
    expect(tiles.state).toBe("required");
    expect(tiles.list?.en).toMatch(/^Tile group and characteristics, .*water absorption/);
    expect(tiles.why?.en).toMatch(/already used on another consignment/);
  });

  it("a measure on the goods: every test of the goods required, the measure the reason", () => {
    const [spices] = rows("SF-26-0398");
    expect(spices).toMatchObject({ who: { en: "PAFN" }, state: "required" });
    expect(spices.list?.en).toContain("Sudan dyes");
    expect(spices.why?.en).toMatch(/^PAFN-PM-26-014/);
  });

  it("each kind of goods with its own reason, never another's; a plan that tests only on a finding says so", () => {
    const r = rows("SF-26-0389");
    expect(r.map((x) => [x.who.en, x.goods.en, x.state])).toEqual([["PAFN", "Dried dates", "required"], ["PAFN", "Date molasses", "required"], ["PAAF", "Dried dates", "selected"]]);
    expect(r[0].why?.en).toMatch(/^Dried dates \(0804\.10\)/);
    expect(r[1].why).toBeUndefined();
    expect(r[2].line?.en).toMatch(/^Tested only where the inspection finds a pest/);
  });

  it("an agency reads its own rows, the ones customs reads of it", () => {
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    expect(testsRows(st, s, st.orgs.pafn).map((x) => x.goods.en)).toEqual(["Dried dates", "Date molasses"]);
  });
});
