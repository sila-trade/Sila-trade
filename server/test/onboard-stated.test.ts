import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The eBL's date on board (audit DCT-09): the line's draft is prefilled with the file's planned departure, and an eBL
// issued without the line stating another day carried that plan as its on-board notation, the date a credit's
// presentation period counts from (UCP 600 Arts. 14(c), 20(a)(ii)). The line now states the day the goods went on
// board as it issues; an amendment keeps the bill's.

const AT = "2026-11-06T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const item = (id: string, t: string) => file(id).checklist.find((x) => x.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, a: { org: string; person: string }, t: string, e: Record<string, unknown>) => FORM.submitDocument(st, a, id, item(id, t).key, pdf(`${id}-${t}`), "member", undefined, e as never);
const lines = [{ desc: { en: "Combined water heater, 50 l", ar: "سخان مياه مجمع، 50 لتراً" }, hs: "851610100002", qty: 1200, unit: "pcs", unitPrice: 260, value: 312000, netKg: 21600, grossKg: 24000, packages: 1200, origin: "CN", model: "DW-50" }];

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

/** a file whose eBL draft, planned to load on 5 November, the shipper has approved */
function drafted() {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["851610100002"], share: true, broker: "mirqab", payment: "open", billKind: "ebl" } as never) as string;
  COMMANDS.answerOrder(st, sup, id, true);
  send(id, sup, "PROFORMA", { number: "PI-1", date: "2026-11-01", currency: "USD", incoterm: "CFR", total: 312000, lines });
  send(id, sup, "INV", { number: "INV-1", date: "2026-11-04", currency: "USD", incoterm: "CFR", total: 312000, lines, payBank: "Bank of Ningbo", payBic: "BKNBCN2N", payAccount: "6201 0122 0000 1234" });
  COMMANDS.askLine(st, sup, id, "pearl");
  const line = actor("pearl");
  COMMANDS.startBl(st, line, id, "form");
  COMMANDS.saveBl(st, line, id, { number: "EBL-1", booking: "BK-1", vessel: "GULF PEARL", voyage: "1", pol: "Ningbo", onBoard: "2026-11-05T08:00:00.000Z", eta: "2026-11-25T08:00:00.000Z",
    goods: [{ desc: "Combined water heaters, 50 l", packages: 1200, kind: "cartons", grossKg: 24000, cbm: 60, hs: "851610" }], containers: [{ no: "TCLU1234568", seal: "S1" }] } as never);
  COMMANDS.sendBlForCheck(st, line, id);
  COMMANDS.answerBl(st, sup, id, true);
  return { id, line };
}
const ebl = (id: string) => st.docs[file(id).bl!.doc!];

describe("the eBL's date on board, stated by the line as it issues", () => {
  it("not stated: refused, saying the draft's day was the plan", () => {
    const { id, line } = drafted();
    expect(() => COMMANDS.issueBl(st, line, id, "ebl", true)).toThrow(expect.objectContaining({ code: "on_board_unstated" }));
    try { COMMANDS.issueBl(st, line, id, "ebl", true); } catch (e) { expect((e as Error).message).toMatch(/^State the day the goods went on board as you issue the .+: the draft's day was the planned departure$/); }
  });

  it("stated as another day than planned: the eBL carries the day stated", () => {
    const { id, line } = drafted();
    COMMANDS.issueBl(st, line, id, "ebl", true, undefined, "2026-11-04T08:00:00.000Z");
    expect(ebl(id).onBoard?.slice(0, 10)).toBe("2026-11-04");
  });
});
