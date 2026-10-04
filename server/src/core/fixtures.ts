import type { Pool } from "pg";
import { withEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { tx } from "../db/q";
import { hashPassword } from "../auth/passwords";
import { newServerId } from "./env";
import { diff, write } from "./persist";
import { appendEvents } from "../ledger/events";
import { emptyState } from "./rows";
import { Slice } from "./slice";

// What a fresh database starts with. `base`: Sila itself, customs and the agencies, the posts and the document rules:
// what staging and production start from. `demo`: the demo's whole scenario (companies, files, documents), for
// development, tests and showing the product on staging. Never in production.

export type Scenario = "base" | "demo";

export function scenarioState(scenario: Scenario, at?: string): State {
  // the demo's scenario is the demo: built with its own made-up documents, whatever the server's settings
  const full = withEnv({ fabricate: true }, () => seed(at));
  for (const a of full.audit) a.id ??= newServerId("AU");
  if (scenario === "demo") return full;
  const keep = new Set(Object.values(full.orgs).filter((o) => o.kind === "operator" || o.kind === "customs" || o.kind === "agency").map((o) => o.id));
  const st = emptyState(full.seededAt);
  st.v = full.v;
  for (const id of keep) st.orgs[id] = full.orgs[id];
  // each post's settings, but no head's signature: a post's rules are signed by its own head once they're on Sila
  st.posts = Object.fromEntries(Object.entries(full.posts).map(([id, c]) => [id, { notice: c.notice, off: c.off }]));
  st.rules = full.rules;
  return st;
}

export async function loadScenario(pool: Pool, scenario: Scenario, opts: { password?: string; at?: string } = {}) {
  if (process.env.NODE_ENV === "production" && scenario === "demo") throw new Error("the demo scenario is refused in production");
  const st = scenarioState(scenario, opts.at);
  await tx(pool, async (q) => {
    const slice = new Slice(q);
    const changes = diff(emptyState(), st, slice);
    await write(q, changes, slice, st);
    // what a scenario loads is the start of every history it holds
    await appendEvents(q, { at: new Date().toISOString(), cmd: "import", by: { org: "sila", person: "", via: "system" }, changes });
    if (opts.password && scenario === "demo") {
      if (process.env.NODE_ENV === "production") throw new Error("fixture accounts are refused in production");
      const hash = await hashPassword(opts.password);
      const byEmail = new Map<string, string[]>();
      for (const p of Object.values(st.people)) if (p.email && !p.left) byEmail.set(p.email.toLowerCase(), [...(byEmail.get(p.email.toLowerCase()) ?? []), p.id]);
      for (const [email, ids] of byEmail) {
        const name = st.people[ids[0]].name.en;
        const { rows } = await q.query<{ id: string }>("insert into users (email, name, password_hash, email_verified_at) values ($1, $2, $3, now()) returning id", [email, name, hash]);
        await q.query("update people set user_id = $1 where id = any($2)", [rows[0].id, ids]);
      }
    }
  });
  return st;
}
