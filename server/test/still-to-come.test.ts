import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { standsCard } from "@core/customs-card";
import { stillToCome } from "@core/rows";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What is still to come is one rule (rows.ts stillToCome): the row is open and no document is filed in it. A document in
// and sent back for correction is in, to be corrected. Audit PS-01 (reopening SCR-007): SCR-007's fix put the rule in
// the Documents tab only; customs' review card kept its own copy (every open row) and told the officer that documents
// it had were "still to come". The copies are gone: every list, count and sentence calls the one rule.

const AT = "2026-12-07T09:00:00.000Z";
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
const sentence = (card: unknown) => /prepares the declaration from the documents: the ([^"]*?) (is|are) still to come/.exec(JSON.stringify(card))?.[1] ?? "";

describe("still to come", () => {
  it("is an open row with no document in it; a document in and sent back is not", () => {
    expect(stillToCome({ state: "to_submit" })).toBe(true);
    expect(stillToCome({ state: "needs_correction" })).toBe(true);
    expect(stillToCome({ state: "needs_correction", doc: "d1" })).toBe(false);
    expect(stillToCome({ state: "in_review", doc: "d1" })).toBe(false);
    expect(stillToCome({ state: "checked", doc: "d1" })).toBe(false);
    expect(stillToCome(undefined)).toBe(false);
  });

  it("customs' review card never names a document already in as still to come (seeded SF-26-0416, PS-01)", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0416")!;
    const inAndFlagged = s.checklist.filter((i) => i.doc && i.state === "needs_correction").map((i) => i.label.en.toLowerCase());
    expect(inAndFlagged).toContain("bill of lading");
    const said = sentence(standsCard(st, s, { org: "kgac", person: "p-noura" })).toLowerCase();
    for (const name of inAndFlagged) expect(said, name).not.toContain(name.replace(/ \(.*\)$/, ""));
  });

  it("nor the invoice and packing list once the duplicate check sends them back (as the stand showed SF-26-0416)", () => {
    const st = seed(AT);
    const s = st.shipments.find((x) => x.id === "SF-26-0416")!;
    for (const it of s.checklist.filter((i) => i.type === "INV" || i.type === "PL")) it.state = "needs_correction";
    const said = sentence(standsCard(st, s, { org: "kgac", person: "p-noura" }));
    expect(said).not.toMatch(/commercial invoice|packing list/i);
  });

  it("is written out by hand nowhere: every reader calls stillToCome", () => {
    // (an open row "and no document" spelled on the spot: the copy that let SCR-007 come back as PS-01)
    const web = path.resolve(__dirname, "../../web/src");
    const copy = /isOpen\((\w+)\) && !(?:\1\.doc\b|docIn\(\1\))|!(?:(\w+)\.doc|docIn\((\w+)\)) && isOpen\((?:\2|\3)\)/;
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name)) fs.readFileSync(p, "utf8").split("\n").forEach((l, i) => { if (copy.test(l)) hits.push(`${path.relative(web, p)}:${i + 1}`); });
      }
    };
    walk(web);
    expect(hits).toEqual([]);
  });
});
