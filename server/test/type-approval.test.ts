import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { waitsFor } from "@core/engine";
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
});
