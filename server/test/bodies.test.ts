import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyChecks, agencyScope, forAgency, isRefusal, outcomeName, outcomesOf } from "@core/agency";
import { groupFor } from "@core/conformity";
import { goodToAdd } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { signalsOf } from "@core/signals";
import { finalOutcome, type Outcome, type State } from "@core/types";
import { NEVER } from "@core/workflow/sees";
import { wcoDataset } from "@core/wco";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { CUSTOMS, DESKS, type DeskCard, ENDING_STEPS, MILESTONE, POSTS } from "./spec/bodies";

// The app against the spec cards (spec/bodies.ts), every desk the same way: what reaches it, what the trade must have,
// Sila's checks, when the file reaches it, what it reads and never sees, its plans, suggested tests and decisions, and
// customs at every post. What the app doesn't do yet is listed in GAPS by card and part: each runs as an expected
// failure and turns red the day the app meets the card, so its entry goes with the change that closes it.

const GAPS: Record<string, string> = {
  // B1 timing: an agency gets the file at shipment or when its documents are in and checked, else 5 days before arrival
  "pafn:milestone": "B1", "paaf:milestone": "B1", "pai:milestone": "B1", "moh:milestone": "B1", "epa:milestone": "B1", "citra:milestone": "B1",
  "customs:risk-only": "B1",
  // B2 onboarding: a desk answers for its own numbers, never a licensing body's; only the six bodies get one
  "moh:reach": "B2", "epa:reach": "B2", "onboarding:no-desk": "B2", "customs:office-codes": "B2",
  // B3 schemes: every desk at the depth of PAFN's and PAI's
  "paaf:paths": "B3", "moh:paths": "B3", "epa:paths": "B3", "citra:paths": "B3",
  "paaf:tests": "B3", "moh:tests": "B3", "epa:tests": "B3", "citra:tests": "B3",
  "paaf:decisions": "B3", "moh:decisions": "B3",
  "paaf:reads": "B3", "moh:reads": "B3", "epa:reads": "B3",
  "paaf:checks": "B3", "moh:checks": "B3", "epa:checks": "B3", "citra:checks": "B3",
  "paaf:entry": "B3",
  // B4 the ending: what follows release, to the goods free to sell
  "pafn:after": "B4", "paaf:after": "B4", "pai:after": "B4", "moh:after": "B4", "citra:after": "B4", "ending:steps": "B4",
};
const part = (key: string, name: string, fn: () => void) => (GAPS[key] ? it.fails : it)(GAPS[key] ? `${name} (open: ${GAPS[key]})` : name, fn);

const AT = "2026-10-01T09:00:00.000Z";
const day = (n: number) => new Date(Date.parse(AT) + n * 86_400_000).toISOString();
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
const sila = { org: "sila", person: "" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
/** A file for these goods, cleared by the importer's broker and shared with customs, its documents going out as they come in (the importer's consent). */
const open = (codes: string[], x: { post?: string; mode?: "sea" | "air" | "land"; eta?: number } = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: x.mode ?? "sea", country: "IN", post: x.post ?? "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes, payment: "open", billKind: "paper", etd: day(10), eta: day(x.eta ?? 30), share: true, broker: "mirqab" }) as string;
  // the broker takes it on, and with it the file is shared with customs
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, { org: s.awaitingBroker, person: Object.values(st.people).find((p) => p.org === s.awaitingBroker && !p.left)!.id }, id);
  COMMANDS.setDistribution(st, imp, id, true);
  return id;
};
/** The importer asks for each document the card counts as optional on these goods. */
const askOptional = (c: DeskCard, id: string, code: string) => {
  for (const a of c.before.filter((x) => x.optional && x.on.includes(code))) {
    const r = goodToAdd(st, file(id)).find((x) => x.type === a.doc);
    if (r) COMMANDS.askOptional(st, imp, id, r.id);
  }
  return file(id);
};
const put = (id: string, type: string, by = supplier, entered: Record<string, unknown> = {}) => {
  const it = file(id).checklist.find((i) => i.type === type)!;
  COMMANDS.submitDocument(st, by, id, it.key, { name: `${type}.pdf`, size: 1000 }, by === supplier ? "link" : "member", undefined, { number: `${type}-1`, ...entered });
};
/** The desk on Sila, put there by Sila's staff as every body is. */
const desk = (c: DeskCard) => {
  const o = c.body === "pafn" || c.body === "pai" ? c.body : (COMMANDS.addOrg(st, sila, { kind: "agency", body: c.body, email: `desk@${c.body}.example` }) as string);
  return st.orgs[o];
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  // the clock stands at the seed's day, so arrival dates count from it
  resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT);
  sila.person = Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "operator")!.id;
  sila.org = st.people[sila.person].org;
});

for (const c of DESKS) {
  describe(`${c.name.en}: the desk against its card`, () => {
    part(`${c.body}:reach`, "the files of its goods reach it, and no others", () => {
      const o = desk(c);
      for (const x of c.reach) expect(forAgency(st, file(open([x.code])), o), `${x.goods} (${x.code})`).toBe(true);
      for (const x of c.pass) expect(forAgency(st, file(open([x.code])), o), `${x.goods} (${x.code})`).toBe(false);
    });

    part(`${c.body}:before`, "the trade is asked for what its rules ask, from whom and by when", () => {
      for (const a of c.before) for (const code of a.on) {
        const s = askOptional(c, open([code]), code);
        const it = s.checklist.find((i) => i.type === a.doc);
        expect(it, `${a.doc} on ${code}`).toBeDefined();
        expect({ owner: it!.owner, due: it!.due }, `${a.doc} on ${code}`).toEqual({ owner: a.from === "exporter" ? s.exporter : s.importer, due: a.due });
      }
    });

    part(`${c.body}:checks`, "Sila checks each document its rules ask, for the trade, before arrival", () => {
      const o = desk(c);
      const s = askOptional(c, open([c.reach[0].code]), c.reach[0].code);
      const docs = new Set(agencyChecks(st, s, o).map((x) => x.doc));
      for (const k of c.checks) expect(docs.has(k.doc as never), `${k.what} (${k.doc})`).toBe(true);
    });

    part(`${c.body}:milestone`, `the file reaches it once the goods ship or its documents are in and checked, else ${MILESTONE.backstopDays} days before arrival`, () => {
      const o = desk(c);
      // the commercial set alone reaches customs, not the desk
      const a = open([c.reach[0].code]);
      put(a, "INV"); put(a, "PL");
      expect(file(a).customs.agencies ?? []).not.toContain(o.id);
      // the backstop: arriving within the head's days, nothing shipped yet
      const b = open([c.reach[0].code], { eta: MILESTONE.backstopDays - 1 });
      put(b, "INV"); put(b, "PL");
      COMMANDS.remindDue(st, { org: "system", person: "system" });
      expect(file(b).customs.agencies ?? []).toContain(o.id);
    });

    part(`${c.body}:reads`, "it reads the documents its rules name, and never the sale's, the credit's or the banks'", () => {
      const o = desk(c);
      const reads = agencyScope(o)!.certificates;
      for (const t of c.reads) expect(reads, t).toContain(t);
      const never = new Set(NEVER.filter((n) => n.roles.includes("agency")).flatMap((n) => n.types));
      for (const t of c.never) expect(never.has(t as never), t).toBe(true);
      for (const t of c.reads) expect(never.has(t as never), t).toBe(false);
    });

    if (c.entry) part(`${c.body}:entry`, "goods its law admits only at named posts are stopped elsewhere, on the trader's side", () => {
      const all = POSTS.map((p) => p.id);
      for (const post of all.filter((p) => !c.entry!.posts.includes(p))) {
        const mode = POSTS.find((p) => p.id === post)!.mode;
        let stopped = false;
        try { const s = file(open(c.entry!.on, { post, mode })); stopped = s.checks.some((x) => x.key === "entry" && x.state === "fail"); } catch { stopped = true; }
        expect(stopped, post).toBe(true);
      }
    });

    part(`${c.body}:paths`, "its arrival plans are the ones its law gives", () => {
      expect([...agencyScope(desk(c))!.paths].sort()).toEqual(c.paths.map((p) => p.id).sort());
    });

    part(`${c.body}:tests`, "the suggested tests for its goods come from its law, by goods", () => {
      for (const t of c.tests) for (const code of t.on) {
        const g = groupFor(c.body, code);
        expect(g, `${t.goods} (${code})`).toBeDefined();
        expect(g!.tests.length, `${t.goods} (${code})`).toBeGreaterThanOrEqual(t.tests.length);
      }
    });

    part(`${c.body}:decisions`, "its decisions are its own, in its own terms, final and refusing as its law makes them", () => {
      const o = desk(c);
      expect([...outcomesOf(o)].sort()).toEqual(c.decisions.map((d) => d.id).sort());
      for (const d of c.decisions) {
        expect(outcomeName(o, d.id as Outcome), d.id).toEqual(d.name);
        expect({ final: finalOutcome(d.id as Outcome), refusal: isRefusal(d.id as Outcome) }, d.id).toEqual({ final: d.final, refusal: d.refusal });
      }
    });

    if (c.after.length) part(`${c.body}:after`, "what follows release is in the file's ending", () => {
      const s = file(open([c.after[0].on?.[0] ?? c.reach[0].code]));
      expect((s as unknown as { ending?: unknown[] }).ending?.length ?? 0).toBeGreaterThan(0);
    });
  });
}

describe("onboarding: one way for every desk", () => {
  part("onboarding:no-desk", "Sila's staff can put on only the bodies that screen a file before arrival", () => {
    for (const body of ["moci-metals", "moinfo", "nccal", "moi", "dgca", "kff", "kpc", "cbk", "mod"])
      expect(() => COMMANDS.addOrg(st, sila, { kind: "agency", body, email: `x@${body}.example` }), body).toThrow();
  });
});

describe("customs: every post against its card", () => {
  part("customs:office-codes", "every post has the office code the declaration names it by", () => {
    for (const p of POSTS) {
      const id = open(["841810000000"], { post: p.id, mode: p.mode });
      expect(wcoDataset(st, file(id)).Declaration.DeclarationOffice.ID, p.id).toBeTruthy();
    }
  });

  it("the file reaches the post with the commercial set", () => {
    const id = open(["841810000000"]);
    put(id, CUSTOMS.reachesWith[0]);
    put(id, CUSTOMS.reachesWith[1]);
    expect(file(id).customs.reachedAt).toBeTruthy();
  });

  part("customs:risk-only", "before the goods ship, a document's own errors are the trade's to fix, not a customs signal", () => {
    const id = open(["841810000000"]);
    put(id, "INV"); put(id, "PL");
    file(id).checks = [{ key: "math", label: { en: "", ar: "" }, state: "fail", detail: { en: "Lines total 90 but the invoice says 100", ar: "" }, docs: [] }];
    expect(signalsOf(st, file(id)).map((x) => x.key)).not.toContain("check-math");
  });

  it("never sees the credit or the banks' papers", () => {
    const never = new Set(NEVER.filter((n) => n.roles.includes("customs")).flatMap((n) => n.types));
    for (const t of CUSTOMS.never) expect(never.has(t as never), t).toBe(true);
  });
});

describe("the bodies that act once the goods are here: steps in the file's ending, no desk", () => {
  part("ending:steps", "each one's step is on the file of its goods", () => {
    for (const x of ENDING_STEPS) {
      const s = file(open([x.on.code]));
      expect((s as unknown as { ending?: unknown[] }).ending?.length ?? 0, x.body).toBeGreaterThan(0);
    }
  });
});
