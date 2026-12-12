// Audit 4, VF: the verifier's own reproduction of RL-01 to RL-06, from the cards' text. Each test asserts one card's
// claim only (RL's own repro of RL-01 also asserted RL-06's label in the same test; here they are apart).
// Run: cd server && npx vitest run test/zz-audit4/VF/VF-RL.test.ts
import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered } from "@core/actions";
import { runChecks, originClaims } from "@core/engine";
import { gccClaimUnmet, sheetDuty, dutySaid } from "@core/filing";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { FORM } from "../../form";

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const tariff = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../../../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string, string][]; names: Record<string, [string, string]> };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const tryOpen = (args: Record<string, unknown>) => { try { return COMMANDS.createShipment(st, imp, args as never) as string; } catch (e) { return `refused:${(e as { code?: string }).code}`; } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

describe("RL-01 and RL-06: the narcotics permit asked at opening", () => {
  const agencyItems = (codes: string[], asked: string[]) => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes, payment: "open", billKind: "swb", share: false, asked } as never) as string;
    return file(id).checklist.filter((i) => i.type === "AGENCY").map((i) => ({ rule: i.rule, key: i.key, label: i.label.en }));
  };
  const cases = [["291411000000"], ["280700100000"], ["293941000000"], ["300490910001", "930200000001"], ["300490910001", "880621100000"], ["300490910001", "360410100000"]];
  it("RL-01: every approval item the goods have without the question is still there with it", () => {
    const lost: string[] = [];
    for (const codes of cases) {
      const without = agencyItems(codes, []), withNarc = agencyItems(codes, ["G-NARC"]);
      for (const x of without) if (!withNarc.some((y) => y.rule === x.rule)) lost.push(`${codes.join("+")}: lost ${x.rule} "${x.label}"; with the question: ${withNarc.map((y) => `${y.rule} "${y.label}"`).join(", ")}`);
    }
    console.log(lost.join("\n"));
    expect(lost).toEqual([]);
  });
  it("RL-06: the permit item reads the rule's own label", () => {
    const withNarc = agencyItems(["300490910001"], ["G-NARC"]);
    console.log(withNarc);
    expect(withNarc.find((i) => i.rule === "G-NARC")?.label).toBe("Import permit for narcotic and psychotropic substances and precursors");
  });
});

describe("RL-02 and RL-03: GCC and Arab goods on one file", () => {
  const TILES = "690721000000", FANS = "841451100001";
  const sup = { org: "jebel", person: "p-rashid" };
  const line = (hs: string, origin: string, value: number) => ({ hs, desc: { en: `Goods ${hs}`, ar: `بضاعة ${hs}` }, qty: 100, unit: "PCE", unitPrice: value / 100, value, origin, packages: 10, grossKg: 1000, netKg: 900 });
  const GCC = { form: "gcc", issuedIn: "AE", number: "MOE-GCC-1", date: "2026-11-26", producer: "jebel", issuingBody: "Ministry of Economy, UAE" };
  const ARAB = { form: "arab", issuedIn: "EG", number: "CAI-ARAB-1", date: "2026-11-26", producerName: "Cairo Fans Co.", issuingBody: "Cairo Chamber" };
  const ARAB_BAD = { ...ARAB, issuedIn: "AE", number: "DXB-ARAB-1", issuingBody: "Dubai Chamber" };
  const words = { tx: (en: string) => en, lang: "en" as const, L: (x: { en: string }) => x.en };
  let id = "";
  const send = (key: string, entered: Record<string, unknown>) => FORM.submitDocument(st, sup, id, key, { name: `${key}-${entered.number}.pdf`, size: 1000 }, "link", undefined, entered as Entered);
  beforeEach(() => {
    setRates({ USD: 0.307 }, { date: "2026-12-03", source: "Central Bank of Kuwait" });
    Object.assign(st.orgs.jebel, { activity: "maker", freeZone: undefined });
    id = COMMANDS.createShipment(st, imp, { country: "AE", from: "AE", exporter: "jebel", currency: "USD", incoterm: "CFR", codes: [TILES, FANS], value: 20000, share: true, broker: "mirqab", autoRelease: true, mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
    const s = file(id);
    send(s.checklist.find((i) => i.type === "PROFORMA")!.key, { number: "PI-1", date: "2026-11-20" });
    send(s.checklist.find((i) => i.type === "INV")!.key, { number: "INV-1", date: "2026-11-25", currency: "USD", incoterm: "CFR Shuwaikh", total: 20000, lines: [line(TILES, "AE", 10000), line(FANS, "EG", 10000)] });
  });
  it("RL-02: two certificate items, each with its own key", () => {
    const items = file(id).checklist.filter((i) => i.type === "COO");
    console.log("COO items", items.map((i) => `${i.key}:${i.rule}:${i.label.en}`));
    expect(items.map((i) => i.rule).sort()).toEqual(["O-COO-ARAB", "O-COO-GCC"]);
    expect(new Set(items.map((i) => i.key)).size).toBe(2);
  });
  it("RL-02: today, as the supplier can send them (both to key COO): where each certificate lands, and the duty", () => {
    send("COO", GCC); send("COO", ARAB);
    const s = file(id), items = s.checklist.filter((i) => i.type === "COO");
    const where = items.map((i) => `${i.rule}:${i.state}:${i.doc ? st.docs[i.doc].number : "none"}`);
    const est = sheetDuty(st, s);
    console.log({ where, claims: originClaims(st, s).map((c) => `${c.group}:${c.state}`), lines: est.each.map((x) => ({ gcc: x.gcc, arab: x.arab, free: x.free, kwd: x.kwd })), total: est.kwd, said: dutySaid(st, s, words as never) });
    expect(items.find((i) => i.rule === "O-COO-ARAB")!.doc).toBeTruthy();
  });
  it("RL-03: with the keys made apart, GCC claim met and Arab claim failed, the GCC line stays free", () => {
    const s = file(id);
    s.checklist.find((i) => i.rule === "O-COO-ARAB")!.key = "COO-ARAB";
    send("COO", GCC); send("COO-ARAB", ARAB_BAD);
    const est = sheetDuty(st, s);
    const out = { claims: originClaims(st, s).map((c) => `${c.group}:${c.state}:${c.stake}`), unmet: gccClaimUnmet(st, s), lines: est.each.map((x) => ({ gcc: x.gcc, arab: x.arab, free: x.free, rate: x.rate, kwd: x.kwd })), total: est.kwd, said: dutySaid(st, s, words as never) };
    console.log(JSON.stringify(out, null, 1));
    expect(est.each.find((x) => x.gcc)).toMatchObject({ free: true, kwd: 0 });
  });
});

describe("RL-04: the model year on every line the tariff splits by it", () => {
  // the split read from the national subheading (8703.2x, 7th-8th digits 11 or 31: this year or next; 12 or 32: earlier)
  const split = tariff.lines.filter(([c]) => /^8703(21|22|23|24)(11|12|31|32)/.test(c)).map(([c]) => ({ c, current: /^8703\d\d[13]1/.test(c) }));
  it("finds 24 such lines, and each Arabic name agrees with the digits", () => {
    expect(split.length).toBe(24);
    for (const { c, current } of split) { const ar = tariff.names[c]?.[1] ?? tariff.lines.find((l) => l[0] === c)![2]; expect(/سنة التخليص أو السنة التي تليها/.test(ar)).toBe(current); }
  });
  it("a car of the wrong model year fails the check on every one of them", () => {
    const sup = { org: "ningbo", person: "p-chen" };
    const missed: string[] = [];
    for (const { c, current } of split) {
      const fid = COMMANDS.createShipment(st, imp, { mode: "sea", country: "JP", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: [c] } as never) as string;
      FORM.submitDocument(st, sup, fid, file(fid).checklist.find((i) => i.type === "INV")!.key, { name: "inv.pdf", size: 1000 }, "link", undefined, { number: `INV-${fid}`, currency: "USD", incoterm: "CFR Shuwaikh",
        lines: [{ desc: { en: "Passenger car", ar: "سيارة" }, hs: c, qty: 1, unit: "unit", unitPrice: 6500, value: 6500, netKg: 1200, grossKg: 1250, packages: 1, origin: "JP", year: current ? 2015 : 2026 }] } as never);
      const k = runChecks(st, file(fid)).find((x) => x.key === "model-year");
      if (k?.state !== "fail") missed.push(`${c} ${current ? "current" : "earlier"}: ${k ? k.state : "no check"}`);
    }
    console.log(`missed ${missed.length} of ${split.length}\n${missed.join("\n")}`);
    expect(missed).toEqual([]);
  });
});

describe("RL-05: the card's 18 military lines from Iran and North Korea", () => {
  const LINES = ["880100000001", "880100000005", "880100000007", "880211000001", "880212000001", "880220000001", "880230000001", "880240000001", "880400000001", "880529000001", "880529000002", "880710000001", "880720000001", "890610000000", "890690100000", "890690900004", "650610300000", "901310000001"];
  for (const country of ["IR", "KP"]) it(`each is refused when made in ${country}`, () => {
    const opened = LINES.filter((c) => !tryOpen({ mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [c], payment: "open", billKind: "swb", share: false }).startsWith("refused:prohibited"));
    // control: a pistol (chapter 93) is refused
    const control = tryOpen({ mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["930200000001"], payment: "open", billKind: "swb", share: false });
    console.log(`${country}: control pistol ${control}; opened ${opened.length} of ${LINES.length}: ${opened.join(" ")}`);
    expect(control.startsWith("refused:prohibited")).toBe(true);
    expect(opened).toEqual([]);
  });
});
