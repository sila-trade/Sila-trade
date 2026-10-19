import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { approveBlockers, flags, refusals } from "@core/procedure";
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

  it("a file the broker opens for its client waits for the client's signature, and the declaration with it", () => {
    // the supplier is the client's to name: the broker can't
    expect(() => COMMANDS.createShipment(st, broker, { ...FILE, importer: "gulf", broker: "mirqab" })).toThrow(/client names its own supplier/);
    const { exporter, ...rest } = FILE;
    const id = COMMANDS.createShipment(st, broker, { ...rest, importer: "gulf", broker: "mirqab" }) as string;
    expect(file(id).exporter).toBe("");
    expect(st.requests.some((r) => r.shipment === id && r.to === exporter)).toBe(false);
    expect(() => COMMANDS.nameSupplier(st, broker, id, exporter)).toThrow(/client names its own supplier/);
    // the client names it, and the supplier's request goes from the client
    COMMANDS.nameSupplier(st, imp, id, exporter);
    expect(file(id).exporter).toBe(exporter);
    expect(st.requests.some((r) => r.shipment === id && r.to === exporter && r.state === "open")).toBe(true);
    expect(file(id).checklist.some((i) => i.owner === "")).toBe(false);
    expect(() => COMMANDS.nameSupplier(st, imp, id, exporter)).toThrow(/has its supplier/);
    expect(file(id).broker).toBe("mirqab");
    expect(appointment(id).owner).toBe("gulf");
    expect(isOpen(appointment(id))).toBe(true);
    // prepared meanwhile, the declaration is approved only once the client has signed
    COMMANDS.prepareDeclaration(st, broker, id);
    expect(approveBlockers(st, file(id), broker).map((x) => x.code)).toContain("no_appointment");
    COMMANDS.appointBroker(st, imp, "mirqab", false, id);
    expect(appointment(id).state).toBe("checked");
    expect(approveBlockers(st, file(id), broker).map((x) => x.code)).not.toContain("no_appointment");
    expect(file(id).events.some((e) => /Appointment of .* for this shipment signed/.test(e.action.en))).toBe(true);
  });

  it("approval waits for every required document and for plain errors to be put right; any other difference flags", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", false, id);
    COMMANDS.acceptShipment(st, broker, id);
    COMMANDS.prepareDeclaration(st, broker, id);
    const codes = (xs: { code: string }[]) => xs.map((x) => x.code);
    // nothing sent yet: the documents it is made from hold the approval
    expect(codes(refusals(approveBlockers(st, file(id), broker)))).toContain("missing");
    // a plain error a check found holds it; a difference to weigh only flags
    file(id).checks = [{ key: "math", label: { en: "", ar: "" }, state: "fail", detail: { en: "Lines total 90 but the invoice says 100", ar: "" }, docs: [] },
      { key: "weights", label: { en: "", ar: "" }, state: "fail", detail: { en: "Weights differ", ar: "" }, docs: [] }];
    expect(codes(refusals(approveBlockers(st, file(id), broker)))).toContain("plain_error");
    expect(refusals(approveBlockers(st, file(id), broker)).some((x) => x.reason.en.includes("Weights"))).toBe(false);
    expect(codes(flags(approveBlockers(st, file(id), broker)))).not.toContain("plain_error");
  });

  it("signed for a shipment from a brokerage not yet the importer's: the file goes to it with that appointment once it accepts", () => {
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    m.state = "ended";
    const id = COMMANDS.createShipment(st, imp, FILE) as string;
    expect(COMMANDS.appointBroker(st, imp, "mirqab", true, id)).toBe("requested");
    expect(file(id).broker).toBeUndefined();
    expect(file(id).awaitingBroker).toBe("mirqab");
    COMMANDS.acceptAppointment(st, broker, "gulf");
    expect(file(id).broker).toBe("mirqab");
    expect(st.docs[appointment(id).doc!]).toMatchObject({ shipment: id, holder: "mirqab" });
  });

  it("a file handed to another broker stays with the one it has until that one accepts, then waits for its appointment", () => {
    const id = COMMANDS.createShipment(st, imp, { ...FILE, broker: "mirqab" }) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", false, id);
    COMMANDS.acceptShipment(st, broker, id);
    st.mandates.push({ id: "MDT-GULF-BAHAR", importer: "gulf", broker: "bahar", state: "active", from: AT, shareWithCustoms: true });
    COMMANDS.correctDetails(st, imp, id, { broker: "bahar" });
    expect(file(id)).toMatchObject({ broker: "mirqab", awaitingBroker: "bahar" });
    const n = st.notices.length;
    COMMANDS.acceptShipment(st, { org: "bahar", person: "p-ali" }, id);
    expect(file(id).broker).toBe("bahar");
    expect(st.notices.slice(0, st.notices.length - n).some((x) => x.org === "mirqab" && /went to another broker/.test(x.title.en))).toBe(true);
    expect(isOpen(appointment(id))).toBe(true);
    COMMANDS.appointBroker(st, imp, "bahar", false, id);
    expect(st.docs[appointment(id).doc!].holder).toBe("bahar");
  });

  it("each shipment is the broker's to accept or decline, from a client it serves already", () => {
    // signed from the file, as the screens do: the shipment waits for the broker's answer, in its requests
    const id = COMMANDS.createShipment(st, imp, FILE) as string;
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    expect(file(id).broker).toBeUndefined();
    expect(file(id)).toMatchObject({ awaitingBroker: "mirqab" });
    expect(st.notices.some((x) => x.org === "mirqab" && x.title.en.endsWith(`asks you to clear shipment ${id}`))).toBe(true);
    // only the brokerage asked answers it
    expect(() => COMMANDS.acceptShipment(st, { org: "bahar", person: "p-ali" }, id)).toThrow(/doesn't wait for your answer/);
    expect(() => COMMANDS.acceptShipment(st, imp, id)).toThrow(/doesn't wait for your answer/);
    // declined, with its reason: the client is told and chooses another broker; nothing of the file went to the broker
    const n = st.notices.length;
    COMMANDS.declineShipment(st, broker, id, "No capacity at Shuwaikh this month");
    expect(file(id).broker).toBeUndefined();
    expect(file(id).awaitingBroker).toBeUndefined();
    expect(file(id).customs.shared).toBe(false);
    expect(st.notices.slice(0, st.notices.length - n).some((x) => x.org === "gulf" && /declined shipment/.test(x.title.en))).toBe(true);
    expect(file(id).events.some((e) => /declined the shipment: No capacity/.test(e.action.en))).toBe(true);
    expect(() => COMMANDS.acceptShipment(st, broker, id)).toThrow(/doesn't wait for your answer/);
    // asked again and accepted: the file is the broker's with the appointment signed for it, and goes to customs as consented
    COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    COMMANDS.acceptShipment(st, broker, id);
    expect(file(id).broker).toBe("mirqab");
    expect(appointment(id).state).toBe("checked");
    expect(file(id).customs.shared).toBe(true);
  });

  it("a shipment the broker opens for its client is its own: nothing to accept", () => {
    const { exporter: _e, ...rest } = FILE;
    const id = COMMANDS.createShipment(st, broker, { ...rest, importer: "gulf", broker: "mirqab" }) as string;
    expect(file(id).broker).toBe("mirqab");
    expect(file(id).awaitingBroker).toBeUndefined();
  });
});
