import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sellerEnds } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The seller can't end a file once the importer has paid or holds title (the owner, 7 December; audit FL-01, its proof test moved here). The audit found: the seller ends the importer's file as "taking the goods elsewhere" though the importer has paid for them in
// advance, or holds the full set of original bills of lading (policy.ts sellerEnds reads neither payment nor title).

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const open = (more: Record<string, unknown>) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["841451100001"], share: true, broker: "mirqab", ...more }) as string;
  COMMANDS.appointBroker(st, imp, "mirqab", true, id);
  COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
  COMMANDS.answerOrder(st, seller, id, true);
  return id;
};
const send = (id: string, t: string, by = seller, extra: Record<string, unknown> = {}) =>
  FORM.submitDocument(st, by, id, item(id, t).key, pdf(`${t}-${id}`), "link", undefined, { number: `${t}-1`, currency: "USD", total: 48_000, ...extra });
const ship = (id: string, extra: Record<string, unknown> = {}) => {
  send(id, "INV", seller, { incoterm: "CIF Shuwaikh" });
  file(id).eta = new Date(now + 20 * DAY).toISOString();
  send(id, "BL", seller, { date: "2026-10-01", onBoard: "2026-10-01", consignee: "gulf", ...extra });
};
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("FL-01: the seller can't end a file whose goods the importer has paid for or holds title to", () => {
  it("paid in advance (the seller confirmed the money reached it), shipped on a sea waybill to the importer", () => {
    const id = open({ payment: "advance", billKind: "swb" });
    send(id, "PROFORMA");
    send(id, "SETTLE", imp, { number: "MT103-1" });
    COMMANDS.confirmPayment(st, seller, id);
    ship(id);
    expect(file(id).advanceReceived).toBeDefined();
    expect(sellerEnds(st, file(id), seller)).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, seller, id, "Sold to another buyer")).toThrow();
    expect(file(id).cancelled).toBeUndefined();
  });

  it("on open account, the full set of original bills sent to the importer and recorded received by it", () => {
    const id = open({ payment: "open", billKind: "paper" });
    send(id, "PROFORMA");
    ship(id, { originals: { issued: 3 } });
    COMMANDS.sendOriginals(st, seller, id, "DHL", "123");
    COMMANDS.receiveBills(st, imp, id);
    expect(file(id).originals?.receivedAt).toBeDefined();
    expect(sellerEnds(st, file(id), seller)).toBe(false);
    expect(() => COMMANDS.cancelShipment(st, seller, id, "Sold to another buyer")).toThrow();
    expect(file(id).cancelled).toBeUndefined();
  });
});
