import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { canReplyQuestion } from "@core/policy";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Who may act, the same in the command as on the screen (audit CR8-003, CR8-004, CR8-006, CR10-007).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, noura = { org: "kgac", person: "p-noura" }, mariam = { org: "sila", person: "p-mariam" };
const OPEN = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", payment: "open" as const, codes: ["940330100000"] };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

describe("who may act", () => {
  it("customs marks a file reviewed before arrival only: not once the goods arrived (CR8-003)", () => {
    const s = file("SF-26-0398");
    s.eta = "2026-09-30T06:00:00.000Z";
    expect(code(() => COMMANDS.markReviewed(st, noura, s.id))).toBe("too_late");
    expect(file(s.id).customs.reviewed).toBeUndefined();
  });

  it("a suspended brokerage is given no file: opening, appointing or naming it on the file (CR8-004)", () => {
    COMMANDS.suspendOrg(st, mariam, "mirqab", "audit");
    expect(code(() => COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }))).toBe("broker_suspended");
    expect(code(() => COMMANDS.appointBroker(st, imp, "mirqab", true))).toBe("broker_suspended");
  });

  it("a file is opened only at a post Sila has (CR8-006)", () => {
    expect(code(() => COMMANDS.createShipment(st, imp, { ...OPEN, post: "nowhere", share: false }))).toBe("post_mode");
  });

  it("no answer on a cancelled file's question, and the reason given is the cancellation (CR10-007)", () => {
    const id = "SF-26-0389";
    COMMANDS.askQuestion(st, noura, id, { en: "Which vessel?", ar: "ما السفينة؟" });
    const s = file(id), q = s.customs.questions.at(-1)!;
    const importer = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id };
    expect(canReplyQuestion(st, importer, s, q)).toBe(true);
    s.cancelled = { by: "p-fatima", at: AT } as never;
    expect(canReplyQuestion(st, importer, s, q)).toBe(false);
    expect(code(() => COMMANDS.replyQuestion(st, importer, id, q.id, { en: "Here", ar: "هنا" }))).toBe("cancelled");
  });

  it("customs' question isn't answered once the importer cancelled the file (CR12-011)", () => {
    const id = "SF-26-0389";
    COMMANDS.askQuestion(st, noura, id, { en: "Which vessel?", ar: "ما السفينة؟" });
    const q = file(id).customs.questions.at(-1)!;
    file(id).cancelled = { by: "p-fatima", at: AT } as never;
    const importer = { org: file(id).importer, person: Object.values(st.people).find((p) => p.org === file(id).importer)!.id };
    expect(code(() => COMMANDS.answerQuestion(st, importer, id, q.id, { en: "MSC Aurora", ar: "MSC Aurora" }))).toBe("cancelled");
  });
});
