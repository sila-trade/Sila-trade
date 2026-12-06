import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { approveBlockers } from "@core/procedure";
import { flags, refusals } from "@core/refuse";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Customs' question still open as the broker approves (audit PRC-08): customs may hold the goods and ask for supporting
// documents (GCC Common Customs Law Art. 58), and its pre-arrival question was nowhere at approval: the declaration was
// approved and filed past it, and nothing recorded that it was. It is now flagged at approval, never holding it (the
// owner's rule: a full prohibition blocks, everything else flags), and kept on the file if the broker goes ahead.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const broker = () => ({ org: "mirqab", person: Object.values(st.people).find((p) => p.org === "mirqab" && !p.left && p.licence)!.id });
function draft(): Shipment {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD",
    incoterm: "CFR Shuwaikh", codes: ["940330100000"], payment: "open", billKind: "swb", share: true, broker: "mirqab" } as never) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  s.broker = "mirqab";
  s.declaration.state = "draft";
  return s;
}
const ask = (s: Shipment, org: string | undefined, en: string) =>
  s.customs.questions.push({ id: `Q-${s.customs.questions.length}`, by: "p-officer", ...(org ? { org } : {}), at: "2026-09-28T07:00:00.000Z", text: { en, ar: en }, state: "open" });

describe("a question customs or an agency asked, still open at approval", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("customs': flagged, naming customs, the day and the question; the approval not held by it", () => {
    const s = draft();
    ask(s, undefined, "Confirm the marks on the cartons");
    const bs = approveBlockers(st, s, broker());
    const f = flags(bs).find((x) => x.code === "question_open")!;
    expect(f.reason.en).toMatch(/asked a question on 28 Sept 2026 that is still open: Confirm the marks on the cartons$/);
    expect(refusals(bs).map((x) => x.code)).not.toContain("question_open");
  });

  it("an agency's: flagged too; answered: no longer", () => {
    const s = draft();
    ask(s, "pafn", "Which cold store?");
    expect(flags(approveBlockers(st, s, broker())).some((x) => x.code === "question_open")).toBe(true);
    s.customs.questions[0].state = "answered";
    expect(approveBlockers(st, s, broker()).some((x) => x.code === "question_open")).toBe(false);
  });
});
