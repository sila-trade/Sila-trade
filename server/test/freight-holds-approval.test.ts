import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { sheetRows } from "@core/filing";
import { approveBlockers, refusals } from "@core/procedure";
import { customsValue } from "@core/value";
import { setRates } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A missing freight invoice holds the approval where the value adds the freight (the owner, 7 December; audit DT-02, its proof test moved here). The audit found: under a rule where the buyer contracts the carriage (EXW, FCA, FAS, FOB) the price leaves out the freight, which
// the customs value must add (GCC CCL Rules of Implementation, Art. 1(I)(5)). Sila asks the forwarder for the freight
// invoice "before the declaration", yet its absence only flags the licensed broker's approval (procedure.ts
// approveBlockers: FREIGHT is not in SHEET_TYPES, so it is treated as "a certificate or permit"): the declaration is
// approved, and filed, with box 28 "without the freight". Seed SF-26-0409, air, FCA Hamburg. Fails on 7f1b7a95.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("DT-02 the freight invoice the customs value needs", () => {
  it("holds the licensed broker's approval while it is owed", () => {
    resetEnv(); setEnv({ fabricate: true, sandbox: true, now: () => Date.parse("2026-12-01T09:00:00Z") });
    const st = seed("2026-10-01T09:00:00Z");
    setRates({ USD: 0.307, EUR: 0.33 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
    const s = st.shipments.find((x) => x.id === "SF-26-0409")!;
    const licensed = { org: s.broker!, person: "p-khalid" };
    COMMANDS.prepareDeclaration(st, licensed, s.id);
    expect(s.declaration.state).toBe("draft");
    // the value leaves the freight out: owed, and the sheet's box 28 says "without the freight"
    expect(customsValue(st, s).freight.state).toBe("owed");
    const box28 = sheetRows(st, s, st.orgs[s.broker!], { L: (x) => x.en, tx: (e) => e, lang: "en" }).find((r) => r.box?.includes("28"))!;
    expect(box28.v).toMatch(/without the freight/);
    const fr = s.checklist.find((i) => i.type === "FREIGHT")!;
    const onFreight = approveBlockers(st, s, licensed).filter((b) => b.on === fr.key);
    expect(onFreight.length).toBeGreaterThan(0);
    // today: flagged only (the broker may approve with the freight missing from the customs value)
    expect(refusals(onFreight).length, "the missing freight invoice holds the approval").toBeGreaterThan(0);
  });
});
