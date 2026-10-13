import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isActionable } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { seesDoc } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Under a letter of credit the order is the credit's: the importer names its bank, the bank issues the credit, and only
// then is the supplier asked, once, for everything it owes, the credit with its request. A credit counts only from a
// bank Sila confirmed. The delivery order comes after the goods arrive.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const asked = (id: string) => st.requests.find((r) => r.shipment === id && r.to === "ningbo");
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.charCodeAt(0).toString(16).padStart(2, "0").repeat(32) });
const open = () => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "lc", billKind: "swb",
}) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

describe("under a letter of credit", () => {
  it("the supplier isn't asked, nor can send, before the credit is in", () => {
    const id = open();
    expect(asked(id)).toBeUndefined();
    expect(file(id).events.some((e) => /asked for its documents once the letter of credit is in/.test(e.action.en))).toBe(true);
    expect(() => COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" }))
      .toThrow(expect.objectContaining({ code: "wait_for_credit" }));
  });

  it("a credit from a bank Sila hasn't confirmed counts for nothing yet", () => {
    // the sandbox's test bank is reached at any address: Sila can't confirm it from that
    setEnv({ sandbox: true });
    const id = open();
    COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [], [item(id, "LC").key]);
    const bank = file(id).bank!;
    const desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
    COMMANDS.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc"), "link", undefined, { number: "STB-ILC-1", currency: "USD", total: 30000 });
    expect(asked(id)).toBeUndefined();
    expect(file(id).checks.find((c) => c.key === "credit")?.state).toBe("pending");
  });

  it("once the credit counts, the supplier is asked once for everything, and sees the credit", () => {
    const id = open();
    // the importer's own signed copy of the credit counts
    COMMANDS.submitDocument(st, imp, id, item(id, "LC").key, pdf("lc"), "member", undefined, { number: "ILC-26-1", currency: "USD", total: 30000 });
    const r = asked(id)!;
    expect(r.keys).toEqual(expect.arrayContaining([item(id, "INV").key, item(id, "PL").key]));
    expect(seesDoc(st, file(id), "ningbo", item(id, "LC").doc!)).toBe(true);
    COMMANDS.submitDocument(st, supplier, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1" });
  });

  it("the delivery order waits for the goods to arrive", () => {
    const id = open();
    const s = file(id);
    s.eta = "2026-10-20T09:00:00.000Z";
    expect(isActionable(item(id, "DO"), s, Date.parse("2026-10-19T09:00:00.000Z"))).toBe(false);
  });
});
