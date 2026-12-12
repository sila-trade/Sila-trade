// Audit 4, RL: a file with goods of a GCC State and of an Arab State (OO-03, "each origin group's certificate asked and
// its claim judged on its own"). The GCC certificate bears its claim out; the Arab one fails (issued in the UAE for
// Egyptian goods). The estimate (filing.ts sheetDutyNow -> dutyEstimate(..., gccClaimUnmet)) passes ONE flag for every
// line, so the GCC line loses its exemption too, while the summary (dutySaidNow) owes only the Arab claim's stake.
// Run: cd server && npx vitest run test/zz-audit4/RL/RL-mixed-claim-duty.test.ts
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dutySaid, gccClaimUnmet, sheetDuty } from "@core/filing";
import { originClaims } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { FORM } from "../../form";

const NOW = "2026-12-04T08:00:00.000Z";
const TILES = "690721000000", FANS = "841451100001";
let st: State;
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "jebel", person: "p-rashid" };
const words = { tx: (en: string) => en, lang: "en" as const, L: (x: { en: string }) => x.en };
const line = (hs: string, origin: string, value: number) => ({ hs, desc: { en: `Goods ${hs}`, ar: `بضاعة ${hs}` }, qty: 100, unit: "PCE", unitPrice: value / 100, value, origin, packages: 10, grossKg: 1000, netKg: 900 });

describe("a GCC claim met beside an Arab claim not met, on one file", () => {
  const opened = () => {
    const id = COMMANDS.createShipment(st, imp, { country: "AE", from: "AE", exporter: "jebel", currency: "USD", incoterm: "CFR", codes: [TILES, FANS], value: 20000, share: true,
      broker: "mirqab", autoRelease: true, mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    const send = (key: string, entered: Record<string, unknown>) => FORM.submitDocument(st, sup, id, key, { name: `${key}-${entered.number}.pdf`, size: 1000 }, "member", undefined, entered);
    send(s.checklist.find((i) => i.type === "PROFORMA")!.key, { number: "JAD-PI-26-0041", date: "2026-11-20" });
    send(s.checklist.find((i) => i.type === "INV")!.key, { number: "JAD-INV-26-0041", date: "2026-11-25", currency: "USD", incoterm: "CFR Shuwaikh", total: 20000, lines: [line(TILES, "AE", 10000), line(FANS, "EG", 10000)] });
    return { s, send };
  };
  const GCC = { form: "gcc", issuedIn: "AE", number: "MOE-GCC-26-0041", date: "2026-11-26", producer: "jebel", issuingBody: "Ministry of Economy, UAE" };
  const ARAB_BAD = { form: "arab", issuedIn: "AE", number: "DCCI-ARAB-26-0041", date: "2026-11-26", producerName: "Cairo Fans Co.", issuingBody: "Dubai Chamber" };
  it("(1) gives each group's certificate its own item: the Arab certificate sent to its item lands there, not on the GCC one", () => {
    const { s, send } = opened();
    const items = s.checklist.filter((i) => i.type === "COO");
    console.log("keys:", items.map((i) => `${i.key}:${i.rule}`));
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
    const gcc = items.find((i) => i.rule === "O-COO-GCC")!, arab = items.find((i) => i.rule === "O-COO-ARAB")!;
    send(gcc.key, GCC); send(arab.key, { ...ARAB_BAD, issuedIn: "EG", issuingBody: "Cairo Chamber" });
    console.log("after both sent:", items.map((i) => `${i.rule}:${i.state}:${i.doc ? st.docs[i.doc].number : "none"}`));
    expect(arab.doc && st.docs[arab.doc].number).toBe("DCCI-ARAB-26-0041");
  });
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW);
    setRates({ USD: 0.307 }, { date: "2026-12-03", source: "Central Bank of Kuwait" });
    Object.assign(st.orgs.jebel, { activity: "maker", freeZone: undefined }); });
  it("(2) keeps the GCC line duty-free and owes only the Arab line's duty (items' keys made apart by hand, to pass defect 1)", () => {
    const { s: s0, send: send0 } = opened();
    s0.checklist.find((i) => i.rule === "O-COO-ARAB")!.key = "COO-ARAB";
    send0("COO", GCC); send0("COO-ARAB", ARAB_BAD);
    const s = s0;
    const claims = originClaims(st, s).map((c) => `${c.group}:${c.state}:stake ${c.stake}`);
    const est = sheetDuty(st, s);
    console.log({ claims, unmet: gccClaimUnmet(st, s), lines: est.each.map((x) => ({ gcc: x.gcc, arab: x.arab, free: x.free, rate: x.rate, kwd: x.kwd })), total: est.kwd, said: dutySaid(st, s, words as never) });
    expect(est.each[0]).toMatchObject({ gcc: true, free: true, rate: 0, kwd: 0 });
  });
  it.skip("(old) single run", () => {
    const id = COMMANDS.createShipment(st, imp, { country: "AE", from: "AE", exporter: "jebel", currency: "USD", incoterm: "CFR", codes: [TILES, FANS], value: 20000, share: true,
      broker: "mirqab", autoRelease: true, mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    const send = (type: string, rule: string | undefined, entered: Record<string, unknown>) => FORM.submitDocument(st, sup, id, s.checklist.find((i) => i.type === type && !i.doc && (!rule || i.rule === rule))!.key, { name: `${type}${rule ?? ""}.pdf`, size: 1000 }, "member", undefined, entered);
    send("PROFORMA", undefined, { number: "JAD-PI-26-0041", date: "2026-11-20" });
    send("INV", undefined, { number: "JAD-INV-26-0041", date: "2026-11-25", currency: "USD", incoterm: "CFR Shuwaikh", total: 20000, lines: [line(TILES, "AE", 10000), line(FANS, "EG", 10000)] });
    console.log("COO items:", s.checklist.filter((i) => i.type === "COO").map((i) => `${i.rule}:${i.state}`).join(", "));
    send("COO", "O-COO-GCC", { form: "gcc", issuedIn: "AE", number: "MOE-GCC-26-0041", date: "2026-11-26", producer: "jebel", issuingBody: "Ministry of Economy, UAE" });
    send("COO", "O-COO-ARAB", { form: "arab", issuedIn: "AE", number: "DCCI-ARAB-26-0041", date: "2026-11-26", producerName: "Cairo Fans Co.", issuingBody: "Dubai Chamber" });
    const claims = originClaims(st, s).map((c) => `${c.group}:${c.state}:stake ${c.stake}`);
    const est = sheetDuty(st, s);
    console.log({ claims, unmet: gccClaimUnmet(st, s), lines: est.each.map((x) => ({ gcc: x.gcc, arab: x.arab, free: x.free, rate: x.rate, kwd: x.kwd })), total: est.kwd, said: dutySaid(st, s, words as never) });
    expect(est.each[0]).toMatchObject({ gcc: true, free: true, rate: 0, kwd: 0 });
  });
});
