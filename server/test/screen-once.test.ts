import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { askedRowCard } from "@core/file-page";
import { isOpen } from "@core/engine";
import type { State } from "@core/types";

// A screen offers one act once and says a thing once (CLAUDE.md, Design). FL-07: a supplier's link led with "Send your
// proforma invoice · Submit" and listed the same document just under it with its own "Upload".

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("the lead's act is offered once", () => {
  it("the row of the document the lead asks for has no button of its own; the others keep theirs", () => {
    const s = st.shipments.find((x) => x.exporter && x.checklist.filter((i) => i.owner === x.exporter && isOpen(i)).length >= 2)!;
    const [first, second] = s.checklist.filter((i) => i.owner === s.exporter && isOpen(i));
    const a = { org: s.exporter!, person: Object.values(st.people).find((p) => p.org === s.exporter)?.id ?? "" };
    const line = () => undefined;
    expect(askedRowCard(st, s, s.exporter!, a, first, Date.parse(AT), line, first.key).act?.kind).toBe("led");
    expect(askedRowCard(st, s, s.exporter!, a, second, Date.parse(AT), line, first.key).act?.kind).not.toBe("led");
  });
});

import { deskPage } from "@core/desk-page";
describe("a block never repeats its page's title", () => {
  it("a bank no file names yet: the empty state says so under the page's \"Your files\", with no title of its own (FC-04)", () => {
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!;
    st.shipments = st.shipments.filter((s) => s.bank !== bank.id && s.sellerBank !== bank.id);
    const person = Object.values(st.people).find((p) => p.org === bank.id)!;
    const me = { ws: "trade", org: bank, person, actor: { org: bank.id, person: person.id }, admin: true, licensed: false, st } as never;
    const empty = deskPage(me, Date.parse(AT)).find((b) => b.id === "no files");
    expect(empty?.line?.en).toBe("No file names you yet");
    expect(empty?.title).toBeUndefined();
  });
});

import { papersPage } from "@core/papers-page";
describe("a paper's button says the act its page asks for", () => {
  it("after the reviewer turns the company down, \"Upload a corrected copy\"; otherwise \"Upload renewed\" (SIM-S1-006)", () => {
    const o = Object.values(st.orgs).find((x) => st.papers.some((p) => p.org === x.id && st.docs[p.doc]?.file))!;
    const act = () => papersPage(st, o, "trade", Date.parse(AT)).papers.find((p) => !p.data.fileless)!.act.en;
    expect(act()).toBe("Upload renewed");
    o.verified = "unverified";
    st.verifications.push({ id: "V-T", org: o.id, state: "rejected", decidedAt: AT, note: "The commercial registration is unreadable" } as never);
    expect(act()).toBe("Upload a corrected copy");
  });
});
