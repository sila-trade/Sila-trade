import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A document is sent back as its sender read it (the simulation, SIM-S2-005): the importer sent the invoice back from a
// screen still showing version 1, 0.4 s after the supplier's corrected version 2 came in, so the corrected invoice went
// back and the supplier could no longer send it. A send-back names the version read; a newer one is read first.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const inv = (id: string) => file(id).checklist.find((i) => i.type === "INV" && !i.part && !i.question)!;
const pdf = () => ({ name: "inv.pdf", size: 1000, sha256: (++n).toString(16).padStart(64, "0") });
const fans = { hs: "841451100001", desc: { en: "Table fans", ar: "مراوح طاولة" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
const send = (id: string) => FORM.submitDocument(st, seller, id, inv(id).key, pdf(), "link", undefined,
  { number: `INV-${n}`, currency: "USD", incoterm: "CIF Shuwaikh", total: 10000, marks: "GULF / KUWAIT / 1-100", lines: [fans] } as Entered);
const back = (id: string, seen?: string) => COMMANDS.returnItem(st, imp, id, inv(id).key, { en: "Check it", ar: "راجعها" }, seen);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("sending a document back", () => {
  it("refuses a send-back of a version a newer one replaced, and takes it of the version read", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
      codes: ["841451100001"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30" } as NewShipment) as string;
    send(id);
    const v1 = inv(id).doc!;
    back(id, v1);
    send(id);
    const v2 = inv(id).doc!;
    expect(v2).not.toBe(v1);
    // the importer's screen, still on version 1
    expect(() => back(id, v1)).toThrow(/newer version of this document came in/);
    expect(inv(id).state).not.toBe("needs_correction");
    // read, and still wrong: it goes back
    expect(() => back(id, v2)).not.toThrow();
    expect(inv(id).state).toBe("needs_correction");
  });
});
