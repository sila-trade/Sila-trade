import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { creditOf, presentBy } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { creditFields } from "../src/reader/rules";

// Simulation SIM-S2-202. What was wrong: an Arabic credit's MT700 fields, as Sila's own packs print them (nour-20-22.cjs
// letterOfCredit: 41A "أي بنك، بالدفع", 43P "غير مسموح", 43T "غير مسموحة", 48 "21 يوماً من تاريخ الشحن"), were read by their
// English words only: 41A was put sure as "أي بنك, بالدفع" (the manner in it, "any bank" not known as any bank), and a
// credit available with "أي بنك" was taken as naming another bank, so its expiry on Kuwait's weekend kept the closed
// day (UCP 600 Art. 29(a); bank.ts creditNames).

describe("SIM-S2-202 an Arabic credit's fields read as its words say", () => {
  it("41A: any bank, by payment (the text as the reader has it: the Arabic comma made Latin)", () => {
    expect(creditFields({ "41A": "أي بنك, بالدفع" })).toMatchObject({ availableWith: "Any bank", availableBy: "sight" });
    expect(creditFields({ "41A": "ANY BANK BY NEGOTIATION" })).toMatchObject({ availableWith: "Any bank", availableBy: "negotiation" });
    expect(creditFields({ "41A": "بنك صلة التجريبي، بالقبول" })).toMatchObject({ availableWith: "بنك صلة التجريبي", availableBy: "acceptance" });
  });
  it("43P and 43T: not allowed, allowed", () => {
    expect(creditFields({ "43P": "غير مسموح", "43T": "غير مسموحة" })).toMatchObject({ partials: "not allowed", tranship: "not allowed" });
    expect(creditFields({ "43P": "مسموح", "43T": "NOT ALLOWED" })).toMatchObject({ partials: "allowed", tranship: "not allowed" });
  });
  it("48: the days to present in", () => {
    expect(creditFields({ "48": "21 يوماً من تاريخ الشحن، وضمن صلاحية الاعتماد" })).toMatchObject({ presentationDays: 21 });
    expect(creditFields({ "48": "21 DAYS AFTER THE DATE OF SHIPMENT" })).toMatchObject({ presentationDays: 21 });
  });
});

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t && !i.question)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: [...n].map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("SIM-S2-202 a credit available with any bank, in Arabic, keeps Kuwait's banking days", () => {
  it("expiring on a Friday, presented by the Sunday", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "paper" }) as string;
    COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    COMMANDS.answerOrder(st, supplier, id, true);
    FORM.submitDocument(st, supplier, id, item(id, "PROFORMA").key, pdf("pf" + id), "link", undefined, { number: "PI-1", currency: "USD", total: 30000 });
    COMMANDS.shareWithBank(st, imp, id, { name: "Sila Test Bank", email: "tester@example.com", country: "KW" }, [item(id, "PROFORMA").doc!], [item(id, "LC").key]);
    const bank = file(id).bank!, desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
    FORM.submitDocument(st, desk, id, item(id, "LC").key, pdf("lc" + id), "link", undefined, { number: "LC-77-2", date: "2026-10-01", currency: "USD", total: 30000,
      latestShipment: "2026-12-20", validUntil: "2027-01-08", availableWith: "أي بنك" });
    expect(presentBy(st, file(id))?.slice(0, 10)).toBe("2027-01-10");
    expect(creditOf(st, file(id))?.availableWith).toBe("أي بنك");
  });
});
