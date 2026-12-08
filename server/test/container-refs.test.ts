import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { containerList, runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// The transport references as the sender typed them (audit DAT-08): every container kept, each one that isn't a
// container number said, and an air waybill number that isn't the airline's prefix and an eight-digit serial.

const supplier = { org: "ningbo", person: "p-chen" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const open = (mode: "sea" | "air") => COMMANDS.createShipment(st, importer, { mode, country: "CN", post: mode === "sea" ? "shuwaikh" : "airport", exporter: "ningbo", currency: "USD", incoterm: mode === "sea" ? "CFR Shuwaikh" : "CPT Kuwait Airport", payment: "open", ...(mode === "sea" ? { billKind: "paper" as const } : {}), share: true, etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", codes: ["940542000000"] }) as string;
const f = (id: string) => st.shipments.find((x) => x.id === id)!;
const refs = (id: string) => runChecks(st, f(id)).find((c) => c.key === "references");

describe("container numbers as typed", () => {
  it("keeps every entry, in order: the ISO ones as numbers, anything else as typed", () => {
    expect(containerList("MSKU 123456-5, TGHU7654321\nMSKU12345")).toEqual(["MSKU1234565", "TGHU7654321", "MSKU12345"]);
    // a size, a remark or "and" beside a number isn't another container
    expect(containerList("MSKU1234565 (40HC) and TGHU 765432 1 20' GP; CSQU3054383 45G1")).toEqual(["MSKU1234565", "TGHU7654321", "CSQU3054383"]);
    expect(containerList("")).toEqual([]);
  });
});

describe("the transport references check", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed("2026-10-01T09:00:00.000Z"); });

  it("says each container that isn't a container number, and still checks the good ones' digits", () => {
    const id = open("sea");
    f(id).refs.container = "CSQU3054383, CSQU305438, ABCD1234567, MSKU1234560";
    FORM.submitDocument(st, supplier, id, f(id).checklist.find((i) => i.type === "BL")!.key, { name: "BL.pdf", size: 1000 }, "link", undefined, { number: "GRL26DMM0533", consignee: "gulf" });
    const c = refs(id)!;
    expect(c.state).toBe("warn");
    expect(c.detail.en).toContain("CSQU305438 on the B/L isn't a container number: four letters (the owner's three, then U, J or Z), six digits and a check digit");
    // the fourth letter is the category: D is none
    expect(c.detail.en).toContain("ABCD1234567 on the B/L isn't a container number");
    expect(c.detail.en).toContain("MSKU1234560 on the B/L: its check digit should be");
    expect(c.detail.en).not.toContain("CSQU3054383");
    expect(c.detail.ar).toContain("CSQU305438 في سند الشحن ليس رقم حاوية");
  });

  it("all well formed: their check digits hold", () => {
    const id = open("sea");
    f(id).refs.container = "CSQU3054383";
    FORM.submitDocument(st, supplier, id, f(id).checklist.find((i) => i.type === "BL")!.key, { name: "BL.pdf", size: 1000 }, "link", undefined, { number: "GRL26DMM0533", consignee: "gulf" });
    expect(refs(id)).toMatchObject({ state: "pass", detail: { en: "Container CSQU3054383: check digits hold" } });
  });

  it("an air waybill number of the wrong length is said", () => {
    const id = open("air");
    FORM.submitDocument(st, supplier, id, f(id).checklist.find((i) => i.type === "AWB")!.key, { name: "AWB.pdf", size: 1000 }, "link", undefined, { number: "176-1234567", consignee: "gulf" });
    const c = refs(id)!;
    expect(c.state).toBe("warn");
    expect(c.detail.en).toBe("176-1234567 on the air waybill isn't the airline's three-digit prefix and an eight-digit serial");
    expect(c.detail.ar).toBe("176-1234567 في وثيقة الشحن الجوي ليس بادئة شركة الطيران من ثلاثة أرقام ثم رقماً تسلسلياً من ثمانية أرقام");
  });
});
