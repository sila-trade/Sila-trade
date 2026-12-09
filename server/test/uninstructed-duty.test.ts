import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty, sheetRows } from "@core/filing";
import { dutyCard } from "@core/goods-card";
import { signalsOf } from "@core/signals";
import { seed } from "@core/seed";
import { lineOf, setRates } from "@core/tariff";
import { wcoDataset } from "@core/wco";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A GCC anti-dumping measure Kuwait's customs hasn't issued an instruction for (audit ASG-10; the owner, 9 December
// 2026): Kuwait applies each GCC measure by an instruction of its own (batteries, aluminium, cement and tiles, sanitary
// ware, each in customs' list of circulars), and customs' system charges only what customs instructed. The duty stays
// out of the line's duty, the file's total, the declaration's boxes and the WCO data; the line says it beside, with what
// it would come to. Chinese switches and sockets: GCC-TSAIP Gazette 47, 42% for the producers it doesn't name.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: n.toString(16).padStart(64, "0") });
// 1,000 pieces at USD 10, CIF Shuwaikh: KWD 3,070.000 at USD 1 = KWD 0.307
const open = (hs: string) => {
  const id = COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30",
  } as NewShipment) as string;
  FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined,
    { number: `INV-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 10000,
      lines: [{ hs, desc: { en: "Wall sockets", ar: "مقابس جدارية" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 }] } as Entered);
  return id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT);
  setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
});

describe("a GCC anti-dumping duty Kuwait's customs hasn't instructed", () => {
  it("stays out of the line's duty, the total, the declaration's boxes and the WCO data", () => {
    const id = open("853650900001"), rate = lineOf("853650900001")!.rate!;
    const est = sheetDuty(st, file(id)), e = est.each[0];
    expect(e.antiDumping).toBeUndefined();
    expect(e.uninstructed).toMatchObject({ law: "gcc-tsaip-gazette-47", rate: 42, noInstruction: true });
    expect(e.uninstructedKwd).toBeCloseTo(1289.4, 3);
    expect(e.antiDumpingKwd).toBe(0);
    expect(e.kwd).toBeCloseTo(3070 * rate / 100, 3);
    expect(est.antiDumpingKwd).toBe(0);
    expect(est.kwd).toBeCloseTo(3070 * rate / 100, 3);
    const rows = sheetRows(st, file(id), st.orgs.mirqab, en);
    expect(rows.find((r) => r.k === "Anti-dumping duty, Sila's estimate")).toBeUndefined();
    const g = wcoDataset(st, file(id)).Declaration.GoodsShipment.GovernmentAgencyGoodsItem[0];
    expect(g.DutyTaxFee.find((x) => x.TypeCode === "ADD")).toBeUndefined();
  });

  it("is said beside the line, with what it would come to, as not in the estimate", () => {
    const id = open("853650900001");
    const card = dutyCard(st, file(id), "gulf", "trade");
    expect(card.rows![0].antiDumping!.en).toContain("hasn't issued an instruction for yet: not in the estimate, and charged from the day customs instructs it");
    expect(card.rows![0].antiDumping!.ar).toContain("لا يدخل في التقدير");
    const sig = signalsOf(st, file(id)).find((x) => x.key === "antidumping-853650900001")!;
    expect(sig.text.en).toMatch(/It would come to about KWD\s?1,289/);
    expect(sig.text.ar).toContain("ويبلغ نحو");
  });

  it("an instructed measure stays in the duty: coated aluminium sheet from China (Instruction 16/2025)", () => {
    const id = open("760612100002");
    const e = sheetDuty(st, file(id)).each[0];
    expect(e.antiDumping).toMatchObject({ law: "kgac-instr-16-2025", rate: 20 });
    expect(e.uninstructed).toBeUndefined();
    expect(e.antiDumpingKwd).toBeCloseTo(614, 3);
    const sig = signalsOf(st, file(id)).find((x) => x.key === "antidumping-760612100002")!;
    expect(sig.text.en).not.toContain("not in the estimate");
    expect(sig.text.en).toMatch(/About KWD\s?614/);
  });
});
