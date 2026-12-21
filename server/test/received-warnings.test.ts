import { describe, expect, it } from "vitest";
import { receivedWarnings, ownWarnings } from "@core/doc-words";
import type { ChecklistItem, Shipment } from "@core/types";

// What the checks flag on a document another company sent is said on its row to the importer or broker that can send
// it back (run C4, 14 December: an insurance certificate on clauses (C) under CIP read "Checked" under "Done"). Its
// sender sees it as its own (ownWarnings); once sent back, the reason is said instead.

const check = { key: "insurance", label: { en: "Insurance", ar: "التأمين" }, state: "warn", detail: { en: "Covers on clauses (C); under CIP the seller insures on at least clauses (A).", ar: "تغطي الشروط (ج)." }, docs: ["D1"] };
const row = (over: Partial<ChecklistItem> = {}) => ({ key: "k", type: "INSCERT", owner: "ningbo", state: "checked", doc: "D1", ...over }) as ChecklistItem;
const file = (it: ChecklistItem) => ({ checks: [check], checklist: [it] }) as unknown as Shipment;

describe("a flagged document is said to the party that can return it", () => {
  it("the importer reads the warning and that it can return it; its sender reads it as its own; sent back, neither", () => {
    const it = row(), s = file(it);
    const mine = receivedWarnings(s, it, "gulf", true);
    expect(mine).toHaveLength(1);
    expect(mine[0].en).toMatch(/^Covers on clauses \(C\); under CIP .*\(A\)\. If it needs correcting, return it to its sender$/);
    expect(receivedWarnings(s, it, "gulf", false)[0].en).not.toMatch(/return it/);
    expect(receivedWarnings(s, it, "ningbo", true)).toEqual([]);
    expect(ownWarnings(s, it, "ningbo")).toHaveLength(1);
    const back = row({ state: "needs_correction", reason: { en: "Clauses (A), please", ar: "الشروط (أ)" } });
    expect(receivedWarnings(file(back), back, "gulf", true)).toEqual([]);
  });
});
