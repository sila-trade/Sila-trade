import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { creditBank, isActionable } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { toRelease } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What the owner's walkthrough of a new import found (a letter of credit, a forwarder, a broker who accepts later):
// the next step is what can be done now, a broker who accepts takes what is the broker's, the importer's consent to
// share with customs holds until then, the bank is asked only for what a bank issues, a bill under a credit can be made
// out to the bank's order, and a document dated after today is refused.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, bahar = { org: "bahar", person: "p-ali" };
const BANK = { name: "Qibla Bank K.S.C.", email: "tf@qibla.example", country: "KW" };
// milled rice from India, paid by a letter of credit: the food authority's and the agriculture authority's approvals
const RICE = { mode: "sea" as const, country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB India", codes: ["100630000000"], payment: "lc" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("the walkthrough's file", () => {
  it("consent to share with customs, given as the file opens, holds until the broker accepts; the broker then holds the approvals", () => {
    expect(COMMANDS.appointBroker(st, imp, "bahar", true)).toBe("requested");
    const id = COMMANDS.createShipment(st, imp, { ...RICE, share: true, awaitingBroker: "bahar" }) as string;
    const s = file(id);
    expect(s.customs).toMatchObject({ shared: false, shareOnAccept: true });
    // the appointment waits on the broker: the importer has nothing to send for it
    const approvals = s.checklist.filter((i) => i.type === "FOOD" || i.type === "PAAF");
    expect(approvals.length).toBeGreaterThan(0);
    expect(approvals.every((i) => i.owner === "gulf")).toBe(true);
    COMMANDS.acceptAppointment(st, bahar, "gulf");
    expect(file(id).customs).toMatchObject({ shared: true });
    expect(file(id).customs.shareOnAccept).toBeUndefined();
    expect(file(id).checklist.filter((i) => i.type === "FOOD" || i.type === "PAAF").every((i) => i.owner === "bahar")).toBe(true);
  });

  it("the arrival notice and the delivery order wait for the goods to be loaded while the arrival date isn't known", () => {
    const id = COMMANDS.createShipment(st, imp, { ...RICE, share: false, broker: "mirqab" }) as string;
    const s = file(id);
    expect(s.eta).toBeUndefined();
    for (const t of ["ARRIVAL", "DO"]) {
      const it = s.checklist.find((i) => i.type === t);
      if (it) expect(isActionable(it, s, Date.parse(AT))).toBe(false);
    }
  });

  it("the bank is asked only for what a bank issues; under the credit, the bill may be made out to the bank's order", () => {
    const id = COMMANDS.createShipment(st, imp, { ...RICE, share: false, broker: "mirqab", forwarder: "wafra" }) as string;
    const s = file(id);
    const food = s.checklist.find((i) => i.type === "FOOD" || i.type === "PAAF")!;
    const lc = s.checklist.find((i) => i.type === "LC")!;
    expect(() => COMMANDS.shareWithBank(st, imp, id, BANK, [], [food.key])).toThrow(expect.objectContaining({ code: "not_askable" }));
    COMMANDS.shareWithBank(st, imp, id, BANK, [], [lc.key]);
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank" && o.email === BANK.email)!;
    COMMANDS.submitDocument(st, { org: bank.id, person: `p-${bank.id}` }, id, lc.key, { name: "lc.pdf", size: 1000 }, "link");
    expect(creditBank(st, file(id))).toBe(bank.id);
    // the supplier ships and presents under the credit: the release offers it to them
    expect(toRelease(st, file(id)).find((r) => r.doc === lc.doc || r.doc === file(id).checklist.find((i) => i.type === "LC")!.doc)?.to).toContain("ningbo");
    // the forwarder issues the bill: to the bank's order, never to someone outside the file
    COMMANDS.startBl(st, { org: "wafra", person: Object.values(st.people).find((p) => p.org === "wafra")!.id }, id, "form");
    expect(file(id).bl?.consignee).toBe(bank.id);
    const fw = { org: "wafra", person: Object.values(st.people).find((p) => p.org === "wafra")!.id };
    expect(() => COMMANDS.saveBl(st, fw, id, { consignee: "ningbo" })).toThrow(expect.objectContaining({ code: "bad_consignee" }));
    COMMANDS.saveBl(st, fw, id, { consignee: "gulf" });
    COMMANDS.saveBl(st, fw, id, { consignee: bank.id });
    expect(file(id).bl?.consignee).toBe(bank.id);
  });

  it("a document dated after today is refused", () => {
    const id = COMMANDS.createShipment(st, imp, { ...RICE, share: false, broker: "mirqab", payment: "open" }) as string;
    setEnv({ fabricate: false });
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    const ahead = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    expect(() => COMMANDS.submitDocument(st, { org: "ningbo", person: Object.values(st.people).find((p) => p.org === "ningbo")!.id }, id, inv.key,
      { name: "inv.pdf", size: 1000, sha256: "a".repeat(64) }, "link", undefined, { number: "INV-1", date: ahead }))
      .toThrow(expect.objectContaining({ code: "dated_ahead" }));
  });
});
