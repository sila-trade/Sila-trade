import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { codesIn, countriesIn, goodsIn, impactOf } from "@core/regulation/impact";
import { planFor } from "@core/plan";
import { signalsOf } from "@core/signals";
import { viewFor } from "@core/view";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A body's circular in Sila (docs/build/REGULATORY-GAPS.md): fixed rules read the codes, goods and countries it names
// and what in Sila they touch; Sila's reviewer records the body's ban with its reference, every open file with those
// goods from there shows it to its parties and to customs, and it goes when the body lifts it.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const open = (codes: string[], country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes }) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const ban = (over: object = {}) => COMMANDS.publishBan(st, reviewer, { body: "kgac", ref: "Circular 31/2026", issued: "2026-03-31T09:00:00+03:00", product: { en: "Poultry and its products", ar: "الدواجن ومنتجاتها" }, hazard: { en: "avian influenza", ar: "إنفلونزا الطيور" }, hs: ["0207"], countries: ["CN"], ...over });

describe("reading a circular by fixed rules", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

  it("finds the codes it prints, in the tariff's dots, as digits, or after a word that says they are codes; not years or counts", () => {
    expect(codesIn("Imports under 0207.14 and 020713 are suspended, and items 0105, 0407 too (Circular 12/2008, 30 days).")).toEqual(["0105", "020713", "020714", "0407"]);
    expect(codesIn("حظر استيراد البنود ٠٢٠٧ و٠٤٠٧ من الفصل 01")).toEqual(["01", "0207", "0407"]);
    // a year is no code, nor a heading the tariff hasn't
    expect(codesIn("in 2008 and 2026, and 9999.99")).toEqual([]);
  });

  it("finds the countries it names in English and Arabic, a longer name before the one inside it", () => {
    expect(countriesIn("Poultry from China, Viet Nam and Papua New Guinea")).toEqual(["CN", "PG", "VN"]);
    expect(countriesIn("حظر استيراد الطيور من الصين والهند وللبرازيل")).toEqual(["BR", "CN", "IN"]);
    expect(countriesIn("Chinese goods")).toEqual([]);
  });

  it("finds the goods it names by the words circulars use, with the codes they stand for", () => {
    const g = goodsIn("وقف استيراد الطيور والدواجن ومنتجاتها");
    expect(g.map((x) => x.name.en)).toEqual(["Poultry and birds, their meat and eggs"]);
    expect(g[0].codes).toContain("0207");
  });

  it("names the requirements and the open files it touches", () => {
    resetEnv(); installServerEnv(); st = seed(AT);
    const id = open(["020714000015"], "CN");
    const x = impactOf(st, "Poultry from China is barred (KGAC circular)");
    expect(x.countries).toEqual(["CN"]);
    expect(x.files).toContain(id);
    expect(x.requirements).toContain("pafn-health-cert");
    // from another country, the file is not touched
    expect(impactOf(st, "Poultry from Brazil is barred").files).not.toContain(id);
  });
});

describe("a ban the reviewer records from a body's circular", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("is Sila's reviewer's to record, with the body's reference and codes Kuwait's tariff has", () => {
    expect(() => COMMANDS.publishBan(st, importer, { body: "kgac", ref: "X", issued: AT, product: { en: "p", ar: "p" }, hazard: { en: "h", ar: "h" }, hs: ["0207"], countries: [] })).toThrow();
    expect(() => ban({ ref: " " })).toThrow();
    expect(() => ban({ hs: ["9999"] })).toThrow();
  });

  it("shows on every open file with the goods from a country it names, to its parties and to customs, and goes when the body lifts it", () => {
    const hit = open(["020714000015"], "CN"), other = open(["020714000015"], "BR");
    ban();
    const c = runChecks(st, file(hit)).find((x) => x.key === "measures")!;
    expect(c.state).toBe("fail");
    expect(c.detail.en).toContain("Circular 31/2026");
    expect(c.detail.en).toContain("avian influenza");
    expect(runChecks(st, file(other)).find((x) => x.key === "measures")).toBeUndefined();
    // the importer hears of it, the file's history keeps it, customs sees it once
    expect(st.notices.some((n) => n.org === "gulf" && n.title.en.includes("Circular 31/2026"))).toBe(true);
    expect(file(hit).events.some((e) => e.action.en.includes("Circular 31/2026"))).toBe(true);
    const signals = signalsOf(st, file(hit)).filter((x) => x.key.startsWith("measure") || x.key === "check-measures");
    expect(signals.map((x) => x.key.startsWith("measure-"))).toEqual([true]);
    // and the importer's file leads with it, whatever else is open: it waits on the body to lift it (or cancels the file)
    const v = viewFor(st, "gulf"), me = { ws: "trade", org: v.orgs.gulf, person: v.people["p-fatima"], actor: importer, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
    const plan = planFor(v.shipments.find((x) => x.id === hit)!, me, Date.parse(AT), { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
    expect(plan).toMatchObject({ tone: "wait", title: "Imports of these goods are suspended" });
    expect(plan.body).toContain("Circular 31/2026");
    COMMANDS.liftBan(st, reviewer, "kgac", "Circular 31/2026");
    expect(runChecks(st, file(hit)).find((x) => x.key === "measures")).toBeUndefined();
  });

  it("carries an agency's precautionary measure, every consignment sampled, as its circular orders it (PAFN Resolution 6/2023 Art. 57–58)", () => {
    const id = open(["040630000001"], "AE");
    ban({ body: "pafn", ref: "PAFN-PM-26-044", hs: ["040630"], countries: ["AE"], action: "test", product: { en: "Processed cheese", ar: "جبن مطبوخ" }, hazard: { en: "Listeria monocytogenes", ar: "الليستيريا المستوحدة" } });
    const m = st.measures!.find((x) => x.ref === "PAFN-PM-26-044")!;
    expect(m).toMatchObject({ org: "pafn", action: "test", country: "AE", circular: {} });
    // the goods aren't barred: the file goes on, and PAFN samples them on arrival
    expect(runChecks(st, file(id)).find((x) => x.key === "measures")?.state).not.toBe("fail");
    COMMANDS.liftBan(st, reviewer, "pafn", "PAFN-PM-26-044");
    expect(st.measures!.find((x) => x.ref === "PAFN-PM-26-044")!.lifted).toBeTruthy();
  });

  it("found in a change at a source, reviews that change", () => {
    COMMANDS.regulationChanged(st, { org: "sila", person: "" }, { source: "kgac-circulars", publisher: { en: "KGAC", ar: "الجمارك" }, title: { en: "Circulars", ar: "التعاميم" }, url: "https://www.customs.gov.kw/CustomAnnouncement", rules: [], added: ["Circular 31/2026: poultry from China"], removed: [] });
    const change = st.regChanges![0];
    ban({ change: change.id });
    expect(change.state).toBe("measure");
    expect(change.decided?.measures?.length).toBe(1);
  });
});
