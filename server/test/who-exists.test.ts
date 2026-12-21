import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { working } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";

// Who is at a company is who works there: an invited colleague who never signed in gets none of its e-mail, its digest
// or its clients, and stands as no one's contact, until they accept (audit t2-03, t1-32).

const AT = "2026-10-01T09:00:00.000Z";
const khalid = { org: "mirqab", person: "p-khalid" }, client = { org: "gulf", person: "p-fatima" };
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("an invited colleague, not signed in yet", () => {
  it("isn't working there: no e-mail of the company's, and no client to handle, until they accept", () => {
    const id = COMMANDS.addMember(st, khalid, { name: "Nasser Al-Ajmi", email: "nasser@almirqab.example.com" })!;
    expect(working(st.people[id])).toBe(false);
    const m = st.mandates.find((x) => x.broker === "mirqab" && x.state === "active")!;
    expect(() => COMMANDS.assignClient(st, khalid, m.id, [id])).toThrow(/hasn't accepted the invitation yet/);
    // the company is written to: its working people hear it, the invited colleague doesn't
    COMMANDS.sendMessage(st, client, "mirqab", { en: "Vessel delayed two days", ar: "تأخرت السفينة يومين" });
    const to = (p: string) => st.mails.filter((x) => x.person === p).length;
    expect(st.mails.some((x) => x.to === "mirqab")).toBe(true);
    expect(to(id)).toBe(0);
    // signed in: one of the team
    COMMANDS.joined(st, { org: "mirqab", person: id });
    expect(working(st.people[id])).toBe(true);
    COMMANDS.assignClient(st, khalid, m.id, [id]);
    expect(m.team).toEqual([id]);
  });
});
