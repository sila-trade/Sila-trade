import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { stepDetail, stepRank, stepsOf } from "@core/process";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The import's steps on a file (process.ts stepsOf) in the order the trade runs the file's own choices in
// (workflow/flows.ts): the broker's appointment where it was signed or is due, never first by default; what each step
// says it does follows the payment, the bill, the financing and who arranges the clearance.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const steps = (id: string) => stepsOf(file(id), now, true, st.bankSets ?? [], st.docs);
const keys = (id: string) => steps(id).map((x) => x.key);
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.part && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (more: Partial<NewShipment> = {}) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
  incoterm: "FOB Ningbo", codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30", ...more } as NewShipment) as string;
const as = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org)!.id });
// (the broker accepts the shipment, then the importer signs its appointment for it)
const sign = (id: string) => { COMMANDS.acceptShipment(st, as("mirqab"), id); COMMANDS.appointBroker(st, imp, "mirqab", true, id); };
const later = (days: number) => { now += days * 86_400_000; setEnv({ fabricate: false, now: () => now }); };
const before = (id: string, a: string, b: string) => expect(keys(id).indexOf(a as never)).toBeLessThan(keys(id).indexOf(b as never));

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, now: () => now }); st = seed(AT); });

describe("the file's steps, in the order the trade runs its choices", () => {
  it("the broker's appointment stands where it is due until signed: just before the declaration, not first", () => {
    const id = open();
    expect(keys(id).at(-2)).toBe("papers");
    expect(keys(id).at(-1)).toBe("declaration");
  });

  it("signed as the file opens, it is the file's first step; signed later, it stands where it was signed", () => {
    const first = open();
    sign(first);
    expect(keys(first)[0]).toBe("papers");
    const second = open();
    later(2);
    COMMANDS.submitDocument(st, sup, second, item(second, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", total: 9000 });
    later(2);
    sign(second);
    before(second, "proforma", "papers");
    // and the finished steps are dated by when they finished, so the dates run forward
    const done = steps(second).filter((x) => x.state === "done").map((x) => Date.parse(x.when!));
    expect(done).toEqual([...done].sort((a, b) => a - b));
  });

  it("until the deal stands the supplier and whoever books the carriage wait: neither step is under way", () => {
    const state = (id: string, k: string) => steps(id).find((x) => x.key === k)!.state;
    const deal = open();
    expect([state(deal, "supplier"), state(deal, "shipping")]).toEqual(["upcoming", "upcoming"]);
    const lc = open({ payment: "lc" });
    expect([state(lc, "supplier"), state(lc, "shipping")]).toEqual(["upcoming", "upcoming"]);
  });

  it("under a credit: the credit before the supplier's documents and the loading, the payment before the arrival", () => {
    const id = open({ payment: "lc" });
    // (the importer applies for it, its bank issues it: the supplier's proforma is in the step, not the supplier)
    expect(steps(id).find((x) => x.key === "credit")!.who).not.toContain("ningbo");
    expect(steps(id).find((x) => x.key === "credit")!.who[0]).toBe("gulf");
    before(id, "credit", "supplier");
    before(id, "credit", "shipping");
    before(id, "shipping", "payment");
    before(id, "supplier", "payment");
    // (the delivery order is issued against the original bill the bank releases once paid: Maritime Law Art. 178, 185)
    before(id, "payment", "arrival");
  });

  it("paid in advance: the payment before the supplier's documents and the loading", () => {
    const id = open({ payment: "advance" });
    before(id, "advance", "supplier");
    before(id, "advance", "shipping");
  });

  it("what each step says it does follows the file's choices", () => {
    const id = open();
    // a paper bill outside the banks: its originals by courier; through the banks, released by the bank
    expect(stepDetail(file(id), "arrival").en).toMatch(/by courier/);
    expect(stepDetail({ ...file(id), payment: "lc" }, "arrival").en).toMatch(/importer's bank releases the originals/);
    // the financing asked of the importer's bank, decided by it under its own reference
    const credit = { ...file(id), payment: "lc" as const };
    expect(stepDetail({ ...credit, financing: { kind: "murabaha", at: AT, by: "p-fatima" } }, "payment").en).toMatch(/Murabaha: the bank decides it under its own reference/);
    expect(stepDetail({ ...credit, financing: { kind: "trust_receipt", at: AT, by: "p-fatima" } }, "payment").ar).toMatch(/إيصال أمانة/);
    expect(stepDetail(credit, "payment").en).not.toMatch(/Murabaha|trust receipt/);
    // the clearance arranged by another party: it names the brokerage, the importer signs
    expect(stepDetail({ ...file(id), clearance: { by: "wafra", as: "forwarder", at: AT } }, "papers").en).toMatch(/^The forwarder arranges the clearance and names the brokerage/);
    expect(stepDetail(file(id), "papers").en).toMatch(/^Your broker's appointment/);
    // the supplier's documents: before the goods ship; under a credit by the last day to present them; on a file
    // opened after the goods left, for goods on their way
    expect(stepDetail(file(id), "supplier").en).toMatch(/before the goods ship/);
    expect(stepDetail(credit, "supplier").en).toMatch(/by the last day to present them under the credit/);
    expect(stepDetail({ ...file(id), shippedAtOpening: true }, "supplier").en).toMatch(/^The goods have shipped/);
    // paid in advance in part: the balance against a copy of the transport document
    expect(stepDetail({ ...file(id), payment: "advance" }, "advance").en).not.toMatch(/balance/);
    expect(stepDetail({ ...file(id), payment: "advance", balanceDue: { currency: "USD", amount: 700 } }, "advance").en).toMatch(/The balance follows once they have shipped/);
    expect(stepDetail(file(id), "balance").en).toMatch(/against a copy of the bill of lading/);
  });

  it("of two documents due the same day, the broker's appointment comes last, as it does in the steps", () => {
    for (const t of ["PROFORMA", "LC", "INV", "BL", "DO"]) expect(stepRank({ type: "MANDATE" })).toBeGreaterThan(stepRank({ type: t as never }));
  });
});
