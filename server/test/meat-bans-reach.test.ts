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

// A ban on poultry or ruminant meat "processed, its products and derivatives" reaches its sausages and fats (audit LW-03, its proof test moved here). The audit found: Customs' circulars ban "all poultry meat (fresh, chilled, frozen, processed) of all kinds, its derivatives and
// products" (e.g. Instruction 44/2025, Spain) and "ruminant meat ... processed, its products and derivatives" (e.g.
// Circular 70/2018, Russia). The curated records Sila's reviewer approves (research/kuwait/T3-pafn-food-bans-2018-2026.json,
// made by scripts/research/kuwait-curate.mjs POULTRY/RUMINANT) cover 0207, 1602 and 0407.21, or 0201-0206, 0210.20 and
// 1602: poultry or beef sausages (1601), poultry fat (0209.90, 1501.90) and tallow (1502) stay outside every ban, so
// a file of Spanish chicken sausages passed once the ban was approved as read.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
const T3: ResearchRecord[] = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../research/kuwait/T3-pafn-food-bans-2018-2026.json"), "utf8"));
let st: State;
const open = (code: string, country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: [code] }) as string;
const banned = (id: string) => runChecks(st, st.shipments.find((s) => s.id === id)!).find((x) => x.key === "measures")?.ban === true;
/** the ban reaches the file: it holds it, or (where its heat-treated exception may cover the goods) names it as a condition */
const covered = (id: string, ref: string) => { const cs = runChecks(st, st.shipments.find((s) => s.id === id)!); return cs.some((x) => x.key === "measures" && x.ban) || !!cs.find((x) => x.key === "conditions")?.detail.en.includes(ref); };
const change = (id: string) => st.regChanges!.find((c) => c.id === id)!;
/** The reviewer approves a change as read (as research-load.test.ts does). */
const approve = (c: RegChange) => {
  const r = c.proposal!;
  COMMANDS.publishBan(st, reviewer, { body: r.body!, ref: r.ref!, issued: `${r.issued}T09:00:00+03:00`, product: r.product!, hazard: r.hazard ?? { en: "a disease", ar: "مرض" }, hs: r.hs, countries: r.countries, action: r.action as "ban", change: c.id,
    ...(r.issuer ? { issuer: r.issuer } : {}), ...(r.instrument ? { instrument: r.instrument } : {}), ...(r.regions?.length ? { regions: r.regions } : {}),
    ...(r.except ? { except: r.except, exceptOn: r.exceptOn ?? [] } : {}), ...(r.conditions ? { conditions: r.conditions } : {}) });
};

describe("LW-03 a ban on poultry or ruminant meat 'processed, its products and derivatives' covers sausages and fats", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); COMMANDS.loadResearch(st, reviewer, { records: T3 }); });

  it("control: Spanish frozen chicken is held once Instruction 44/2025 is approved (holds today)", () => {
    approve(change("RC-R-kgac-44-2025-ES"));
    expect(banned(open("020714000015", "ES"))).toBe(true);
  });
  it("Spanish poultry sausages (1601.00.30) are reached by the same ban (held, or its heat-treated exception named)", () => {
    approve(change("RC-R-kgac-44-2025-ES"));
    expect(covered(open("160100300013", "ES"), "44/2025")).toBe(true);
  });
  it("Spanish poultry fat (1501.90.10) is reached by the same ban (held, or its heat-treated exception named)", () => {
    approve(change("RC-R-kgac-44-2025-ES"));
    expect(covered(open("150190100000", "ES"), "44/2025")).toBe(true);
  });
  // (Russia's Circular 70/2018 was lifted by Circular 199 of 4 November 2018: Hungary's anthrax ban, round 2 C631)
  it("Hungarian beef sausages (1601.00.20) are held under Circular 72/2019", () => {
    approve(change("RC-R-kgac-72-2019-HU"));
    expect(banned(open("160100200019", "HU"))).toBe(true);
  });
});
