import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { decisionsOf, type ResearchRecord } from "@core/regulation/research";
import { seed } from "@core/seed";
import { linesUnder } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A lift ends only what it names (audit CR9-001, W1-002, CR9-002, CR9-007): a body lifts its ban on some goods, from some
// countries or in some regions, and the rest of the ban stays in force under its own circular. PAAF 240/2022 lifts German
// cattle (0102) from customs circular 9/2019 on German ruminants and camels: German sheep stay banned.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const line = (code: string) => linesUnder(code, 1)[0].code;
const open = (code: string, country: string) =>
  COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: [line(code)] }) as string;
const banned = (id: string) => runChecks(st, st.shipments.find((s) => s.id === id)!).find((x) => x.key === "measures")?.ban === true;
const said = (en: string) => ({ en, ar: en });
const ban = (ref: string, hs: string[], countries: string[], extra: object = {}) =>
  COMMANDS.publishBan(st, reviewer, { body: "kgac", ref, issued: "2019-03-01T09:00:00+03:00", product: said("live animals"), hazard: said("disease"), hs, countries, action: "ban", ...extra });
const inForce = () => (st.measures ?? []).filter((m) => !m.lifted && m.org === "kgac").map((m) => `${m.ref} ${m.hs} ${m.country ?? "*"}${m.regions ? ` ${m.regions.map((r) => r.en).join("+")}` : ""}`).sort();
const refused = (f: () => unknown) => { try { f(); return undefined; } catch (e) { return (e as { code?: string }).code; } };

describe("a lift ends only what it names", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("on its codes and countries: German cattle lifted, German sheep and goats still banned", () => {
    ban("9/2019", ["0102", "0104", "010613"], ["DE", "FR"]);
    const cattle = open("0102", "DE"), sheep = open("0104", "DE"), frCattle = open("0102", "FR");
    COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["9/2019"], ref: "240/2022", issued: "2022-05-01T09:00:00+03:00", hs: ["0102"], countries: ["DE"] });
    expect(inForce()).toEqual(["9/2019 0102 FR", "9/2019 0104 DE", "9/2019 0104 FR", "9/2019 010613 DE", "9/2019 010613 FR"]);
    expect([banned(cattle), banned(sheep), banned(frCattle)]).toEqual([false, true, true]);
  });

  it("a ban wider than the lift stays in force on the rest of its goods, under its own circular", () => {
    ban("12/2018", ["01"], ["DE"]);
    const cattle = open("0102", "DE"), horses = open("0101", "DE");
    COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["12/2018"], ref: "240/2022", issued: "2022-05-01T09:00:00+03:00", hs: ["0102"], countries: ["DE"] });
    const left = inForce();
    expect(left.every((x) => x.startsWith("12/2018 ") && x.endsWith(" DE"))).toBe(true);
    expect(left.map((x) => x.split(" ")[1])).not.toContain("0102");
    expect(left.map((x) => x.split(" ")[1])).toContain("0101");
    expect([banned(cattle), banned(horses)]).toEqual([false, true]);
    expect(st.audit.some((x) => /lifts part of 12\/2018/.test(x.what.en))).toBe(true);
  });

  it("on its regions: the regions it names lifted, the others still covered", () => {
    ban("216/2026", ["0207"], ["US"], { regions: [said("Kidder, North Dakota"), said("Los Angeles, California"), said("Douglas, Nebraska")] });
    COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["216/2026"], ref: "139/2026", issued: "2026-02-12T09:00:00+03:00", regions: [said("Los Angeles, California")] });
    expect(inForce()).toEqual(["216/2026 0207 US Kidder, North Dakota+Douglas, Nebraska"]);
  });

  it("a lift on some countries of a ban on every origin, or on some regions of a ban on a whole country, is refused", () => {
    ban("5/2020", ["0105"], []);
    expect(refused(() => COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["5/2020"], ref: "6/2021", issued: "2021-01-01T09:00:00+03:00", countries: ["BR"] }))).toBe("lift_every_origin");
    ban("7/2020", ["0105"], ["BR"]);
    expect(refused(() => COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["7/2020"], ref: "8/2021", issued: "2021-01-01T09:00:00+03:00", regions: [said("Paraná")] }))).toBe("lift_whole_country");
    expect(inForce()).toEqual(["5/2020 0105 *", "7/2020 0105 BR"]);
  });

  it("a lift naming nothing narrower ends the whole circular, as before", () => {
    ban("9/2019", ["0102", "0104"], ["DE"]);
    COMMANDS.liftBan(st, reviewer, { body: "kgac", lifts: ["9/2019"], ref: "1/2023", issued: "2023-01-01T09:00:00+03:00" });
    expect(inForce()).toEqual([]);
  });
});

describe("research records read into decisions", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });
  const rec = (id: string, x: Partial<ResearchRecord>): ResearchRecord => ({ id, issuer: "PAAF", status: "in force", topic: "live-animal ban", grade: "Text", ...x });

  it("a lift's reading carries the goods and countries it ends, and approved as read lifts only those", () => {
    COMMANDS.publishBan(st, reviewer, { body: "kgac", ref: "9/2019", issued: "2019-03-01T09:00:00+03:00", product: said("ruminants"), hazard: said("disease"), hs: ["0102", "0104", "010613"], countries: ["DE"], action: "ban", issuer: "paaf" });
    const { decisions } = decisionsOf(st, [rec("L1", { topic: "live-animal lift", number: "240/2022", scope: { countries: ["DE"], hs: ["0102"] } })]);
    expect(decisions).toHaveLength(1);
    const r = decisions[0].reading;
    expect(r).toMatchObject({ action: "lift", lifts: ["9/2019"], hs: ["0102"], countries: ["DE"] });
    COMMANDS.liftBan(st, reviewer, { body: r.body!, lifts: r.lifts!, ref: r.ref!, issued: "2022-05-01T09:00:00+03:00", hs: r.hs, countries: r.countries });
    expect(inForce()).toEqual(["9/2019 0104 DE", "9/2019 010613 DE"]);
  });

  it("a lift dated before the ban takes nothing off it; one dated after does", () => {
    const b = rec("B1", { number: "50/2021", date_issued: "2021-06-01", scope: { countries: ["BE"], hs: ["0102", "0104"], goods: "cattle and sheep", goods_ar: "أبقار وأغنام" }, hazard: "disease", hazard_ar: "مرض" });
    const early = rec("L0", { topic: "live-animal lift", number: "10/2020", date_issued: "2020-01-01", scope: { countries: ["BE"], hs: ["0102"] } });
    const late = rec("L2", { topic: "live-animal lift", number: "70/2022", date_issued: "2022-01-01", scope: { countries: ["BE"], hs: ["0102"] } });
    expect(decisionsOf(st, [b, early]).decisions.find((d) => d.reading.action === "ban")!.reading.hs).toEqual(["0102", "0104"]);
    expect(decisionsOf(st, [b, late]).decisions.find((d) => d.reading.action === "ban")!.reading.hs).toEqual(["0104"]);
    expect(decisionsOf(st, [b, { ...late, scope: { countries: ["BE"], hs: ["0102", "0104"] } }]).skipped).toContainEqual({ id: "B1", why: "lifted_in_load" });
  });

  it("a country Sila can't read is asked of the reviewer, and a research ban with no country is refused", () => {
    const { decisions } = decisionsOf(st, [rec("B2", { number: "60/2021", date_issued: "2021-06-01", scope: { countries: ["EU"], hs: ["0105"], goods: "birds", goods_ar: "طيور" }, hazard: "flu", hazard_ar: "إنفلونزا" })]);
    expect(decisions[0].reading.missing).toContain("countries");
    COMMANDS.loadResearch(st, reviewer, { records: [rec("B2", { number: "60/2021", date_issued: "2021-06-01", scope: { countries: ["EU"], hs: ["0105"], goods: "birds", goods_ar: "طيور" }, hazard: "flu", hazard_ar: "إنفلونزا" })] });
    const c = st.regChanges!.find((x) => x.id === decisions[0].id)!;
    expect(refused(() => COMMANDS.publishBan(st, reviewer, { body: "kgac", ref: "60/2021", issued: "2021-06-01T09:00:00+03:00", product: said("birds"), hazard: said("flu"), hs: ["0105"], countries: [], action: "ban", change: c.id }))).toBe("no_country");
  });

  it("records of one decision on different goods stay apart, and each region keeps its own record's Arabic", () => {
    const a = rec("R1", { number: "500/2026", date_issued: "2026-01-01", scope: { countries: ["DE"], hs: ["0102"], goods: "cattle", goods_ar: "أبقار" }, hazard: "disease", hazard_ar: "مرض" });
    const f = rec("R2", { number: "500/2026", date_issued: "2026-01-01", scope: { countries: ["FR"], hs: ["0105"], goods: "poultry", goods_ar: "دواجن" }, hazard: "flu", hazard_ar: "إنفلونزا" });
    const readings = decisionsOf(st, [a, f]).decisions.map((d) => `${d.reading.hs.join(",")} ${d.reading.countries.join(",")}`).sort();
    expect(readings).toEqual(["0102 DE", "0105 FR"]);
    const g1 = rec("G1", { number: "600/2026", date_issued: "2026-01-01", scope: { countries: ["FR"], hs: ["0207"], regions: ["Brittany"], goods: "poultry", goods_ar: "دواجن" }, hazard: "flu", hazard_ar: "إنفلونزا" });
    const g2 = rec("G2", { number: "600/2026", date_issued: "2026-01-01", scope: { countries: ["FR"], hs: ["0207"], regions: ["Landes"], regions_ar: ["لاند"], goods: "poultry", goods_ar: "دواجن" }, hazard: "flu", hazard_ar: "إنفلونزا" });
    expect(decisionsOf(st, [g1, g2]).decisions[0].reading.regions).toEqual([{ en: "Brittany", ar: "Brittany" }, { en: "Landes", ar: "لاند" }]);
  });
});
