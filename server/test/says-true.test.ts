import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { meanOf, shareOf } from "@core/stats";
import { briefSummaryWords } from "@core/brief-words";
import { docOn } from "@core/catalog";
import { standsCard } from "@core/customs-card";
import { msg, renderBi } from "@core/msg";
import type { State } from "@core/types";

// A sentence says what is true for the reader it is said to (the audit's group R1, 22 December): each test the fact the
// screen read wrong.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("a figure over nothing is no figure", () => {
  it("an average and a share of an empty set are none, never 0 (SIM-S3-013, FL-03)", () => {
    expect(meanOf([])).toBeUndefined();
    expect(meanOf([2, 4])).toBe(3);
    expect(shareOf(0, 0)).toBeUndefined();
    expect(shareOf(1, 4)).toBe(25);
  });
  it("the brief says no average when no file's arrival is known yet", () => {
    const said = briefSummaryWords(st, { files: 1, noticeDays: undefined, caught: 0, stake: 0, invoices: 0, signedByVerified: 0, onHold: [] } as never);
    expect(said.map((x) => x.en).join(" ")).not.toMatch(/on average/);
  });
});

describe("a document of no set type is named by its row (SIM-S2-011)", () => {
  it("one \"Other\" row on the file names the document; none names it by its type", () => {
    const s = st.shipments[0];
    s.checklist.push({ ...s.checklist[0], key: "x-insp", type: "OTHER", label: { en: "Pre-shipment inspection report", ar: "تقرير الفحص قبل الشحن" } } as never);
    expect(docOn(s, "OTHER").en).toBe("Pre-shipment inspection report");
  });
});

describe("customs reads whose act each line is (SIM-S3-016)", () => {
  it("the approval is the broker's, for filing; the filing names its number in the customs system", () => {
    const s = st.shipments.find((x) => x.broker)!;
    Object.assign(s.declaration, { state: "filed", approvedBy: Object.values(st.people).find((p) => p.org === s.broker)!.id, approvedAt: AT, tempNo: "TD-27-0000101", filedAt: AT, finalNo: "TD-27-0000101" });
    const card = standsCard(st, s, { org: "customs", person: "" } as never), labels = card.rows.map((r) => r.label.en);
    // (the number in the card's heading, its row "Filed" under it: a row never repeats its heading, audit r2 FD-110)
    expect(card.title.en).toContain("TD-27-0000101");
    expect(labels).toContain("Filed");
    expect(labels).toContain("Approved for filing");
    expect(labels).not.toContain("Approved");
  });
});

describe("a lapsed licence is flagged, never held (owner's decision 4; SIM-S1-010)", () => {
  it("the renewal note promises no approval it would block", () => {
    expect(renderBi(msg("plan.x3")).en).not.toMatch(/can be approved/);
    expect(renderBi(msg("plan.x3")).ar).not.toMatch(/اعتماد البيان/);
  });
});

describe("a dropped certificate cites the instruction that drops it (SIM-S2-007)", () => {
  it("a GCC state's national invoice: Instruction 58/2015; an invoice certifying origin: 43/2024", () => {
    const line = (by: "national" | "invoice") => renderBi(msg("history.applyInvoice.1", { label: { name: { en: "GCC certificate of origin", ar: "شهادة المنشأ الخليجية" } }, why: { msg: msg("invoice.national") }, by: { key: by } })).en;
    expect(line("national")).toMatch(/58\/2015/);
    expect(line("invoice")).toMatch(/43\/2024/);
  });
});
