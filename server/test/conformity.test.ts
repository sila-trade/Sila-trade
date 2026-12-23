import { describe, expect, it } from "vitest";
import { acceptedFor, arrivalAll, arrivalOf, documentChecks, GROUPS, groupFor, groupsOn, testsOwedCount, testsRows } from "@core/conformity";
import { hasShort, testShort } from "@core/regulation/tests";
import { suggestPath } from "@core/agency";
import { agencyFilePage, agencyRowCard } from "@core/agency-page";
import { DESKS } from "@core/law";
import { loadTariffFile, tariffPath } from "../src/core/env";
import { factsOf } from "@core/engine";
import { requirementsAt } from "@core/regulation";
import { lineOf } from "@core/tariff";
import { seed } from "@core/seed";
import type { Line, Measure, State } from "@core/types";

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

  it("juices, molasses, sugars and food preparations each by their own lines (audit t6-06)", () => {
    const apple = groupFor("pafn", "200971100000")!;
    expect(apple.id).toBe("juices");
    expect(apple.tests.map((t) => t.what.en)).toEqual(expect.arrayContaining(["Pesticide residues", "Patulin, in apple juice"]));
    expect(groupFor("pafn", "200911100000")?.id).toBe("juices");
    expect(groupFor("pafn", "200989110000")?.id).toBe("syrups");
    expect(groupFor("pafn", "200989700000")?.id).toBe("syrups");
    expect(groupFor("pafn", "170310000000")?.id).toBe("syrups");
    expect(groupFor("pafn", "170211000000")?.id).toBe("food");
    expect(groupFor("pafn", "210610000000")?.id).toBe("food");
  });

  it("the commonest goods in a named group with their standards' tests, not the general rules (audit t7-09)", () => {
    expect(groupFor("pafn", "100630000000")?.id).toBe("cereals");
    expect(groupFor("pafn", "150920000000")?.id).toBe("oils");
    expect(groupFor("pafn", "220210120000")?.id).toBe("drinks");
    expect(groupFor("pai", "851713000000")?.id).toBe("ict");
    expect(groupFor("pai", "847130000002")?.id).toBe("ict");
    expect(groupFor("pai", "851713000000")!.tests.map((t) => t.basis)).toEqual(["IEC 62368-1", "CISPR 32 · CISPR 35"]);
  });

  it("a body's own law group says what Kuwait accepts: the documents its requirements ask of the goods (audit t7-04)", () => {
    loadTariffFile(tariffPath());
    const sample: Record<string, string> = { "live-animals": "010410100001", germplasm: "040711000000", feed: "230910000000", plants: "070310110001",
      medicines: "300490110001", "health-products": "330300100001", devices: "901811000000", chemicals: "281511000000", telecom: "851762200004" };
    for (const g of GROUPS.filter((x) => x.scheme === "law" && sample[x.id])) {
      expect(acceptedFor(g, [line(sample[g.id])]).length, g.id).toBeGreaterThan(0);
    }
    expect(acceptedFor(groupFor("epa", "281511000000")!, [line("281511000000")]).map((x) => x.en)).toEqual(expect.arrayContaining(["Safety data sheet (SDS)"]));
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

  it("KUCAS Group III, new tyres and motor vehicles: PAI's local procedure at the port; no inspection report asked (audit AGT-001)", () => {
    loadTariffFile(tariffPath());
    const tyres = st.shipments.find((s) => s.id === "SF-26-0415")!;
    const facts = factsOf(tyres);
    const asks = (hs: string) => requirementsAt("pai", [lineOf(hs)!], facts).some((x) => x.r.id === "pai-report");
    expect(["401110100000", "870323110001", "871120000001", "870421110000"].map(asks)).toEqual([false, false, false, false]);
    expect(asks("853952000001")).toBe(true);
  });

  it("medicines are the Ministry of Health's group for medicines, from its resolution", () => {
    loadTariffFile(tariffPath());
    const groups = groupsOn("moh", [{ ...line("300410000001"), origin: "JO" }]);
    expect(groups.map((g) => g.group.goods.en)).toEqual(["Medicines"]);
    expect(groups[0].group.tests.map((t) => t.cite?.[0]?.law)).toEqual(["moh-340-2025", "moh-340-2025"]);
  });
});

// The tests a shipment's goods need, only where its goods or their origin call for them (the owner, 21 December: "surface
// only what is triggered by this specific shipment"; "don't surface things which don't need to be surfaced").
describe("the tests a shipment calls for", () => {
  const st: State = seed();
  const file = (id: string) => st.shipments.find((s) => s.id === id)!;
  const cards = (id: string) => arrivalAll(st, file(id));

  it("every test has its short name, in both languages", () => {
    for (const g of GROUPS) for (const t of g.tests) { expect(hasShort(t), t.what.en).toBe(true); expect(testShort(t).ar, t.what.en).toMatch(/[\u0600-\u06FF]/); }

    // (a test without one is said in full, never dropped)
    const full = { what: { en: "A test no list names", ar: "فحص لا تسمّيه قائمة" } } as (typeof GROUPS)[number]["tests"][number];
    expect([hasShort(full), testShort(full)]).toEqual([false, full.what]);
  });

  it("a measure on the goods and their origin: the goods it covers and the test it orders, nothing else of their kind", () => {
    const [pafn] = cards("SF-26-0398");
    expect(pafn.rows.map((r) => [r.goods.en, r.list.en, r.list.ar])).toEqual([["Dried chillies and peppers", "Aflatoxins", "الأفلاتوكسينات"]]);
    expect(pafn.rows[0].why?.en).toMatch(/^PAFN-PM-26-014/);
    expect(testsOwedCount(cards("SF-26-0398"))).toBe(1);
  });

  it("goods the law has tested at the port: their tests, and why", () => {
    const [pai] = cards("SF-26-0415");
    expect(pai.rows[0].list.en).toMatch(/^Marking, size and load/);
    expect(pai.rows[0].why?.en).toMatch(/Group III goods/);
  });

  it("no card where nothing about the shipment calls for a test: tests by default, a certificate in place, a report's state", () => {
    // (dates: medium-risk food sampled by PAFN's own programme; fridges: G-mark; tiles: a process product, and a report used
    // before, which is the documents' check, not the goods')
    for (const id of ["SF-26-0389", "SF-26-0377", "SF-26-0353", "SF-26-0416", "SF-26-0412"]) expect(cards(id), id).toEqual([]);
  });

  it("a measure the tests card says isn't said again among the documents' checks", () => {
    expect(documentChecks(st, file("SF-26-0398"), st.orgs.pafn).map((c) => c.key)).not.toContain("measure");
    // (where the card says nothing of it, the documents still carry it: a ban on regions the file doesn't show)
    expect(documentChecks(st, file("SF-26-0389"), st.orgs.pafn).map((c) => c.key)).toContain("measure");
  });

  it("the desk's file: the tests right under where it stands, only where the shipment calls for them", () => {
    const review = (id: string) => agencyFilePage(st, file(id), st.orgs.pafn, Date.parse("2026-12-21T09:00:00Z")).review;
    const tests = review("SF-26-0398").find((b) => b.id === "the tests");
    expect([tests?.shown, tests?.card]).toEqual([true, [arrivalOf(st, file("SF-26-0398"), st.orgs.pafn)]]);
    expect(review("SF-26-0398").map((b) => b.id).indexOf("the tests")).toBe(1);
    expect(review("SF-26-0389").find((b) => b.id === "the tests")?.shown).toBe(false);
    // (its row on the desk reads the same file)
    expect(agencyRowCard(st, file("SF-26-0398"), st.orgs.pafn)).toBeDefined();
  });

  it("a ban on the goods: the card says what bars them and lists no test; a measure names only the goods it covers", () => {
    const w: State = structuredClone(st), s = w.shipments.find((x) => x.id === "SF-26-0398")!;
    const m: Measure = { id: "M-1", org: "pafn", ref: "PAFN-PM-26-001", hs: "091030", product: { en: "Turmeric", ar: "كركم" }, action: "ban", hazard: { en: "Lead chromate", ar: "كرومات الرصاص" }, since: "2026-10-01T09:00:00.000Z", by: "p-pafn" };
    w.measures = [m];
    const banned = arrivalOf(w, s, w.orgs.pafn)!;
    expect([!!banned.ban, banned.rows]).toEqual([true, []]);
    w.measures = [{ ...m, action: "test" }];
    expect(arrivalOf(w, s, w.orgs.pafn)!.rows.map((r) => [r.goods.en, r.list.en])).toEqual([["Turmeric", "Lead chromate"]]);
  });

  it("food high-risk by its kind: the row names the goods, and why by their kind, without naming them again", () => {
    loadTariffFile(tariffPath());
    const w: State = structuredClone(st), base = w.shipments.find((x) => x.id === "SF-26-0398")!;
    w.measures = [];
    base.lines = [{ ...base.lines[0], hs: "020712000002", desc: { en: "Frozen whole chickens", ar: "دجاج كامل مجمد" } }];
    // (the goods as the documents list them: the invoice's and the packing list's lines)
    for (const d of Object.values(w.docs)) if (d.shipment === base.id && d.lines) d.lines = base.lines;
    const s = base;
    w.orgs[s.importer].imported = ["020712"];
    expect(suggestPath(w, s, w.orgs.pafn)?.step).toBe("pafn-high");
    const rows = arrivalOf(w, s, w.orgs.pafn)?.rows ?? [];
    expect(rows).toHaveLength(1);
    expect(rows[0].why?.en).toMatch(/^Meat, poultry, eggs, fish or dairy is high/);
  });

  it("an agency reads its own card, the one customs reads of it", () => {
    expect(arrivalOf(st, file("SF-26-0398"), st.orgs.pafn)).toEqual(cards("SF-26-0398").find((c) => c.agency === "pafn"));
    expect(testsRows(st, file("SF-26-0398"), st.orgs.pafn)).toHaveLength(1);
  });
});
