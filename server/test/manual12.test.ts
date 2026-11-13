import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { entryMissing, entryProblem, startEntry, toOrderOffered } from "@core/entry-rules";
import { packedLines, sheetRows, sheetSource } from "@core/filing";
import { goodToAdd, goodsLines } from "@core/engine";
import { signalsOf } from "@core/signals";
import { overviewWords } from "@core/file-words";
import { canUndoReview } from "@core/policy";
import { antiDumping, antiDumpingSaid } from "@core/regulation/antidumping";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Fixes from the by-hand runs of 12 and 13 November on Test (M1 to M12: every configuration, banks, lines,
// forwarders and the customs posts acting), each held here (docs/build/RUN-PLAN.md, D506 on).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const tx = (en: string) => en;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t);
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
/** a document sent into its row by the company the row asks it of */
const send = (id: string, t: string, fields: Record<string, unknown>) => {
  const it = item(id, t)!;
  COMMANDS.submitDocument(st, actor(it.owner), id, it.key, pdf(`${t}-${id}`), "link", undefined, fields as never);
};
const line = (l: Record<string, unknown>) => ({ desc: { en: "Ordinary Portland cement CEM I 42.5 N, in bulk", ar: "أسمنت بورتلاند" }, hs: "252329100001", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0, origin: "IR", ...l });
const open = (more: Record<string, unknown> = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", ...more }) as string;
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  return id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("the declaration at the first point of entry says nothing of the duty until its sender does (D506, M11 F109)", () => {
  it("a new form leaves the duty unanswered, and signing waits for the answer", () => {
    const e = { ...startEntry("ENTRYDECL", file("SF-26-0389"), st), number: "DMM-26-T-3116045", issuedIn: "SA", issuingBody: "King Abdulaziz Port customs, Dammam" };
    expect(e.dutyPaid).toBeUndefined();
    expect(entryProblem("ENTRYDECL", e, tx)).toMatch(/^Say whether the duty was paid there or the goods passed in transit/);
    expect(entryMissing("ENTRYDECL", e)).toContain("dutyPaid");
    // either answer signs: paid there, or carried on in transit under seal (Kuwait then collects it)
    expect(entryProblem("ENTRYDECL", { ...e, dutyPaid: false }, tx)).toBeNull();
    expect(entryProblem("ENTRYDECL", { ...e, dutyPaid: true }, tx)).toBeNull();
    expect(entryMissing("ENTRYDECL", { ...e, dutyPaid: false })).not.toContain("dutyPaid");
  });
});

describe("goods in bulk are weighed on the declaration and in its check (D507, M10 F113)", () => {
  it("each line's weight is the weight certificate's, and the weights check compares it with the bill", () => {
    const id = open({ country: "IR", post: "shuaiba", incoterm: "CFR Shuaiba", codes: ["252329100001"], payment: "advance", billKind: "paper", bulk: true, etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "INV", { number: "HCC-CI-1405-3116", date: "2026-09-30", currency: "USD", incoterm: "CFR Shuaiba Port", lines: [line({ qty: 25000, unit: "tne", unitPrice: 46, value: 1_150_000 })] });
    send(id, "WEIGHT", { number: "SGS-BND-DS-26-3116", date: "2026-09-30", lines: [line({ netKg: 25_012_400, grossKg: 25_012_400 })], netKg: 25_012_400, grossKg: 25_012_400 });
    send(id, "BL", { number: "GP2611-BND-01", date: "2026-09-30", vessel: "MV Gulf Pioneer", voyage: "GP-2611", consignee: "gulf", grossKg: 25_012_400, charterParty: "2026-09-02" });
    const p = packedLines(st, file(id), goodsLines(st, file(id)));
    expect(p.lines[0]).toMatchObject({ packages: 0, netKg: 25_012_400, grossKg: 25_012_400 });
    expect(p.total).toMatchObject({ netKg: 25_012_400, grossKg: 25_012_400 });
    const w = file(id).checks.find((c) => c.key === "weights")!;
    expect(w.state).toBe("pass");
    expect(w.detail.en).toMatch(/25,012,400 kg/);
  });
  it("without a weight certificate, a line counted in tonnes weighs its quantity", () => {
    const id = open({ country: "IR", post: "shuaiba", incoterm: "CFR Shuaiba", codes: ["252329100001"], payment: "advance", billKind: "paper", bulk: true, etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "INV", { number: "HCC-CI-1405-3117", date: "2026-09-30", currency: "USD", incoterm: "CFR Shuaiba Port", lines: [line({ qty: 25000, unit: "tne", unitPrice: 46, value: 1_150_000 })] });
    expect(packedLines(st, file(id), goodsLines(st, file(id))).lines[0]).toMatchObject({ netKg: 25_000_000, grossKg: 25_000_000 });
    // and the check says what a bulk file still needs, not a packing list it never has
    expect(file(id).checks.find((c) => c.key === "weights")?.detail.en).toBe("Needs the weight certificate and the transport document");
  });
});

describe("customs' anti-dumping signal counts every line the measure covers (D508, M8 F90)", () => {
  it("two lines under one code: both named, the duty on both", () => {
    const id = open({ codes: ["691010000000", "691010000000"], currency: "KWD" });
    const sink = (desc: string, value: number) => ({ desc: { en: desc, ar: desc }, hs: "691010000000", qty: 10, unit: "pce", unitPrice: value / 10, value, netKg: 100, grossKg: 110, packages: 1, origin: "CN" });
    send(id, "INV", { number: "CZ-1", date: "2026-09-30", currency: "KWD", incoterm: "CIF Shuwaikh", lines: [sink("Vitreous china wash basins", 1000), sink("Close-coupled water closets", 500)] });
    const sig = signalsOf(st, file(id)).filter((x) => x.key.startsWith("antidumping-"));
    expect(sig).toHaveLength(1);
    expect(sig[0].text.en).toMatch(/^Vitreous china wash basins and close-coupled water closets: anti-dumping duty: 51% /);
    // 51% of the CIF value of both lines, KWD 1,500
    expect(sig[0].text.en).toMatch(/\. About KWD 765$/);
  });
});

describe("the declaration sheet names every supplier's invoice (D509, M8 F117)", () => {
  it("two suppliers: both exporters, the invoices together as the source, both suppliers' marks", () => {
    const id = open({ incoterm: "FOB Ningbo", billKind: "paper", etd: "2026-09-28", eta: "2026-10-20" });
    COMMANDS.addInvoice(st, imp, id, { name: "Foshan Gaoming Tiles", email: "export@gaoming.example", country: "CN" });
    const inv = (n: number) => file(id).checklist.find((i) => i.type === "INV" && (i.part ?? 1) === n && !i.question)!;
    const lamp = (value: number) => ({ desc: { en: "LED panel lights", ar: "LED panel lights" }, hs: "940542000000", qty: 100, unit: "pce", unitPrice: value / 100, value, netKg: 500, grossKg: 550, packages: 50, origin: "CN" });
    COMMANDS.submitDocument(st, actor(inv(1).owner), id, inv(1).key, pdf("inv1"), "link", undefined, { number: "CZFX-CI-26-3116", date: "2026-09-30", currency: "USD", incoterm: "FOB Ningbo", marks: "HTI-CZ-1/50", packages: 50, grossKg: 550, netKg: 500, lines: [lamp(20000)] } as never);
    COMMANDS.submitDocument(st, actor(inv(2).owner), id, inv(2).key, pdf("inv2"), "link", undefined, { number: "FSGM-26-3116", date: "2026-09-30", currency: "USD", incoterm: "FOB Ningbo", marks: "HTI-FS-1/50", packages: 50, grossKg: 550, netKg: 500, lines: [lamp(23400)] } as never);
    const L = (x: { en: string }) => x.en;
    const rows = sheetRows(st, file(id), st.orgs.mirqab, { L, tx, lang: "en" } as never);
    const row = (k: string) => rows.find((r) => r.k === k)!;
    expect(row("Exporter").v).toMatch(/^Ningbo .+ · China; Foshan Gaoming Tiles · China$/);
    expect(sheetSource(file(id), row("Invoice value"), L)).toBe("Invoices");
    expect(row("Marks and numbers").v).toBe("HTI-CZ-1/50, HTI-FS-1/50");
  });
});

describe("the key facts say where the originals are, as every screen does (D510, M9 F36)", () => {
  it("with the importer once received, handed to the agent once the delivery order is in", () => {
    const id = open({ billKind: "paper", etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "BL", { number: "HLCUMUN2611316", date: "2026-09-28", vessel: "Hapag Al Zubarah", voyage: "2646W", consignee: "gulf", originals: 3 });
    file(id).eta = "2026-09-30T09:00:00.000Z";
    file(id).originals = { how: "courier", issued: 3, receivedAt: AT };
    expect(overviewWords(st, file(id), "gulf").originals?.en).toBe("With you · 3 issued");
    expect(overviewWords(st, file(id), "mirqab").originals?.en).toMatch(/^With .+ · 3 issued$/);
    send(id, "DO", { number: "DO-1", date: "2026-09-30" });
    expect(overviewWords(st, file(id), "gulf").originals?.en).toMatch(/^One handed to .+ · 3 issued$/);
  });
});

describe("the officer's review mark is taken back only before the declaration is filed (D511, M5/M10 F59)", () => {
  it("offered the same day, not once filed or released", () => {
    const id = open();
    const officer = { org: "kgac", person: "p-shuwaikh" };
    file(id).customs.reviewed = { by: officer.person, at: AT } as never;
    expect(canUndoReview(file(id), officer)).toBe(true);
    file(id).declaration.tempNo = "SHW/2026/IM/0127201";
    expect(canUndoReview(file(id), officer)).toBe(false);
  });
});

describe("a measure that names no producer for an origin says one rate, and asks no certificate to name one (D512, M10 F102)", () => {
  it("Iranian cement: one rate, no certificate of origin; Chinese tiles: the named producers' rates, the certificate asked", () => {
    expect(antiDumpingSaid(antiDumping("252329100001", "IR", [], "2026-10-01")!).en).toMatch(/67\.5% of the CIF value on top of the duty, the one rate for every producer from this origin \(/);
    const cement = open({ country: "IR", post: "shuaiba", incoterm: "CFR Shuaiba", codes: ["252329100001"], payment: "advance", billKind: "paper", bulk: true, etd: "2026-09-28", eta: "2026-10-20" });
    // (the certificate is "good to add" where naming the producer can lower the rate)
    expect(goodToAdd(st, file(cement)).some((x) => x.type === "COO")).toBe(false);
    const tiles = open({ codes: ["690722000000"] });
    expect(goodToAdd(st, file(tiles)).some((x) => x.type === "COO")).toBe(true);
    expect(antiDumpingSaid(antiDumping("690722000000", "CN", [], "2026-10-01")!).en).toMatch(/the rate for producers the instruction doesn't name/);
  });
});

describe("a sea waybill's consignee is never offered as the shipper's order (D513, M8 F89)", () => {
  it("a bill of lading can be to order, a sea waybill names its consignee", () => {
    expect(toOrderOffered("BL", { billKind: "paper" })).toBe(true);
    expect(toOrderOffered("BL", { billKind: "swb" })).toBe(false);
    expect(toOrderOffered("AWB", { billKind: undefined })).toBe(false);
  });
});

describe("an insurance certificate's voyage by land ends at a Kuwaiti border post (D514, M11 F108)", () => {
  it("Nuwaiseeb border is a place the voyage can end at, though no UN/LOCODE lists it", () => {
    const e = { number: "ALZ-26-3116", pol: "Hamburg", polCode: "DEHAM", pod: "Nuwaiseeb border", currency: "EUR", total: 204600 };
    expect(entryProblem("INSCERT", e, tx)).toBeNull();
    // a place typed but not picked still waits for a pick
    expect(entryProblem("INSCERT", { ...e, pod: "Nuwaiseb" }, tx)).toBe("Pick the places of the voyage from the list.");
  });
});
