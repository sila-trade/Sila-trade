import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { advancePending, proformaPending } from "@core/bank";
import { PAYMENTS } from "@core/catalog";
import { rowSender } from "@core/engine";
import { submitBlockers } from "@core/procedure";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file opened once the goods had already left (docs/build/DEFECTS.md, gap 3): the importer comes to Sila mid-shipment.
// The deal was struck long ago and, paid in advance, paid: nothing waits for the proforma or the payment, and the
// supplier is asked for its shipping documents at once.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const asked = (id: string, org: string) => st.requests.filter((r) => r.shipment === id && r.to === org).flatMap((r) => r.keys);
const open = (more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
  codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", ...more } as NewShipment) as string;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("a file opened after the goods left", () => {
  it("on open account: the supplier is asked for its shipping documents at once, not its proforma first", () => {
    const id = open({ etd: "2026-09-05", eta: "2026-09-29" });
    expect(file(id).shippedAtOpening).toBe(true);
    expect(proformaPending(file(id))).toBe(false);
    const inv = file(id).checklist.find((i) => i.type === "INV")!.key;
    expect(asked(id, "ningbo")).toContain(inv);
  });

  it("paid in advance: nothing waits for the payment, made before the goods left; the supplier is asked for everything", () => {
    const id = open({ payment: "advance", etd: "2026-09-20" });
    expect(advancePending(file(id))).toBe(false);
    const inv = file(id).checklist.find((i) => i.type === "INV")!.key;
    expect(asked(id, "ningbo")).toContain(inv);
  });

  it("opened before the goods leave: the deal still comes first", () => {
    const id = open({ etd: "2026-10-10", eta: "2026-10-30" });
    expect(file(id).shippedAtOpening).toBeUndefined();
    expect(proformaPending(file(id))).toBe(true);
    expect(asked(id, "ningbo")).toEqual([file(id).checklist.find((i) => i.type === "PROFORMA")!.key]);
  });
});

// The supplier named without its e-mail (the owner, 2 January 2027: "optional to add supplier email, and invoice and
// the rest are required regardless"): whoever opens the file holds the supplier's papers and adds them itself.
describe("a supplier named without its e-mail", () => {
  const offSupplier = () => COMMANDS.inviteOrg(st, imp, "Harbin Lamps Co.", "CN", "") as string;
  it("under every payment but a credit: nothing goes to it, nothing waits on its deal, and the opener sends all it owes", () => {
    for (const { k } of PAYMENTS.filter((p) => p.k !== "lc")) {
      st = seed(AT);
      const sup = offSupplier();
      const id = open({ exporter: sup, payment: k, ...(k === "cad" ? { collection: "dp" } : {}), etd: "2026-10-10", eta: "2026-10-30" });
      const s = file(id);
      expect(s.supplierOff, k).toBe(true);
      expect(asked(id, sup), k).toEqual([]);
      expect(st.mails.filter((m) => m.to === sup), k).toEqual([]);
      expect(proformaPending(s) || advancePending(s), k).toBe(false);
      const owed = s.checklist.filter((i) => i.owner === sup);
      // (its commercial invoice among them: required as on any file)
      expect(owed.some((i) => i.type === "INV"), k).toBe(true);
      for (const i of owed) {
        expect(rowSender(s, i), `${k} ${i.type}`).toBe(imp.org);
        expect(submitBlockers(st, s, imp, i).filter((x) => x.code === "not_yours"), `${k} ${i.type}`).toEqual([]);
      }
    }
  });
  it("under a credit: refused, as the supplier signs its proforma on Sila", () => {
    const sup = offSupplier();
    expect(() => open({ exporter: sup, payment: "lc" })).toThrow();
    // (nor moved to a credit once open)
    const id = open({ exporter: sup, etd: "2026-10-10", eta: "2026-10-30" });
    expect(() => COMMANDS.correctDetails(st, imp, id, { payment: "lc" })).toThrow(/e-mail/);
  });
  it("any other company is still named by its e-mail", () => {
    expect(() => COMMANDS.inviteOrg(st, imp, "Some Forwarder", "CN", "", "forwarder")).toThrow();
  });
});
