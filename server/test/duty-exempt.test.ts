import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { CUSTOMS, govNeeds } from "@core/gov";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { dutySaid, sheetDuty, sheetRows } from "@core/filing";
import { canRecordDutyExempt, exemptLines } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import type { Bi } from "../../web/src/lib/i18n";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Beside PAI's industrial exemption, the other bodies' duty exemptions a shipment may carry (GCC Common Customs Law,
// Section VIII): a licensed investment's under KDIPA's incentives (Law 116/2013), the armed and security forces' by
// resolution (Art. 102), diplomatic missions' on reciprocity (Arts. 99–101), registered charities' case by case on the
// competent authority's letter (Art. 104; Rules of Implementation Arts. 22–25), and goods returned (Art. 105): Kuwaiti
// goods exported before, foreign goods re-exported and back within a year, and goods repaired abroad, charged only on the
// value the repair added. The body decides, in its own system; the importer records it with the body's reference (the
// export declaration's for goods returned), and the estimate and the broker's sheet follow it.

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0415";
const imp = { org: "kap", person: "p-kap" }, broker = { org: "bahar", person: "p-ali" };
const words = { L: (b: Bi) => b.en, tx: (en: string) => en, lang: "en" as const };
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const hs = () => file().lines.map((l) => l.hs);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

// (the body's letter on the file first: the exemption takes its number and date, and customs checks it; audit 228 KCF-01)
const letter = (number: string, id = FILE) => COMMANDS.addDocument(st, imp, id, "EXEMPTION", { name: "letter.pdf", size: 4096, mime: "application/pdf" }, { number });

describe("a body's duty exemption for a shipment", () => {
  it("is the importer's to record, once, before the declaration, with the body's reference: the broker is told and claims it", () => {
    expect(exemptLines(st, file(), "military")).toEqual([...new Set(hs())]);
    expect(canRecordDutyExempt(st, file(), broker)).toBe(false);
    expect(() => COMMANDS.recordDutyExempt(st, broker, FILE, "military", "MOD-1")).toThrow(expect.objectContaining({ code: "not_now" }));
    expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "military", "MOD-1")).toThrow(expect.objectContaining({ code: "no_letter" }));
    letter("MOD-1");
    expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "military", "MOD-1", "", ["000000000000"])).toThrow(expect.objectContaining({ code: "bad_lines" }));
    COMMANDS.recordDutyExempt(st, imp, FILE, "military", "MOD-1");
    // (the letter's number and date, whatever was typed)
    const ltr = st.docs[file().dutyExempt!.letter!];
    expect(file().dutyExempt).toMatchObject({ basis: "military", ref: "MOD-1", on: ltr.date, codes: [...new Set(hs())], by: imp.person });
    expect(file().events.some((e) => /recorded the military exemption MOD-1 for this shipment/.test(e.action.en))).toBe(true);
    const told = st.notices.find((n) => n.org === "bahar" && n.title.en.endsWith(`recorded the military exemption · ${FILE}`));
    expect(told?.body.en).toMatch(/which the duty estimate leaves out: claim it on the declaration/);
    // once
    expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "charity", "MOSA-1")).toThrow(expect.objectContaining({ code: "not_now" }));
    // the broker sees it; its sheet cites it, and the estimate charges nothing on what it covers
    expect(viewFor(st, "bahar").shipments.find((s) => s.id === FILE)?.dutyExempt?.ref).toBe("MOD-1");
    expect(sheetRows(st, file(), st.orgs.bahar, words).find((r) => r.k === "Military exemption")?.v).toMatch(/^MOD-1 · /);
    expect(sheetDuty(st, file()).each.every((x) => x.exempt || x.free)).toBe(true);
    expect(dutySaid(st, file(), words)).toMatch(/^None, under the military exemption MOD-1$/);
  });

  it("may cover some of the lines only: the estimate charges the rest", () => {
    const lines = [...new Set(hs())];
    if (lines.length < 2) return;
    letter("KDIPA-77");
    COMMANDS.recordDutyExempt(st, imp, FILE, "investment", "KDIPA-77", "", [lines[0]]);
    expect(file().dutyExempt?.codes).toEqual([lines[0]]);
    expect(sheetDuty(st, file()).each.some((x) => !x.exempt && !x.free)).toBe(true);
  });

  it("goods returned: the export declaration's number and day; foreign goods only within a year of their re-export", () => {
    expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "returned", "EXP-1")).toThrow(expect.objectContaining({ code: "no_day" }));
    const foreign = file().lines.some((l) => l.origin !== "KW");
    if (foreign) expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "returned", "EXP-1", new Date(Date.parse(AT) - 400 * DAY).toISOString())).toThrow(expect.objectContaining({ code: "over_a_year" }));
    // (its day is the export's, before the file)
    COMMANDS.recordDutyExempt(st, imp, FILE, "returned", "EXP-1", new Date(Date.parse(AT) - 90 * DAY).toISOString());
    expect(sheetRows(st, file(), st.orgs.bahar, words).find((r) => r.k === "Goods returned (exported before)")?.v).toMatch(/^EXP-1 · /);
  });

  it("goods returned within a year: counted in Kuwait days to the day they come back, whatever the hour (audit CR1-005)", () => {
    if (!file().lines.some((l) => l.origin !== "KW")) return;
    for (const hour of ["2026-09-30T23:00:00.000Z", "2026-10-01T06:00:00.000Z"]) {
      // (02:00 and 09:00 in Kuwait on 1 October 2026, the goods arriving that day)
      resetEnv(); setEnv({ now: () => Date.parse(hour) }); st = seed(AT); file().eta = "2026-10-01T06:00:00.000Z";
      expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "returned", "EXP-1", "2025-09-30"), hour).toThrow(expect.objectContaining({ code: "over_a_year" }));
      COMMANDS.recordDutyExempt(st, imp, FILE, "returned", "EXP-1", "2025-10-01");
      expect(file().dutyExempt?.basis, hour).toBe("returned");
    }
  });

  it("goods returned after repair abroad: duty only on the value the repair added", () => {
    const full = sheetDuty(st, file());
    expect(() => COMMANDS.recordDutyExempt(st, imp, FILE, "repaired", "EXP-2", new Date(Date.parse(AT) - 60 * DAY).toISOString())).toThrow(expect.objectContaining({ code: "no_added" }));
    COMMANDS.recordDutyExempt(st, imp, FILE, "repaired", "EXP-2", new Date(Date.parse(AT) - 60 * DAY).toISOString(), undefined, 1000);
    const part = sheetDuty(st, file());
    // the estimate is a share of the full one, the lines not exempt
    expect(part.each.some((x) => x.exempt)).toBe(false);
    if (full.kwd > 0) expect(part.kwd).toBeLessThan(full.kwd);
    if (part.rated && part.kwd > 0) expect(dutySaid(st, file(), words)).toMatch(/on the value the repair added \(goods returned after repair EXP-2\)/);
    expect(sheetRows(st, file(), st.orgs.bahar, words).find((r) => r.k === "Returned after repair abroad")?.v).toMatch(/value added USD 1,000/);
    // the export declaration on the importer's list, and the repairer's invoice asked of it, for the broker to attach (OD-82)
    const f = file();
    expect(f.checklist.find((i) => i.type === "EXPORTDECL")?.owner).toBe(f.importer);
    const repair = f.checklist.find((i) => i.type === "REPAIR");
    expect(repair?.owner).toBe(f.exporter);
    expect(st.requests.some((r) => r.shipment === f.id && r.to === f.exporter && r.keys.includes(repair!.key))).toBe(true);
  });

  // Audit t5-10: a repair dearer than the goods' declared value was charged on the goods' value at most (the share capped at
  // one). The duty falls on the value the repair added (Art. 105(3)), whatever the goods' value; the check flags it.
  it("goods returned after a repair dearer than their declared value: duty on the whole repair value, flagged", () => {
    const full = sheetDuty(st, file());
    const inv = file().docs.map((id) => st.docs[id]).find((d) => d?.type === "INV")!;
    const value = inv.total ?? (inv.lines ?? []).reduce((a, l) => a + (l.value ?? 0), 0);
    expect(value).toBeGreaterThan(0);
    COMMANDS.recordDutyExempt(st, imp, FILE, "repaired", "EXP-2", new Date(Date.parse(AT) - 60 * DAY).toISOString(), undefined, value * 2);
    const part = sheetDuty(st, file());
    expect(full.kwd).toBeGreaterThan(0);
    expect(Math.abs(part.kwd - 2 * full.kwd)).toBeLessThan(0.01 * full.kwd + 0.01);
    const f = file(), it = f.checklist.find((i) => i.type === "REPAIR")!;
    FORM.submitDocument(st, { org: f.exporter, person: Object.values(st.people).find((p) => p.org === f.exporter && !p.left)!.id }, FILE, it.key,
      { name: "R.pdf", size: 1000, sha256: "7".padEnd(64, "0") }, "link", undefined, { number: "RI-2X", currency: (inv.currency ?? f.currency).toUpperCase(), total: value * 2 });
    const check = runChecks(st, file()).find((c) => c.key === "repair");
    expect(check?.state).toBe("warn");
    expect(check?.detail.en).toMatch(/more than the goods' declared value/);
  });

  // Run C28 (16 December): the repairer's invoice was asked as an untyped document, carrying no amount: the importer's
  // typed figure was all the duty rested on, never checked against the repairer's. It is a document of its own now: its
  // total is the value the duty falls on once it is in (engine.ts repairAdded), and the check flags a difference.
  it("goods returned after repair: the repairer's invoice states the value the duty falls on, checked against the importer's", () => {
    COMMANDS.recordDutyExempt(st, imp, FILE, "repaired", "EXP-2", new Date(Date.parse(AT) - 60 * DAY).toISOString(), undefined, 1000);
    const f = file(), cur = (f.currency ?? "USD").toUpperCase();
    const check = () => runChecks(st, file()).find((c) => c.key === "repair");
    expect(check()?.state).toBe("pending");
    const it = f.checklist.find((i) => i.type === "REPAIR")!;
    const send = (total: number) => FORM.submitDocument(st, { org: f.exporter, person: Object.values(st.people).find((p) => p.org === f.exporter && !p.left)!.id }, FILE, it.key,
      { name: `R${total}.pdf`, size: 1000, sha256: String(total).padEnd(64, "0") }, "link", undefined, { number: `RI-${total}`, currency: cur, total });
    send(1200);
    expect(check()?.state).toBe("warn");
    expect(check()?.detail.en).toMatch(/states .*1,200; the exemption records .*1,000/);
    expect(sheetRows(st, file(), st.orgs.bahar, words).find((r) => r.k === "Returned after repair abroad")?.v).toMatch(/value added [A-Z]{3} 1,200/);
    send(1000);
    expect(check()?.state).toBe("pass");
    // (customs, which charges the duty on it, uses it as it uses the export declaration)
    expect(govNeeds(st, file(), CUSTOMS, file().checklist.find((i) => i.type === "REPAIR")!.doc!)).toBe(true);
  });
});
