import { describe, expect, it } from "vitest";
import { rowBadge } from "@core/list-page";
import { BITS_UI } from "@core/shell-ui";
import { OVERDUE, ITEM_STATE } from "@core/catalog";
import { openByIssuer } from "@core/view";
import { agentRoleOf, UNNAMED_AGENT } from "@core/engine";
import { testsOwed } from "@core/conformity";
import { wentAheadRows } from "@core/went-ahead";
import { unscreenedWords, highFindingsWords, checkPapersWords } from "@core/review-words";
import { seed } from "@core/seed";
import { eblOrderHint, foundOf } from "@core/parties";
import { issuedByOf } from "@core/doc-words";
import { movedArrival } from "@core/arrival";
import { unsentCollectionSet } from "@core/money";
import { RELEASED, whereNow } from "@core/desk-card";
import { ACTS } from "@core/workflow/acts";
import { papersPage, verifyingBanner } from "@core/papers-page";
import { verifyingWords } from "@core/kyb";
import { settingsPage } from "@core/settings-page";
import { seatWords } from "@core/org-words";
import type { ChecklistItem, Org, Shipment, State } from "@core/types";

// The formulas the screens draw by that only the screens call: each pinned here on its own, so the core lane reaches every
// branch of them (release run 468: their branches were reached by no test, and the coverage floor fell under them).

const b = (en: string, ar = en) => ({ en, ar });
const DAY = 86_400_000;
const now = Date.parse("2026-12-16T09:00:00Z");
const row = (p: Partial<ChecklistItem>): ChecklistItem => ({ key: "k", type: "INV", label: b("Commercial invoice", "الفاتورة التجارية"), owner: "o", state: "to_submit", ...p } as ChecklistItem);

describe("a row's badge (list-page.ts rowBadge): the one formula every screen draws a row's status by", () => {
  it("owed past its day: overdue, before anything else", () => {
    const it = row({ dueAt: new Date(now - 3 * DAY).toISOString() });
    expect(rowBadge(it, now)).toEqual({ tone: OVERDUE.tone, text: OVERDUE.label });
    // (customs too: overdue is said over "not in yet")
    expect(rowBadge(it, now, { arrives: new Date(now + 5 * DAY).toISOString() })?.text).toEqual(OVERDUE.label);
  });
  it("customs, given the arrival: not in yet is missing; the delivery order only after arrival; an agency's release on the declaration", () => {
    const arrives = new Date(now + 5 * DAY).toISOString();
    expect(rowBadge(row({}), now, { arrives })).toEqual({ tone: "warn", text: BITS_UI.notInYet });
    expect(rowBadge(row({ type: "DO" }), now, { arrives })).toEqual({ tone: "neutral", text: BITS_UI.afterArrival });
    // (landed, the delivery order is missing like any other)
    expect(rowBadge(row({ type: "DO" }), now, { arrives: new Date(now - DAY).toISOString() })).toEqual({ tone: "warn", text: BITS_UI.notInYet });
    expect(rowBadge(row({ type: "FOOD" }), now, { arrives })).toEqual({ tone: "neutral", text: BITS_UI.afterTheDeclaration });
  });
  it("quiet where the heading already says it is to come; a real status still shows", () => {
    expect(rowBadge(row({}), now, { quiet: true })).toBeUndefined();
    expect(rowBadge(row({ state: "checked" }), now, { quiet: true })).toEqual({ tone: ITEM_STATE.checked.tone, text: ITEM_STATE.checked.label });
  });
  it("an amendment asked of a credit's bank; a document sent back by a party, a credit amended never corrected", () => {
    expect(rowBadge(row({ type: "LC", state: "checked", amendAsked: { by: "imp", at: "2026-12-01" } as never }), now)).toEqual({ tone: "warn", text: BITS_UI.amendmentAsked });
    expect(rowBadge(row({ state: "needs_correction", returnedBy: "imp" }), now)).toEqual({ tone: "bad", text: BITS_UI.returnedForCorrection });
    expect(rowBadge(row({ type: "LC", state: "needs_correction", returnedBy: "imp" }), now)).toEqual({ tone: "warn", text: BITS_UI.amendmentAsked });
    // (flagged by a check, not sent back by anyone: the state's own word)
    expect(rowBadge(row({ state: "needs_correction" }), now)?.text).toEqual(ITEM_STATE.needs_correction.label);
  });
  it("a bank's own paper is in, as the bank issued it; a document asked beyond the checklist is received: said as words", () => {
    expect(rowBadge(row({ type: "LC", state: "checked" }), now)).toEqual({ tone: "neutral", text: BITS_UI.in, plain: true });
    expect(rowBadge(row({ type: "OTHER" as never, state: "checked", addedBy: "asked" }), now)).toEqual({ tone: "neutral", text: BITS_UI.received, plain: true });
    expect(rowBadge(row({ state: "checked" }), now)).toEqual({ tone: ITEM_STATE.checked.tone, text: ITEM_STATE.checked.label });
  });
});

describe("a file's open documents by who issues each (view.ts openByIssuer)", () => {
  const st: State = seed();
  const s = st.shipments.find((x) => x.checklist.some((i) => i.type === "DO" && i.state === "to_submit") && x.checklist.filter((i) => i.state === "to_submit").length > 1)!;
  it("the reader's own first, each issuer once, only what is still open", () => {
    const me = s.checklist.find((i) => i.state === "to_submit" && i.type !== "DO")!.owner;
    const groups = openByIssuer(st, s, me);
    expect(groups[0].owner).toBe(me);
    expect(new Set(groups.map((g) => g.owner)).size).toBe(groups.length);
    for (const g of groups) for (const i of g.items) expect(["to_submit", "needs_correction"]).toContain(i.state);
  });
  it("the agent not named yet is its role, never the company that only collects the delivery order (run C19b)", () => {
    const unnamed = { ...s, agent: undefined } as Shipment;
    const g = openByIssuer(st, unnamed, "nobody").find((x) => x.owner === UNNAMED_AGENT);
    expect(g?.items.some((i) => i.type === "DO")).toBe(true);
    expect(g?.who).toEqual(agentRoleOf(st, unnamed));
    // (named, the agent is the issuer as any other)
    const named = openByIssuer(st, { ...s, agent: "some-agent" } as Shipment, "nobody");
    expect(named.some((x) => x.owner === UNNAMED_AGENT)).toBe(false);
  });
});

describe("what the file owes on arrival (conformity.ts testsOwed), on every example file", () => {
  const st: State = seed();
  it("what the file owes on arrival is said once per agency at most, in both languages", () => {
    for (const s of st.shipments) {
      const owed = testsOwed(st, s);
      expect(new Set(owed.map((x) => x.en)).size).toBe(owed.length);
      for (const x of owed) expect(x.en && x.ar).toBeTruthy();
    }
  });
});

describe("the steps taken with something still open (went-ahead.ts wentAheadRows)", () => {
  const st: State = seed();
  const s = { ...st.shipments[0], wentAhead: [{ step: "declaration.file", org: st.shipments[0].importer, at: "2026-12-01T08:00:00Z", open: [{ reason: b("The certificate of origin is not in", "شهادة المنشأ لم تصل") }] }] } as unknown as Shipment;
  it("a step with something open is listed with who took it, when, and what was open", () => {
    const rows = wentAheadRows(st, s);
    expect(rows).toHaveLength(1);
    expect(rows[0].more).toEqual([b("The certificate of origin is not in", "شهادة المنشأ لم تصل")]);
    expect(rows[0].meta?.at).toBe("2026-12-01T08:00:00Z");
  });
  it("a step with nothing left open now is no longer listed", () => {
    expect(wentAheadRows(st, s, () => [])).toEqual([]);
  });
});

describe("the reviewer's words (review-words.ts)", () => {
  it("each said in both languages", () => {
    for (const w of [unscreenedWords(), highFindingsWords(2), checkPapersWords([b("Commercial licence", "الرخصة التجارية")])]) expect(w.en && w.ar).toBeTruthy();
  });
});

describe("small formulas the batch gave a branch of their own", () => {
  const st: State = seed();
  it("a collection's eBL passes by its route and its terms, each said its own way (parties.ts eblOrderHint, run C25)", () => {
    const said = new Set<string>();
    for (const route of [{ sellerBank: "sb" }, { bank: "cb" }, {}]) for (const collection of ["da", "dp", undefined]) {
      const h = eblOrderHint({ payment: "cad", collection, ...route } as never, "cb");
      expect(h.en && h.ar).toBeTruthy();
      said.add(h.en);
    }
    expect(said.size).toBeGreaterThan(3);
  });
  it("a company found by its e-mail: on Sila only, with a brokerage's licence and a suspension (parties.ts foundOf)", () => {
    const broker = Object.values(st.orgs).find((o) => o.kind === "broker" && o.member)!;
    expect(foundOf({ ...broker, ids: { ...broker.ids, brokerLicence: "L-1" }, suspended: { at: "2026-12-01", reason: "review" } } as Org)).toMatchObject({ id: broker.id, licence: "L-1", suspended: true, member: true });
    expect(foundOf({ ...broker, member: false } as Org)).toBeUndefined();
    expect(foundOf(undefined)).toBeUndefined();
  });
  it("who issued a document: its printed body, a party's own paper, else as sent by its sender (doc-words.ts issuedByOf, run C18)", () => {
    const seller = Object.values(st.orgs).find((o) => o.kind === "trading" && o.profile === "exporter")!;
    expect(issuedByOf(st, { type: "COO", issuer: seller.id, issuingBody: b("Chamber of commerce") })).toEqual(b("Chamber of commerce"));
    expect(issuedByOf(st, { type: "INV", issuer: seller.id })).toEqual(seller.short);
    const other = issuedByOf(st, { type: "COO", issuer: seller.id });
    expect(other.en).not.toEqual(seller.short.en);
    expect(other.en).toContain(seller.short.en);
    expect(issuedByOf(st, { type: "INV", issuer: "nobody" })).toEqual({ en: "—", ar: "—" });
  });
  it("a transport document is its carrier's or forwarder's own; issued by the seller, it is as sent by the seller", () => {
    const carrier = Object.values(st.orgs).find((o) => o.kind === "carrier")!;
    const fwd = Object.values(st.orgs).find((o) => o.profile === "forwarder")!;
    const seller = Object.values(st.orgs).find((o) => o.kind === "trading" && o.profile === "exporter")!;
    expect(issuedByOf(st, { type: "BL", issuer: carrier.id })).toEqual(carrier.short);
    expect(issuedByOf(st, { type: "AWB", issuer: fwd.id })).toEqual(fwd.short);
    expect(issuedByOf(st, { type: "BL", issuer: seller.id }).en).not.toEqual(seller.short.en);
    expect(issuedByOf(st, { type: "BL", issuer: "" }).en).toBeTruthy();
  });
  it("the arrival a new sailing day moves it to, else the arrival as it is (arrival.ts movedArrival)", () => {
    expect(movedArrival({ etd: "2026-12-01T00:00:00Z", eta: "2026-12-20T00:00:00Z" }, "2026-12-03")).toBe("2026-12-22");
    expect(movedArrival({ eta: "2026-12-20T00:00:00Z" }, "2026-12-03")).toBe("2026-12-20");
    expect(movedArrival({}, "2026-12-03")).toBe("");
  });
  it("a collection's set not sent yet, and with a document named only the set holding it (money.ts unsentCollectionSet, run C27)", () => {
    const s = { id: "F", payment: "cad", bank: "cb" } as Shipment;
    const sets = [{ id: "x", shipment: "F", to: "cb", docs: ["d1", "d2"] }, { id: "y", shipment: "F", to: "cb", docs: ["d3"], received: "2026-12-01" }] as never;
    expect(unsentCollectionSet({ bankSets: sets }, s)?.id).toBe("x");
    expect(unsentCollectionSet({ bankSets: sets }, s, "d2")?.id).toBe("x");
    expect(unsentCollectionSet({ bankSets: sets }, s, "d3")).toBeUndefined();
    expect(unsentCollectionSet({ bankSets: sets }, { ...s, payment: "lc" } as Shipment)).toBeUndefined();
    // (replaced, sent on with its originals, acted on by the bank, or to another bank: no longer the principal's to correct)
    for (const x of [{ replacedBy: "z" }, { originalsSent: "2026-12-01" }, { acts: [{ kind: "received" }] }, { to: "other" }, { shipment: "G" }])
      expect(unsentCollectionSet({ bankSets: [{ id: "x", shipment: "F", to: "cb", docs: ["d1"], ...x }] as never }, s), JSON.stringify(x)).toBeUndefined();
    expect(unsentCollectionSet({}, s)).toBeUndefined();
  });
  it("released goods are released wherever the journey stood (desk-card.ts whereNow, run C23)", () => {
    const s = st.shipments[0];
    expect(whereNow({ ...s, declaration: { ...s.declaration, state: "released" } } as Shipment, now)).toEqual(RELEASED);
  });
  it("the broker waits on the importer sending its documents on only while some are held or go to others than the government (acts.ts documents.sendOn)", () => {
    const act = ACTS.find((a) => a.id === "documents.sendOn")!;
    for (const s of st.shipments) {
      const held = s.checklist.some((i) => i.held && i.state !== "needs_correction");
      const waits = act.asksWhile!(st, s);
      if (held) expect(waits, s.id).toBe(true);
      expect(typeof waits).toBe("boolean");
      expect(act.asksWhile!(st, { ...s, checklist: s.checklist.map((i) => ({ ...i, held: true, state: "checked" as const })) })).toBe(true);
    }
    // (a view that carries no appointments reads none, the same as an empty list)
    const bare = { ...st, mandates: undefined } as unknown as State, none = { ...st, mandates: [] };
    for (const s of st.shipments) {
      expect(act.asksWhile!(bare, s), s.id).toBe(act.asksWhile!(none, s));
      expect(act.if!(bare, s, Date.now()), s.id).toBe(act.if!(none, s, Date.now()));
    }
  });
});

describe("a company's papers page (papers-page.ts papersPage), for every example company as it stands and as it might", () => {
  const st: State = seed();
  it("says what verifies it in both languages, its verified line only as its state is, and each paper's status once", () => {
    for (const o of Object.values(st.orgs)) for (const v of [o, { ...o, verified: "pending" }, { ...o, verified: "verified", country: "CN" }, { ...o, verified: "pending", country: "CN" }] as Org[])
      for (const ws of ["trade", "broker", undefined]) {
        const pg = papersPage(st, v, ws, now);
        expect(pg.title.en && pg.title.ar && pg.sub.en && pg.sub.ar, `${o.id} ${ws}`).toBeTruthy();
        if (pg.verified) { expect(pg.verified.ok).toBe(v.verified === "verified"); expect(pg.verified.line.en && pg.verified.line.ar).toBeTruthy(); }
        // (a paper registered by its number only asks for the paper itself; one in has its validity instead)
        for (const p of pg.papers) { expect(!!p.upload, `${o.id} ${p.data.type}`).toBe(p.data.fileless); expect(!!p.status, `${o.id} ${p.data.type}`).toBe(!p.data.fileless); }
        for (const m of pg.missing) expect(pg.papers.some((p) => p.data.type === m.data.type)).toBe(false);
      }
  });
  it("turned down, under the shell's banner: the card holds the reviewer's reasons only, the status said once (audit t1-08)", () => {
    const s2: State = seed();
    const o = { ...s2.orgs.gulf, verified: "unverified" } as Org;
    s2.orgs.gulf = o;
    s2.verifications.push({ id: "v-t1-08", org: "gulf", state: "rejected", decidedAt: "2026-12-20T09:00:00.000Z", reasons: [{ en: "The licence number differs from the paper.", ar: "رقم الترخيص يختلف عن الورقة." }] } as never);
    expect(verifyingBanner(s2, o, "trade")).toBe(true);
    const banner = verifyingWords(s2, o);
    const pg = papersPage(s2, o, "trade", now);
    expect(pg.verified?.line.en).toBe("The licence number differs from the paper.");
    expect(pg.verified?.line.ar).toBe("رقم الترخيص يختلف عن الورقة.");
    expect(pg.verified?.title.en).not.toBe(banner.title.en);
    expect(`${pg.verified?.title.en} ${pg.verified?.line.en}`).not.toContain("couldn't verify");
    // (with no banner, on a page outside its own workspace's, the card says the status and what to do itself)
    expect(papersPage(s2, o, undefined, now).verified?.title.en).toBe(banner.title.en);
    expect(papersPage(s2, o, undefined, now).verified?.line.en).toContain(banner.banner.en);
  });
  it("a supplier's papers read no broker or shipment of its own; its part has one name, the header's (audit t1-33)", () => {
    const sup = Object.values(st.orgs).find((o) => o.kind === "trading" && o.profile === "exporter")!;
    const pg = papersPage(st, sup, "trade", now);
    expect(pg.sub.en).not.toMatch(/broker|Every shipment/);
    const imp = Object.values(st.orgs).find((o) => o.kind === "trading" && o.profile === "importer")!;
    expect(papersPage(st, imp, "trade", now).sub.en).toMatch(/your broker/);
    for (const o of [sup, imp]) {
      const header = seatWords({ ws: "trade", org: { ...o, verified: "pending" }, person: {} } as never);
      expect(settingsPage(o).rows.find((r) => r.key === "profile")?.value).toEqual(header);
    }
  });
  it("a paper past its day is expired, one without a day never expires", () => {
    const o = Object.values(st.orgs).find((x) => papersPage(st, x, "trade", now).papers.some((p) => !p.data.fileless))!;
    const later = papersPage(st, o, "trade", Date.parse("2099-01-01"));
    for (const p of later.papers.filter((x) => !x.data.fileless)) expect(p.status?.en).toBe(p.data.until ? "Expired" : "No expiry");
  });
});
