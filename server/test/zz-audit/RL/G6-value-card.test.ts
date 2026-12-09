import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import type { CommandName } from "@core/actions";
import { setEnv } from "@core/env";
import { standsCard, valueCard } from "@core/customs-card";
import type { Ws } from "@core/types";
import { execute, parseArgs, type Caller } from "../../../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { fxFrom, refreshRates } from "../../../src/reference/fx";
import { freshDb } from "../../db";
import { projection } from "../../../src/core/projection";

// Audit 3, RL, coverage gap G6 (PST-013): the customs value card's own acts, as their party, through the server's own
// path (the command parsed and run for a signed-in seat, as POST /api/commands does) on the database, and each card read
// on the officer's own projection of it (what the server sends the officer's screen). On SF-26-0416 the
// export declaration's price is above the invoice's: the value card shows duty at stake and offers customs to ask for
// proof of the price paid (customs.tsx:169 sends askDocuments with REMIT); the pack's stand card offers to mark the file
// reviewed before arrival (customs/pack/page.tsx:164 sends markReviewed). Each runs as a customs officer; a trader's
// seat is refused both. Passes on the audited commit; it belongs in the database lane beside commands.test.ts.
// Run: TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_rl SILA_AUDIT=1 npx vitest run <this file>

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0416";
let pool: Pool, close: () => Promise<void>, k = 0;
const seat = (ws: Ws, org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "audit-rl", ws, actor: { org, person } });
const run = async (c: Caller, name: string, args: unknown[]) => {
  try { const p = parseArgs(name, args, c); await execute(pool, c, p.name as CommandName, p.args, `g6-${k++}`); return "ok"; }
  catch (e) { return (e as { code?: string; message?: string }).code ?? (e as Error).message; }
};
const seen = () => projection(pool, { kind: "seat", ws: "customs", org: "kgac", person: "p-enezi", post: "shuwaikh" });
const officer = seat("customs", "kgac", "p-enezi"), importer = seat("trade", "sahara", "p-hamad");
const REMIT = [{ type: "REMIT", text: { en: "Proof of the price paid for this invoice: the remittance or the bank's payment advice", ar: "إثبات الثمن المدفوع عن هذه الفاتورة: الحوالة أو إشعار الدفع من البنك" } }];

beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv(); loadTariffFile(tariffPath());
  await loadScenario(pool, "demo", { at: AT });
  // (the Central Bank's rates as the server's daily refresh keeps them: without one for the euro there is no dinar value,
  // and no duty at stake, to show)
  const rates = [["EUR", 2.9873], ["USD", 3.231], ["CNY", 21.523], ["INR", 285.4], ["TRY", 132.1], ["AED", 11.8675], ["SAR", 12.1164], ["GBP", 2.4927], ["JPY", 519.59], ["BHD", 1.2151], ["QAR", 11.7608]] as const;
  await refreshRates(pool, fxFrom("https://api.frankfurter.dev", async (url) => ({ status: 200, type: "application/json", url,
    body: Buffer.from(JSON.stringify(rates.map(([quote, rate]) => ({ date: "2026-09-30", base: "KWD", quote, rate })))) })));
  setEnv({ now: () => Date.parse(AT) + 3_600_000 });
});
afterAll(async () => { await close(); });

describe("G6 the customs value card's own acts, as customs", () => {
  it("the card shows duty at stake and offers to ask for proof of the price paid, not asked yet", async () => {
    const st = await seen(), s = st.shipments.find((x) => x.id === FILE)!;
    const v = valueCard(st, s, "customs");
    expect(v.waiting).toBe(false);
    expect(v.waiting === false && v.stake?.en).toMatch(/Duty at stake/);
    expect(v.waiting === false && v.remit).toEqual({ asked: undefined });
  });

  it("a trader's seat can't ask it; the officer asks it, and the card says it was asked", async () => {
    expect(await run(importer, "askDocuments", [FILE, REMIT])).not.toBe("ok");
    expect(await run(officer, "askDocuments", [FILE, REMIT])).toBe("ok");
    const st = await seen(), s = st.shipments.find((x) => x.id === FILE)!;
    const v = valueCard(st, s, "customs");
    expect(v.waiting === false && v.remit?.asked).toBeTruthy();
    // (the proof is asked on the file of whoever owes it: the importer's side reads it on its own file)
    const trade = await projection(pool, { kind: "seat", ws: "trade", org: "sahara", person: "p-hamad" });
    const mine = trade.shipments.find((x) => x.id === FILE)!;
    expect(mine.customs.questions.some((q) => q.type === "REMIT")).toBe(true);
  });

  it("a trader's seat can't mark the file reviewed; the officer marks it, and the stand card says so", async () => {
    expect(await run(importer, "markReviewed", [FILE])).not.toBe("ok");
    let st = await seen();
    expect(standsCard(st, st.shipments.find((x) => x.id === FILE)!, officer.actor).canReview).toBe(true);
    expect(await run(officer, "markReviewed", [FILE])).toBe("ok");
    st = await seen();
    const s = st.shipments.find((x) => x.id === FILE)!;
    expect(s.customs.reviewed?.by).toBe("p-enezi");
    expect(standsCard(st, s, officer.actor).canUndo).toBe(true);
  });
});
