import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { ruleNote, rulesAt } from "@core/engine";
import { standsInBlock } from "@core/entry-words";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The invoice stands for the certificate of origin only as the exporter's own statement (audit DCT-08; Customs
// Instruction 43/2024: the detailed original invoice, certified by the exporter, states the origin). An invoice the
// importer adds for its supplier, as received outside Sila, carries no signature of the supplier's: the countries on its
// lines are the importer's word, so the certificate stays asked until the supplier sends the invoice itself.

const NOW = "2026-11-02T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const row = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const certificate = (id: string) => file(id).checklist.find((i) => i.type === "COO" && i.rule === "O-COO-INV");
// a file of cotton from China, whose invoice the supplier owes: every line the form types gives its origin, CN
const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
  codes: ["520821000000", "520822000000"], value: 20000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open", ...more } as never) as string;
const invoice = (id: string, by: typeof imp, n = 1) => FORM.submitDocument(st, by, id, row(id, "INV").key, { name: `inv-${n}.pdf`, size: 1000 }, "member", undefined,
  { number: "NB-INV-26-0009", date: "2026-10-20", marks: "GH / KUWAIT / 1-75" });

describe("the invoice as the exporter's statement of origin", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("sent by the supplier, every line giving its origin: stands for the certificate", () => {
    const id = open();
    invoice(id, sup);
    expect(st.docs[row(id, "INV").doc!].lines!.every((l) => l.origin === "CN")).toBe(true);
    expect(certificate(id)).toBeUndefined();
  });

  it("added by the importer for the supplier, every line giving its origin: the certificate is still asked, and says why", () => {
    const id = open();
    invoice(id, imp);
    const inv = st.docs[row(id, "INV").doc!];
    expect(inv.addedFor).toBe("ningbo");
    expect(inv.lines!.every((l) => l.origin === "CN")).toBe(true);
    const it = certificate(id)!;
    expect(it).toBeDefined();
    expect(it.owner).toBe("ningbo");
    const note = ruleNote(rulesAt(st).find((r) => r.id === "O-COO-INV")!, file(id), st);
    expect(note.en).toMatch(/^The commercial invoice was added for .+ as received outside Sila, so it doesn't carry their signature certifying the origin/);
    expect(note.en).toMatch(/Not needed once .+ sends the invoice through Sila\.$/);
    expect(note.ar).toContain("فليس عليها توقيعه الذي يصدّق المنشأ");
    expect(note.en).toContain("a certificate of origin from the chamber of commerce states it");
  });

  it("then sent by the supplier itself: the certificate comes off", () => {
    const id = open();
    invoice(id, imp);
    expect(certificate(id)).toBeDefined();
    invoice(id, sup, 2);
    expect(st.docs[row(id, "INV").doc!].addedFor).toBeUndefined();
    expect(certificate(id)).toBeUndefined();
  });

  it("sent by the forwarder the supplier handed its documents to: the supplier's own, and stands for the certificate", () => {
    const id = open({ incoterm: "FOB Ningbo", forwarder: "wafra" });
    COMMANDS.handOver(st, sup, id, "wafra");
    invoice(id, { org: "wafra", person: Object.values(st.people).find((p) => p.org === "wafra")!.id });
    expect(st.docs[row(id, "INV").doc!]).toMatchObject({ addedFor: "ningbo", submittedBy: "wafra" });
    expect(certificate(id)).toBeUndefined();
  });

  it("the invoice form tells the importer adding it that the certificate is needed", () => {
    const id = open(), s = file(id);
    const value = { lines: s.lines.map((l) => ({ ...l, origin: "CN" })) };
    const coo = (signed: boolean, originCertified?: boolean) => standsInBlock(st, s, { ...value, ...(originCertified ? { originCertified } : {}) } as never, signed)!.rows[0];
    // (the invoice stands for the certificate only once its sender confirms the exporter's signature and stamp: the one
    // condition the check reads too, engine.ts cooStandIn; audit run 2 t3-20)
    expect(coo(true, true)).toMatchObject({ needless: true, says: { en: "Not needed: every line gives its origin, and the invoice is signed and stamped by the exporter." } });
    expect(coo(true)).toMatchObject({ needless: false, says: { en: "Needed, unless you confirm the invoice is signed and stamped by the exporter, stating the goods' origin." } });
    expect(coo(false)).toMatchObject({ needless: false, says: { en: "Needed: you are adding the supplier's invoice as you received it, so it doesn't carry their signature certifying the origin." } });
  });
});
