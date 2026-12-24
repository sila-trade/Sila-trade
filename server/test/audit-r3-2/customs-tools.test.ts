import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { CHECK_LAW } from "@core/check-law";
import { CHECK, docOf, makers, runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { registered } from "@core/lookup";
import { seed } from "@core/seed";
import { signalsOf } from "@core/signals";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

// Audit round 3, agent 2: customs' tools and signals (invariants.md I-11 to I-15). Each signal is a fixed rule on what a
// party confirmed, and names its rule and its source; nothing is signalled on what nobody confirmed. The duty a signal
// or the declaration sheet counts is the one in force on the day the declaration is registered (GCC Common Customs Law
// Art. 13, web/public/law/gcc-ccl.json provision 13).

const AT = "2026-12-24T09:00:00.000Z";
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const broker = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

describe("I-11: every check a signal can carry names its rule and the law it rests on", () => {
  it("each kind of check has its rule and a citation, or says it is practice (check-law.ts)", () => {
    const kinds = new Set<string>([...Object.values(CHECK), ...st.shipments.flatMap((s) => runChecks(st, s).map((c) => c.key))]);
    // (the parts of the origin check are its own proofs, each cited where it is made: engine.ts originClaim)
    const proofs = new Set(["form", "issued", "maker", "producer", "zone"]);
    const bare = [...kinds].filter((k) => !proofs.has(k) && !(CHECK_LAW[k] && (CHECK_LAW[k].cite.length || CHECK_LAW[k].practice)));
    expect(bare).toEqual([]);
  });

  it("every signal on every seeded file gives the rule that ranked it", () => {
    const none = st.shipments.flatMap((s) => signalsOf(st, s).filter((g) => !g.why.en.trim() || !g.why.ar.trim()).map((g) => `${s.id} ${g.key}`));
    expect(none).toEqual([]);
  });
});

describe("I-12: a sanctions signal only on a match Sila's reviewer confirmed, never on name likeness", () => {
  const withAlert = (state: "open" | "confirmed" | "cleared") => {
    const s = st.shipments.find((x) => st.orgs[x.exporter]?.kyb)!;
    const o = st.orgs[s.exporter];
    o.kyb!.alerts = [...o.kyb!.alerts, { id: "AL-R3-2", at: AT, kind: "sanctions", text: { en: "Possible match on the UN list", ar: "تطابق محتمل في قائمة الأمم المتحدة" }, state }];
    return signalsOf(st, s).filter((g) => g.key === "supplier-AL-R3-2");
  };
  it("open: none", () => expect(withAlert("open")).toEqual([]));
  it("cleared: none", () => expect(withAlert("cleared")).toEqual([]));
  it("confirmed: one, high, saying the reviewer confirmed it", () => {
    const got = withAlert("confirmed");
    expect(got.map((g) => g.level)).toEqual(["high"]);
    expect(got[0].why.en).toMatch(/confirmed/);
  });
});

describe("I-13: a ban's signal names the body and its reference; it goes with the lift", () => {
  it("published, signalled with its reference; lifted, gone", () => {
    const s = st.shipments.find((x) => x.lines.some((l) => l.hs.startsWith("6907")) && x.origin.country === "ES" && x.declaration.state !== "filed")!;
    const sila = { org: "sila", person: "p-mariam" };
    COMMANDS.publishBan(st, sila, { body: "kgac", ref: "31/2026", issued: "2026-12-24T08:00:00+03:00", product: { en: "Ceramic tiles", ar: "بلاط سيراميك" }, hazard: { en: "Lead in the glaze", ar: "الرصاص في الطلاء" }, hs: ["6907"], countries: ["ES"] });
    const on = signalsOf(st, file(s.id)).filter((g) => g.key.startsWith("measure-"));
    expect(on.map((g) => ({ level: g.level, ref: g.text.en.includes("31/2026") }))).toEqual([{ level: "high", ref: true }]);
    COMMANDS.liftBan(st, sila, { body: "kgac", lifts: ["31/2026"], ref: "44/2026", issued: "2026-12-24T10:00:00+03:00" });
    expect(signalsOf(st, file(s.id)).filter((g) => g.key.startsWith("measure-"))).toEqual([]);
  });
});

describe("I-14: a document verified by its number is the one registered under that whole number", () => {
  it("a number that is only part of another finds nothing", () => {
    const d = Object.values(st.docs).find((x) => (x.number ?? "").replace(/\D/g, "").length >= 6)!;
    expect(registered(st, d.number!).map((x) => x.id)).toContain(d.id);
    expect(registered(st, d.number!.slice(0, -2)).map((x) => x.id)).not.toContain(d.id);
  });
});

describe("I-15: the duty is the one in force on the day the declaration is registered in customs (CCL Art. 13)", () => {
  it("a declaration registered in MicroClear late on 24 June 2027 and recorded on Sila the next morning keeps 24 June as its day", () => {
    // (the day Customs Instruction 41/2023's duty on Korean lead-acid batteries ends: regulation/antidumping.ts)
    setEnv({ fabricate: false, now: () => Date.parse("2027-06-25T05:00:00.000Z") });
    const s = file("SF-26-0361");
    const { tempNo: _t, filedAt: _f, ...rest } = s.declaration as unknown as Record<string, unknown>;
    s.declaration = { ...(rest as unknown as typeof s.declaration), state: "approved" };
    // (the broker records the number MicroClear gave it, with the day it was registered: actions.ts recordFiled)
    COMMANDS.recordFiled(st, broker("mirqab"), s.id, "TD-27-55555", null, { on: "2027-06-24" });
    expect(makers(st, s)(s.lines[0]).day).toBe("2027-06-24");
  });
  it("the registration day is never a day to come, nor one before the approval", () => {
    setEnv({ fabricate: false, now: () => Date.parse("2027-06-25T05:00:00.000Z") });
    const s = file("SF-26-0361");
    const { tempNo: _t, filedAt: _f, ...rest } = s.declaration as unknown as Record<string, unknown>;
    s.declaration = { ...(rest as unknown as typeof s.declaration), state: "approved", approvedAt: "2027-06-20T06:00:00.000Z" };
    expect(() => COMMANDS.recordFiled(st, broker("mirqab"), s.id, "TD-27-55556", null, { on: "2027-06-26" })).toThrow(expect.objectContaining({ code: "future" }));
    expect(() => COMMANDS.recordFiled(st, broker("mirqab"), s.id, "TD-27-55556", null, { on: "2027-06-19" })).toThrow(expect.objectContaining({ code: "before_approval" }));
  });
});

describe("I-21: the import licence is in force on the day the goods arrive, through its last day (Law 43/1964 Arts. 2, 6)", () => {
  it("its last day the arrival day: in force; the day after: not", () => {
    const s = st.shipments.find((x) => !!docOf(st, x, "IL") && !x.cancelled)!;
    const il = docOf(st, s, "IL")!;
    const failsOn = (eta: string) => { s.eta = eta; return runChecks(st, s).some((c) => c.key === "licence" && c.state === "fail"); };
    il.validUntil = "2027-01-10";
    expect({ last: failsOn("2027-01-10T09:00:00.000Z"), after: failsOn("2027-01-11T09:00:00.000Z"), lateNightLast: failsOn("2027-01-10T20:30:00.000Z") }).toEqual({ last: false, after: true, lateNightLast: false });
  });
});
