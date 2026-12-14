import { beforeEach, describe, expect, it } from "vitest";
import { againstTerms } from "@core/bank";
import { docFields, releasesUnder, stillNeeded } from "@core/doc-fields";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// What an uploaded bill of lading states of itself (audit DCT-03): shipped on board or received for shipment, a received
// bill's on-board notation (the date of shipment, UCP 600 Art. 20(a)(ii)), made out to order or straight (ISBP 821 E5,
// E6) and its freight. The credit's checks read them as the bill states them, and assume none of them.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0415"; // under a letter of credit
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (type: string) => file().checklist.find((i) => i.type === type)!;
const credit = () => st.docs[itemOf("LC").doc!];
const bill = () => st.docs[itemOf("BL").doc!];
const row = (label: string) => againstTerms(st, file()).find((r) => r.label.en === label);

beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("the bill's form", () => {
  it("asks whether it was shipped or received, its on-board notation, to order or straight, and its freight", () => {
    const keys = docFields("BL").map((r) => r.key);
    expect(keys).toEqual(expect.arrayContaining(["boarding", "onBoard", "madeOut", "freight"]));
    // a sea waybill is never to order; an air waybill states its freight
    expect(docFields("SWB").map((r) => r.key)).not.toContain("madeOut");
    expect(docFields("AWB").map((r) => r.key)).toContain("freight");
  });

  it("names a charter party bill's issuer as UCP 600 Art. 22 does, and reads to order or straight from the bill (run C7)", () => {
    const issuer = docFields("BL").find((r) => r.key === "issuingBody")!;
    expect(issuer.label({ type: "BL", value: {}, bulk: true }).en).toBe("Issued by (the master, owner or charterer)");
    expect(issuer.label({ type: "BL", value: {} }).en).toBe("Issued by (the carrier or forwarder)");
    expect(docFields("BL").find((r) => r.key === "madeOut")?.read).toBe("madeOut");
    // (the delivery order releases the goods under the file's own bill, by its name: run C7)
    const bulk = { ...file(), bulk: true, mode: "sea", billKind: "paper", checklist: [{ ...itemOf("BL") }] } as never;
    expect(releasesUnder({ s: bulk, type: "DO" }).en).toMatch(/charter party bill of lading/i);
  });

  it("a received bill needs its on-board notation's date; under a credit or a collection, to order or straight", () => {
    const base = { number: "QB-BL-1", date: "2026-10-20", consignee: "qibla" };
    const needs = (value: object, payment?: "lc" | "cad" | "open") => stillNeeded({ type: "BL", value, payment }).map((x) => x.key);
    expect(needs({ ...base, boarding: "received" }, "open")).toContain("onBoard");
    expect(needs({ ...base, boarding: "shipped" }, "open")).not.toContain("onBoard");
    expect(needs({ ...base, boarding: "received", onBoard: "2026-10-23" }, "open")).not.toContain("onBoard");
    expect(needs(base, "lc")).toContain("madeOut");
    expect(needs(base, "cad")).toContain("madeOut");
    expect(needs(base, "open")).not.toContain("madeOut");
    expect(stillNeeded({ type: "BL", value: { ...base, boarding: "received" } })[0].say.en).toBe("A bill received for shipment is shipped on the day of its on-board notation: enter that date.");
  });
});

describe("the credit's checks read what the bill states", () => {
  it("a received bill dated before the latest shipment date, put on board after it: not shipped in time", () => {
    credit().latestShipment = "2026-10-21";
    Object.assign(bill(), { date: "2026-10-20", boarding: "received", onBoard: "2026-10-23" });
    expect(row("Shipped in time")?.ok).toBe(false);
    expect(row("Shipped in time")?.detail.en).toContain("23 Oct 2026");
  });

  it("a straight bill to the bank, where the credit asks for one to the order of the issuing bank: warned", () => {
    credit().consigneeAsked = "order_issuing_bank";
    Object.assign(bill(), { consignee: file().bank, madeOut: "straight" });
    expect(file().bl?.doc).not.toBe(bill().id);
    expect(row("Consignee the credit asks for")?.ok).toBe(false);
    bill().madeOut = "to_order";
    expect(row("Consignee the credit asks for")?.ok).toBe(true);
    // not stated: not assumed either way
    bill().madeOut = undefined;
    expect(row("Consignee the credit asks for")).toMatchObject({ ok: null });
    expect(row("Consignee the credit asks for")?.detail.en).toContain("doesn't say whether it is made out to order");
  });

  it("an uploaded bill marked freight collect, where the seller pays the carriage: warned", () => {
    file().incoterm = "CFR Shuwaikh";
    expect(row("Freight on the bill")).toBeUndefined();
    bill().freight = "collect";
    expect(row("Freight on the bill")).toMatchObject({ ok: false, detail: { en: "The bill says freight collect; under CFR the seller pays the carriage, so it is freight prepaid" } });
    bill().freight = "prepaid";
    expect(row("Freight on the bill")?.ok).toBe(true);
  });
});
