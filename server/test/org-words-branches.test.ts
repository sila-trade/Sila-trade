import { describe, expect, it } from "vitest";
import { renderBi } from "@core/msg";
import {
  appointmentDateWords, askedJoinWords, deskEmptyWords, domainOnlyWords, joinLinkWords, joinOrgWords, officersAtWords,
  orgCountsWords, papersTurnedWords, passwordRuleWords, weakPasswordWords,
} from "@core/org-words";
import type { Bi } from "../../web/src/lib/i18n";

// What registering, joining and running a team say (org-words.ts), each case of each sentence in both languages: the
// joining pages, the team page and customs' officers, which the walks pass through with one case each.

const said = (x: Bi) => { expect(x.en.trim(), JSON.stringify(x)).not.toBe(""); expect(x.ar.trim(), JSON.stringify(x)).not.toBe(""); return x.en; };
const apart = (...xs: Bi[]) => expect(new Set(xs.map(said)).size).toBe(xs.length);
const t = (en: string) => ({ en, ar: en });

describe("each case of the joining and team sentences says something of its own", () => {
  it("joining Sila's own team or a company", () => apart(joinOrgWords(t("Sila")), joinOrgWords(t("Gulf Trading"))));
  it("a join link with its end date, with its domain, or none", () =>
    apart(joinLinkWords(t("Gulf Trading")), joinLinkWords(t("Gulf Trading"), { until: "2026-12-31" }), joinLinkWords(t("Gulf Trading"), { until: "2026-12-31", domain: "gulf.example" })));
  it("asked to join by you, by someone named, or by no one", () =>
    apart(askedJoinWords("2026-12-01", "you"), askedJoinWords("2026-12-01", "a@gulf.example"), askedJoinWords("2026-12-01")));
  it("officers at a post, or not placed", () => apart(officersAtWords("shuwaikh"), officersAtWords("shuwaikh", true)));
  it("a desk empty at a post, or at every post", () => apart(deskEmptyWords(t("Shuwaikh Port")), deskEmptyWords()));
  it("papers turned down with a note, or without; a blank note is none", () => {
    apart(papersTurnedWords("The licence has expired"), papersTurnedWords());
    expect(papersTurnedWords("  ")).toEqual(papersTurnedWords());
  });
  it("a company's counts: files, people, both", () => apart(orgCountsWords(3), orgCountsWords(undefined, 2), orgCountsWords(3, 2)));
  it("the password rule as typed: under twelve with the count, none typed", () => apart(passwordRuleWords(5), passwordRuleWords(0)));
  it("a weak password, its reason given in Arabic or not", () => { said(weakPasswordWords("too common", "شائعة جداً")); said(weakPasswordWords("too common")); });
  it("a join refused to another domain names the domain", () => expect(said(domainOnlyWords("people at gulf.example only"))).toContain("gulf.example"));
  it("an appointment in force, ended, declined, declined with a reason", () => {
    const m = { from: "2026-11-01T00:00:00Z" };
    apart(...[
      appointmentDateWords({ ...m, state: "active" } as never),
      appointmentDateWords({ ...m, state: "ended", ended: { at: "2026-12-01T00:00:00Z" } } as never),
      appointmentDateWords({ ...m, state: "ended", declined: "2026-11-02T00:00:00Z" } as never),
      appointmentDateWords({ ...m, state: "ended", declined: "2026-11-02T00:00:00Z", ended: { at: "2026-11-02T00:00:00Z", reason: "Not our client" } } as never),
    ].map((x) => renderBi(x)));
  });
});
