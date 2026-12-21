import { describe, expect, it } from "vitest";
import { tenseSlips } from "@core/workflow/text-props";

// The walks' tense check (text-props.ts tenseSlips): a day said as still to come once it has passed. "كان عليها أن تُشحن
// بحلول" is the past ("were to ship by"), its verb under "كان … أن": no slip (the walks, 16 December, an LC reminder
// after the latest shipment date read as one).
describe("a day in the wrong tense", () => {
  const now = Date.parse("2026-10-25T09:00:00Z");
  it("flags a coming day said once it has passed, in English and Arabic", () => {
    expect(tenseSlips("The goods arrives on 21 Oct 2026", now)).toHaveLength(1);
    expect(tenseSlips("لبضاعة عليها أن تُشحن بحلول 21 أكتوبر 2026", now)).toHaveLength(1);
  });
  it("leaves the past said in the past alone", () => {
    expect(tenseSlips("for goods that were to ship by 21 Oct 2026", now)).toEqual([]);
    expect(tenseSlips("لبضاعة كان عليها أن تُشحن بحلول 21 أكتوبر 2026", now)).toEqual([]);
    expect(tenseSlips("وكان على البضاعة أن تُشحن بحلول 21 أكتوبر 2026.", now)).toEqual([]);
  });
});
