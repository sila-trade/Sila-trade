import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty } from "@core/filing";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { filingPdf } from "../src/pdf/filing";
import { pdfText } from "../src/reader/text";

// (audit DT-10, its proof test moved here) the filing package prints the items' dinar figures (box 28 CIF, box 31 duty, their totals, the anti-dumping
// lines) with up to three decimals and drops trailing zeros (server/src/pdf/filing.ts num: maximumFractionDigits 3):
// KWD 153.500 prints "153.5", 3,070.000 prints "3,070". The sheet on screen prints them to the fils (fmtFilsNum).
// Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: (n + 9700).toString(16).padStart(64, "0") });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-10 dinars in the filing package", () => {
  it("are printed to the fils, three decimals", async () => {
    const hs = "841451100001";
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 10000,
      lines: [{ hs, desc: { en: "Fans", ar: "مراوح" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 }] } as Entered);
    const s = file(id);
    expect(sheetDuty(st, s).each[0]).toMatchObject({ cifKwd: 3070, dutyKwd: 153.5 });
    const t = (await pdfText(Buffer.from((await filingPdf(st, s, st.orgs.mirqab, async () => null, "https://sila.example")).bytes)))!.text;
    const start = t.indexOf("\nItems\n"), items = t.slice(start, t.indexOf("\n", t.indexOf("Total", start) + 6));
    expect(items).toMatch(/153\.500/);
    expect(items).toMatch(/3,070\.000/);
  });
});
