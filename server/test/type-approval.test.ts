import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { heldModelDocs, waitsFor } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// CITRA's type approval (Decision 153/2021) is for a model, valid three years (Art. 11). It is applied for with the
// manufacturer's declaration of conformity and the proof CITRA recognises behind it (Arts. 6–8), which the supplier
// sends; an importer that already holds the approval for the model submits it, and the supplier isn't asked.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const take = (id: string) => { const s = file(id); if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, { org: s.awaitingBroker, person: Object.values(st.people).find((p) => p.org === s.awaitingBroker && !p.left)!.id }, id); return id; };
// smartphones: released by CITRA (agency 28) among others
const phones = () => take(COMMANDS.createShipment(st, imp, {
  mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport",
  codes: ["851713000000"], share: true, broker: "mirqab", payment: "open",
}) as string);
const asked = (id: string, org: string) => st.requests.filter((r) => r.shipment === id && r.to === org && r.state === "open").flatMap((r) => r.keys);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("CITRA's type approval", () => {
  it("the supplier is asked for the declaration of conformity; the importer applies with it", () => {
    const id = phones();
    const decl = item(id, "DOCONF")!;
    expect(decl.owner).toBe("ningbo");
    expect(decl.due).toBe("before_shipping");
    expect(item(id, "TYPE")!.owner).toBe("gulf");
    expect(waitsFor(item(id, "TYPE")!, file(id))?.type).toBe("DOCONF");
    // test reports from an accredited laboratory: CITRA doesn't test the equipment again
    COMMANDS.submitDocument(st, supplier, id, decl.key, pdf("doc"), "link", undefined,
      { number: "DOC-2026-118", issuingBody: "Ningbo Electronics Co.", basis: "lab", body: "SGS-CSTC Shenzhen", ter: { number: "SZ-RF-26-0412", tested: "2026-06-02T06:00:00.000Z" }, covers: { models: ["NX-5"] } });
    expect(item(id, "DOCONF")!.doc).toBeTruthy();
    expect(st.docs[item(id, "DOCONF")!.doc!].basis).toBe("lab");
    expect(waitsFor(item(id, "TYPE")!, file(id))).toBeUndefined();
  });

  it("an importer holding the approval for the model submits it: the supplier's declaration comes off, and stays off", () => {
    const id = phones();
    const key = item(id, "DOCONF")!.key;
    expect(asked(id, "ningbo")).toContain(key);
    COMMANDS.submitDocument(st, imp, id, item(id, "TYPE")!.key, pdf("ta"), "member", undefined, { number: "CITRA-TA-2025-0931", validUntil: "2028-03-01T06:00:00.000Z" });
    expect(item(id, "DOCONF")).toBeUndefined();
    expect(asked(id, "ningbo")).not.toContain(key);
    expect(file(id).events.some((e) => /No longer needed: Declaration of conformity/.test(e.action.en))).toBe(true);
    // the supplier's invoice re-reads the goods against the tariff: the declaration isn't asked again
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV")!.key, pdf("inv"), "link", undefined,
      { number: "INV-77", currency: "USD", lines: [{ desc: { en: "Smartphones NX-5", ar: "" }, hs: "851713000000", qty: 100, unit: "pcs", unitPrice: 120, value: 12000, netKg: 30, grossKg: 40, packages: 10, origin: "CN" }] });
    expect(item(id, "DOCONF")).toBeUndefined();
  });

  it("is held for the model: the next shipment gives the same approval in one step, and no one is asked for it again", () => {
    const first = phones();
    COMMANDS.submitDocument(st, imp, first, item(first, "TYPE")!.key, pdf("ta"), "member", undefined,
      { number: "CITRA-TA-2025-0931", validUntil: "2028-03-01T06:00:00.000Z", covers: { models: ["NX-5"] }, issuingBody: "CITRA" });
    const held = st.docs[item(first, "TYPE")!.doc!];
    const next = phones();
    const day = "2026-10-01";
    expect(heldModelDocs(st, "gulf", "TYPE", day, next).map((d) => d.number)).toEqual(["CITRA-TA-2025-0931"]);
    const decl = item(next, "DOCONF")!.key;
    COMMANDS.giveHeld(st, imp, next, item(next, "TYPE")!.key, held.id);
    const given = st.docs[item(next, "TYPE")!.doc!];
    expect(given.id).not.toBe(held.id);
    expect(given).toMatchObject({ number: "CITRA-TA-2025-0931", heldFrom: held.id, shipment: next, issuer: held.issuer, validUntil: held.validUntil });
    expect(given.covers?.models).toEqual(["NX-5"]);
    expect(item(next, "TYPE")!.state).toBe("checked");
    // the supplier isn't asked for the declaration of conformity the approval rests on
    expect(item(next, "DOCONF")).toBeUndefined();
    expect(asked(next, "ningbo")).not.toContain(decl);
    // its history says what happened: given from the earlier file, not signed anew, nothing applied for
    expect(file(next).events.some((e) => /CITRA-TA-2025-0931 given from/.test(e.action.en))).toBe(true);
    expect(file(next).events.some((e) => /Type approval \(CITRA\) submitted and signed|applied for with/.test(e.action.en))).toBe(false);
    // given once, it's in: not given twice
    expect(() => COMMANDS.giveHeld(st, imp, next, item(next, "TYPE")!.key, held.id)).toThrow();
  });

  it("gives only a valid document of the importer's own, by the importer's side", () => {
    const first = phones();
    COMMANDS.submitDocument(st, imp, first, item(first, "TYPE")!.key, pdf("ta"), "member", undefined, { number: "CITRA-TA-2023-0101", validUntil: "2026-09-30T06:00:00.000Z" });
    const expired = item(first, "TYPE")!.doc!;
    const next = phones();
    // expired the day before: not held
    expect(heldModelDocs(st, "gulf", "TYPE", "2026-10-01", next)).toEqual([]);
    expect(() => COMMANDS.giveHeld(st, imp, next, item(next, "TYPE")!.key, expired)).toThrow(/valid document/);
    // a document of another kind on the file isn't one either
    expect(() => COMMANDS.giveHeld(st, imp, next, item(next, "TYPE")!.key, item(first, "DOCONF")?.doc ?? "nothing")).toThrow();
    // the supplier doesn't give the importer's documents
    const third = phones();
    COMMANDS.submitDocument(st, imp, third, item(third, "TYPE")!.key, pdf("tb"), "member", undefined, { number: "CITRA-TA-2026-0202", validUntil: "2029-03-01T06:00:00.000Z" });
    expect(() => COMMANDS.giveHeld(st, supplier, next, item(next, "TYPE")!.key, item(third, "TYPE")!.doc!)).toThrow();
    COMMANDS.giveHeld(st, imp, next, item(next, "TYPE")!.key, item(third, "TYPE")!.doc!);
    expect(st.docs[item(next, "TYPE")!.doc!].number).toBe("CITRA-TA-2026-0202");
  });
});

describe("a model's type approval given as the file opens", () => {
  it("the supplier's first request leaves out the declaration of conformity the held approval rests on", () => {
    const first = phones();
    COMMANDS.submitDocument(st, imp, first, item(first, "TYPE")!.key, pdf("ta"), "member", undefined, { number: "CITRA-TA-2025-0931", validUntil: "2028-03-01T06:00:00.000Z", covers: { models: ["NX-5"] } });
    const held = item(first, "TYPE")!.doc!;
    const next = take(COMMANDS.createShipment(st, imp, {
      mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport",
      codes: ["851713000000"], share: true, broker: "mirqab", payment: "open", held: [held],
    }) as string);
    expect(item(next, "TYPE")!.state).toBe("checked");
    expect(st.docs[item(next, "TYPE")!.doc!].heldFrom).toBe(held);
    expect(item(next, "DOCONF")).toBeUndefined();
    expect(asked(next, "ningbo")).not.toContain("DOCONF");
    expect(asked(next, "ningbo").length).toBeGreaterThan(0);
    // a held document of a kind this shipment doesn't need is refused, not slipped in
    expect(() => COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["940330100000"], share: false, payment: "open", held: [held] })).toThrow();
  });
});

describe("a model's documents the importer has from before Sila", () => {
  it("holding the type approval: the supplier isn't asked for the declaration of conformity, now or when its invoice comes", () => {
    const id = take(COMMANDS.createShipment(st, imp, {
      mode: "air", country: "CN", post: "airport", exporter: "ningbo", currency: "USD", incoterm: "CPT Kuwait Airport",
      codes: ["851713000000"], share: true, broker: "mirqab", payment: "open", ownCopy: ["TYPE"],
    }) as string);
    expect(item(id, "DOCONF")).toBeUndefined();
    expect(item(id, "TYPE")!.owner).toBe("gulf");
    expect(asked(id, "ningbo")).not.toContain("DOCONF");
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV")!.key, pdf("inv"), "link", undefined,
      { number: "INV-78", currency: "USD", lines: [{ desc: { en: "Smartphones NX-5", ar: "" }, hs: "851713000000", qty: 100, unit: "pcs", unitPrice: 120, value: 12000, netKg: 30, grossKg: 40, packages: 10, origin: "CN" }] });
    expect(item(id, "DOCONF")).toBeUndefined();
    // the importer submits the approval it holds: nothing is awaited for it
    COMMANDS.submitDocument(st, imp, id, item(id, "TYPE")!.key, pdf("ta"), "member", undefined, { number: "CITRA-TA-2024-0077", validUntil: "2027-05-01T06:00:00.000Z", covers: { models: ["NX-5"] } });
    expect(item(id, "TYPE")!.state).toBe("checked");
    expect(file(id).wentAhead ?? []).toEqual([]);
  });

  it("its own copy of the G-mark certificate is its to upload; the supplier isn't asked for it", () => {
    const id = take(COMMANDS.createShipment(st, imp, {
      mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["841821000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", ownCopy: ["GTEC"],
    }) as string);
    expect(item(id, "GTEC")!.owner).toBe("gulf");
    expect(asked(id, "ningbo")).not.toContain("GTEC");
    COMMANDS.submitDocument(st, imp, id, item(id, "GTEC")!.key, pdf("gtec"), "member", undefined, { number: "GSO-TEC-23-1002", validUntil: "2027-01-31T06:00:00.000Z", covers: { models: ["RF-320"] } });
    expect(st.docs[item(id, "GTEC")!.doc!]).toMatchObject({ submittedBy: "gulf", number: "GSO-TEC-23-1002" });
    expect(st.docs[item(id, "GTEC")!.doc!].addedFor).toBeUndefined();
    // and it is held from then on: the next shipment of the model offers it
    expect(heldModelDocs(st, "gulf", "GTEC", "2026-10-01").map((d) => d.number)).toEqual(["GSO-TEC-23-1002"]);
  });
});

describe("a model's documents from the supplier", () => {
  // household refrigerators: List (2) of the Gulf low-voltage regulation, a Gulf type-examination certificate (G-mark)
  const fridges = () => take(COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["841821000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb",
  }) as string);

  it("the G-mark certificate the supplier gave for the model is given again by the importer, as the supplier's", () => {
    const first = fridges();
    expect(item(first, "GTEC")!.owner).toBe("ningbo");
    COMMANDS.submitDocument(st, supplier, first, item(first, "GTEC")!.key, pdf("gtec"), "link", undefined,
      { number: "GSO-TEC-24-5521", validUntil: "2027-06-30T06:00:00.000Z", verifyRef: "GCTS-0099812", covers: { models: ["RF-320"] }, issuingBody: "TÜV Rheinland (GSO notified body)" });
    const held = st.docs[item(first, "GTEC")!.doc!];
    const next = fridges();
    COMMANDS.giveHeld(st, imp, next, item(next, "GTEC")!.key, held.id);
    const given = st.docs[item(next, "GTEC")!.doc!];
    expect(given).toMatchObject({ number: "GSO-TEC-24-5521", issuer: "ningbo", submittedBy: "gulf", verifyRef: "GCTS-0099812", heldFrom: held.id });
    expect(given.addedFor).toBeUndefined();
    expect(item(next, "GTEC")!.state).toBe("checked");
    // the supplier's request shows it in: nothing left for it to send for this certificate
    const open = (id: string) => file(id).checklist.filter((i) => i.owner === "ningbo" && (i.state === "to_submit" || i.state === "needs_correction")).map((i) => i.type);
    expect(open(next)).not.toContain("GTEC");
  });
});
