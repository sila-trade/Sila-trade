import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { creditOf } from "@core/bank";
import { isActionable } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc, viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Under a letter of credit the order is the trade's: the supplier's proforma first, the importer applies to its bank
// with it, the bank issues the credit, and only then is the supplier asked for what it ships and presents under it. A
// credit counts only from a bank Sila confirmed; an amendment binds the supplier once it accepts it; the bank may
// decline. The credit and its papers stay between the sale's parties and their banks. The delivery order comes after
// the goods arrive.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const asked = (id: string) => st.requests.find((r) => r.shipment === id && r.to === "ningbo");
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "swb",
}) as string;
/** the importer's bank, on its link, asked for the credit (the sandbox's test bank: Sila confirms it by verifying it) */
const bankOn = (id: string) => {
  COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [], [item(id, "LC").key]);
  const bank = file(id).bank!;
  return { bank, desk: { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id } };
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

describe("under a letter of credit", () => {
  it("the supplier is asked for its proforma first, and for nothing else until the credit is in", () => {
    const id = open();
    expect(asked(id)?.keys).toEqual([item(id, "PROFORMA").key]);
    expect(() => COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" }))
      .toThrow(expect.objectContaining({ code: "wait_for_credit" }));
    COMMANDS.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1" });
    expect(item(id, "PROFORMA").doc).toBeDefined();
  });

  it("a credit from a bank Sila hasn't confirmed counts for nothing yet", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { desk } = bankOn(id);
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-1", currency: "USD", total: 30000 });
    expect(asked(id)?.keys).toEqual([item(id, "PROFORMA").key]);
    expect(file(id).checks.find((c) => c.key === "credit")?.state).toBe("pending");
  });

  it("once the credit counts, the supplier is asked once for everything, and sees the credit; the importer never sends it on", () => {
    const id = open();
    // the importer's own signed copy of the credit counts
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-1", currency: "USD", total: 30000 });
    const r = asked(id)!;
    expect(r.keys).toEqual(expect.arrayContaining([item(id, "INV").key, item(id, "PL").key]));
    expect(seesDoc(st, file(id), "ningbo", item(id, "LC").doc!)).toBe(true);
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" });
    // the credit is no one's to be sent: not the broker's, not customs', not an agency's
    for (const org of ["mirqab", "kgac", "pafn", "pai"]) expect(seesDoc(st, file(id), org, item(id, "LC").doc!)).toBe(false);
  });

  it("the broker, customs and the agencies see no step of the banking, and the history still checks", () => {
    const id = open();
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-2", currency: "USD", total: 30000 });
    for (const org of ["mirqab", "kgac"]) {
      const v = viewFor(st, org).shipments.find((x) => x.id === id)!;
      expect(v.checklist.some((i) => i.type === "LC")).toBe(false);
      expect(JSON.stringify(v.events)).not.toContain("ILC-26-2");
      expect(v.events.every((e) => !e.withheld)).toBe(true);
      // a step after one left out carries that step's fingerprint
      for (const e of v.events) if (e.prev) expect(file(id).events.find((x) => x.seq === e.seq - 1)?.hash).toBe(e.prev);
    }
  });

  it("an amendment binds the supplier only once it accepts it", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { bank, desk } = bankOn(id);
    st.orgs[bank].verified = "verified";
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-2", currency: "USD", total: 30000 });
    expect(creditOf(st, file(id))?.amount).toBe(30000);
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc2"), "link", undefined, { number: "STB-ILC-2", currency: "USD", total: 36000, amendment: "1" });
    // pending: the credit stands as it was
    expect(creditOf(st, file(id))?.amount).toBe(30000);
    const amended = item(id, "LC").doc!;
    COMMANDS.answerAmendment(st, supplier, id, amended, true);
    expect(creditOf(st, file(id))?.amount).toBe(36000);
  });

  it("the bank may decline to issue the credit: it is the importer's to arrange again", () => {
    setEnv({ sandbox: true });
    const id = open();
    const { desk } = bankOn(id);
    COMMANDS.declineCredit(st, desk, id, "STB-DEC-1", "Limit not available");
    expect(item(id, "LC").owner).toBe("gulf");
    expect(st.notices.some((n) => n.org === "gulf" && /declined the letter of credit/.test(n.title.en))).toBe(true);
  });

  it("the delivery order waits for the goods to arrive", () => {
    const id = open();
    const s = file(id);
    s.eta = "2026-10-20T09:00:00.000Z";
    expect(isActionable(item(id, "DO"), s, Date.parse("2026-10-19T09:00:00.000Z"))).toBe(false);
  });
});
