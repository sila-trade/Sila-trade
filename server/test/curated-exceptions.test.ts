import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import type { ResearchRecord } from "@core/regulation/research";
import { seed } from "@core/seed";
import type { RegChange, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit LW-04, its proof test moved here) A curated ban carries an exception only where the text it rests on states
// one (`text_ar`). LW-04 found twelve poultry bans carrying "except products heat-treated at 70 °C" on a subject line
// that states none, and the exception was taken off. Their texts, read 21 December 2026 from customs' PDFs, state it
// for eleven of them (Belgium, Canada, England, Scotland, Laos, Niger, the Netherlands, Romania, Sweden, Slovakia,
// Senegal; Czechia's Art. 2 with a health certificate), and `text_ar` now holds what they say. Lesotho's text isn't
// published (customs' site serves another notice under its row), so its ban stays whole.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
const T3: ResearchRecord[] = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../research/kuwait/T3-pafn-food-bans-2018-2026.json"), "utf8"));
let st: State;
const open = (code: string, country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: [code] }) as string;
const change = (id: string) => st.regChanges!.find((c) => c.id === id)!;
const approve = (c: RegChange) => {
  const r = c.proposal!;
  COMMANDS.publishBan(st, reviewer, { body: r.body!, ref: r.ref!, issued: `${r.issued}T09:00:00+03:00`, product: r.product!, hazard: r.hazard ?? { en: "a disease", ar: "مرض" }, hs: r.hs, countries: r.countries, action: r.action as "ban", change: c.id,
    ...(r.issuer ? { issuer: r.issuer } : {}), ...(r.instrument ? { instrument: r.instrument } : {}), ...(r.regions?.length ? { regions: r.regions } : {}),
    ...(r.except ? { except: r.except, exceptOn: r.exceptOn ?? [] } : {}), ...(r.conditions ? { conditions: r.conditions } : {}) });
};

describe("LW-04 an exception the circular doesn't state", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  // (audit run 2 t5-15) An exception is what it excepts: the ban's sentence says "except" itself, so no record's exception
  // opens with an exception word of its own or is a sentence ("يسمح باستيراد…"), in any of the curated files.
  it("every curated exception names what it excepts, with no exception word of its own", () => {
    const dir = path.resolve(__dirname, "../../research/kuwait");
    const own = fs.readdirSync(dir).filter((f) => /^T\d.*\.json$/.test(f)).flatMap((f) => (JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as { id: string; exceptions?: string; exceptions_ar?: string }[])
      .filter((r) => /^(?:فيما عدا|ما عدا|عدا|باستثناء|يسمح|يستثنى)/.test(r.exceptions_ar?.trim() ?? "") || /^(?:except|excluding|other than)\b/i.test(r.exceptions?.trim() ?? "")).map((r) => `${f} ${r.id}`));
    expect(own).toEqual([]);
  });

  it("no curated ban carries an exception its source text doesn't state", () => {
    const invented = T3.filter((r) => (r as { exceptions?: string }).exceptions && !/فيما عدا|المعالج|يستثنى/.test((r as { text_ar?: string }).text_ar ?? "")).map((r) => r.id);
    expect(invented).toEqual([]);
  });

  it("Netherlands, Circular 15/2021: frozen chicken is held; prepared chicken comes in once shown heat-treated at 70 °C, as its text excepts", () => {
    COMMANDS.loadResearch(st, reviewer, { records: T3 });
    approve(change("RC-R-kgac-15-2021-NL"));
    const held = (code: string) => { const id = open(code, "NL"); return runChecks(st, st.shipments.find((s) => s.id === id)!).find((x) => x.key === "measures"); };
    expect(held("020712000002")?.ban).toBe(true);
    expect(held("160232100000")?.ban).not.toBe(true);
    // Lesotho's text isn't held: no exception on it
    expect(T3.find((r) => r.id === "T3-LS")!.exceptions).toBeFalsy();
  });
});
