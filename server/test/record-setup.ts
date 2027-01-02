import fs from "node:fs";
import { COMMANDS } from "@core/actions";
import { afterFilingOn, agenciesAct, agenciesOn, agencyPreview, clock, eblOn, fabricating, inSandbox } from "@core/env";
import { REGISTRY } from "../src/core/registry";
import { COLLS, rowsOf } from "../src/core/rows";
import * as SCHEMA from "../src/db/schema";
import { getTableColumns, getTableName, is } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";
import type { State } from "@core/types";
import { unscreened } from "@core/review";

// With SILA_RECORD=<dir> (walk-commands.test.ts): every command a rules test uses, the walks' among them, records its
// first successful use, with the whole state just before it, for the server to run again from the same state. Loaded as
// a setup file for that run alone (vitest.config.ts, only with SILA_RECORD).

const RECORD = process.env.SILA_RECORD;
/** Every row of the state has what its table requires (a column the database holds as not null: server/src/db/schema.ts). */
const REQUIRED = new Map((Object.values(SCHEMA) as unknown[]).filter((x) => is(x, PgTable)).map((x) => [getTableName(x as PgTable), Object.values(getTableColumns(x as PgTable)).filter((c) => c.notNull && !c.hasDefault).map((c) => c.name)]));
const holdable = (st: State) => COLLS.filter((coll) => coll.key !== "posts").every((coll) => [...rowsOf(st, coll).values()].every((row) => {
  const cols = coll.cols(row as never, { st });
  return (REQUIRED.get(coll.table) ?? []).every((name) => !(name in cols) || (cols[name] !== undefined && cols[name] !== null));
}));
/** An approval the demo's screening allows and the server's, holding none, would ask a reason for. */
const demoScreened = (st: State, id: string, approve: boolean, note: unknown) => {
  const v = st.verifications.find((x) => x.id === id);
  return !st.screening && approve && !String(note ?? "").trim() && !!v && unscreened({ ...st, screening: { lists: [], orgs: {} } }, v);
};
if (RECORD) {
  const all = COMMANDS as unknown as Record<string, (...a: unknown[]) => unknown>;
  for (const [name, f] of Object.entries(all)) {
    if ((f as { recorded?: true }).recorded) continue;
    const wrapped = (...a: unknown[]) => {
      const out = `${RECORD}/${name}.json`;
      // (a use the server would refuse at its door, a test's made-up value, isn't one it runs: a later use is recorded)
      const spec = (REGISTRY as Record<string, { args: { safeParse: (v: unknown) => { success: boolean } } } | undefined>)[name];
      // (nor one a test made with the demo's stand-ins on, `fabricate`: the server runs without them, as hosted does, and
      // refuses what only they allow, a paper renewed without its file; which test came first differed between machines)
      // (nor one from a state the server couldn't hold: a test's made-up row missing what its table requires, a bank
      // set without its seller; which test came first differs from run to run, 18 December)
      // (nor an approval only the demo's screening allows: holding no screening, the demo screens every company each
      // morning, where the server reads its own, which holds none for a company loaded from a test's state, and asks the
      // reviewer's reason; review.ts unscreened, the one rule that reads it; which test came first differed between
      // machines, the change run of 2 January)
      if (name === "decideVerification" && demoScreened(a[0] as State, a[2] as string, a[3] === true, a[4])) return f(...a);
      if (fs.existsSync(out) || fabricating() || (spec && !spec.args.safeParse(a.slice(2)).success) || !holdable(a[0] as State)) return f(...a);
      const before = JSON.stringify({ name, actor: a[1] ?? null, args: a.slice(2), now: clock(),
        env: { agenciesAct: agenciesAct(), agencies: agenciesOn(), afterFiling: afterFilingOn(), ebl: eblOn(), sandbox: inSandbox(), agencyPreview: agencyPreview() }, state: a[0] });
      // (never the demo's stand-ins, `fabricate`: both runs take the server's own setting, as hosted does)
      const r = f(...a);
      // (the first test to use it keeps it)
      try { fs.writeFileSync(out, before, { flag: "wx" }); } catch { /* kept theirs */ }
      return r;
    };
    (wrapped as { recorded?: true }).recorded = true;
    all[name] = wrapped;
  }
}
