import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { resetEnv } from "@core/env";
import { inForce } from "@core/view";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A broker's appointment is the importer's, for one shipment: the owner's authorisation for that shipment's customs
// procedures (GCC Common Customs Law Arts. 110–111, the delivery order endorsed to the broker's name). The brokerage
// stays the importer's broker until either ends it, with no period of Sila's; each shipment's appointment is signed on it.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-mona" };
const FILE = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], payment: "open" as const, billKind: "swb" as const, share: false };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const appointment = (id: string) => file(id).checklist.find((i) => i.type === "MANDATE")!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("a broker's appointment, per shipment", () => {
  it("runs until ended: no end date, and an old end date ends nothing", () => {
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    expect(m.until).toBeUndefined();
    m.until = "2020-01-01T00:00:00.000Z";
    expect(inForce(st, "gulf", "mirqab")).toBe(true);
    COMMANDS.remindDue(st, { org: "sila", person: "p-mariam" });
    expect(m.state).toBe("active");
  });

  it("a file given to the importer's broker waits for its appointment for that shipment; signed on it, it is the file's own paper", () => {
    const a = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    // the broker accepts the shipment first: until then the file is the importer's
    expect(file(a).broker).toBeUndefined();
    expect(file(a)).toMatchObject({ awaitingBroker: "mirqab" });
    COMMANDS.acceptShipment(st, broker, a);
    expect(file(a).broker).toBe("mirqab");
    expect(isOpen(appointment(a))).toBe(true);
    expect(() => COMMANDS.submitDocument(st, imp, a, appointment(a).key, { name: "letter.pdf", size: 1000 }, "member")).toThrow();
    COMMANDS.appointBroker(st, imp, "mirqab", false, a);
    const doc = st.docs[appointment(a).doc!];
    expect(appointment(a).state).toBe("checked");
    expect(doc).toMatchObject({ type: "MANDATE", shipment: a, holder: "mirqab", issuer: "gulf" });
    expect(doc.validUntil).toBeUndefined();
    // another shipment: its own appointment, signed on it
    const b = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.acceptShipment(st, broker, b);
    expect(isOpen(appointment(b))).toBe(true);
    COMMANDS.appointBroker(st, imp, "mirqab", false, b);
    expect(appointment(b).doc).not.toBe(appointment(a).doc);
    expect(st.docs[appointment(b).doc!].shipment).toBe(b);
  });

  it("a broker doesn't open shipments: it invites its client, which opens its own and names it (the owner, 3 November)", () => {
    const { exporter: _e, ...rest } = FILE;
    expect(() => COMMANDS.createShipment(st, broker, { ...FILE, importer: "gulf", broker: "mirqab" })).toThrow(expect.objectContaining({ code: "client_opens" }));
    expect(() => COMMANDS.createShipment(st, broker, { ...rest, importer: "gulf", broker: "mirqab" })).toThrow(expect.objectContaining({ code: "client_opens" }));
    expect(() => COMMANDS.createShipment(st, broker, { ...FILE, broker: "mirqab" })).toThrow(expect.objectContaining({ code: "client_opens" }));
    // the client opens it, naming the broker it appointed
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    expect(file(id)).toMatchObject({ importer: "gulf", createdBy: "gulf" });
  });
});
