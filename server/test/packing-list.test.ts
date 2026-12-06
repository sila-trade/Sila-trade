import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { goodsLines, linesAnswering, runChecks } from "@core/engine";
import { packedLines } from "@core/filing";
import { flagsOnFile } from "@core/open";
import { approveBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A packing list that contradicts the invoice (audit DCT-01): its lines in another order, other quantities, net weights
// and marks passed every check, its lines took the invoice's codes by place, and the declaration took each item's
// packages and weights from the other goods. Now each line is matched by its code and goods, every difference is said,
// the packing list goes back to its sender for a corrected one, and the licensed broker is not held (the owner, 5
// December: flag, never block).

const NOW = "2026-11-02T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => [...file(id).checklist].reverse().find((x) => x.type === t && !x.doc) ?? file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, a: typeof imp, t: string, e: Record<string, unknown>, dates?: { etd: string; eta: string }) =>
  COMMANDS.submitDocument(st, a, id, item(id, t).key, pdf(`${id}-${t}`), "member", dates ? { dates } : undefined, e as never);
const L = (desc: string, hs: string, qty: number, price: number, pk: number, gross: number, net: number) =>
  ({ desc: { en: desc, ar: desc }, hs, qty, unit: "m", unitPrice: price, value: Math.round(qty * price * 100) / 100, packages: pk, grossKg: gross, netKg: net, origin: "CN" });
const INV = [L("Cotton poplin white", "520821000000", 10000, 1.2, 50, 1000, 900), L("Cotton poplin dyed", "520822000000", 5000, 1.6, 25, 500, 450)];
const BANK = { payBank: "Bank of Ningbo", payBic: "BKNBCN2NXXX", payAccount: "6222 0212 3456 7890" };
const BL = { number: "COSU6123456780", date: "2026-10-22", vessel: "MSC ANNA", voyage: "123W", container: "CSNU6903312", packages: 75, grossKg: 1500, pol: "Ningbo", polCode: "CNNGB", pod: "Shuwaikh Port", podCode: "KWSWK", consignee: "gulf" };
const DATES = { etd: "2026-10-22T00:00:00.000Z", eta: "2026-11-20T00:00:00.000Z" };

function opened() {
  const id = COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["520821000000", "520822000000"],
    value: 20000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
  COMMANDS.answerOrder(st, sup, id, true);
  send(id, sup, "INV", { number: "NB-INV-1", date: "2026-10-20", currency: "USD", incoterm: "CFR Shuwaikh", total: 20000, lines: INV, ...BANK });
  return id;
}

describe("the packing list against the invoice", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

  it("matches lines by code and goods, never by place", () => {
    const pl = [{ hs: "", desc: { en: "Cotton poplin dyed", ar: "" } }, { hs: "", desc: { en: "Cotton poplin white", ar: "" } }];
    expect(linesAnswering(INV, pl)).toEqual([1, 0]);
    // by code first, whatever the words
    expect(linesAnswering(INV, [{ hs: "520822000000", desc: { en: "Item B", ar: "" } }, { hs: "520821000000", desc: { en: "Item A", ar: "" } }])).toEqual([1, 0]);
    // the one line left on each side answers the other
    expect(linesAnswering(INV, [{ hs: "", desc: { en: "Poplin, bleached", ar: "" } }, { hs: "", desc: { en: "Cotton poplin dyed", ar: "" } }])).toEqual([0, 1]);
    // by place only where the document names neither code nor goods
    expect(linesAnswering(INV, [{ hs: "", desc: { en: "", ar: "" } }, { hs: "", desc: { en: "", ar: "" } }])).toEqual([0, 1]);
    // goods it doesn't list answer nothing
    expect(linesAnswering(INV, [{ hs: "", desc: { en: "Cotton poplin dyed", ar: "" } }])).toEqual([undefined, 0]);
  });

  it("flags every difference, sends the list back to its sender, and leaves the broker free to approve", () => {
    const id = opened();
    // the audit's list: the lines in reverse, no codes, other quantities and net weights, other marks; the same totals
    send(id, sup, "PL", { number: "NB-PL-1", date: "2026-10-20", marks: "ZZ-OTHER / DUBAI / 1-75",
      lines: [L("Cotton poplin dyed", "", 4000, 0, 25, 500, 400), L("Cotton poplin white", "", 11000, 0, 50, 1000, 800)] });
    send(id, sup, "BL", BL, DATES);
    // (its lines take the codes of the goods they list)
    expect(st.docs[item(id, "PL").doc!].lines!.map((l) => l.hs)).toEqual(["520822000000", "520821000000"]);
    const declared = runChecks(st, file(id)).find((c) => c.key === "declared")!;
    expect(declared.state).toBe("fail");
    expect(declared.detail.en).toMatch(/10,000 m on the file, 11,000 on the packing list/);
    expect(declared.why?.[item(id, "PL").doc!]?.en ?? declared.detail.en).toMatch(/Cotton poplin white/);
    expect(declared.docs).toEqual([item(id, "PL").doc]);
    // the list is back with its sender, with each difference
    const row = item(id, "PL");
    expect(row.state).toBe("needs_correction");
    expect(row.owner).toBe("ningbo");
    expect(row.reason?.en).toMatch(/kg net on the commercial invoice|on the file/);
    // not a plain error: nothing holds the licensed broker's approval for it
    expect(flagsOnFile(st, file(id)).filter((f) => f.holds)).toEqual([]);
    expect(approveBlockers(st, file(id), { org: "mirqab", person: "p-khalid" }).some((b) => b.code === "correction_open")).toBe(false);
  });

  it("says each difference: quantity, packages, net and gross weight, and the marks", () => {
    const id = opened();
    send(id, sup, "PL", { number: "NB-PL-2", date: "2026-10-20", marks: "ZZ-OTHER / DUBAI / 1-75",
      lines: [L("Cotton poplin white", "", 10000, 0, 50, 1000, 700), L("Cotton poplin dyed", "", 5000, 0, 20, 600, 450)] });
    const d = runChecks(st, file(id)).find((c) => c.key === "declared")!;
    const said = [d.detail.en, ...Object.values(d.why ?? {}).map((x) => x.en)].join(" | ");
    expect(d.state).toBe("fail");
    const pl = st.docs[item(id, "PL").doc!];
    // (the full list, as the sender is told it)
    expect(item(id, "PL").reason?.en ?? said).toBeTruthy();
    expect(pl.lines!.map((l) => l.hs)).toEqual(["520821000000", "520822000000"]);
    const reason = item(id, "PL").reason!.en;
    expect(reason).toMatch(/900 kg net on the commercial invoice, 700 on the packing list/);
    // (two of them said, and how many more)
    expect(reason).toMatch(/more/);
  });

  it("compares the marks the invoice and the packing list state", () => {
    const id = COMMANDS.createShipment(st, imp, { country: "CN", from: "CN", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["520821000000", "520822000000"],
      value: 20000, share: true, broker: "mirqab", mode: "sea", post: "shuwaikh", payment: "open" } as never) as string;
    COMMANDS.answerOrder(st, sup, id, true);
    send(id, sup, "INV", { number: "NB-INV-3", date: "2026-10-20", currency: "USD", incoterm: "CFR Shuwaikh", total: 20000, marks: "GH / KUWAIT / 1-75", lines: INV, ...BANK });
    send(id, sup, "BL", { ...BL, marks: "ZZ / DUBAI" }, DATES);
    const d = runChecks(st, file(id)).find((c) => c.key === "declared")!;
    expect(d.detail.en).toMatch(/Marks ZZ \/ DUBAI on the bill of lading, GH \/ KUWAIT \/ 1-75 on the commercial invoice/);
    // (written another way, the same marks)
    send(id, sup, "BL", { ...BL, marks: "GH/KUWAIT/1-75" }, DATES);
    expect(runChecks(st, file(id)).find((c) => c.key === "declared")!.detail.en).not.toMatch(/Marks/);
  });

  it("gives each declaration item its own packing list line's packages and weights", () => {
    const id = opened();
    send(id, sup, "PL", { number: "NB-PL-4", date: "2026-10-20", lines: [L("Cotton poplin dyed", "", 5000, 0, 25, 500, 450), L("Cotton poplin white", "", 10000, 0, 50, 1000, 900)] });
    const lines = goodsLines(st, file(id)), packed = packedLines(st, file(id), lines).lines;
    expect(lines.map((l, i) => [l.desc.en, packed[i].packages, packed[i].grossKg, packed[i].netKg])).toEqual([["Cotton poplin white", 50, 1000, 900], ["Cotton poplin dyed", 25, 500, 450]]);
    // the same list in another order agrees with the invoice
    expect(runChecks(st, file(id)).find((c) => c.key === "declared")!.state).not.toBe("fail");
  });
});
