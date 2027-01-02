import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { advancePending, proformaPending } from "@core/bank";
import { PAYMENTS } from "@core/catalog";
import { throughBanks } from "@core/types";
import { checklistCard } from "@core/checklist-card";
import { dealMeansWords, openingWords, orderGoesWords } from "@core/goods-words";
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
    for (const { k } of PAYMENTS.filter((p) => !throughBanks({ payment: p.k }))) {
      st = seed(AT);
      const sup = offSupplier();
      const id = open({ exporter: sup, payment: k, ...(k === "cad" ? { collection: "dp" } : {}), etd: "2026-10-10", eta: "2026-10-30" });
      const s = file(id);
      expect(s.supplierOff, k).toBe(imp.org);
      expect(asked(id, sup), k).toEqual([]);
      expect(st.mails.filter((m) => m.to === sup), k).toEqual([]);
      expect(proformaPending(s) || advancePending(s), k).toBe(false);
      const owed = s.checklist.filter((i) => i.owner === sup);
      // (its commercial invoice among them: required as on any file)
      expect(owed.some((i) => i.type === "INV"), k).toBe(true);
      // (on the opener's checklist none of them waits on the supplier: each is the opener's own to send)
      const card = checklistCard(st, s, imp.org, Date.parse(AT)).data;
      expect(card.othersNow.filter((i) => i.owner === sup).map((i) => i.type), k).toEqual([]);
      expect(owed.filter((i) => card.open.includes(i)).every((i) => card.mineNow.includes(i) || card.later.includes(i)), k).toBe(true);
      for (const i of owed) {
        expect(rowSender(s, i), `${k} ${i.type}`).toBe(imp.org);
        expect(submitBlockers(st, s, imp, i).filter((x) => x.code === "not_yours"), `${k} ${i.type}`).toEqual([]);
      }
    }
  });
  it("the opening says so under every payment and booking: nothing goes to it, no deal waits, its dates are the opener's", () => {
    const sup = { en: "Harbin Lamps Co.", ar: "Harbin Lamps Co." };
    for (const { k } of PAYMENTS.filter((p) => !throughBanks({ payment: p.k }))) for (const client of [false, true]) {
      expect(orderGoesWords({ name: sup.en, payment: k, docs: 4, client, off: true }).en, k).toMatch(/^Nothing is sent to/);
      // (the deal's own line, the proforma first, is left out: Sila waits on no deal)
      const on = dealMeansWords({ incoterm: "CIF", payment: k, client }, sup), off = dealMeansWords({ incoterm: "CIF", payment: k, client, off: true }, sup);
      expect(off.length, k).toBe(on.length - 1);
      for (const youBook of [false, true]) for (const fwd of [false, true])
        expect(openingWords.bookingDates({ en: "bill of lading", ar: "بوليصة الشحن" }, youBook, sup, fwd, { mode: "sea" }, true).en, `${k} ${youBook} ${fwd}`).not.toMatch(/or its forwarder adds them/);
    }
  });
  it("whatever asks the supplier to act on Sila is refused: paid through the banks, an eBL issued to it, the clearance left to it", () => {
    const acts: [string, Partial<NewShipment>][] = [...PAYMENTS.filter((p) => throughBanks({ payment: p.k })).map((p) => [p.k, { payment: p.k }] as [string, Partial<NewShipment>]),
      ["ebl", { billKind: "ebl" }], ["clearance", { incoterm: "DAP Shuwaikh", broker: undefined, clearance: { as: "supplier" } }]];
    for (const [k, more] of acts) {
      const sup = offSupplier();
      expect(() => open({ exporter: sup, ...more }), k).toThrow(/e-mail/);
      // (nor moved to it once open)
      const id = open({ exporter: sup, etd: "2026-10-10", eta: "2026-10-30", ...(k === "clearance" ? { incoterm: "DAP Shuwaikh", broker: undefined } : {}) });
      if (k !== "clearance") expect(() => COMMANDS.correctDetails(st, imp, id, more), k).toThrow(/e-mail/);
      else expect(() => COMMANDS.arrangeClearance(st, imp, id, { as: "supplier" }), k).toThrow(/e-mail/);
    }
  });
  it("any other company is still named by its e-mail", () => {
    expect(() => COMMANDS.inviteOrg(st, imp, "Some Forwarder", "CN", "", "forwarder")).toThrow();
  });
});
