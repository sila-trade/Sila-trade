import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty } from "@core/filing";
import { seed } from "@core/seed";
import { dutyEstimate, setRates } from "@core/tariff";
import type { Line, State } from "@core/types";
import { roundTo } from "../../web/src/lib/format";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit DT-06, its proof test moved here) the duty boxes are not each rounded half up to the fils from the item's customs value. (1) tariff.ts dutyLine,
// dutyEstimate, filing.ts sheetDutyNow and value.ts round with a bare Math.round(x * 1000) / 1000, which a binary
// fraction pushes below the half: KWD 1.130 at 5% is 0.0565, half up 0.057, Sila 0.056 (about 1 value in 260 at 5%);
// format.ts roundTo, which the code keeps for money (audit CR7-005, DEF-002), reads it right. (2) Box 31, the customs
// duty, is the line's total duty less its anti-dumping duty, each rounded first: KWD 3,070.014 at 5% is 153.5007, so
// 153.501; Sila's box 31 is 2,486.711 - 2,333.211 = 153.500. Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: (n + 7000).toString(16).padStart(64, "0") });
const line = (value: number, hs: string) => ({ desc: { en: "x", ar: "x" }, hs, qty: 1, unit: "PCE", unitPrice: value, value, netKg: 1, grossKg: 1, packages: 1, origin: "CN", currency: "KWD" }) as unknown as Line;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-06 each duty box rounded half up to the fils, from the item's CIF value", () => {
  it("a half fils rounds up (KWD 1.130 at 5%)", () => {
    expect(roundTo("KWD", 1.13 * 0.05)).toBe(0.057);
    expect(dutyEstimate([line(1.13, "841451100001")], { currency: "KWD" }).kwd).toBe(0.057);
  });

  it("box 31 is the item's CIF at the tariff's rate, not the total less the anti-dumping duty", () => {
    const hs = "690722000000"; // 5%, and the GCC anti-dumping duty of 76% on Chinese ceramic tiles (Customs Instruction 22/2025)
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "KWD", incoterm: "CIF Shuwaikh",
      codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "KWD", incoterm: "CIF Shuwaikh", total: 3070.014,
      lines: [{ hs, desc: { en: "Tiles", ar: "بلاط" }, qty: 1, unit: "PCE", unitPrice: 3070.014, value: 3070.014, origin: "CN", packages: 10, grossKg: 2000, netKg: 1800 }] } as Entered);
    const e = sheetDuty(st, file(id)).each[0];
    expect(e.cifKwd).toBe(3070.014);
    expect(e.antiDumping?.rate).toBe(76);
    expect(e.antiDumpingKwd).toBe(roundTo("KWD", 3070.014 * 0.76));
    expect(e.dutyKwd, "box 31: 5% of box 28").toBe(roundTo("KWD", 3070.014 * 0.05));
  });
});
