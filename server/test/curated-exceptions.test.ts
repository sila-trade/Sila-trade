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

// (audit LW-04, its proof test moved here) Twelve of the curated poultry bans (Czechia, England, Scotland, Canada, the Netherlands, Sweden, Senegal,
// Belgium, Niger, Romania, Slovakia, Lesotho) carry "except products heat-treated at 70 °C" and exceptOn 1602, though
// the circular's text Sila read (its subject line, `text_ar`) states no exception: scripts/research/kuwait-curate.mjs
// adds it to every avian-influenza ban "as every text read carries". Approved as read, a Dutch prepared-chicken file
// (1602.32), under a circular banning "all kinds of poultry meat in all its forms", shows a condition, not a ban.
// Fails on 7f1b7a95.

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

  it("no curated ban carries an exception its source text doesn't state", () => {
    const invented = T3.filter((r) => (r as { exceptions?: string }).exceptions && !/فيما عدا|المعالج/.test((r as { text_ar?: string }).text_ar ?? "")).map((r) => r.id);
    expect(invented).toEqual([]);
  });

  it("Netherlands, Circular 15/2021 ('all kinds of poultry meat in all its forms'): prepared chicken is held, not left as a condition", () => {
    COMMANDS.loadResearch(st, reviewer, { records: T3 });
    approve(change("RC-R-kgac-15-2021-NL"));
    const id = open("160232100000", "NL");
    expect(runChecks(st, st.shipments.find((s) => s.id === id)!).find((x) => x.key === "measures")?.ban).toBe(true);
  });
});
