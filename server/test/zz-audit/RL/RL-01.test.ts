import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { FORM } from "../../form";

// RL-01 (reopens LW-01): the full bans by the place of loading (the boycott law, Law 21/1964 Arts. 1 and 2; the UN's
// bans on North Korea and on Somali charcoal) read only the country the importer named at opening. A file opened at
// Shanghai whose sea waybill, sent by the supplier, states it was loaded at Haifa (UN/LOCODE ILHFA) passes its origin
// check: actions.ts loadedAt takes the transport document's place of loading only when the file named none at opening,
// and engine.ts banFacts reads s.origin.from alone. The fix holds the file with the ban as soon as any transport document
// states a place of loading in a barred country. Fails on the audited commit: the origin check passes ("China on the file
// and the invoice").

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });

/** A file opened at a Chinese port, its sea waybill stating the place it was loaded at, and the invoice in. */
function loadedAt(locode: string, codes = ["520821000000"]) {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", locode: "CNSGH", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes,
    payment: "open", billKind: "swb", share: false, etd: "2026-12-05T06:00:00.000Z", eta: "2026-12-28T06:00:00.000Z" } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  const bill = s.checklist.find((i) => i.type === "BL")!, inv = s.checklist.find((i) => i.type === "INV")!;
  FORM.submitDocument(st, seller, id, bill.key, { name: "swb.pdf", size: 1000 }, "link", undefined, { number: "SWB-1", pol: locode, polCode: locode } as never);
  FORM.submitDocument(st, seller, id, inv.key, { name: "inv.pdf", size: 1000 }, "link", undefined, { number: "INV-1" } as never);
  return st.shipments.find((x) => x.id === id)!;
}
const origin = (s: ReturnType<typeof loadedAt>) => runChecks(st, s).find((c) => c.key === "origin")!;

describe("RL-01 a transport document loaded in a barred country holds the file", () => {
  it("goods of Chinese origin loaded at Haifa (sea waybill): the boycott law's ban holds the file", () => {
    const c = origin(loadedAt("ILHFA"));
    expect([c.state, c.ban]).toEqual(["fail", true]);
  });
  it("shrimps loaded at Nampo, North Korea: the UN's ban holds the file", () => {
    const c = origin(loadedAt("KPNAM", ["030617000000"]));
    expect([c.state, c.ban]).toEqual(["fail", true]);
  });
  it("the same goods loaded at Shanghai pass, as before", () => {
    expect(origin(loadedAt("CNSGH")).state).toBe("pass");
  });
});
