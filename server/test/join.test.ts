import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { canDecideJoin, joinAsksFor } from "@core/policy";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { joinToken, linkOfToken } from "../src/auth/join";
import { installServerEnv } from "../src/core/env";

// People asking to join customs from a colleague's link (the owner, 1 November): anyone at customs makes a link (some
// days, one domain if they like), whoever opens it asks with their address confirmed, and only a head approves (the
// person then invited as an officer, under the title they gave, at the post of who made the link) or refuses. Only the
// heads of that post hear of an ask and decide it (the simulation, SIM-S3-002: every post's head heard of every ask).
// Nobody joins from the link alone.

const AT = "2026-11-01T09:00:00.000Z";
const head = { org: "kgac", person: "p-fahad" }, officer = { org: "kgac", person: "p-enezi" }, other = { org: "kgac", person: "p-shuaiba" };
const system = { org: "sila", person: "" };
let st: State;
let clock = Date.parse(AT);
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; throw e; } return null; };
const joins = () => st.orgs.kgac.joins!;

beforeAll(() => { installServerEnv(); });
beforeEach(() => { resetEnv(); clock = Date.parse(AT); setEnv({ fabricate: false, now: () => clock }); st = seed(AT); });

describe("asking to join customs from a head's link", () => {
  it("anyone at customs makes a link, a trader can't; one open link a person, at no post", () => {
    expect(refusal(() => COMMANDS.openJoinLink(st, { org: "gulf", person: "p-fatima" }, {}))).toBe("not_customs");
    expect(refusal(() => COMMANDS.openJoinLink(st, head, { days: 31 }))).toBe("join_days");
    expect(refusal(() => COMMANDS.openJoinLink(st, head, { domain: "not a domain" }))).toBe("join_domain");
    const id = COMMANDS.openJoinLink(st, head, { days: 7, domain: "@customs.example.com" }) as string;
    expect(joins().links[0]).toMatchObject({ id, by: "p-fahad", domain: "customs.example.com", until: "2026-11-08T09:00:00.000Z" });
    expect(joins().links[0].post).toBeUndefined();
    expect(st.audit.some((a) => a.ws === "customs" && /Made a link for colleagues to ask to join/.test(a.what.en))).toBe(true);
    // an officer who isn't a head invites too, with a link of its own; a person's next link switches its last one off
    const mine = COMMANDS.openJoinLink(st, officer, {}) as string;
    const again = COMMANDS.openJoinLink(st, head, {}) as string;
    expect(joins().links.find((l) => l.id === id)?.off).toBeTruthy();
    expect([mine, again].map((x) => joins().links.find((l) => l.id === x)?.off)).toEqual([undefined, undefined]);
    // its maker or a head switches it off, nobody else
    expect(refusal(() => COMMANDS.closeJoinLink(st, { org: "kgac", person: "p-noura" }, mine))).toBe("not_yours");
    COMMANDS.closeJoinLink(st, other, mine);
    expect(joins().links.find((l) => l.id === mine)?.off).toBeTruthy();
  });

  it("an ask from an officer's link waits for the heads of its post, who approve it: the person is an officer there, invited", () => {
    const link = COMMANDS.openJoinLink(st, officer, { domain: "customs.example.com" }) as string;
    // the address must be at the link's domain, and nobody already there
    expect(refusal(() => COMMANDS.askToJoin(st, system, link, { name: "Salem Al-Ajmi", email: "salem@gmail.com" }))).toBe("join_domain_only");
    expect(refusal(() => COMMANDS.askToJoin(st, system, link, { name: "Abdullah", email: "A.Alenezi@customs.example.com" }))).toBe("already_on_team");
    const ask = COMMANDS.askToJoin(st, system, link, { name: "Salem Al-Ajmi", email: "s.alajmi@customs.example.com", title: "Customs inspector, HQ", lang: "ar" }) as string;
    expect(refusal(() => COMMANDS.askToJoin(st, system, link, { name: "Salem", email: "S.ALAJMI@customs.example.com" }))).toBe("join_waiting");
    // the head of the post of the officer who sent the link hears of it, no other post's head; the officer doesn't decide
    for (const h of ["p-fahad", "p-shuaiba", "p-airport"]) expect(st.notices.some((x) => x.person === h && /Salem Al-Ajmi asks to join customs/.test(x.title.en))).toBe(h === "p-fahad");
    expect(st.notices.find((x) => x.person === "p-fahad" && /asks to join/.test(x.title.en))?.body.en).toMatch(/from Abdullah Al-Enezi's link/);
    expect(joinAsksFor(st, head).map((x) => x.id)).toEqual([ask]);
    expect(joinAsksFor(st, other)).toEqual([]);
    expect(canDecideJoin(st, other, ask)).toBe(false);
    expect(refusal(() => COMMANDS.decideJoin(st, other, ask, true))).toBe("other_post");
    expect(joinAsksFor(st, officer)).toEqual([]);
    expect(canDecideJoin(st, officer, ask)).toBe(false);
    expect(refusal(() => COMMANDS.decideJoin(st, officer, ask, true))).toBe("not_head");
    const p = COMMANDS.decideJoin(st, head, ask, true) as string;
    expect(st.people[p]).toMatchObject({ org: "kgac", email: "s.alajmi@customs.example.com", role: { en: "Customs inspector, HQ" } });
    expect(st.people[p].post).toBe("shuwaikh");
    expect(st.people[p].admin).toBeUndefined();
    expect(st.people[p].invited).toBeTruthy();
    expect(joins().asks[0].decided).toMatchObject({ ok: true, by: "p-fahad", person: p });
    // decided once
    expect(refusal(() => COMMANDS.decideJoin(st, head, ask, false))).toBe("already_decided");
    // the head of their post removes them; another post's head or an officer may not
    expect(refusal(() => COMMANDS.removeMember(structuredClone(st), officer, p))).toBe("not_admin");
    expect(refusal(() => COMMANDS.removeMember(structuredClone(st), other, p))).toBe("other_post");
    COMMANDS.removeMember(st, head, p);
    expect(st.people[p].left).toBeTruthy();
  });

  it("refused, nobody is added; a link switched off or past its day takes no more asks", () => {
    const link = COMMANDS.openJoinLink(st, head, { days: 1 }) as string;
    const ask = COMMANDS.askToJoin(st, system, link, { name: "Someone", email: "someone@example.org" }) as string;
    const people = Object.keys(st.people).length;
    expect(COMMANDS.decideJoin(st, head, ask, false)).toBeUndefined();
    expect(Object.keys(st.people).length).toBe(people);
    expect(joins().asks[0].decided).toMatchObject({ ok: false });
    clock += 25 * 3600_000;
    expect(refusal(() => COMMANDS.askToJoin(st, system, link, { name: "Late", email: "late@example.org" }))).toBe("join_closed");
    const next = COMMANDS.openJoinLink(st, head, {}) as string;
    expect(refusal(() => COMMANDS.closeJoinLink(st, officer, next))).toBe("not_yours");
    COMMANDS.closeJoinLink(st, head, next);
    expect(refusal(() => COMMANDS.askToJoin(st, system, next, { name: "After", email: "after@example.org" }))).toBe("join_closed");
  });

  it("the link's code is made from its id with the server's secret, and only that code opens it", () => {
    const secret = "x".repeat(40);
    const t = joinToken(secret, "JL-abc123");
    expect(linkOfToken(secret, t)).toBe("JL-abc123");
    expect(linkOfToken("y".repeat(40), t)).toBeNull();
    expect(linkOfToken(secret, `JL-abc124.${t.split(".")[1]}`)).toBeNull();
    expect(linkOfToken(secret, "JL-abc123")).toBeNull();
  });
});
