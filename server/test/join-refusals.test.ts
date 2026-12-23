import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { isAdmin } from "@core/roles";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv } from "../src/core/env";

// An ask to join customs, approved or refused (actions.ts decideJoin, policy.ts joinRefusal): each refusal says its own
// reason. FD-107: a head of another post, and a head after the ask was decided, were both told "Only a head at customs
// decides who joins it". Held over every person at customs in the example scenario against an ask from every
// colleague's link, open and then decided: someone not a head is told only a head decides; a head of another post, that
// the ask is for that post; anyone, once it is decided, that it is decided; a head of its post decides it. A link
// already off is the change already made for its maker and every head (refuse.ts): its maker was told only its maker
// or a head switches it off.

const AT = "2026-11-01T09:00:00.000Z";
const system = { org: "sila", person: "" };
const refusal = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return { code: e.code, en: e.reason.en }; throw e; } return null; };

describe("each refusal of an ask to join says its own reason (FD-107)", () => {
  let st: State;
  beforeAll(() => { installServerEnv(); resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

  it("every person at customs, every colleague's ask, open and decided", () => {
    const at = Object.values(st.people).filter((p) => p.org === "kgac" && !p.left);
    expect(at.length).toBeGreaterThan(3);
    // one ask from each colleague's link: the post of who made it is the ask's
    const asks = at.map((p, i) => {
      const link = COMMANDS.openJoinLink(st, { org: "kgac", person: p.id }, {}) as string;
      return { id: COMMANDS.askToJoin(st, system, link, { name: `D2 Applicant ${i}`, email: `applicant${i}@customs.d2.example` }) as string, post: p.post };
    });
    const expected = (p: (typeof at)[number], ask: (typeof asks)[number], decided: boolean) =>
      !isAdmin(p) ? "not_head" : decided ? "already_decided" : ask.post && p.post && ask.post !== p.post ? "other_post" : null;
    const off: string[] = [];
    for (const decided of [false, true]) {
      for (const ask of asks) for (const p of at) {
        const want = expected(p, ask, decided);
        const got = refusal(() => COMMANDS.decideJoin(want ? st : structuredClone(st), { org: "kgac", person: p.id }, ask.id, false));
        if ((got?.code ?? null) !== want) off.push(`${p.id} on ${ask.id} (${decided ? "decided" : "open"}): ${got?.code ?? "decided it"}, wanted ${want ?? "decided it"}`);
        // a head is never told only a head decides
        if (isAdmin(p) && got?.en.startsWith("Only a head")) off.push(`${p.id} told "${got.en}"`);
      }
      // each ask decided once, by a head of its post
      if (!decided) for (const ask of asks) {
        const h = at.find((p) => !expected(p, ask, false))!;
        COMMANDS.decideJoin(st, { org: "kgac", person: h.id }, ask.id, false);
      }
    }
    expect(off).toEqual([]);
  });

  it("a link already off: its maker and every head find it off, nothing changed; anyone else is refused", () => {
    const at = Object.values(st.people).filter((p) => p.org === "kgac" && !p.left);
    const off: string[] = [];
    for (const maker of at) {
      const link = COMMANDS.openJoinLink(st, { org: "kgac", person: maker.id }, {}) as string;
      COMMANDS.closeJoinLink(st, { org: "kgac", person: maker.id }, link);
      const was = structuredClone(st.orgs.kgac.joins!.links.find((l) => l.id === link));
      for (const p of at) {
        const got = refusal(() => COMMANDS.closeJoinLink(st, { org: "kgac", person: p.id }, link));
        const may = p.id === maker.id || isAdmin(p);
        if ((got?.code ?? null) !== (may ? null : "not_yours")) off.push(`${p.id} on ${maker.id}'s link: ${got?.code ?? "nothing changed"}`);
      }
      if (JSON.stringify(st.orgs.kgac.joins!.links.find((l) => l.id === link)) !== JSON.stringify(was)) off.push(`${maker.id}'s link changed`);
    }
    expect(off).toEqual([]);
  });
});
