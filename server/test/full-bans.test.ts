import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { flaggedError, plainError, runChecks } from "@core/engine";
import { seed } from "@core/seed";
import type { Check, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A full ban blocks; everything else flags (the owner, 5 December, round 2 question 8: "a full ban is a full ban"). Work
// plan 1.9: confirm that every line Kuwait's tariff prohibits outright (spirits, pork among them) can't be imported
// through Sila, and that a prohibition with conditions (a species, an age, who imports) only flags.

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const lines = (JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string, string, unknown, unknown, number[], number[]][] }).lines;
const banned = lines.filter((l) => l[6].length).map((l) => l[0]);
const open = (code: string) => {
  try { COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: [code], value: 10000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment); return "opened"; }
  catch (e) { return (e as { code?: string }).code ?? "error"; }
};

describe("full bans block, the rest flags", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("prohibits spirits and pork outright in the tariff", () => {
    for (const code of ["220830000000", "220860000000", "020312000000", "021011000000"]) expect(banned).toContain(code);
    expect(banned.length).toBeGreaterThan(100);
  });

  it("opens no file for any line the tariff prohibits outright", () => {
    const opened = banned.filter((code) => open(code) !== "prohibited");
    expect(opened).toEqual([]);
    // (and one it doesn't prohibit opens)
    expect(open("520821000000")).toBe("opened");
  });

  it("refuses a prohibited line given to an open file's goods afterwards (the owner, 5 December: never selectable)", () => {
    const id = COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["520821000000"], value: 10000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment) as string;
    let said = "accepted";
    try { COMMANDS.correctDetails(st, imp, id, { codes: ["220830000000"] } as never); } catch (e) { said = (e as { code?: string }).code ?? "refused"; }
    expect(said).toBe("prohibited");
    expect(st.shipments.find((s) => s.id === id)!.lines.map((l) => l.hs)).toEqual(["520821000000"]);
  });

  it("holds the declaration on an invoice listing a line the tariff prohibits: a plain error", () => {
    const id = COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR", codes: ["520821000000"], value: 10000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as unknown as NewShipment) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, true);
    const row = s.checklist.find((i) => i.type === "INV")!;
    const line = { desc: { en: "Whisky", ar: "ويسكي" }, hs: "220830000000", qty: 100, unit: "l", unitPrice: 10, value: 1000, netKg: 100, grossKg: 120, packages: 10, origin: "CN" };
    let said = "accepted";
    try {
      COMMANDS.submitDocument(st, { org: "ningbo", person: "p-chen" }, id, row.key, { name: "inv.pdf", size: 1000, sha256: "a".repeat(64) }, "member", undefined,
        { number: "INV-X", date: "2026-11-10", currency: "USD", incoterm: "CFR", total: 1000, lines: [line], payBank: "Bank of Ningbo", payBic: "BKNBCN2NXXX", payAccount: "6222 0212 3456 7890" } as never);
    } catch (e) { said = (e as { code?: string }).code ?? "refused"; }
    // refused outright, or taken and held: never through
    if (said === "accepted") {
      const hs = runChecks(st, s).find((c) => c.key === "hs")!;
      expect(hs.state).toBe("fail");
      expect(plainError(hs)).toBe(true);
    } else expect(said).toBe("prohibited");
  });

  it("lets only a full ban hold the declaration: every other error flags (the owner, 5 December)", () => {
    // a full ban holds the licensed broker's approval (engine.ts plainError)
    for (const key of ["hs", "measures", "origin"]) expect([key, plainError({ key, state: "fail", docs: [], ban: true } as unknown as Check)]).toEqual([key, true]);
    // the errors that held it until 5 December flag now, still said and recorded
    for (const key of ["math", "consignee", "licence", "duplicate", "hs", "validity", "certificate-goods", "analysis-batches"]) {
      const c = { key, state: "fail", docs: ["x"] } as unknown as Check;
      expect([key, plainError(c), flaggedError(c)]).toEqual([key, false, true]);
    }
    // and the findings this work plan made flags stay flags
    for (const key of ["declared", "weights", "certificate-cover", "vehicle-age", "conditions", "proforma"])
      expect([key, plainError({ key, state: "fail", docs: ["x"] } as unknown as Check)]).toEqual([key, false]);
  });
});

// The boycott law reaches goods shipped from Israel and suppliers registered there, not only goods made there (Law
// 21/1964, Arts. 1 and 2; the owner, 7 December: a full ban; audit LW-01, its proof test moved here).
describe("the boycott law: made in, shipped from, or bought from Israel", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
  const opening = (x: Record<string, unknown>) => {
    try { return COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["520821000000"], payment: "open", billKind: "swb", share: false, ...x } as never) as string; }
    catch (e) { return `refused:${(e as { code?: string }).code}`; }
  };
  const refused = (f: () => unknown) => { try { f(); return "done"; } catch (e) { return (e as { code?: string }).code; } };

  it("refuses goods made in Israel", () => expect(opening({ country: "IL" })).toBe("refused:prohibited"));
  it("refuses goods of another origin loaded at Haifa", () => expect(opening({ country: "CN", from: "IL", locode: "ILHFA" })).toBe("refused:prohibited"));
  it("refuses goods bought from a supplier registered in Israel", () => {
    const il = COMMANDS.inviteOrg(st, imp, "Haifa Trading", "IL", "sales@example.com");
    expect(opening({ country: "CN", exporter: il })).toBe("refused:prohibited");
  });
  it("opens the same goods from China, shipped from China, bought from a Chinese supplier", () => expect(opening({})).toMatch(/^SF-/));
  it("refuses a correction to Israeli origin, or to a supplier there, and leaves the file as it was", () => {
    const id = opening({});
    expect(refused(() => COMMANDS.correctDetails(st, imp, id, { origin: "IL" } as never))).toBe("prohibited");
    const il = COMMANDS.inviteOrg(st, imp, "Haifa Trading", "IL", "sales@example.com");
    expect(refused(() => COMMANDS.correctDetails(st, imp, id, { exporter: il } as never))).toBe("prohibited");
    const s = st.shipments.find((x) => x.id === id)!;
    expect([s.origin.country, s.exporter]).toEqual(["CN", "ningbo"]);
  });
  it("holds the file with a ban when a document states an Israeli origin, which holds the broker's approval", () => {
    const id = opening({});
    const s = st.shipments.find((x) => x.id === id)!;
    s.lines = s.lines.map((l) => ({ ...l, origin: "IL" }));
    const c = runChecks(st, s).find((x) => x.key === "origin")!;
    expect([c.state, c.ban]).toEqual(["fail", true]);
  });
});

// The UN's ban on procuring goods from North Korea, whether or not they originated there (Res. 1718, 2270, 2321, 2371,
// 2375, 2397; binding on Kuwait by the UN Charter, Art. 25; the owner, 7 December: a full ban; audit LW-02, its proof
// test moved here).
describe("the UN's goods bans on North Korea", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
  const opening = (code: string, x: Record<string, unknown> = {}) => {
    try { return COMMANDS.createShipment(st, imp, { mode: "sea", country: "KP", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false, ...x } as never) as string; }
    catch (e) { return `refused:${(e as { code?: string }).code}`; }
  };
  for (const [what, code] of [["cotton T-shirts (Res. 2375, para. 16)", "610910000001"], ["shrimps (Res. 2371, para. 9)", "030617000000"],
    ["iron ore (Res. 2371, para. 8)", "260111000001"], ["engines (Res. 2397, para. 6)", "840734100000"]] as const)
    it(`refuses ${what} made in North Korea`, () => expect(opening(code)).toBe("refused:prohibited"));
  it("refuses them shipped from North Korea whatever their origin, and bought from a supplier there", () => {
    expect(opening("030617000000", { country: "CN", from: "KP" })).toBe("refused:prohibited");
    const kp = COMMANDS.inviteOrg(st, imp, "Pyongyang Trading", "KP", "sales@example.com");
    expect(opening("030617000000", { country: "CN", exporter: kp })).toBe("refused:prohibited");
  });
  it("opens the same T-shirts made in China, and North Korean goods the UN doesn't name", () => {
    expect(opening("610910000001", { country: "CN" })).toMatch(/^SF-/);
    // (pharmaceuticals, HS 30: not among the goods banned)
    expect(opening("300490910001")).toMatch(/^SF-/);
  });
  // (the arms ban's items, Res. 1718 (2006), para. 8(a)(i): "battle tanks, armoured combat vehicles ... or related
  // materiel including spare parts"; audit RL-03, its proof test moved here)
  for (const [what, code] of [["tanks", "871000000001"], ["armoured fighting vehicles", "871000000002"], ["their parts", "871000000003"], ["pistols", "930200000001"]] as const)
    it(`refuses ${what} made in North Korea (Res. 1718, para. 8)`, () => expect(opening(code)).toBe("refused:prohibited"));
});

// The UN's ban on procuring arms and related materiel from Iran, whether or not they originated there (Res. 1747 (2007),
// para. 5, back in force since 27 September 2025 under Res. 2231 (2015), paras. 11-12; binding on Kuwait by the UN
// Charter, Art. 25; audit RL-02, its proof test moved here). The UN bars arms from Iran, not trade with it: Iran's other
// goods open.
describe("the UN's arms ban on Iran", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
  const opening = (code: string, x: Record<string, unknown> = {}) => {
    try { return COMMANDS.createShipment(st, imp, { mode: "sea", country: "IR", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false, ...x } as never) as string; }
    catch (e) { return `refused:${(e as { code?: string }).code}`; }
  };
  for (const [what, code] of [["pistols", "930200000001"], ["sporting rifles", "930330000000"], ["tanks", "871000000001"], ["armoured vehicles' parts", "871000000003"]] as const)
    it(`refuses ${what} made in Iran`, () => expect(opening(code)).toBe("refused:prohibited"));
  it("refuses them shipped from Iran whatever their origin, and bought from a supplier there", () => {
    expect(opening("930330000000", { country: "TR", from: "IR" })).toBe("refused:prohibited");
    const ir = COMMANDS.inviteOrg(st, imp, "Tehran Trading", "IR", "sales@example.com");
    expect(opening("930330000000", { country: "TR", exporter: ir })).toBe("refused:prohibited");
  });
  it("opens Iran's other goods, and the same rifles from Turkey", () => {
    expect(opening("080410290000")).toMatch(/^SF-/);
    expect(opening("930330000000", { country: "TR" })).toMatch(/^SF-/);
  });
});
