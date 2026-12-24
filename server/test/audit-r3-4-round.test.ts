// Round-3 audit, agent 4 (one truth, property 4: one fact, the files the daily round reminds about, decided in two
// places). The rules' round (actions.ts remindDue) reminds the importer a week and a day before a credit available by
// deferred payment or acceptance pays at maturity, and ends the issuing bank's part on the day once it released the
// documents (UCP 600 Art. 7(a)(iii)-(iv), 12(b); audit FL-05). The server's round reads its files by its own query
// (core/registry.ts REMINDED, ops/round.ts remindInPages). A credit's maturity falls after the goods are cleared in the
// trade's usual case (60 to 180 days after shipment): the file is declared by then. Both must reach it.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { COMMANDS } from "@core/actions";
import { maturityFrom } from "@core/bank";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadState } from "../src/core/fixtures";
import { remindInPages } from "../src/ops/round";
import { openRow } from "../src/core/sealed";
import { freshDb } from "./db";

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
const FILE = "SF-26-0415", seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let pool: Pool, close: () => Promise<void>;
let now = Date.parse(AT);

/** A credit by deferred payment at 90 days, presented and honoured with its maturity, the documents released, the
 * declaration approved: the state the round meets a week and a day before the bank pays. */
function honoured(): { st: State; matures: string } {
  resetEnv(); installServerEnv(); setEnv({ now: () => now, fabricate: false });
  const st = seed(AT);
  const s = st.shipments.find((x) => x.id === FILE)!;
  const lc = st.docs[s.checklist.find((i) => i.type === "LC")!.doc!];
  Object.assign(lc, { availableBy: "deferred", usanceDays: 90, usanceFrom: "sight" });
  const item = (t: string) => s.checklist.find((i) => i.type === t)!.doc!;
  const set = COMMANDS.makeBankSet(st, seller, FILE, [item("INV"), item("BL")], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
  const matures = maturityFrom(st, s, new Date(now).toISOString())!;
  COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1", "", [], { maturity: matures });
  // (declared: the broker approved and filed the declaration, as a file is by the time a deferred credit pays)
  s.declaration.state = "filed";
  s.declaration.tempNo = "TD-26-0099001";
  return { st, matures };
}

beforeAll(async () => { ({ pool, close } = await freshDb()); loadTariffFile(tariffPath()); });
afterAll(async () => { await close?.(); resetEnv(); });

describe("a credit paying at maturity, on a declared file", () => {
  it("the importer is reminded a week before, by the rules and by the server's round alike", async () => {
    const { st, matures } = honoured();
    now = Date.parse(matures) - 7 * DAY;
    // the rules, on the whole state
    // ("The credit falls due for payment on ...": msg-catalogue.ts notice.creditMatures.1)
    const due = (n: { title: { en: string }; body: { en: string } }) => /falls due for payment/.test(n.title.en + n.body.en);
    const mem = structuredClone(st), had = new Set(mem.notices.map((n) => n.id));
    COMMANDS.remindDue(mem, { org: "sila", person: "" }, undefined, true);
    const rules = mem.notices.some((n) => !had.has(n.id) && n.org === "kap" && due(n));
    // the server's round, on the database
    await loadState(pool, structuredClone(st));
    await remindInPages(pool, new Date(now).toISOString().slice(0, 10), { publicUrl: "" });
    const server = (await pool.query<{ data: unknown }>("select data from notices where org = 'kap'")).rows.map((r) => openRow("notices", r.data) as { body: { en: string }; title: { en: string } })
      .some(due);
    expect({ rules, server }).toEqual({ rules: true, server: true });
  });
});

describe("a credit paid at maturity, its documents released, on a declared file", () => {
  it("on the day, the issuing bank's part ends, by the rules and by the server's round alike", async () => {
    const { st, matures } = honoured();
    const set = (st.bankSets ?? []).find((x) => x.shipment === FILE && !!x.to)!;
    COMMANDS.recordBankAct(st, bank, FILE, set.id, "released", "QB-REL-1");
    now = Date.parse(matures) + DAY;
    const mem = structuredClone(st);
    COMMANDS.remindDue(mem, { org: "sila", person: "" }, undefined, true);
    const rules = !!mem.shipments.find((x) => x.id === FILE)!.bankSettled;
    await close(); ({ pool, close } = await freshDb());
    await loadState(pool, structuredClone(st));
    await remindInPages(pool, new Date(now).toISOString().slice(0, 10), { publicUrl: "" });
    const server = !!(await pool.query<{ s: string | null }>("select data->>'bankSettled' as s from shipments where id = $1", [FILE])).rows[0]?.s;
    expect({ rules, server }).toEqual({ rules: true, server: true });
  });
});
