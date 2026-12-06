import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { shippedInvoice } from "@core/engine";
import { customsValue } from "@core/value";
import { wcoDataset } from "@core/wco";
import { producerOf } from "@core/filing";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An invoice shipped in parts beside another supplier's invoice in another currency (audit DEF-001): each invoice's part
// keeps its own currency, converted at its own rate, as two whole invoices are (engine.ts together). Fans: USD 10,000 of
// which 400 of 1,000 ship (USD 4,000), and a second supplier's EUR 5,000.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const itemOf = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const fans = { hs: "841451100001", desc: { en: "Table fans", ar: "مراوح طاولة" }, unit: "PCE", origin: "CN" };
const inv = (n: string, currency: string, qty: number, unitPrice: number, partial = false) => ({ number: n, currency, incoterm: "CIF Shuwaikh", total: qty * unitPrice, grossKg: qty * 2, packages: qty / 10, partial,
  lines: [{ ...fans, qty, unitPrice, value: qty * unitPrice, netKg: qty * 1.8, grossKg: qty * 2, packages: qty / 10 }] });

describe("invoices in parts and in two currencies", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); setRates({ USD: 0.307, EUR: 0.33 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

  it("each part converted at its own currency's rate, no total across currencies", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, broker, id);
    FORM.submitDocument(st, seller, id, itemOf(id, "INV").key, pdf(`INV-${id}`), "link", undefined, inv(`NB-INV-${id}`, "USD", 1000, 10, true) as never);
    FORM.submitDocument(st, seller, id, itemOf(id, "PL").key, pdf(`PL-${id}`), "link", undefined, { number: `NB-PL-${id}`, packages: 40, grossKg: 800, lines: [{ ...fans, qty: 400, unitPrice: 0, value: 0, netKg: 720, grossKg: 800, packages: 40 }] } as never);
    COMMANDS.addInvoice(st, imp, id, { name: "Euro Fans GmbH", email: "sales@eurofans.example", country: "CN" });
    const o = file(id).suppliers![0], it2 = file(id).checklist.find((i) => i.type === "INV" && i.part === 2)!;
    FORM.submitDocument(st, { org: o, person: Object.values(st.people).find((p) => p.org === o)!.id }, id, it2.key, pdf(`EU-${id}`), "link", undefined, inv("EU-INV-2", "EUR", 500, 10) as never);
    const si = shippedInvoice(st, file(id))!;
    expect(si.total).toBeUndefined();
    expect(si.lines!.map((l) => [l.value, l.currency])).toEqual([[4000, "USD"], [5000, "EUR"]]);
    expect(customsValue(st, file(id)).invoice?.kwd).toBeCloseTo(4000 * 0.307 + 5000 * 0.33, 1);
    // the WCO data the same: each item in its own currency, both rates, no one amount across them (audit CR6-003)
    const d = wcoDataset(st, file(id)).Declaration;
    expect(d.InvoiceAmount).toBeUndefined();
    expect(d.CurrencyExchange.map((x) => x.CurrencyTypeCode).sort()).toEqual(["EUR", "USD"]);
    expect(d.GoodsShipment.GovernmentAgencyGoodsItem.map((g) => g.StatisticalValueAmount)).toEqual([{ value: 4000, currencyID: "USD" }, { value: 5000, currencyID: "EUR" }]);
  });

  it("each item's producer, as the customs system asks it (Customs Instruction 143/2017; audit LKW-017)", () => {
    // a maker's own goods: the maker; a trader's without a certificate naming the maker: not stated, for the broker to ask
    const lamps = file("SF-26-0412"), fridges = file("SF-26-0377");
    expect(producerOf(st, lamps)(lamps.lines[0], 0)).toBe(st.orgs.ningbo.name.en);
    expect(wcoDataset(st, lamps).Declaration.GoodsShipment.GovernmentAgencyGoodsItem[0].Manufacturer).toEqual({ Name: st.orgs.ningbo.name.en });
    expect(producerOf(st, fridges)(fridges.lines[0], 0)).toBeUndefined();
  });

  it("the certificates and permits the declaration rests on go with its goods items, as on the sheet (audit RUN-008)", () => {
    const items = wcoDataset(st, file("SF-26-0377")).Declaration.GoodsShipment.GovernmentAgencyGoodsItem;
    const names = items.flatMap((g) => g.AdditionalDocument.map((x) => ("Name" in x ? x.Name : "") ?? "")).filter(Boolean);
    expect(names.length).toBeGreaterThan(0);
    expect(names.some((n) => /inspection report|G-mark|approval/i.test(n))).toBe(true);
  });
});
