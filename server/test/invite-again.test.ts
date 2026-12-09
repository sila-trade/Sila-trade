import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv } from "@core/env";
import { canInviteAgain } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An invitation e-mail that never went is sent again from the Team page (audit UI-06): by an admin, for a colleague
// invited and not joined yet; the server's hook sends the new link (core/hooks.ts invitePerson).

const AT = "2026-10-01T09:00:00.000Z";
const as = (org: string, person: string) => ({ org, person });
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("sending an invitation again", () => {
  it("an admin, for a colleague invited and not joined", () => {
    const id = COMMANDS.addMember(st, as("gulf", "p-fatima"), { name: "Noor Al-Sabah", email: "noor@gulfhorizon.example.com" }) as string;
    expect(st.people[id].invited).toBeTruthy();
    expect(canInviteAgain(st, as("gulf", "p-fatima"), id)).toBe(true);
    expect(COMMANDS.inviteAgain(st, as("gulf", "p-fatima"), id)).toBe(id);
  });
  it("never someone who joined, nor by someone who isn't an admin, nor another company's", () => {
    const id = COMMANDS.addMember(st, as("gulf", "p-fatima"), { name: "Noor Al-Sabah", email: "noor@gulfhorizon.example.com" }) as string;
    const member = Object.values(st.people).find((p) => p.org === "gulf" && !p.admin && !p.invited && !p.left)!;
    expect(() => COMMANDS.inviteAgain(st, as("gulf", "p-fatima"), member.id)).toThrow(expect.objectContaining({ code: "not_invited" }));
    expect(() => COMMANDS.inviteAgain(st, as("gulf", member.id), id)).toThrow(expect.objectContaining({ code: "not_invited" }));
    expect(() => COMMANDS.inviteAgain(st, as("mirqab", "p-khalid"), id)).toThrow(expect.objectContaining({ code: "not_invited" }));
  });
});
