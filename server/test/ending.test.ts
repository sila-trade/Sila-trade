import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { endingOf, workingDaysAfter } from "@core/ending";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// After the declaration the file goes on to the goods free to sell (docs/build/STAGE-B-PLAN.md §4.3): the duty, each
// body's decision, customs' release and the gate pass, the goods received, then the holds that outlast the release and
// the dated obligations of the bodies that act once the goods are here. The importer and its broker record each step
// with the reference the body or system gave it; a desk on Sila records its own decision.

const AT = "2026-10-01T09:00:00.000Z";
const day = (n: number) => new Date(Date.parse(AT) + n * 86_400_000).toISOString();
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" }, supplier = { org: "ningbo", person: "p-chen" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
/** A file for these goods, declared and filed in the customs system, arriving in ten days. */
const filed = (codes: string[]) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes, payment: "open", billKind: "paper", etd: day(-10), eta: day(10), share: true, broker: "mirqab" }) as string;
  const s = file(id);
  if (s.awaitingBroker) COMMANDS.acceptShipment(st, broker, id);
  s.declaration = { ...s.declaration, state: "filed", approvedAt: AT, approvedBy: "p-khalid", tempNo: "T-26-0001", filedAt: AT, duty: { amount: 120 } };
  return id;
};
const steps = (id: string) => endingOf(st, file(id)).map((x) => `${x.id}:${x.state}`);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("the file's ending", () => {
  it("is nothing before the declaration, and goes on to the goods free to sell once it is filed", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["841810000000"], payment: "open", billKind: "paper", share: true, broker: "mirqab" }) as string;
    expect(endingOf(st, file(id))).toEqual([]);
    // fridges: PAI's decision (on Sila), and the ozone approval's body, EPA, not on Sila
    const f = filed(["841810000000"]);
    expect(steps(f)).toEqual(["duty:now", "decision:pai:now", "decision:epa:now", "release:later", "gate:later", "delivered:later", "free:later"]);
  });

  it("each step is recorded by the importer or its broker with its reference, in order, until the goods are free to sell", () => {
    const id = filed(["841810000000"]);
    COMMANDS.recordStep(st, imp, id, "duty", { ref: "KGAC-PAY-26-5512" });
    expect(file(id).declaration.duty?.paidAt).toBeTruthy();
    // PAI decides on its desk (the file reached it when the goods shipped); EPA isn't on Sila: the broker records its
    // decision from its notice
    file(id).customs = { ...file(id).customs, shared: true, reachedAt: AT, agencies: ["pai"] };
    COMMANDS.recordOutcome(st, { org: "pai", person: Object.values(st.people).find((p) => p.org === "pai")!.id }, id, "released", "PAI-CA-26-0918");
    COMMANDS.recordStep(st, broker, id, "decision:epa", { ref: "EPA-OZ-26-114", kind: "released" });
    expect(steps(id)).toContain("release:now");
    COMMANDS.recordAfterFiling(st, broker, id, "release", { ref: "REL-26-77810" });
    COMMANDS.recordStep(st, broker, id, "gate", { ref: "KPA-GP-26-4410" });
    expect(steps(id)).toContain("delivered:now");
    const notices = st.notices.length;
    COMMANDS.recordStep(st, imp, id, "delivered", {});
    expect(steps(id).at(-1)).toBe("free:done");
    // the importer and its broker hear it once
    const free = st.notices.slice(0, st.notices.length - notices).filter((n) => n.title.en === `Free to sell · ${id}`);
    expect(free.map((n) => n.org).sort()).toEqual(["gulf", "mirqab"]);
  });

  it("the supplier can't record a step, nor anyone before the filing; a step is recorded once, with a reference", () => {
    const id = filed(["841810000000"]);
    expect(() => COMMANDS.recordStep(st, supplier, id, "duty", { ref: "X-123" })).toThrow(expect.objectContaining({ code: "not_yours" }));
    expect(() => COMMANDS.recordStep(st, imp, id, "duty", {})).toThrow(expect.objectContaining({ code: "bad_number" }));
    expect(() => COMMANDS.recordStep(st, imp, id, "decision:epa", { ref: "EPA-1" })).toThrow(expect.objectContaining({ code: "no_kind" }));
    expect(() => COMMANDS.recordStep(st, imp, id, "release", { ref: "REL-1" })).toThrow(expect.objectContaining({ code: "no_such_step" }));
    COMMANDS.recordStep(st, imp, id, "duty", { ref: "PAY-1" });
    expect(() => COMMANDS.recordStep(st, imp, id, "duty", { ref: "PAY-2" })).toThrow(expect.objectContaining({ code: "already_recorded" }));
    file(id).declaration.state = "approved";
    expect(() => COMMANDS.recordStep(st, imp, id, "decision:epa", { ref: "EPA-1", kind: "released" })).toThrow(expect.objectContaining({ code: "not_yours" }));
  });

  it("a refusal recorded from the body's notice turns the ending to the re-export or the destruction", () => {
    const id = filed(["841810000000"]);
    COMMANDS.recordStep(st, broker, id, "decision:epa", { ref: "EPA-OZ-26-115", kind: "refused" });
    expect(steps(id).at(-1)).toBe("disposal:now");
    COMMANDS.recordAfterFiling(st, broker, id, "reexport", { ref: "RX-26-0042" });
    expect(steps(id).at(-1)).toBe("disposal:done");
  });

  it("a desk's decision that keeps the goods holds them: in quarantine before the release, in the licensed warehouse after it", () => {
    // medicines: the Ministry of Health's release to the licensed warehouse, then its permission to circulate
    const moh = COMMANDS.addOrg(st, { org: "sila", person: Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "operator")!.id }, { kind: "agency", body: "moh", email: "drugs@moh.example" }) as string;
    const id = filed(["300410000001"]);
    file(id).agencies = { [moh]: { views: [], outcome: { kind: "released", ref: "MOH-R-1", by: "p-x", at: AT } } };
    COMMANDS.recordStep(st, imp, id, "duty", { ref: "PAY-1" });
    expect(steps(id)).toContain("decision:moh:done");
    expect(steps(id)).toContain("hold:moh:held");
    expect(steps(id).at(-1)).toBe("free:later");
    file(id).agencies![moh].outcome = { kind: "circulation", ref: "MOH-C-1", by: "p-x", at: AT };
    expect(steps(id)).not.toContain("hold:moh:held");
  });

  it("the bodies that act once the goods are here: the printed-matter deposit within ten working days of receipt, the antiquity report within three days of arrival", () => {
    const books = filed(["490199190000"]);
    COMMANDS.recordStep(st, imp, books, "duty", { ref: "PAY-1" });
    COMMANDS.recordStep(st, imp, books, "decision:moinfo", { ref: "MOI-P-1", kind: "released" });
    COMMANDS.recordAfterFiling(st, broker, books, "release", { ref: "REL-1" });
    COMMANDS.recordStep(st, broker, books, "gate", { ref: "GP-1" });
    COMMANDS.recordStep(st, imp, books, "delivered", { on: "2026-10-01" });
    const deposit = endingOf(st, file(books)).find((x) => x.id === "deposit")!;
    // received Thursday 1 October: ten working days, the Friday-Saturday weekends aside, run to Thursday 15 October
    expect([deposit.state, deposit.due?.slice(0, 10)]).toEqual(["now", workingDaysAfter("2026-10-01T09:00:00.000Z", 10).slice(0, 10)]);
    expect(workingDaysAfter("2026-10-01T09:00:00.000Z", 10).slice(0, 10)).toBe("2026-10-15");
    COMMANDS.recordStep(st, imp, books, "deposit", { ref: "DEP-26-1" });
    expect(steps(books).at(-1)).toBe("free:done");
    const antiques = filed(["970610000000"]);
    const report = endingOf(st, file(antiques)).find((x) => x.id === "antiquity")!;
    expect(report.due?.slice(0, 10)).toBe(day(13).slice(0, 10));
  });
});
