import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import { customsValue } from "@core/value";
import { wcoDataset } from "@core/wco";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit DT-08, its proof test moved here) the declaration sheet's "Terms of delivery" and the customs value read the invoice's Incoterms rule (the file's
// only where the invoice states none); the WCO declaration data's TradeTerms reads the file's (wco.ts:101). A file opened
// CIF Shuwaikh whose supplier invoices CFR Shuwaikh: the sheet says CFR and values the goods on it, the WCO data says
// CIF. Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: (n + 9000).toString(16).padStart(64, "0") });
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-08 the WCO data's trade terms", () => {
  it("are the terms the sheet declares and values on: the invoice's", () => {
    const hs = "841451100001";
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "USD", incoterm: "CFR Shuwaikh", total: 10000,
      lines: [{ hs, desc: { en: "Fans", ar: "مراوح" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 }] } as Entered);
    const s = file(id);
    expect(sheetRows(st, s, st.orgs.mirqab, en).find((r) => r.k === "Terms of delivery")!.v).toBe("CFR Shuwaikh");
    expect(customsValue(st, s).rule).toBe("CFR");
    expect(wcoDataset(st, s).Declaration.GoodsShipment.TradeTerms).toEqual({ ConditionCode: "CFR", LocationName: "Shuwaikh" });
  });
});
