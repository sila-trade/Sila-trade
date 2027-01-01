import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, joined } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { reviewed, reviewOf } from "@core/review";
import { seed } from "@core/seed";
import type { DocType, State, Verification } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What registration writes on an application for Sila's reviewer (actions.ts registerCompany: its papers' numbers, its
// customs code, the record its broker made of it, who signs for it, the screening) reaches the reviewer's lines
// (review.ts reviewOf), and a paper another company gave for it reads as that company's copy. FD-102: a recorded client
// that registered showed nothing of "Recorded by its broker", its customs code or its signatory, and its broker's copy
// of its import licence read as its own. Held over every registration kind (trading, brokerage), with and without a
// customs code, from a broker's record or not, before and after its papers, and over every application of the example
// scenario Sila reviews line by line.

const AT = "2026-10-01T09:00:00.000Z";
const broker = { org: "mirqab", person: "p-mona" };
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 40_000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a").slice(0, 64) });
const auth = { no: "TF-2026/311", on: "2026-09-01", file: pdf("auth") };
let st: State;

beforeEach(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

const appOf = (s: State, org: string) => s.verifications.find((v) => v.org === org && !v.person && v.state === "pending_review")!;
/** Every line written on the application, by its English label, that no line of the reviewer's carries. */
const unshown = (s: State, v: Verification) => {
  const labels = new Set(reviewOf(s, v, AT).map((c) => c.label.en));
  return v.evidence.map((e) => e.label.en).filter((l) => !labels.has(l));
};
/** Every paper on the application another company gave, whose line doesn't say whose copy it is. */
const unnamedCopies = (s: State, v: Verification) => reviewOf(s, v, AT).filter((c) => {
  const d = c.doc ? s.docs[c.doc] : undefined;
  return d?.submittedBy && d.submittedBy !== v.org && !c.note.en.includes(`Added by ${s.orgs[d.submittedBy].short.en}`);
}).map((c) => c.key);

type Case = { kind: "trading" | "broker"; code: boolean; recorded: boolean; papers: boolean };
const cases: Case[] = [];
for (const kind of ["trading", "broker"] as const) for (const code of [true, false]) for (const recorded of [true, false]) for (const papers of [true, false])
  if (kind === "trading" || (!code && !recorded)) cases.push({ kind, code, recorded, papers });

describe("what registration writes reaches Sila's reviewer (FD-102)", () => {
  for (const c of cases) it(`${c.kind}, ${c.code ? "with" : "without"} a customs code, ${c.recorded ? "from its broker's record" : "on its own"}, ${c.papers ? "its papers given" : "before its papers"}`, () => {
    const cr = "561207";
    if (c.recorded) COMMANDS.recordClient(st, broker, { name: "D2 Rayyan General Trading Co.", cr, licence: "IL-2026-561207", address: "Block 2, Street 21, Shuwaikh", customsCode: "118734", authorization: auth }, { file: pdf("il"), validUntil: "2027-12-31" });
    const r = { kind: c.kind, name: "D2 Rayyan General Trading Co.", cr, city: "Kuwait", email: "info@rayyan.d2.example", licence: c.kind === "broker" ? "CB-2026-561" : "IL-2026-561207",
      ...(c.code ? { customsCode: "118734" } : {}), person: { name: "Faisal Al-Rayyan", role: "Director", email: "faisal@rayyan.d2.example" } };
    const x = COMMANDS.registerCompany(st, null, r) as { org: string; person: string };
    joined(st, x);
    const a = { org: x.org, person: x.person };
    if (c.papers) for (const t of (c.kind === "broker" ? ["CR", "CBL", "SIG"] : ["CR", "SIG", ...(c.recorded ? [] : ["IL"])]) as DocType[])
      COMMANDS.addPaper(st, a, t, pdf(t.toLowerCase()), { number: t === "CR" ? cr : t === "IL" ? "IL-2026-561207" : t === "CBL" ? "CB-2026-561" : `${t}-1`, validUntil: "2027-12-31T00:00:00.000Z" });
    const v = appOf(st, x.org);
    expect(reviewed(st, v)).toBe(true);
    expect(unshown(st, v)).toEqual([]);
    expect(unnamedCopies(st, v)).toEqual([]);
    // (facts for the reviewer to read, no check of Sila's: they add nothing to tick off, nor to the summary's counts;
    // the customs code is the reviewer's to check with customs by hand, KON-04)
    expect(reviewOf(st, v, AT).filter((c) => c.key.startsWith("ev-")).every((c) => c.state === "info" || c.state === "pass")).toBe(true);
    const code = reviewOf(st, v, AT).find((c) => c.key === "customs");
    expect(c.code ? code?.state === "manual" && !!code.byHand : !code || code.state === "info").toBe(true);
  });

  it("every application of the example scenario Sila reviews line by line", () => {
    const apps = st.verifications.filter((v) => reviewed(st, v));
    expect(apps.length).toBeGreaterThan(0);
    expect(apps.flatMap((v) => unshown(st, v).map((l) => `${v.org}: ${l}`))).toEqual([]);
    expect(apps.flatMap((v) => unnamedCopies(st, v).map((k) => `${v.org}: ${k}`))).toEqual([]);
  });

  it("a customs code its admin gives after registering is the one the reviewer reads", () => {
    const x = COMMANDS.registerCompany(st, null, { kind: "trading", name: "D2 Late Code Trading", cr: "561209", city: "Kuwait", email: "info@latecode.d2.example", licence: "IL-2026-561209",
      person: { name: "Huda Al-Ali", role: "Director", email: "huda@latecode.d2.example" } }) as { org: string; person: string };
    joined(st, x);
    expect(reviewOf(st, appOf(st, x.org), AT).find((c) => c.key === "customs")?.note.en).toBe("Not given yet");
    COMMANDS.setCustomsCode(st, { org: x.org, person: x.person }, "118799");
    const line = reviewOf(st, appOf(st, x.org), AT).find((c) => c.key === "customs");
    expect(line?.state).toBe("manual");
    expect(line?.note.en).toContain("118799");
  });
});
