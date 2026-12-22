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

describe("a brokerage the importer invited for one file, then replaced", () => {
  it("loses its unsigned invitation for that file: the file no longer offers it (audit t3-25)", () => {
    const imp = { org: "gulf", person: "p-fatima" }, FILE = "SF-26-0418";
    const s = st.shipments.find((x) => x.id === FILE)!;
    delete s.broker;
    const first = COMMANDS.inviteBroker(st, imp, "Najma Clearing", "desk@najma-clearing.example", FILE)!;
    expect(st.mandates.some((m) => m.broker === first && m.file === FILE && m.state === "pending")).toBe(true);
    const second = COMMANDS.inviteBroker(st, imp, "Wafra Clearing", "desk@wafra-clearing.example", FILE)!;
    expect(s.awaitingBroker).toBe(second);
    expect(st.mandates.some((m) => m.broker === first && m.file === FILE && m.state === "pending")).toBe(false);
    expect(st.mandates.some((m) => m.broker === second && m.file === FILE && m.state === "pending")).toBe(true);
  });
});

describe("an agent at arrival typed again by its name", () => {
  it("is the same company, never a second of the same name (audit t3-18)", () => {
    const imp = { org: "gulf", person: "p-fatima" };
    const past = new Date(Date.parse(AT) - 86_400_000).toISOString();
    setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const files = ["SF-26-0418", "SF-26-0412"].map((id) => st.shipments.find((x) => x.id === id)!);
    for (const s of files) s.eta = past;
    COMMANDS.askForOrder(st, imp, files[0].id, { name: "Harbour Line Agencies Co.", email: "do@harbour-agencies.example", country: "KW" });
    COMMANDS.askForOrder(st, imp, files[1].id, { name: "Harbour Line Agencies Co", email: "ops@harbour-agencies.example", country: "KW" });
    expect(files[1].agent).toBe(files[0].agent);
    expect(Object.values(st.orgs).filter((o) => /harbour line agencies/i.test(o.name.en))).toHaveLength(1);
  });
});

describe("a company that registered and changed its mind", () => {
  it("closes before Sila has verified it, its papers never given (audit t1-28)", () => {
    const r = COMMANDS.registerCompany(st, null, { kind: "trading", name: "Abdali Farms Trading", cr: "661203", city: "Abdali", email: "office@abdali-farms.example", licence: "IL-2026-6612", customsCode: "661203",
      person: { name: "Hamad Al-Shammari", role: "Owner", email: "hamad@abdali-farms.example" } });
    COMMANDS.joined(st, r);
    COMMANDS.closeCompany(st, r);
    expect(st.orgs[r.org].removed?.reason).toBe("Closed by the company");
  });
});
