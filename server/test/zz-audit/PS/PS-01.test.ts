import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { standsCard } from "@core/customs-card";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// PS-01 (reopens SCR-007): customs' pre-arrival review card says documents that are in, sent back for correction, are
// "still to come". 205dbda7 fixed the Documents tab (item-words.ts notYet) but not the Review card's sentence
// (customs-card.ts standsCard: `open` takes every open item, a document in and flagged among them).
// Fails on fbaa3707: on the seeded SF-26-0416 the sentence names the bill of lading and the KUCAS report (both in,
// needs correction); on the stand, the commercial invoice and the packing list (in, sent back by the duplicate check).

const AT = "2026-12-07T09:00:00.000Z";
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
const sentence = (card: unknown) => /prepares the declaration from the documents: the ([^"]*?) (is|are) still to come/.exec(JSON.stringify(card))?.[1] ?? "";

describe("PS-01 customs' review card", () => {
  it("never names a document already in as still to come (seeded SF-26-0416)", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0416")!;
    const inAndFlagged = s.checklist.filter((i) => i.doc && i.state === "needs_correction").map((i) => i.label.en.toLowerCase());
    expect(inAndFlagged).toContain("bill of lading");
    const said = sentence(standsCard(st, s, { org: "kgac", person: "p-noura" })).toLowerCase();
    for (const name of inAndFlagged) expect(said, name).not.toContain(name.replace(/ \(.*\)$/, ""));
  });
  it("nor the invoice and packing list once the duplicate check sends them back (as the stand shows SF-26-0416)", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0416")!;
    for (const it of s.checklist.filter((i) => i.type === "INV" || i.type === "PL")) it.state = "needs_correction";
    const said = sentence(standsCard(st, s, { org: "kgac", person: "p-noura" }));
    expect(said).not.toMatch(/commercial invoice|packing list/i);
  });
});
