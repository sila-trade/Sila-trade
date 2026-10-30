import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered } from "@core/actions";
import { RULES } from "@core/catalog";
import { goodToAdd, itemFor, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { sheetRows } from "@core/filing";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Customs Instruction 43/2024 (18 August 2024): a certificate of origin goes with an import declaration only for a
// duty-free origin (a GCC state's, an Arab state's); the invoice states the goods' origin, certified by the exporter,
// and where it gives each line's packages and gross and net weight it stands for the packing list, but for food, an
// invoice shipped in parts and a credit that calls for one. What an agency, a credit or a party asks for still goes on
// the file; and the release that carries the change takes the files already running with it.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" }, broker = { org: "mirqab", person: "p-khalid" };
const sila = { org: "sila", person: "p-mariam" };
const words = { L: (x: { en: string }) => x.en, tx: (en: string) => en, lang: "en" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (o: { country?: string; codes?: string[] } = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: o.country ?? "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: o.codes ?? ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
  COMMANDS.appointBroker(st, imp, "mirqab", true, id);
  COMMANDS.acceptShipment(st, broker, id);
  return id;
};
const fans = (o: Record<string, unknown> = {}) => ({ hs: "841451100001", desc: { en: "Table fans", ar: "مراوح طاولة" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", ...o });
// each line's packages and its gross and net weight, as Instruction 43/2024 asks of the invoice
const weighed = { packages: 100, grossKg: 2000, netKg: 1800 };
let n = 0;
const invoice = (id: string, lines: Record<string, unknown>[], more: Record<string, unknown> = {}) =>
  COMMANDS.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(`INV-${id}-${n++}`), "link", undefined, { number: `INV-${id}-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 10000, lines, ...more } as Entered);
const supplierTold = (id: string) => st.notices.filter((x) => x.org === "ningbo" && x.title.en.endsWith(id));

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("the certificate of origin under Customs Instruction 43/2024", () => {
  it("is asked only for a duty-free origin: the GCC certificate, the Arab certificate; none for other goods", () => {
    expect(item(open(), "COO")).toBeUndefined();
    expect(item(open({ country: "AE" }), "COO")?.rule).toBe("O-COO-GCC");
    expect(item(open({ country: "EG" }), "COO")?.rule).toBe("O-COO-ARAB");
  });

  it("is asked where an agency asks it: PAAF's, attested by the embassy, for animals and their products", () => {
    const id = open({ country: "NO", codes: ["030614000000"] });
    expect(item(id, "COO")?.rule).toBe("G-COO-VET");
    expect(st.rules.find((r) => r.id === "G-COO-VET")?.note?.en).toMatch(/^Attested by the Kuwaiti embassy/);
  });

  it("is good to add on goods an anti-dumping measure covers from the countries it names, for a named producer's rate", () => {
    const tiles = (country: string) => goodToAdd(st, file(open({ country, codes: ["690721000000"] }))).map((r) => r.id);
    expect(tiles("CN")).toContain("O-COO");
    expect(tiles("IN")).toContain("O-COO");
    // Spanish tiles: no measure on them
    expect(tiles("ES")).not.toContain("O-COO");
    // the measure leaves glazed tiles of 6907.30 out
    expect(goodToAdd(st, file(open({ codes: ["690730000000"] }))).map((r) => r.id)).not.toContain("O-COO");
  });

  it("isn't needed for the origin check: the invoice states the origin, and the check reads it", () => {
    const id = open();
    invoice(id, [fans()]);
    expect(runChecks(st, file(id)).find((c) => c.key === "origin")).toMatchObject({ state: "pass", label: { en: "Origin agrees" }, detail: { en: "China on the file and the invoice" } });
    // a new version that doesn't state it
    invoice(id, [fans({ origin: "" })]);
    expect(runChecks(st, file(id)).find((c) => c.key === "origin")).toMatchObject({ state: "warn", detail: { en: "The invoice doesn't state the origin of table fans (Customs Instruction 43/2024)" } });
  });
});

describe("the packing list under Customs Instruction 43/2024", () => {
  it("is asked as the file opens, comes off once the invoice gives each line's packages and weights, and comes back with an invoice that doesn't", () => {
    const id = open();
    const pl = item(id, "PL")!;
    // (the deal first: its proforma, then the supplier is asked for its shipping documents)
    COMMANDS.submitDocument(st, seller, id, item(id, "PROFORMA")!.key, pdf(`PI-${id}`), "link", undefined, { number: `PI-${id}`, currency: "USD", total: 10000, lines: [fans()] } as Entered);
    expect(st.requests.filter((r) => r.shipment === id && r.to === "ningbo").flatMap((r) => r.keys)).toContain(pl.key);
    invoice(id, [fans(weighed)]);
    expect(item(id, "PL")).toBeUndefined();
    expect(file(id).events.some((e) => e.action.en === "No longer needed: Packing list; the invoice gives each line's packages and gross and net weight (Customs Instruction 43/2024)")).toBe(true);
    expect(st.requests.filter((r) => r.shipment === id).flatMap((r) => r.keys)).not.toContain(pl.key);
    // the filing sheet takes the packages and weights from the invoice
    expect(sheetRows(st, file(id), st.orgs.mirqab, words).find((r) => r.k === "Packages · gross · net")?.v).toBe("100 · 2,000 kg · 1,800 kg");
    // a corrected invoice without them: the packing list is owed again, and its supplier hears why
    const told = supplierTold(id).length;
    COMMANDS.returnItem(st, imp, id, item(id, "INV")!.key, { en: "Wrong consignee", ar: "المرسل إليه خطأ" });
    invoice(id, [fans()]);
    expect(item(id, "PL")).toMatchObject({ owner: "ningbo", state: "to_submit", rule: "B-PL" });
    expect(st.requests.filter((r) => r.shipment === id && r.to === "ningbo" && r.state === "open").flatMap((r) => r.keys)).toContain(item(id, "PL")!.key);
    const notice = supplierTold(id).slice(0, supplierTold(id).length - told).find((x) => x.title.en.startsWith("Also needed: Packing list"));
    expect(notice?.body.en).toBe("The invoice doesn't give each line's packages and gross and net weight");
    expect(file(id).events.some((e) => e.action.en === "Also needed: Packing list; the invoice doesn't give each line's packages and gross and net weight")).toBe(true);
  });

  it("stays for food, whose batch and expiry it gives, and for an invoice shipped in parts", () => {
    const fish = open({ country: "NO", codes: ["030311000000"] });
    invoice(fish, [{ hs: "030311000000", desc: { en: "Sockeye salmon, frozen", ar: "سلمون أحمر مجمد" }, qty: 2000, unit: "kg", unitPrice: 5, value: 10000, origin: "NO", ...weighed }]);
    expect(item(fish, "PL")?.state).toBe("to_submit");
    const part = open();
    invoice(part, [fans(weighed)], { partial: true });
    expect(item(part, "PL")?.state).toBe("to_submit");
  });

  it("a packing list in before the invoice stays on the file", () => {
    const id = open();
    COMMANDS.submitDocument(st, seller, id, item(id, "PL")!.key, pdf(`PL-${id}`), "link", undefined, { number: `PL-${id}`, lines: [fans({ qty: 0, unitPrice: 0, value: 0, ...weighed })] } as Entered);
    invoice(id, [fans(weighed)]);
    expect(item(id, "PL")?.doc).toBeTruthy();
  });
});

describe("the release that carries Customs Instruction 43/2024", () => {
  it("takes the running files with it: the certificate of origin and the packing list a detailed invoice stands for come off, once", () => {
    // a file opened under the rules before it: the certificate asked of every import from outside the GCC and the Arab
    // states, and the packing list of every one
    const was = st.rules.find((r) => r.id === "O-COO")!;
    Object.assign(was, { when: { origin: "other" }, optional: undefined });
    const id = open();
    expect(item(id, "COO")?.rule).toBe("O-COO");
    invoice(id, [fans(weighed)]);
    file(id).checklist.push(itemFor(RULES.find((r) => r.id === "B-PL")!, file(id)));
    const told = st.notices.length;
    COMMANDS.publishRules(st, sila);
    expect([item(id, "COO"), item(id, "PL")]).toEqual([undefined, undefined]);
    expect(file(id).events.some((e) => e.action.en === "No longer asked by the document rules: Certificate of origin")).toBe(true);
    expect(file(id).events.some((e) => e.action.en.startsWith("No longer needed: Packing list"))).toBe(true);
    const imported = st.notices.slice(0, st.notices.length - told).find((x) => x.org === "gulf" && x.title.en === `The document rules changed · ${id}`);
    expect(imported?.body.en).toBe("Certificate of origin, Packing list");
    // a new tariff version later asks nothing again
    const later = st.notices.length;
    COMMANDS.retariffFiles(st, sila);
    expect(item(id, "PL")).toBeUndefined();
    expect(st.notices.slice(0, st.notices.length - later).filter((x) => x.org === "ningbo")).toEqual([]);
  });
});
