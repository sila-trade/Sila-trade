import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { OPERATOR } from "@core/gov";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// UI audit: the header's Help (web/src/components/sila/help.tsx) is shown to everyone in the trade workspace, a bank's,
// a shipping line's and a shipping agent's people among them, and says Sila's team answers. sendMessage
// (actions.ts) takes a question to Sila's team only from a trading company or a brokerage: the bank's, the line's and
// the agent's are refused with "Messages go between companies that work together on a file, or a broker and its
// client" (seen on the stand, docs/audit/2/shots/UI/help-refused-bank-en.png).

const AT = "2026-12-07T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT), help: true }); });

const ask = (a: { org: string; person: string }) => {
  try { COMMANDS.sendMessage(st, a, OPERATOR, { en: "How do we record our reference?", ar: "How do we record our reference?" }); return "sent"; }
  catch (e) { return (e as Error).message; }
};

describe("a question to Sila's team from the header's Help", () => {
  it("goes from an importer (as it should)", () => { expect(ask({ org: "dhow", person: "p-saud" })).toBe("sent"); });
  it("goes from a bank, which the Help button is shown to", () => { expect(ask({ org: "qibla", person: "p-dalal" })).toBe("sent"); });
  it("goes from a shipping agent, which the Help button is shown to", () => { expect(ask({ org: "gma", person: "p-gma" })).toBe("sent"); });
  it("goes from a shipping line, which the Help button is shown to", () => { expect(ask({ org: "pearl", person: "p-pearl" })).toBe("sent"); });
});
