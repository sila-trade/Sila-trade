import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { producerOf } from "@core/filing";
import { goodsLines } from "@core/engine";
import { seed } from "@core/seed";
import { setRates } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { filingPdf } from "../src/pdf/filing";
import { pdfText } from "../src/reader/text";

// (audit DT-09, its proof test moved here) each item's producer, which the customs system asks (Customs Instruction 143/2017; first audit LKW-017), is on
// the declaration sheet and in the WCO data, but not among the filing package's items, which the owner set to be the
// sheet's (CR7-003). A maker's own fans: the sheet names Ningbo Everbright as producer; the package's items don't.
// Fails on 7f1b7a95.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: (n + 9500).toString(16).padStart(64, "0") });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); });

describe("DT-09 the producer of each item in the filing package", () => {
  it("is printed with the item, as on the sheet", async () => {
    const hs = "841451100001";
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 10000,
      lines: [{ hs, desc: { en: "Fans", ar: "مراوح" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 }] } as Entered);
    const s = file(id);
    const maker = producerOf(st, s)(goodsLines(st, s)[0], 0);
    expect(maker).toBe(st.orgs.ningbo.name.en);
    const t = (await pdfText(Buffer.from((await filingPdf(st, s, st.orgs.mirqab, async () => null, "https://sila.example")).bytes)))!.text;
    const start = t.indexOf("\nItems\n"), items = t.slice(start, t.indexOf("Total", start));
    expect(items, "the items carry the producer").toContain(maker!);
  });
  it("a trader's goods with no certificate naming the maker: the maker its invoice names (run C5, 14 December)", () => {
    const hs = "330410000000";
    const id = COMMANDS.createShipment(st, imp, { mode: "air", country: "FR", post: "airport", exporter: "jebel", currency: "USD", incoterm: "FCA Jebel Ali Free Zone",
      codes: [hs], share: true, broker: "mirqab", payment: "open", etd: "2026-10-10", eta: "2026-10-10" } as NewShipment) as string;
    FORM.submitDocument(st, { org: "jebel", person: "p-rashid" }, id, item(id, "INV")!.key, pdf(), "link", undefined, { number: `INV-${n}`, currency: "USD", incoterm: "FCA Jebel Ali Free Zone", total: 12000,
      producerName: "Maison Lys Cosmétiques SAS, Grasse, France",
      lines: [{ hs, desc: { en: "Lipstick", ar: "أحمر شفاه" }, qty: 6000, unit: "PCE", unitPrice: 2, value: 12000, origin: "FR", packages: 60, grossKg: 420, netKg: 360, batch: "ML-2611-12", produced: "2026-09-02", expires: "2029-09-01" }], agentName: "Gulf Horizon Trading" } as Entered);
    const s = file(id);
    expect(producerOf(st, s)(goodsLines(st, s)[0], 0)).toBe("Maison Lys Cosmétiques SAS, Grasse, France");
  });
});
