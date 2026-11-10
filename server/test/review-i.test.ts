import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { isOpen } from "@core/engine";
import { declarationCard } from "@core/declaration-card";
import { isLicensed, titleOf } from "@core/roles";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Person, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The by-hand run on Test after batch AI, run I (10 Nov, SF-26-01233: coffee and tea makers by sea from Ningbo, FOB, open
// account; the forwarder sends the bill of lading and its freight invoice from a link, the file goes to Kuwait Bay's
// broker). What the screens did wrongly, held here.

const AT = "2026-11-10T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

const person = (x: Partial<Person>) => ({ id: "p", org: "o", name: { en: "Bader", ar: "بدر" }, role: { en: "", ar: "" }, email: "", ...x }) as Person;

describe("run I", () => {
  it("a person's title line says each thing once: never \"Licensed customs broker · Admin · Licensed broker\"", () => {
    const bader = person({ role: { en: "Licensed customs broker", ar: "مخلّص جمركي مرخّص" }, admin: true, licence: "CB-2291" });
    expect(titleOf("broker", bader)).toEqual({ en: "Licensed customs broker · Admin", ar: "مخلّص جمركي مرخّص · مسؤول" });
    // (an access the title doesn't already say stays, and a plain repeat goes as before)
    expect(titleOf("broker", person({ role: { en: "Declarations", ar: "البيانات" }, licence: "CB-1" })).en).toBe("Declarations · Licensed broker");
    expect(titleOf("trade", person({ role: { en: "Admin", ar: "مسؤول" }, admin: true })).en).toBe("Admin");
  });

  it("a licensed broker's sheet says once what is still to come to it, and never \"you can sign it now\" while that holds the signing", () => {
    const s = st.shipments.find((x) => x.mode === "sea" && !!x.broker && x.declaration.state === "not_ready" && x.checklist.some((i) => i.type === "DO" && isOpen(i))
      && Object.values(st.people).some((p) => p.org === x.broker && isLicensed(p)))!;
    const who = Object.values(st.people).find((p) => p.org === s.broker && isLicensed(p))!;
    // (everything in and checked; the invoice with the importer, still to send on to the broker)
    s.checklist = s.checklist.map((i) => (i.type === "DO" ? i : { ...i, state: "checked", reason: undefined, doc: undefined, held: i.type === "INV" ? true : undefined }));
    const card = declarationCard(st, s, { org: s.broker!, person: who.id });
    expect(card.open?.reasons.map((x) => x.en)).toContainEqual(expect.stringMatching(/^The commercial invoice is in, with .+ to send to you$/));
    expect(card.open?.sub.en).toMatch(/^Signing waits for these\./);
    // (the signing step names what else holds it, the delivery order, and not the invoice again)
    expect(card.sign?.held.map((x) => x.en)).toEqual([expect.stringMatching(/^The delivery order isn't in yet/)]);
    expect(card.status?.en).toBe("Not ready to sign yet");
    // (with the invoice sent on, only the delivery order holds it)
    s.checklist = s.checklist.map((i) => ({ ...i, held: undefined }));
    const after = declarationCard(st, s, { org: s.broker!, person: who.id });
    expect(after.open).toBeUndefined();
    expect(after.status?.en).toBe("Approve and sign once the delivery order is in");
  });
});
