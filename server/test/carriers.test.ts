import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { deliveredAgainst } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The carrier's side as practice has it: a paper bill's originals travel by courier, through the banks, or are
// surrendered at origin (a telex release), and the bill states how many were issued (UCP 600 Art. 20(a)(iv)); a
// straight bill is handed in by the consignee it names, unendorsed; by air the airline's cargo agent at the airport
// issues the delivery order, named as such; by land the truck delivers to the consignee, with no agent.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const fwd = { org: "wafra", person: "p-bader" };
const supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

const open = (more: Record<string, unknown> = {}) => COMMANDS.createShipment(st, imp, {
  mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", forwarder: "wafra", currency: "USD", incoterm: "FOB",
  codes: ["100630000000"], share: false, broker: "mirqab", payment: "open", billKind: "paper", ...more,
}) as string;
const drafted = (id: string, more: Record<string, unknown> = {}) => {
  COMMANDS.startBl(st, fwd, id, "form");
  COMMANDS.saveBl(st, fwd, id, { number: "WAF-26-0042", booking: "BK-0042", vessel: "MSC Aurora", voyage: "AR241E", pol: "Mundra", onBoard: "2026-09-30T06:00:00.000Z", eta: "2026-10-20T06:00:00.000Z",
    goods: [{ desc: "1121 Basmati rice", packages: 1000, kind: "bags", grossKg: 25200, cbm: 34, hs: "100630" }], containers: [{ no: "TCLU1234567", seal: "SL0042" }], ...more });
  COMMANDS.sendBlForCheck(st, fwd, id);
  COMMANDS.answerBl(st, supplier, id, true);
};

describe("a paper bill's originals", () => {
  it("state how many were issued, the full set", () => {
    const id = open();
    COMMANDS.startBl(st, fwd, id, "form");
    expect(file(id).bl!.originals).toBe(3);
    expect(() => COMMANDS.saveBl(st, fwd, id, { originals: 12 })).toThrow(expect.objectContaining({ code: "bad_originals" }));
    drafted(id, { originals: 2 });
    COMMANDS.issueBl(st, fwd, id, "paper");
    expect(file(id).originals).toEqual({ how: "courier", issued: 2 });
  });

  it("surrendered at origin: the agent delivers on the origin office's word, and under a collection that is on the file", () => {
    const id = open({ payment: "cad" });
    drafted(id);
    COMMANDS.issueBl(st, fwd, id, "paper", false, undefined, "telex");
    expect(file(id).originals?.how).toBe("telex");
    expect(deliveredAgainst(file(id), st).en).toMatch(/telex release/);
    expect(file(id).wentAhead?.some((w) => w.step === "telex" && w.open.some((x) => x.code === "telex_release"))).toBe(true);
    expect(file(id).events.some((e) => /surrendered at origin/.test(e.action.en))).toBe(true);
  });

  it("a straight bill is handed in by the consignee it names, with no endorsement", () => {
    const id = open();
    drafted(id, { toOrder: false });
    COMMANDS.issueBl(st, fwd, id, "paper");
    expect(deliveredAgainst(file(id), st).en).toBe("an original bill of lading handed in by the consignee it names");
  });
});

describe("the agent at arrival", () => {
  it("by air is the airline's cargo agent, named as such by whoever names it, and told the arrival, not a deadline", () => {
    const id = open({ mode: "air", post: "airport", forwarder: undefined, billKind: undefined, incoterm: "CPT" });
    file(id).eta = "2026-10-20T06:00:00.000Z";
    COMMANDS.correctDetails(st, imp, id, { agent: { name: "Kuwait Air Cargo Handling", email: "do@kach.example", country: "KW" } });
    const agent = file(id).agent!;
    expect(agent).toBeDefined();
    expect(file(id).checklist.find((i) => i.type === "DO")?.owner).toBe(agent);
    // paid on open account, no bank is named: the consignee's identity alone
    expect(deliveredAgainst(file(id), st).en).toBe("the identity of the consignee the air waybill names");
    expect(file(id).events.some((e) => /airline's cargo agent/.test(e.action.en))).toBe(true);
  });

  it("a forwarder in Kuwait issues the delivery order for its own air waybill", () => {
    const id = open({ mode: "air", post: "airport", billKind: undefined });
    expect(file(id).agent).toBe("wafra");
  });

  it("by land there is none: the truck delivers to the consignee", () => {
    const id = open({ mode: "land", post: "salmi", country: "SA", forwarder: undefined, billKind: undefined, incoterm: "DAP" });
    expect(() => COMMANDS.correctDetails(st, imp, id, { agent: "gma" })).toThrow(expect.objectContaining({ code: "no_agent_by_land" }));
  });
});
