import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyChecks, suggestPath } from "@core/agency";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { linesUnder } from "@core/tariff";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// PAFN's desk reads a ban the goods may be excepted from as the trade does: a condition it decides on, sampled, not a ban outright (audit AG-01, its proof test moved here). The audit found: a ban on poultry from Spain that excepts products heat-treated at 70 °C (KGAC Instruction 44/2025, applied by
// PAFN, as Sila's research record T3-ES holds it: hs 0207 and 1602.31-39, except_hs 1602), recorded by Sila's reviewer.
// A file of cooked chicken (1602.32) from Spain: the trade's own check reads it as a condition the body decides
// (engine.ts wholeBan: false, "conditions" warn). PAFN's desk reads the same measure as a ban on the goods outright: its
// check "Goods not under a precautionary measure" fails, and its plan is "Not admitted: the consignment is re-exported"
// with no plan to make (agency.ts pafnFacts, pafnChecks: the first measure whose action is "ban", its exception and
// regions ignored).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT), agencyDesks: { pafn: "preview" } }); });

describe("AG-01 PAFN's desk and a ban with an exception", () => {
  it("doesn't read cooked chicken the ban excepts as banned outright", () => {
    const reviewer = Object.values(st.people).find((p) => p.org === "sila" && !p.left && (p.perms?.includes("regulation" as never) || p.admin))!;
    COMMANDS.publishBan(st, { org: "sila", person: reviewer.id }, { body: "pafn", issuer: "kgac", ref: "44/2025", issued: "2025-10-05", product: { en: "Poultry meat of all kinds, its derivatives and products, and table eggs", ar: "لحوم الطيور بكافة أنواعها ومشتقاتها ومنتجاتها وبيض المائدة" },
      hazard: { en: "Avian influenza", ar: "إنفلونزا الطيور" }, hs: ["0207", "160231", "160232", "160239", "040721"], countries: ["ES"], action: "ban",
      except: { en: "products heat-treated at 70 °C", ar: "فيما عدا المعالجة حرارياً على درجة حرارة 70 درجة مئوية" }, exceptOn: ["1602"] });
    // a line of Kuwait's tariff under 1602.32 (prepared or preserved meat of fowls)
    const chicken = linesUnder("160232", 1)[0].code;
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "ES", post: "shuwaikh", exporter: "ningbo", currency: "EUR", incoterm: "FOB", payment: "open", billKind: "paper",
      codes: [chicken], share: true, broker: "mirqab", etd: "2026-10-20T09:00:00.000Z", eta: "2026-11-10T09:00:00.000Z" } as never) as string;
    const s = file(id);
    // the trade's check: a condition PAFN decides on, not a ban outright
    expect(s.checks.find((c) => c.key === "measures")?.state).toBeUndefined();
    expect(s.checks.find((c) => c.key === "conditions")?.state).toBe("warn");
    // PAFN's desk on the same file and measure
    const m = agencyChecks(st, s, st.orgs.pafn).find((c) => c.key === "measure");
    expect(m?.state, "PAFN's check on a measure the goods may be excepted from").not.toBe("fail");
    expect(suggestPath(st, s, st.orgs.pafn)?.path, "PAFN's plan for the goods").toBeDefined();
  });

  it("still reads frozen chicken, which the exception can't cover, as banned outright, with no plan to make", () => {
    const reviewer = Object.values(st.people).find((p) => p.org === "sila" && !p.left && (p.perms?.includes("regulation" as never) || p.admin))!;
    COMMANDS.publishBan(st, { org: "sila", person: reviewer.id }, { body: "pafn", issuer: "kgac", ref: "44/2025", issued: "2025-10-05", product: { en: "Poultry meat of all kinds, its derivatives and products, and table eggs", ar: "لحوم الطيور بكافة أنواعها ومشتقاتها ومنتجاتها وبيض المائدة" },
      hazard: { en: "Avian influenza", ar: "إنفلونزا الطيور" }, hs: ["0207", "160231", "160232", "160239", "040721"], countries: ["ES"], action: "ban",
      except: { en: "products heat-treated at 70 °C", ar: "فيما عدا المعالجة حرارياً على درجة حرارة 70 درجة مئوية" }, exceptOn: ["1602"] });
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "ES", post: "shuwaikh", exporter: "ningbo", currency: "EUR", incoterm: "FOB", payment: "open", billKind: "paper",
      codes: ["020714000015"], share: true, broker: "mirqab", etd: "2026-10-20T09:00:00.000Z", eta: "2026-11-10T09:00:00.000Z" } as never) as string;
    expect(agencyChecks(st, file(id), st.orgs.pafn).find((c) => c.key === "measure")?.state).toBe("fail");
    expect(suggestPath(st, file(id), st.orgs.pafn)?.path).toBeUndefined();
  });
});
