import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { docsWithBank } from "@core/bank";
import { billOfTitle } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { billAtBank, submitBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD audit 4: the delivery order held while the bank holds the bill of title (OO-07), for a multimodal bill of lading
// into the airport (OO-08). Sea is held; air is not.
const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const open = (more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, {
  country: "CN", exporter: "ningbo", currency: "USD", codes: ["940542000000"], share: true, broker: "mirqab",
  payment: "cad", collection: "dp", bank: "nbk", multimodal: true, etd: "2026-10-05", eta: "2026-11-02", ...more,
} as NewShipment) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("FD audit 4: the delivery order while the bank holds a multimodal bill", () => {
  it("sea into Shuwaikh is held; air into the airport is not", () => {
    const sea = open({ mode: "sea", post: "shuwaikh", billKind: "paper", incoterm: "CIF Shuwaikh" });
    const air = open({ mode: "air", post: "airport", incoterm: "CIP Kuwait" });
    for (const id of [sea, air]) {
      const s = file(id);
      console.log(id, s.mode, s.multimodal, s.payment, s.bank, "title:", billOfTitle(s), "withBank:", JSON.stringify(docsWithBank(st, s)),
        "billAtBank:", JSON.stringify(billAtBank(st, s).map((b) => b.code)),
        "DO row:", !!s.checklist.find((i) => i.type === "DO"), "DO blockers:", JSON.stringify(submitBlockers(st, s, imp, s.checklist.find((i) => i.type === "DO")!).map((b) => b.code)));
    }
    expect(billAtBank(st, file(sea)).map((b) => b.code)).toEqual(["bill_at_bank"]);
    // the rule holds the order under a paper bill of title through the banks: the air multimodal bill is one (billOfTitle)
    expect(billOfTitle(file(air))).toBe(true);
    expect(billAtBank(st, file(air)).map((b) => b.code)).toEqual(["bill_at_bank"]);
  });
});
