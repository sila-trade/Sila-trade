import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty, sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import { customsValue } from "@core/value";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit DT-07, its proof test moved here) the declaration sheet states box 28 twice, from two sums: the value row (value.ts customsValue: the invoice's
// total converted, then rounded) and the items' total (filing.ts sheetDutyNow: each item converted and rounded, then
// added). Three lines, USD 1,235.567 + 89.99 + 0.333 = USD 1,325.890 CIF at 0.30675: KWD 406.717 on the value row,
// 406.716 under the items. Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: (n + 8000).toString(16).padStart(64, "0") });
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); setRates({ USD: 0.30675 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-07 box 28 once", () => {
  it("the value row's CIF and the items' CIF total are the same figure", () => {
    const hs = "841451100001";
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    const values = [1235.567, 89.99, 0.333];
    FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 1325.89,
      lines: values.map((v) => ({ hs, desc: { en: "Fans", ar: "مراوح" }, qty: 1, unit: "PCE", unitPrice: v, value: v, origin: "CN", packages: 1, grossKg: 10, netKg: 9 })) } as Entered);
    const s = file(id);
    const row = sheetRows(st, s, st.orgs.mirqab, en).find((r) => r.box?.includes("28"))!;
    expect(customsValue(st, s).kwd).toBe(406.717);
    expect(row.v).toMatch(/406\.717/);
    expect(sheetDuty(st, s).cifKwd, "the items' box 28 total").toBe(customsValue(st, s).kwd);
  });
});
