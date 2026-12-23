import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REQUIREMENTS } from "@core/regulation";

// PAI's notices to importers on its Tabeq page (items 5 to 10 of the held page; 1 to 4 describe its services) are each
// read by a rule that cites the item: the library held six notices and no rule read them (round 2 FG-114).
const page = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/law/pai-imported-conformity.json"), "utf8")) as { provisions: { id: string }[] };

describe("every PAI notice is read by a rule (FG-114)", () => {
  it("items 5 to 10", () => {
    const cited = new Set(REQUIREMENTS.flatMap((r) => r.cite.filter((c) => c.law === "pai-imported-conformity" && !!c.art).map((c) => c.art!)));
    const notices = page.provisions.map((p) => p.id).filter((id) => Number(id) >= 5);
    expect(notices.length).toBe(6);
    expect(notices.filter((id) => !cited.has(id))).toEqual([]);
  });
});
