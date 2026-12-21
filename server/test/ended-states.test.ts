import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { clientPage } from "@core/client-page";
import { resetEnv, setEnv } from "@core/env";
import { partnersPage } from "@core/partners-page";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { Me, Shipment, State } from "@core/types";
import { viewFor } from "@core/view";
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
    expect(page?.appointed?.since.en).toBe("1 Oct 2026");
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
