import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { clientPage } from "@core/client-page";
import { resetEnv, setEnv } from "@core/env";
import { partnersPage } from "@core/partners-page";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { Me, Shipment, State } from "@core/types";
import { viewFor } from "@core/view";
import { brokerNextStep } from "@core/broker-words";
import { fileBadge } from "@core/list-page";
import { renderBi } from "@core/msg";
import { leadWords } from "@core/workflow/act-words";
import { FORM } from "./form";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A finished state's words for every way into it (A to Z audit B7): an appointment ended, or declined, reads as ended on
// both sides' pages, never "since" the day it began (ws2-21, ws2-22); a file whose broker came off it as the appointment
// ended says who ended it and when (t3b-11).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, mirqab = { org: "mirqab", person: "p-khalid" }, bahar = { org: "bahar", person: "p-ali" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
let st: State;
const meOf = (org: string, person: string, ws: string) => {
  const v = viewFor(st, org);
  return { st: v, org: v.orgs[org], person: v.people[person], ws, actor: { org, person }, admin: true, licensed: true } as unknown as Me;
};
const leadFor = (s: Shipment) => {
  const me = meOf(s.importer, "p-fatima", "trade"), vs = me.st.shipments.find((x) => x.id === s.id)!;
  return JSON.stringify(planFor(vs, me, Date.parse(AT), { L: (b: { en: string }) => b.en, lang: "en", tx: (en: string) => en } as never));
};

describe("an ended appointment, whichever way it ended", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

  it("declined by the broker: the importer's partners row says when, with the broker's reason (ws2-21)", () => {
    const id = COMMANDS.createShipment(st, imp, FILE) as string;
    COMMANDS.appointBroker(st, imp, "bahar", false, id);
    COMMANDS.declineAppointment(st, bahar, "gulf", "No capacity this month");
    expect(st.mandates.find((m) => m.importer === "gulf" && m.broker === "bahar")?.ended).toMatchObject({ by: "bahar", reason: "No capacity this month" });
    const row = partnersPage(meOf("gulf", "p-fatima", "trade")).brokers!.find((r) => r.data.broker === "bahar")!;
    expect(row.badge?.label.en).toBe("Declined");
    expect(row.licence?.en).toMatch(/Declined on 1 Oct 2026: No capacity this month$/);
    expect(row.licence?.en).not.toMatch(/since/);
  });

  it("ended by the broker: the importer's row and the broker's client page say when it ended; the papers went with it (ws2-21, ws2-22)", () => {
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    // (its open files closed first: the importer is on Sila, so they go back to it)
    COMMANDS.endMandate(st, mirqab, m.id);
    expect(m.ended).toMatchObject({ by: "mirqab", at: AT });
    const row = partnersPage(meOf("gulf", "p-fatima", "trade")).brokers!.find((r) => r.data.mandate === m.id)!;
    expect(row.licence?.en).toMatch(/Ended on 1 Oct 2026$/);
    const page = clientPage(meOf("mirqab", "p-khalid", "broker"), "gulf", Date.parse(AT), Date.parse(AT));
    expect(page?.appointed?.ended).toBe(true);
    expect(page?.appointed?.since?.en).toBe("1 Oct 2026");
    expect(page?.papersNone.en).toMatch(/went with the appointment/);
  });

  it("a file whose broker ended its appointment says who ended it and when, then asks for another broker (t3b-11)", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, mirqab, id);
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    COMMANDS.endMandate(st, mirqab, m.id);
    const s = st.shipments.find((x) => x.id === id)!;
    expect(s.broker).toBeUndefined();
    expect(s.brokerOff).toMatchObject({ org: "mirqab", by: "mirqab", at: AT });
    expect(leadFor(s)).toMatch(/ended its appointment on 1 Oct 2026/);
    expect(leadFor(s)).toMatch(/Choose another broker for it/);
    // another broker asked, then on the file: the line goes
    COMMANDS.appointBroker(st, imp, "bahar", false, id);
    expect(leadFor(s)).not.toMatch(/ended its appointment/);
    COMMANDS.acceptAppointment(st, bahar, "gulf");
    expect(s.broker).toBe("bahar");
    expect(s.brokerOff).toBeUndefined();
  });
});

describe("a collection returned to the seller unpaid, as the importer's broker reads it (t4-05)", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false, sandbox: true }); st = seed(AT); });
  const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
  const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
  // (the readiness audit's ws3-16 file: a D/P collection, the documents returned to the seller unpaid)
  const returned = (accept: boolean) => {
    const supplier = seat("ningbo");
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "cad", collection: "dp", billKind: "swb" } as never) as string;
    const s = () => st.shipments.find((x) => x.id === id)!;
    if (accept && s().awaitingBroker) COMMANDS.acceptShipment(st, mirqab, id);
    FORM.submitDocument(st, supplier, id, s().checklist.find((i) => i.type === "PROFORMA")!.key, pdf("P"), "link", undefined, { number: "PI-1", date: AT.slice(0, 10), currency: "USD", total: 30000 });
    COMMANDS.nameBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" });
    const bank = s().bank!; st.orgs[bank].verified = "verified";
    COMMANDS.setCollectionTerms(st, supplier, id, { account: "IN12", charges: "drawer", protest: false, onUnpaid: "hold" } as never);
    COMMANDS.answerCollection(st, seat(bank), id, true, "C-1");
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-R", shipment: id, org: "ningbo", to: bank, docs: [], acts: [{ kind: "unpaid", at: AT }, { kind: "returned", at: AT, ref: "QB-RET-1" }] } as never];
    return s();
  };

  it("its lead and desk card say where the documents went and that there is nothing to declare", () => {
    const s = returned(true);
    expect(s.broker).toBe("mirqab");
    const v = viewFor(st, "mirqab"), vs = v.shipments.find((x) => x.id === s.id)!;
    const lead = leadWords(v, vs, Date.parse(AT), "mirqab");
    expect(renderBi(lead.title, { st: v }).en).toMatch(/returned the documents to .+ unpaid$/);
    expect(renderBi(lead.body!, { st: v }).en).toMatch(/there is nothing for you to declare/);
    expect(JSON.stringify(lead)).not.toMatch(/brokerHeld/);
    expect(brokerNextStep(vs, v, "mirqab", Date.parse(AT)).text.en).toMatch(/returned the documents to .+ unpaid$/);
  });

  it("a broker only asked can't take the file on: it may decline it", () => {
    const s = returned(false);
    expect(s.awaitingBroker).toBe("mirqab");
    expect(() => COMMANDS.acceptShipment(st, mirqab, s.id)).toThrow(expect.objectContaining({ code: "collection_over" }));
    COMMANDS.declineShipment(st, mirqab, s.id, "Nothing to declare");
    expect(s.awaitingBroker).toBeUndefined();
  });
});

describe("a declined order (t3-28)", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false }); st = seed(AT); });

  it("the file's status says the order was declined, the lead's verb is the button's, and the broker asked is told", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    const s = st.shipments.find((x) => x.id === id)!;
    expect(s.awaitingBroker).toBe("mirqab");
    COMMANDS.answerOrder(st, { org: "ningbo", person: "p-chen" }, id, false, "Out of stock");
    expect(fileBadge(st, s).text.en).toBe("Order declined");
    expect(fileBadge(st, s).tone).toBe("bad");
    expect(leadFor(s)).toMatch(/or close it/);
    expect(leadFor(s)).not.toMatch(/cancel it/);
    expect(st.notices.find((n) => n.org === "mirqab" && n.href === "/broker/requests/" && /declined/.test(n.title.en))).toBeDefined();
    // closed, it reads cancelled, as before
    COMMANDS.cancelShipment(st, imp, id, "Order declined");
    expect(fileBadge(st, s).text.en).toBe("Cancelled");
  });
});
