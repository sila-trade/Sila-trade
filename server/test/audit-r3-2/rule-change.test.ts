import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { measuresOn } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { decisionsOf, type ResearchRecord } from "@core/regulation/research";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";

// Audit round 3, agent 2, property 12 (rule change): a new circular, ban or lift reaches the open files it touches,
// from its effective day, and never rewrites what was decided before (invariants.md I-07 to I-10).
//
// The ban is MOCI's Administrative Decision 138/2026 on poultry from Portugal (web/public/law/moci-138-2026.json),
// Art. 2: "يعمل به من تاريخ صدوره" (it applies from the day it is issued). A file is replayed at each step it can be at
// when the ban, and then its lift, are recorded: opened, its declaration approved by the broker, filed in customs,
// released by customs, cancelled.

const AT = "2026-12-24T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const STAGES = ["opened", "approved", "filed", "released", "cancelled"] as const;
type Stage = (typeof STAGES)[number];

/** Raw poultry from Portugal, brought to `stage`. */
function poultry(stage: Stage) {
  const id = COMMANDS.createShipment(st, importer, { mode: "sea", country: "PT", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    payment: "open", billKind: "swb", share: true, codes: ["020714000015"], broker: "mirqab" } as never) as string;
  const s = file(id);
  s.broker = "mirqab";
  s.eta = "2026-12-23T09:00:00.000Z";
  if (stage === "approved" || stage === "filed" || stage === "released") s.declaration.state = "approved";
  if (stage === "filed" || stage === "released") Object.assign(s.declaration, { state: "filed", tempNo: `TD-26-${id.slice(-4)}`, filedAt: "2026-12-23T10:00:00.000Z" });
  if (stage === "released") COMMANDS.recordRelease(st, importer, id);
  if (stage === "cancelled") COMMANDS.cancelShipment(st, importer, id, "Order fell through");
  return id;
}
const BAN = { body: "pafn", issuer: "moci", instrument: "Administrative Decision", ref: "138/2026", product: { en: "Poultry meat, its products and table eggs", ar: "لحوم الدواجن ومنتجاتها وبيض المائدة" },
  hazard: { en: "highly pathogenic avian influenza", ar: "إنفلونزا الطيور شديدة الضراوة" }, hs: ["0207"], countries: ["PT"] };
const ban = (issued = "2026-12-24T08:30:00+03:00") => COMMANDS.publishBan(st, reviewer, { ...BAN, issued });
const lift = (issued = "2026-12-24T09:30:00+03:00") => COMMANDS.liftBan(st, reviewer, { body: "pafn", lifts: ["138/2026"], ref: "139/2026", issued, hs: [], countries: ["PT"] });
/** What was decided on a file and must stay as it was: its checks, its declaration and release, what went ahead. */
const decided = (id: string) => JSON.parse(JSON.stringify({ checks: file(id).checks, declaration: file(id).declaration, wentAhead: file(id).wentAhead ?? [], caught: file(id).caught ?? {} }));
const heard = (id: string, ref: string) => file(id).events.filter((e) => e.action.en.includes(ref)).length;
const toldImporter = (id: string, ref: string) => st.notices.filter((n) => n.org === "gulf" && n.title.en.includes(ref) && n.title.en.includes(id)).length;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

describe("I-08: a ban reaches every file not yet released or cancelled, once, and no other", () => {
  it("at every step", () => {
    const ids = Object.fromEntries(STAGES.map((x) => [x, poultry(x)])) as Record<Stage, string>;
    const before = Object.fromEntries(STAGES.map((x) => [x, decided(ids[x])]));
    ban();
    const got = Object.fromEntries(STAGES.map((x) => [x, { heard: heard(ids[x], "138/2026"), told: toldImporter(ids[x], "138/2026"), banned: measuresOn(st, file(ids[x])).length > 0 }]));
    expect(got).toEqual({
      opened: { heard: 1, told: 1, banned: true }, approved: { heard: 1, told: 1, banned: true }, filed: { heard: 1, told: 1, banned: true },
      released: { heard: 0, told: 0, banned: true }, cancelled: { heard: 0, told: 0, banned: true },
    });
    // (what customs released, and a file cancelled, keep what was decided on them)
    expect(decided(ids.released)).toEqual(before.released);
    expect(decided(ids.cancelled)).toEqual(before.cancelled);
  });
});

describe("I-09: a lift reaches the files the ban was on, and never rewrites a file released or cancelled under it", () => {
  /** Every stage, the ban recorded while the released file was still only filed, so customs released it with the ban flagged. */
  function underBan() {
    const ids = Object.fromEntries(STAGES.map((x) => [x, poultry(x)])) as Record<Stage, string>;
    const rel = ids.released;
    file(rel).declaration.release = undefined; file(rel).declaration.state = "filed";
    ban();
    COMMANDS.recordRelease(st, importer, rel);
    return ids;
  }

  it("every file the ban reached and that is still open (opened, approved, filed) hears the lift", () => {
    const ids = underBan();
    lift();
    const got = Object.fromEntries(STAGES.map((x) => [x, { heard: heard(ids[x], "139/2026"), told: toldImporter(ids[x], "139/2026"), banned: measuresOn(st, file(ids[x])).length > 0 }]));
    expect(got).toEqual({
      opened: { heard: 1, told: 1, banned: false }, approved: { heard: 1, told: 1, banned: false }, filed: { heard: 1, told: 1, banned: false },
      released: { heard: 0, told: 0, banned: false }, cancelled: { heard: 0, told: 0, banned: false },
    });
  });

  it("the file customs released under the ban keeps the record it was released on; the cancelled file too", () => {
    const ids = underBan();
    const before = { released: decided(ids.released), cancelled: decided(ids.cancelled) };
    expect(before.released.checks.find((c: { key: string }) => c.key === "measures")?.state, "released with the ban flagged").toBe("fail");
    lift();
    expect({ released: decided(ids.released), cancelled: decided(ids.cancelled) }).toEqual(before);
  });

  it("a measure withdrawn as entered in error is Sila's own error: every file it reached and still open hears it", () => {
    const ids = underBan();
    COMMANDS.withdrawMeasure(st, reviewer, { body: "pafn", ref: "138/2026", why: "Entered on the wrong goods" });
    const got = Object.fromEntries(["opened", "approved", "filed"].map((x) => [x, file(ids[x as Stage]).events.filter((e) => /withdr/i.test(e.action.en)).length]));
    expect(got).toEqual({ opened: 1, approved: 1, filed: 1 });
  });
});

describe("I-07: a ban or a lift applies from its effective day", () => {
  // (held for the owner: R3-2-003, a measure's day of effect held as data)
  it.fails("a ban recorded ahead of the day its decision takes effect doesn't hold goods arriving before that day", () => {
    const id = poultry("opened");
    file(id).eta = "2027-01-10T09:00:00.000Z";
    // (a decision dated 15 January, applying from that day, recorded on 24 December)
    ban("2027-01-15T08:00:00+03:00");
    expect(measuresOn(st, file(id)).map((m) => m.ref)).toEqual([]);
  });

  it.fails("a lift recorded ahead of the day it takes effect leaves the ban on goods arriving before that day", () => {
    const id = poultry("opened");
    file(id).eta = "2027-01-10T09:00:00.000Z";
    ban();
    lift("2027-01-15T08:00:00+03:00");
    expect(measuresOn(st, file(id)).map((m) => m.ref)).toEqual(["138/2026"]);
  });

  it.fails("a research record's day of entry into force reaches the measure it proposes", () => {
    // (research/kuwait/README.md's record format: `date_issued` and `in_force_from`, the latter the day it applies from)
    const rec: ResearchRecord = { id: "R3-2-T1", topic: "food import ban", issuer: "MOCI", instrument: "Administrative Decision", number: "900", date_issued: "2026-12-20", in_force_from: "2027-01-15",
      status: "in force", lifted_or_amended_by: "", exceptions: "", conditions: "", source_url: "https://nifs.pafn.gov.kw", grade: "Text", checked_on: "2026-12-24",
      scope: { countries: ["PT"], regions: [], hs: ["0207"], goods: "poultry meat", goods_ar: "لحوم الدواجن" }, hazard: "avian influenza", hazard_ar: "إنفلونزا الطيور" } as unknown as ResearchRecord;
    const out = decisionsOf(st, [rec]) as unknown as { proposals?: { reading: { issued?: string; from?: string; inForce?: string } }[] } & Record<string, unknown>;
    const readings = JSON.stringify(out);
    expect(readings.includes("2027-01-15"), "the day it applies from is carried into what the reviewer records").toBe(true);
  });
});

describe("I-10: a rule's window crossed mid-file (MOH Decision 237/2026 Art. 3(1) and 11: nicotine pouches from 1 January 2027)", () => {
  /** Nicotine pouches (2404.91.30) from Sweden, arriving on `eta`, at `stage`. */
  function pouches(stage: Stage, eta: string) {
    const id = COMMANDS.createShipment(st, importer, { mode: "sea", country: "SE", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      payment: "open", billKind: "swb", share: true, codes: ["240491300000"], broker: "mirqab" } as never) as string;
    const s = file(id);
    s.broker = "mirqab"; s.eta = eta;
    if (stage === "filed") Object.assign(s.declaration, { state: "filed", tempNo: `TD-26-${id.slice(-4)}`, filedAt: "2026-12-24T08:00:00.000Z" });
    return id;
  }
  const said = (id: string) => file(id).checks.some((c) => /nicotine/i.test(c.detail?.en ?? ""));
  it("arriving 31 December: not said; the arrival moved to 1 January: said, on an open file and on one filed", () => {
    const open = pouches("opened", "2026-12-31T09:00:00.000Z"), filed = pouches("filed", "2026-12-31T09:00:00.000Z");
    for (const id of [open, filed]) { COMMANDS.recheckFiles(st, reviewer, [id]); }
    expect({ open: said(open), filed: said(filed) }).toEqual({ open: false, filed: false });
    for (const id of [open, filed]) { file(id).eta = "2027-01-01T09:00:00.000Z"; COMMANDS.recheckFiles(st, reviewer, [id]); }
    expect({ open: said(open), filed: said(filed) }).toEqual({ open: true, filed: true });
  });
});
