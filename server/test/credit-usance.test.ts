import { beforeEach, describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { COMMANDS } from "@core/actions";
import { creditMatures, creditOf, maturityFrom, maturityOf } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { readWithRules } from "../src/reader/rules";

// A credit available by deferred payment or by acceptance (audit INT-003): its form takes how it is available (41a) and
// its tenor (42C, 42P); the bank honouring it records the day it pays, as under D/A, and the parties read the day.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
const DAY = 86_400_000;
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (type: string) => file().checklist.find((i) => i.type === type)!;
const lc = () => st.docs[itemOf("LC").doc!];
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

async function mt700(lines: string[]) {
  const pdf = await PDFDocument.create(), font = await pdf.embedFont(StandardFonts.Helvetica), page = pdf.addPage([595, 842]);
  ["MT700 ISSUE OF A DOCUMENTARY CREDIT", ...lines].forEach((s, i) => page.drawText(s, { x: 48, y: 780 - i * 14, size: 9, font }));
  return Buffer.from(await pdf.save());
}
const presented = () => {
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
  return set;
};
const setOf = (id: string) => (st.bankSets ?? []).find((x) => x.id === id)!;

describe("how a credit is available, read from its SWIFT message", () => {
  it("by acceptance, its drafts at 90 days after the bill of lading's date", async () => {
    const { reading: r } = await readWithRules("LC", await mt700([":40A: IRREVOCABLE", ":20: GB-ILC-26-1001", ":31C: 261103", ":32B: USD10000,00", ":41D: ANY BANK BY ACCEPTANCE", ":42C: AT 90 DAYS AFTER B/L DATE", ":44C: 261117"]));
    expect(r).toMatchObject({ availableBy: { value: "acceptance" }, usanceDays: { value: 90 }, usanceFrom: { value: "bl" } });
  });
  it("by deferred payment, at 120 days after sight", async () => {
    const { reading: r } = await readWithRules("LC", await mt700([":40A: IRREVOCABLE", ":20: GB-ILC-26-1002", ":31C: 261103", ":32B: USD10000,00", ":41D: GULF BANK BY DEF PAYMENT", ":42P: 120 DAYS AFTER SIGHT", ":44C: 261117"]));
    expect(r).toMatchObject({ availableBy: { value: "deferred" }, usanceDays: { value: 120 }, usanceFrom: { value: "sight" } });
  });
  it("by sight payment: no tenor", async () => {
    const { reading: r } = await readWithRules("LC", await mt700([":40A: IRREVOCABLE", ":20: GB-ILC-26-1003", ":31C: 261103", ":32B: USD10000,00", ":41D: ANY BANK BY PAYMENT", ":44C: 261117"]));
    expect(r.availableBy?.value).toBe("sight");
    expect(r.usanceDays).toBeUndefined();
  });
});

describe("a credit paid at a maturity", () => {
  it("the bank honouring it gives the day it pays; the importer and the seller read it", () => {
    Object.assign(lc(), { availableBy: "deferred", usanceDays: 90, usanceFrom: "sight" });
    expect(creditOf(st, file())).toMatchObject({ availableBy: "deferred", usance: { days: 90, from: "sight" } });
    expect(creditMatures(st, file())).toBe(true);
    const set = presented();
    expect(() => COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1")).toThrow(expect.objectContaining({ code: "no_maturity" }));
    const due = maturityFrom(st, file(), new Date(Date.now()).toISOString())!;
    expect(Date.parse(due) - Date.now()).toBeGreaterThan(89 * DAY);
    const seen = new Set(st.notices);
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1", "", [], { maturity: due });
    const act = setOf(set).acts!.at(-1)!;
    expect(act).toMatchObject({ kind: "complying", maturity: due });
    expect(act.tenorDue).toBeUndefined();
    expect(maturityOf(setOf(set))).toBe(due);
    // the importer hears the day the bank pays
    const told = st.notices.filter((n) => !seen.has(n) && n.org === "kap");
    expect(told.some((n) => /It pays at maturity, on /.test(n.body.en))).toBe(true);
    // the seller's line: paid through its bank at maturity, on that day
    const o = st.orgs[seller.org], p = st.people[seller.person];
    const me = { ws: "trade", org: o, person: p, actor: seller, admin: true, licensed: false, st } as unknown as Parameters<typeof planFor>[1];
    const words = { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en };
    const plan = planFor(file(), me, Date.now(), words as never);
    expect(`${plan?.body ?? ""}`).toMatch(/Payment comes to you through your bank at maturity, on /);
  });

  it("a day other than the credit's tenor gives is recorded with the tenor's beside it", () => {
    Object.assign(lc(), { availableBy: "acceptance", usanceDays: 60, usanceFrom: "sight" });
    const set = presented();
    const off = new Date(Date.now() + 30 * DAY).toISOString();
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-2", "", [], { maturity: off });
    const act = setOf(set).acts!.at(-1)!;
    expect(act.maturity).toBe(off);
    expect(act.tenorDue).toBeDefined();
  });

  it("a credit available by sight payment is honoured with no maturity", () => {
    const set = presented();
    expect(creditMatures(st, file())).toBe(false);
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-3");
    expect(setOf(set).acts!.at(-1)!.maturity).toBeUndefined();
  });
});


