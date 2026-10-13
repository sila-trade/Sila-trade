import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { bankAsks, creditDetails, sellerInsures } from "@core/credit";
import { paperOf } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { prepareBlockers, submitBlockers } from "@core/procedure";
import { stepsOf } from "@core/process";
import { govShare, seesDoc, toRelease, viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The importer asks its bank for a credit with what the file already holds: the supplier's pro-forma, its own import
// licence and the credit's details. The bank asks for anything else it needs through its link; the importer's upload
// goes to it, and nobody else on the file sees the ask.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const open = (incoterm = "CFR Shuwaikh") => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm,
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "paper",
}) as string;
// the supplier's pro-forma in, then the importer names its bank and asks for the credit with it
const asked = (incoterm?: string) => {
  const id = open(incoterm);
  COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA")!.key, pdf("pf"), "link", undefined, { number: "PI-1", currency: "USD", total: 30000 });
  const pf = item(id, "PROFORMA")!.doc!;
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [pf], [item(id, "LC")!.key]);
  const bank = file(id).bank!;
  const desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
  return { id, bank, desk };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true }); st = seed(AT); });

describe("the request for a credit", () => {
  it("carries the pro-forma and the importer's import licence, and the licence goes nowhere else", () => {
    const { id, bank } = asked();
    const il = paperOf(st, "gulf", "IL")!;
    expect(seesDoc(st, file(id), bank, il.id)).toBe(true);
    expect(seesDoc(st, file(id), bank, item(id, "PROFORMA")!.doc!)).toBe(true);
    // not sent on to customs, the agencies or the supplier with the file's documents
    expect(toRelease(st, file(id)).some((r) => r.doc === il.id)).toBe(false);
    expect(govShare(st, file(id), "gulf").docs).not.toContain(il.id);
    expect(seesDoc(st, file(id), "ningbo", il.id)).toBe(false);
  });

  it("states the credit as the file has it, for the bank's form", () => {
    const { id } = asked();
    const rows = creditDetails(st, file(id));
    const row = (k: string) => rows.find((r) => r.k.en === k)?.v.en ?? "";
    expect(row("Applicant")).toMatch(/import licence IL-2026-118834/);
    expect(row("Amount")).toMatch(/^USD 30,000/);
    expect(row("Delivery terms")).toBe("CFR Shuwaikh (Incoterms 2020)");
    // the buyer insures under CFR
    expect(row("Insurance")).toBe("By Gulf Horizon Trading, outside the credit");
    // what the credit usually calls for is the beneficiary's, presented after shipment: not the import papers
    expect(row("Documents to call for")).toMatch(/ presents them after shipment: Commercial invoice; packing list; certificate of origin; bill of lading to the order of Sila Test Bank$/);
  });
});

describe("the bank asks the importer for documents", () => {
  it("puts them on the importer's list, sends each to the bank as it is uploaded, and keeps the ask between them", () => {
    const { id, bank, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["INSPOL"]);
    const ask = file(id).checklist.find((i) => i.askedBy === bank)!;
    expect(ask).toMatchObject({ type: "INSPOL", owner: "gulf", addedBy: "bank", state: "to_submit" });
    // the supplier and the broker don't see what the bank asked of the importer
    for (const org of ["ningbo", "mirqab"]) expect(viewFor(st, org).shipments.find((s) => s.id === id)?.checklist.some((i) => i.askedBy) ?? false).toBe(false);
    expect(viewFor(st, bank).shipments.find((s) => s.id === id)!.checklist.some((i) => i.askedBy === bank)).toBe(true);
    COMMANDS.submitDocument(st, imp, id, ask.key, pdf("ins"), "member", undefined, { number: "POL-77" });
    expect(seesDoc(st, file(id), bank, file(id).checklist.find((i) => i.key === ask.key)!.doc!)).toBe(true);
  });

  it("sits with the credit in the importer's steps, not among the supplier's documents, and doesn't hold the supplier back", () => {
    const { id, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["CONTRACT", "PO"]);
    const lc = item(id, "LC")!;
    COMMANDS.submitDocument(st, desk, id, lc.key, pdf("lc"), "link", undefined, { number: "LC-1", currency: "USD", total: 30000 });
    const steps = stepsOf(file(id), Date.parse(AT));
    const of = (k: string) => steps.find((x) => x.key === k)!.items.map((i) => i.type);
    expect(of("credit")).toEqual(expect.arrayContaining(["PROFORMA", "LC", "CONTRACT", "PO"]));
    expect(of("supplier")).not.toContain("CONTRACT");
    expect(of("supplier")).not.toContain("PO");
    // the credit is in: the supplier's step is under way, whatever the bank still waits for from the importer
    expect(steps.find((x) => x.key === "supplier")!.state).not.toBe("upcoming");
  });

  it("offers only what fits the file: insurance where the buyer insures, and the deal's papers", () => {
    const { id: cfr } = asked();
    expect(bankAsks(st, file(cfr)).map((x) => x.type)).toEqual(["INSPOL", "CONTRACT", "PO"]);
    expect(sellerInsures(st, file(cfr))).toBeUndefined();
    // under CIF the seller insures and presents the certificate: the importer isn't asked for insurance
    const { id: cif, desk } = asked("CIF Shuwaikh");
    expect(bankAsks(st, file(cif)).map((x) => x.type)).toEqual(["CONTRACT", "PO"]);
    expect(sellerInsures(st, file(cif))?.en).toMatch(/insures the goods under CIF/);
    // its certificate is among the documents the credit calls for, not a field of the applicant's
    const rows = creditDetails(st, file(cif));
    expect(rows.some((r) => r.k.en === "Insurance")).toBe(false);
    expect(rows.find((r) => r.k.en === "Documents to call for")!.v.en).toMatch(/insurance certificate for at least 110% of the CIF value/);
    expect(() => COMMANDS.askImporter(st, desk, cif, ["INSPOL"])).toThrow(expect.objectContaining({ code: "not_askable" }));
    expect(() => COMMANDS.askImporter(st, desk, cif, ["PAAF"])).toThrow(expect.objectContaining({ code: "not_askable" }));
  });

  it("says what is still out when the bank issues its credit, without stopping it, and keeps the ask from the broker", () => {
    const { id, desk } = asked();
    COMMANDS.askImporter(st, desk, id, ["INSPOL"]);
    expect(file(id).checklist.find((i) => i.askedBy)!.askedAt).toBeTruthy();
    const lc = item(id, "LC")!;
    const open = submitBlockers(st, file(id), desk, lc);
    expect(open.find((x) => x.code === "asks_open")).toMatchObject({ flag: true });
    expect(open.some((x) => !x.flag)).toBe(false);
    const before = prepareBlockers(st, file(id), { org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab")!.id });
    expect(before.some((x) => x.code === "missing")).toBe(true);
    expect(before.some((x) => /for Sila Test Bank/.test(x.reason.en))).toBe(false);
  });

  it("is the importer's bank's alone, and only what the list offers", () => {
    const { id, desk } = asked();
    expect(() => COMMANDS.askImporter(st, supplier, id, ["INSPOL"])).toThrow(expect.objectContaining({ code: "not_the_bank" }));
    expect(() => COMMANDS.askImporter(st, desk, id, ["INV"])).toThrow(expect.objectContaining({ code: "not_askable" }));
    // a collection's bank acts on the seller's instruction: nothing to ask the importer for
    file(id).payment = "cad";
    expect(() => COMMANDS.askImporter(st, desk, id, ["CONTRACT"])).toThrow(expect.objectContaining({ code: "not_the_bank" }));
    file(id).payment = "lc";
    COMMANDS.askImporter(st, desk, id, ["CONTRACT"]);
    expect(() => COMMANDS.askImporter(st, desk, id, ["CONTRACT"])).toThrow(expect.objectContaining({ code: "already_asked" }));
  });
});
