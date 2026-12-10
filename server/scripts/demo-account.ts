import { withEnv } from "@core/env";
import { seed } from "@core/seed";
import { OPERATOR } from "@core/gov";
import { connect } from "../src/db/client";
import { loadConfig, onProduction } from "../src/config";
import { tx } from "../src/db/q";
import { createAccount } from "../src/auth/accounts";
import { hashPassword } from "../src/auth/passwords";
import { diff, write } from "../src/core/persist";
import { appendEvents } from "../src/ledger/events";
import { emptyState } from "../src/core/rows";
import { Slice } from "../src/core/slice";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The demo account on a test platform (the owner, 10 December: "an account there called demo, demo, with all the seats
// we have developed, a person for each seat, all as if registered"): `node dist/scripts/demo-account.js`, run once as a
// job on Test. One sign-in, username `demo` and password `demo` (the owner's choice for Test: a password the rules
// would refuse, so Keycloak is given its hash, as the fixture accounts are), holding every seat of the demo's cast: the
// importers, exporters, forwarder, line, agent, brokerages and bank as registered companies, each with its people, and
// the seats at customs, the agencies and Sila on the bodies the platform already has. No files, documents or mail: the
// runs make those. Refused off a sandbox and on Production, whatever the settings say. Running it again adds only what
// is missing and keeps the password.
const config = loadConfig();
if (config.SANDBOX !== "on") throw new Error("demo-account: a test platform only (SANDBOX=on)");
if (onProduction(config)) throw new Error("demo-account: refused on Production");

installServerEnv();
loadTariffFile(tariffPath(process.env.TARIFF_FILE));
const EMAIL = "demo@example.com", USERNAME = "demo", PASSWORD = "demo";
const cast = withEnv({ fabricate: true }, () => seed());
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
try {
  await tx(pool, async (q) => {
    const orgs = new Set((await q.query<{ id: string }>("select id from orgs")).rows.map((r) => r.id));
    const people = new Set((await q.query<{ id: string }>("select id from people")).rows.map((r) => r.id));
    const papers = new Set((await q.query<{ doc: string }>("select data->>'doc' as doc from papers")).rows.map((r) => r.doc));
    const mandates = new Set((await q.query<{ id: string }>("select id from mandates")).rows.map((r) => r.id));
    const st = emptyState(cast.seededAt);
    st.v = cast.v;
    // the companies that register themselves or come in by a file's link, as registered; customs, the agencies and Sila
    // are the platform's own and already there (the base scenario)
    for (const o of Object.values(cast.orgs)) {
      const own = o.kind === "customs" || o.kind === "agency" || o.kind === "operator";
      if (own && !orgs.has(o.id)) console.log(`skipped ${o.id}: not on this platform`);
      // (registered and verified, as every company with a seat here is: the cast keeps its bank reached by links only
      // and one supplier still being checked, which the demo's own story needs and the runs here don't)
      const seats = Object.values(cast.people).some((p) => p.org === o.id && !p.left);
      if (!own && !orgs.has(o.id)) st.orgs[o.id] = seats ? { ...o, member: true, verified: "verified" } : o;
    }
    const at = new Set([...orgs].filter((id) => cast.orgs[id]).concat(Object.keys(st.orgs)));
    for (const p of Object.values(cast.people)) if (!p.left && at.has(p.org) && !people.has(p.id)) st.people[p.id] = p;
    // each company's papers as given at registration (its commercial registration, licence, signature authentication,
    // chamber membership), with the documents they were given as
    st.papers = cast.papers.filter((x) => at.has(x.org) && !papers.has(x.doc));
    for (const x of st.papers) if (cast.docs[x.doc]) st.docs[x.doc] = cast.docs[x.doc];
    // a brokerage's standing appointment by an importer, signed before the runs (a file can name it at its opening)
    st.mandates = cast.mandates.filter((m) => !mandates.has(m.id) && at.has(m.importer) && at.has(m.broker));
    const slice = new Slice(q);
    const changes = diff(emptyState(), st, slice);
    if (changes.length) {
      await write(q, changes, slice, st);
      await appendEvents(q, { at: new Date().toISOString(), cmd: "import", by: { org: OPERATOR, person: "", via: "system" }, changes });
    }
    // the one sign-in, then every seat of the cast held by it
    let user = (await q.query<{ id: string }>("select id from users where lower(email) = $1 or username = $2", [EMAIL, USERNAME])).rows[0]?.id;
    if (!user) user = (await createAccount(q, config, { email: EMAIL, name: "Demo", username: USERNAME, passwordHash: await hashPassword(PASSWORD), emailVerified: true })).id;
    const ids = Object.values(cast.people).filter((p) => !p.left && at.has(p.org)).map((p) => p.id);
    const linked = await q.query("update people set user_id = $1 where id = any($2) and (user_id is null or user_id = $1)", [user, ids]);
    console.log(`demo-account: ${Object.keys(st.orgs).length} companies, ${Object.keys(st.people).length} people and ${st.papers.length} papers added; ${linked.rowCount} seats held by ${USERNAME}`);
  });
} finally {
  await close();
}
