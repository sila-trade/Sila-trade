import { fileSteps } from "@core/workflow/act-plan";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eblIssuerOf } from "@core/bills";
import { resetEnv, setEnv } from "@core/env";
import { askedDueWords, eblRegisterWords } from "@core/link-words";
import { creditOf, presentBy } from "@core/bank";
import { deskStep } from "@core/desk-card";
import { viewFor } from "@core/view";
import { issueDeliveryWords } from "@core/sheet-words";
import { deliveredAgainst, dueAt } from "@core/engine";
import { goodsName, lineName, lineOf, officialAr } from "@core/tariff";
import { DOC } from "@core/catalog";
import { kwDay } from "../../web/src/lib/format";

import { STEP } from "@core/process";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The by-hand run on Test after batch AF, run F (10 Nov, SF-26-01231: cookware and sinks from a new Chinese supplier,
// CIF Shuwaikh Port, a letter of credit, an electronic bill of lading to the bank's order). What the screens did wrongly,
// held here.

const AT = "2026-11-10T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("run F", () => {
  it("each party an eBL passes through reads its own act when it registers: the shipper never reads that it issues the eBL", () => {
    const base = st.shipments[0];
    const s = { ...base, exporter: "sup-x", bl: { ...(base.bl ?? {}), kind: "ebl", issuer: "line-x" } } as unknown as Shipment;
    expect(eblIssuerOf(s)).toBe("line-x");
    expect(eblRegisterWords(s, "line-x").en).toMatch(/ Register before you issue the eBL\.$/);
    expect(eblRegisterWords(s, "sup-x").en).toMatch(/ Register before the eBL is issued to you\.$/);
    expect(eblRegisterWords(s, "agent-x").en).toMatch(/ Register before the eBL reaches you\.$/);
    expect(eblRegisterWords(s, "sup-x").ar).toMatch(/وسجّلوا قبل أن يصدر سند الشحن الإلكتروني إليكم\.$/);
    for (const org of ["sup-x", "agent-x"]) expect(eblRegisterWords(s, org).en).not.toMatch(/you issue/);
    // (its issuer has nothing to send before it registers: the eBL is its document; manual run 10, M138)
    expect(eblRegisterWords(s, "line-x").en).not.toMatch(/Send your documents/);
    expect(eblRegisterWords(s, "line-x").ar).toMatch(/صلة\. سجّلوا قبل أن تصدروا سند الشحن\.$/);
    expect(eblRegisterWords(s, "sup-x").en).toMatch(/Send your documents now\. Register before/);
  });

  it("the order's step is the supplier's, named for its act: never 'The purchase order' by the supplier", () => {
    const s = st.shipments.find((x) => x.exporter && !x.shippedAtOpening)!;
    const order = fileSteps(st, s, Date.parse(AT)).find((x) => x.key === "order")!;
    expect(order.who).toEqual([s.exporter]);
    expect(STEP.order.title).toEqual({ en: "Order acceptance", ar: "قبول الطلب" });
    // the broker's step isn't named as its one row, the appointment (D377)
    expect(STEP.papers.title.en).not.toBe(DOC.MANDATE.name.en);
    expect(STEP.papers.title).toEqual({ en: "The customs broker", ar: "المخلّص الجمركي" });
  });

  it("under a credit, a document it calls for is due by the credit's last day to present, said so: never 'Before shipping' beside a day after the goods ship", () => {
    const s = st.shipments.find((x) => x.payment === "lc" && presentBy(st, x))!;
    const by = presentBy(st, s)!, now = Date.parse(AT);
    const ins = { key: "x-ins", type: "INSCERT", label: { en: "Insurance certificate", ar: "شهادة التأمين" }, owner: s.exporter, due: "before_shipping", dueAt: by, dueFrom: "presentBy", state: "to_submit" } as const;
    const w = askedDueWords(st, s, ins as never, now)!;
    expect(w.en).toMatch(/^Present by \d{1,2} \w{3} \d{4} \(/);
    expect(w.en).not.toMatch(/Before shipping/);
    expect(w.ar).toMatch(/^تُقدَّم بحلول /);
    // a line issuing the bill for the seller: needed by then, never "Before arrival" beside a day after the goods arrive
    const bl = { ...ins, key: "x-bl", type: "BL", label: { en: "Bill of lading", ar: "سند الشحن" }, owner: "line-x", due: "before_arrival" };
    expect(askedDueWords(st, s, bl as never, now)!.en).toMatch(/^Needed by \d{1,2} \w{3} \d{4} \(/);
    // the bill due by the credit's latest shipment date (MT700 44C), said so: never "Before arrival" beside it (C15, N180)
    const ship = new Date(Date.parse(by) - 20 * 86_400_000).toISOString();
    st.docs[creditOf(st, s)!.doc].latestShipment = ship;
    const shipped44 = askedDueWords(st, s, { ...bl, dueAt: ship, dueFrom: "shipBy" } as never, now)!;
    expect(shipped44.en).toMatch(/^Latest shipment date · \d{1,2} \w{3} \d{4} \(/);
    expect(shipped44.ar).toMatch(/^آخر موعد للشحن · /);
    // the line itself doesn't see the credit (view.ts: no payment terms, no credit): needed by the day, never "Before
    // arrival" beside a day weeks before the goods arrive (C15, N183)
    const asLine = { ...s, payment: undefined } as Shipment;
    const lineSees = askedDueWords({ docs: {} }, asLine, { ...bl, dueAt: ship, dueFrom: "shipBy" } as never, now)!;
    expect(lineSees.en).toMatch(/^Needed by \d{1,2} \w{3} \d{4} \(/);
    expect(lineSees.en).not.toMatch(/Before arrival/);
    // a day that isn't the credit's: its milestone beside it only when the day isn't after the milestone's own (M153: the
    // invoice under a credit read "Before shipping · 13 Nov" for goods shipped on 30 October, due by customs' day)
    // (each day with the reason the one formula gives it, actions.ts redue: the page says the reason, never guesses it)
    const at = (iso: string, dueFrom: string) => askedDueWords(st, s, { ...ins, dueAt: iso, dueFrom } as never, now)!;
    const shipped = dueAt("before_shipping", s)!, before = dueAt("before_arrival", s)!;
    expect(kwDay(shipped) < kwDay(before) && kwDay(before) < kwDay(by)).toBe(true);
    expect(at(shipped, "milestone").en).toMatch(/^Before shipping · /);
    expect(at(before, "arrival").en).toMatch(/^Before arrival · /);
    expect(at(before, "arrival").ar).toMatch(/^قبل الوصول · /);
  });

  it("the invoice under a credit is due by customs' day before arrival and says so on the seller's row (M153)", () => {
    const s = st.shipments.find((x) => x.payment === "lc" && presentBy(st, x) && x.checklist.some((i) => i.type === "INV" && i.owner === x.exporter && i.due === "before_shipping"))!;
    const inv = s.checklist.find((i) => i.type === "INV" && i.owner === s.exporter)!;
    const it2 = { ...inv, doc: undefined, state: "to_submit", dueAt: dueAt("before_arrival", s), dueFrom: "arrival" } as never;
    const w = askedDueWords(st, s, it2, Date.parse(AT))!;
    expect(w.en).toMatch(/^Before arrival · /);
    expect(w.en).not.toMatch(/Before shipping/);
  });

  // a bank's line on its desk for a file (titles.tsx BankDesk), as one of its people reads it at `at` (its view made then)
  const desk = (s: Shipment, at: number) => {
    setEnv({ now: () => at });
    const bank = s.bank!, person = Object.values(st.people).find((p) => p.org === bank && !p.left)!, v = viewFor(st, bank);
    return deskStep(v.shipments.find((x) => x.id === s.id)!, { ws: "trade", org: v.orgs[bank], person: v.people[person.id], actor: { org: bank, person: person.id }, admin: true, licensed: true, st: v } as never,
      at, { L: (x: { en: string }) => x.en, lang: "en", tx: (en: string) => en } as never);
  };

  it("the bank's desk reads its step on the file: the credit settled, it releases the documents; nothing else of its own", () => {
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!.id;
    const s = Object.assign(st.shipments[0], { payment: "lc", bank }) as Shipment;
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-F2", shipment: s.id, to: bank, org: s.exporter, docs: [], at: AT, presentedAt: AT, received: true,
      acts: [{ kind: "complying", at: AT, ref: "STB-HON-F2" }], advice: { at: AT, ref: "STB-PAY-F2", currency: "USD", amount: 33900 }, drawee: { pay: true, at: AT, by: "p-x" } } as never];
    expect(desk(s, Date.parse(AT))).toBe(`Release the documents to ${st.orgs[s.importer].short.en}`);
  });

  it("the collecting bank's desk: nothing to act on for a draft accepted and not due yet; due, it records the payment", () => {
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!.id;
    const s = Object.assign(st.shipments[0], { payment: "cad", collection: "da", bank }) as Shipment;
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-F1", shipment: s.id, to: bank, org: s.exporter, docs: [], at: AT, presentedAt: AT, received: true,
      acts: [{ kind: "accepted", at: AT, ref: "STB-ACC-F1", maturity: "2027-01-09T00:00:00.000Z" }] } as never];
    expect(desk(s, Date.parse(AT))).toBeUndefined();
    expect(desk(s, Date.parse("2027-01-09T09:00:00.000Z"))).toBe("Record the draft's payment");
  });

  it("the payment step under a credit is the supplier's, the bank's and the importer's: the importer settles", () => {
    const s = { ...st.shipments.find((x) => x.payment === "lc")!, bank: Object.values(st.orgs).find((o) => o.kind === "bank")!.id };
    const pay = fileSteps(st, s, Date.parse(AT)).find((x) => x.key === "payment")!;
    expect(pay.who).toEqual([s.exporter, s.bank, s.importer]);
  });

  it("the line issuing the delivery order reads the eBL surrendered to it as surrendered to you; everyone else, to it", () => {
    const s = { ...st.shipments[0], mode: "sea", billKind: "ebl", docs: [], bankHold: undefined } as Shipment;
    expect(issueDeliveryWords(st, s).en).toBe("You issue it against the eBL surrendered to you, once your charges are paid.");
    expect(issueDeliveryWords(st, s).ar).toMatch(/إليكم/);
    expect(deliveredAgainst(s, st).en).toBe("the eBL surrendered to it");
  });

  it("the Arabic goods name is the government's published text, never reworded; two lines' names set apart whole", () => {
    // (the owner, 10 November: the Arabic comes from the government's own tariff; run F's rewording, "و" joined and the
    // material said once, is withdrawn)
    const pots = lineOf("732393000000")!, sinks = lineOf("732410000002")!;
    // (each line's whole name is the published text; the goods' short name cuts it, goods-name-arabic.test.ts)
    expect(lineName(pots).ar).toBe(officialAr(pots));
    expect(lineName(sinks).ar).toBe(officialAr(sinks));
    expect(goodsName([pots, sinks]).ar).toBe(`${goodsName([pots]).ar}؛ ${goodsName([sinks]).ar}`);
    expect(goodsName([pots, sinks]).en).toBe("Table, kitchen or other household articles and washing sinks of stainless steel");
  });
});
