import { describe, expect, it } from "vitest";
import { rowBadge } from "@core/list-page";
import { BITS_UI } from "@core/shell-ui";
import { DOC, OVERDUE, ITEM_STATE } from "@core/catalog";
import { openByIssuer } from "@core/view";
import { agentRoleOf, UNNAMED_AGENT } from "@core/engine";
import { standingOf, testsOwed } from "@core/conformity";
import { DESKS, bodyName, bodyShort, type BodyId } from "@core/law";
import { agencyLines } from "@core/agency";
import { wentAheadRows } from "@core/went-ahead";
import { unscreenedWords, highFindingsWords, checkPapersWords } from "@core/review-words";
import { seed } from "@core/seed";
import { eblOrderHint, foundOf } from "@core/parties";
import { issuedByOf } from "@core/doc-words";
import { movedArrival } from "@core/arrival";
import { unsentCollectionSet } from "@core/money";
import { RELEASED, whereNow } from "@core/desk-card";
import { ACTS } from "@core/workflow/acts";
import { papersPage } from "@core/papers-page";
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

describe("what each agency's desk stands on (conformity.ts standingOf), on every example file", () => {
  // (testsOwed reads the agency's plan now, so the desks' own standing is called by the agency desk alone: read here for
  // every desk on every example file, as the desk's page reads it)
  const st: State = seed();
  const desks = Object.entries(DESKS).map(([id, agencies]) => ({ id, kind: "agency", name: bodyName(id as BodyId), short: bodyShort(id as BodyId), agencies, country: "KW", city: b("") }) as unknown as Org);
  it("each group's goods are the desk's own, what is missing never also on the file, and how the goods are tested said in both languages", () => {
    let read = 0;
    for (const s of st.shipments) for (const o of desks) {
      const own = new Set(agencyLines(st, s, o).map((l) => l.hs));
      const { consignment, groups } = standingOf(st, s, o);
      if (consignment) expect(!!consignment.missing !== !!consignment.onFile, `${s.id} ${o.id}`).toBe(true);
      for (const g of groups) {
        read++;
        for (const l of g.lines) expect(own.has(l.hs), `${s.id} ${o.id} ${l.hs}`).toBe(true);
        const missing = new Set(g.missing.map((p) => p.doc));
        for (const p of g.onFile) expect(missing.has(p.doc), `${s.id} ${o.id} ${p.doc}`).toBe(false);
        for (const p of [...g.missing, ...g.onFile]) expect(p.doc && DOC[p.doc], p.doc).toBeDefined();
        expect(g.testing.en && g.testing.ar, `${s.id} ${o.id} ${g.group.id}`).toBeTruthy();
        if (g.local) expect(g.missing).toEqual([]);
      }
    }
    expect(read).toBeGreaterThan(5);
  });
  it("the same with each file's documents gone, lapsed, or the report carrying a GCC certificate: never a document both missing and on file", () => {
    const lapsed: State = { ...st, docs: Object.fromEntries(Object.entries(st.docs).map(([k, d]) => [k, { ...d, validUntil: "2001-01-01T00:00:00Z", ...(d.ter ? { ter: { ...d.ter, tested: "1990-01-01T00:00:00Z" } } : {}) }])) };
    const gcc: State = { ...st, docs: Object.fromEntries(Object.entries(st.docs).map(([k, d]) => [k, d.type === "KTIR" ? { ...d, gcc: "GSO-1234", body: undefined, issuingBody: b("Bureau Veritas", "بيورو فيريتاس") } : d])) };
    const bare = (s: Shipment) => ({ ...s, checklist: s.checklist.map((i) => ({ ...i, doc: undefined })) }) as Shipment;
    let groups = 0;
    for (const s of st.shipments) for (const o of desks) for (const [w, f] of [[lapsed, s], [gcc, s], [st, bare(s)], [st, { ...s, eta: undefined }]] as [State, Shipment][]) {
      const c = standingOf(w, f, o);
      for (const g of c.groups) {
        groups++;
        const missing = new Set(g.missing.map((p) => p.doc));
        for (const p of g.onFile) expect(missing.has(p.doc), `${s.id} ${o.id} ${p.doc}`).toBe(false);
        expect(g.testing.en && g.testing.ar).toBeTruthy();
      }
      // (nothing on the file: nothing is on file, and the consignment's report, where asked, is missing)
      if (f.checklist.every((i) => !i.doc)) { for (const g of c.groups) expect(g.onFile).toEqual([]); expect(c.consignment?.onFile).toBeUndefined(); }
    }
    expect(groups).toBeGreaterThan(20);
  });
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
      expect(act.if!(bare, s), s.id).toBe(act.if!(none, s));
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
  it("a paper past its day is expired, one without a day never expires", () => {
    const o = Object.values(st.orgs).find((x) => papersPage(st, x, "trade", now).papers.some((p) => !p.data.fileless))!;
    const later = papersPage(st, o, "trade", Date.parse("2099-01-01"));
    for (const p of later.papers.filter((x) => !x.data.fileless)) expect(p.status?.en).toBe(p.data.until ? "Expired" : "No expiry");
  });
});
