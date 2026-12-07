import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty } from "@core/filing";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { filingPdf } from "../src/pdf/filing";
import { pdfText } from "../src/reader/text";

// Invoices in two currencies: each item's value with its own currency, and the total by currency (audit DT-01, its proof test moved here). The audit found: a file whose invoices are in two currencies (a USD invoice and a second supplier's EUR invoice). The filing
// package's items (and the declaration sheet's, broker/declaration/page.tsx, same code) label every item's value with the
// first invoice's currency and print the items' value total as 0. Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const itemOf = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const fans = { hs: "841451100001", desc: { en: "Table fans", ar: "مراوح طاولة" }, unit: "PCE", origin: "CN" };
const inv = (n: string, currency: string, qty: number, unitPrice: number) => ({ number: n, currency, incoterm: "CIF Shuwaikh", total: qty * unitPrice, grossKg: qty * 2, packages: qty / 10,
  lines: [{ ...fans, qty, unitPrice, value: qty * unitPrice, netKg: qty * 1.8, grossKg: qty * 2, packages: qty / 10 }] });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); setRates({ USD: 0.307, EUR: 0.33 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-01 the filing package's items, invoices in two currencies", () => {
  it("states each item's value in its own invoice's currency, and no value total across currencies", async () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, broker, id);
    FORM.submitDocument(st, seller, id, itemOf(id, "INV").key, pdf(`INV-${id}`), "link", undefined, inv(`NB-INV-${id}`, "USD", 1000, 10) as never);
    COMMANDS.addInvoice(st, imp, id, { name: "Euro Fans GmbH", email: "sales@eurofans.example", country: "CN" });
    const o = file(id).suppliers![0], it2 = file(id).checklist.find((i) => i.type === "INV" && i.part === 2)!;
    FORM.submitDocument(st, { org: o, person: Object.values(st.people).find((p) => p.org === o)!.id }, id, it2.key, pdf(`EU-${id}`), "link", undefined, inv("EU-INV-2", "EUR", 500, 10) as never);
    const s = file(id);
    // the CIF of each item is right (each at its own rate): USD 10,000 x 0.307, EUR 5,000 x 0.33
    expect(sheetDuty(st, s).each.map((e) => e.cifKwd)).toEqual([3070, 1650]);
    const t = (await pdfText(Buffer.from((await filingPdf(st, s, st.orgs.mirqab, async () => null, "https://sila.example")).bytes)))!.text;
    const items = t.slice(t.indexOf("\nItems\n"), t.indexOf("Total", t.indexOf("\nItems\n")) + 200);
    // today: one header "Value (USD)" over both items, the EUR item's 5,000 under it, and the total "0"
    expect(items, "the EUR item's value is said in euros").toMatch(/EUR\s?5,000|5,000\s?EUR/);
    expect(items, "no column header names one currency for items in two").not.toMatch(/\(USD\)/);
  });
});
