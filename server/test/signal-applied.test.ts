import { describe, expect, it } from "vitest";
import { gateOf, isOpen } from "@core/engine";
import { clock } from "@core/env";
import { isApproval } from "@core/process";
import { signalsOf } from "@core/signals";
import type { ChecklistItem } from "@core/types";
import { scenarioState } from "../src/core/fixtures";

// customs' signal for an approval still missing close to arrival says when the broker applied for it, and the agency's
// reference, once it has
describe("an approval applied for, not in yet", () => {
  it("names the application and its reference", () => {
    const st = scenarioState("demo");
    const s = st.shipments[0];
    // the agriculture permit, still to come
    const item: ChecklistItem = { ...s.checklist[0], key: "paaf-t", type: "PAAF", label: { en: "Agriculture permit (PAAF)", ar: "تصريح الهيئة العامة للزراعة" }, state: "to_submit", doc: undefined, progress: undefined };
    s.checklist.push(item);
    expect(isApproval(item.type) && gateOf(item) === "declaration" && isOpen(item)).toBe(true);
    s.eta = new Date(clock() + 3 * 86_400_000).toISOString().slice(0, 10);
    s.agencies = {};
    const before = signalsOf(st, s).find((x) => x.key === `approval-${item.type}`)!;
    expect(before.text.en).toMatch(/ not in yet; the goods arrive in /);
    item.progress = { appliedAt: new Date(clock() - 86_400_000).toISOString(), ref: "PAAF-PR-26-118204" };
    const after = signalsOf(st, s).find((x) => x.key === `approval-${item.type}`)!;
    expect(after.text.en).toMatch(/ applied for on \d{1,2} \w{3} \d{4} \(PAAF-PR-26-118204\), not in yet; the goods arrive in /);
    expect(after.text.ar).toMatch(/^قُدّم طلب .+ \(PAAF-PR-26-118204\) ولم يصل بعد، والبضاعة تصل خلال /);
  });
});
