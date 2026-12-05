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
