import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Config } from "../config";
import { keycloakOn } from "../auth/accounts";
import { allKcUsers, deleteKcUser } from "../auth/kc-admin";
import { createStaff } from "../auth/staff";
import { ensureOwner } from "../ops/owner";
import { loadScenario, loadState } from "../core/fixtures";
import { openRow } from "../core/sealed";
import { connect } from "../db/client";
import { tx } from "../db/q";
import type { Bus } from "../http/bus";
import { paymentsForTests } from "../pay/setup";
import { agencyDesksSet, inSandbox, setEnv } from "@core/env";
import type { Org, Shipment, State } from "@core/types";
import { turnedDownOf } from "@core/stage";
import { OPERATOR } from "@core/gov";
import { execute, systemCaller } from "../core/execute";
import { changeOf } from "../http/refresh";
import { makeBriefs } from "../ops/briefs";
import { remindInPages, roundDay } from "../ops/round";
import { fillAgenciesLive, fillAgencyDesks } from "../ops/columns";
/** The append-only evidence: its guards refuse a truncate, a delete or a change; a test reset lifts them for its own database. */
const GUARDED = ["audit", "ledger_events", "ledger_batches", "signatures", "charges"];

// Test-only routes, for the end-to-end suite against a live server: put the database back to a scenario, and read the
// last e-mail sent to an address (there is no mailbox in tests). Refused in production (config.ts).

export function testRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus) {
  // (they reset the platform and read anyone's mail: only on this machine, never on an address others reach; audit SEC-A018)
  if (!config.TEST_ROUTES || config.NODE_ENV === "production" || !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/.test(config.PUBLIC_URL)) return;
  // (the agency desks as the server started: a suite's own setting, below, lasts until the next reset)
  const desksAtStart = agencyDesksSet(), sandboxAtStart = inSandbox();
  // (`state`: a whole state a walk saved at a step, for reviewing each party's screens on that file as it stood)
  app.post("/api/test/reset", { bodyLimit: 32 * 1024 * 1024 }, async (req) => {
    const b = z.object({
      scenario: z.enum(["base", "demo"]).default("demo"), password: z.string().min(12).optional(), state: z.record(z.string(), z.unknown()).optional(),
      // a Sila staff account, as `npm run admin:create` makes one (what production starts from with the base scenario)
      staff: z.object({ email: z.string().email(), name: z.string().min(1), username: z.string().optional(), password: z.string().min(12) }).optional(),
    }).parse(req.body ?? {});
    // the reference data stays (the tariff, and what the feeds brought in: exchange rates, import prices): it is what
    // production starts from too, not part of a scenario, and a feed fills it again only on its next day
    const tables = (await pool.query<{ tablename: string }>("select tablename from pg_tables where schemaname = 'public' and tablename not like 'ref\\_%'")).rows.map((r) => r.tablename);
    // the evidence's guards are lifted for this one transaction, by the schema's owner (where the app serves under its
    // own login, which can't)
    const owner = config.TEST_RESET_DATABASE_URL ? await connect(config.TEST_RESET_DATABASE_URL, "pg", 1) : null;
    try {
      // (a viewer's read in progress may hold one table while it waits for another the wipe already took: Postgres
      // then drops the wipe as a deadlock, release run 270; it is made again once that read is done)
      for (let attempt = 1; ; attempt++) {
        try {
          await tx(owner?.pool ?? pool, async (c) => {
            for (const t of GUARDED) await c.query(`alter table "${t}" disable trigger user`);
            await c.query(`truncate ${tables.map((t) => `"${t}"`).join(", ")} restart identity`);
            for (const t of GUARDED) await c.query(`alter table "${t}" enable trigger user`);
          });
          break;
        } catch (e) {
          if ((e as { code?: string }).code !== "40P01" || attempt >= 5) throw e;
          await new Promise((r) => setTimeout(r, 250 * attempt));
        }
      }
      await (owner?.pool ?? pool).query("alter sequence file_seq restart with 1001");
    } finally { await owner?.close(); }
    // and every sign-in at Keycloak, but Sila's own clients' service accounts
    if (keycloakOn(config)) for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
    if (b.state) await loadState(pool, b.state as unknown as State, { password: b.password, config, accounts: true });
    else await loadScenario(pool, b.scenario, { password: b.password, config });
    // (its owner named, as a start names the first admin on a deployment: main.ts, ops/owner.ts)
    if (b.staff) { await createStaff(pool, config, b.staff); await ensureOwner(pool); }
    // (charging off again, and the agency desks as the server started: a suite switches them for itself, below)
    paymentsForTests(null);
    setEnv({ agencyDesks: desksAtStart, sandbox: sandboxAtStart });
    // what was read before is read again (http/kept.ts)
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // charging per file switched on, against a stand-in for Tap's API on this machine or the payment simulation
  // (web/tests/e2e-live/payments.cjs), or off
  app.post("/api/test/payments", async (req) => {
    const b = z.object({ on: z.boolean(), api: z.string().regex(/^http:\/\/127\.0\.0\.1:\d{2,5}(\/.*)?$/).optional(), sim: z.boolean().optional(), fee: z.number().int().min(1000).default(25000), free: z.number().int().min(0).default(3) }).strict().parse(req.body ?? {});
    paymentsForTests(!b.on ? null : b.sim ? { sim: true, fee: b.fee, free: b.free } : b.api ? { api: b.api, fee: b.fee, free: b.free } : null);
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // agency desks switched for one suite (web/tests/e2e-live/agency-desk.cjs): "pafn=act" as AGENCY_DESKS reads it
  // a sandbox's own acts (clearing every file, actions.ts clearFiles) for a suite: the core's sandbox alone, as the
  // screens read it; who may act through another's link stays with the server's SANDBOX (auth/sandbox.ts)
  // the rules' day moved on by whole days, for a manual run to reach a later step (a ship's arrival, a deadline) without
  // waiting for it; 0 puts it back. Only the rules' clock: sign-in, sessions and the database keep the real time
  // (up to ten years: a series of manual runs keeps one rig whose day moves on run by run, two years of maturities and
  // renewals by the 27th; run C27 met the earlier 800-day cap at a draft's maturity)
  app.post("/api/test/clock", async (req) => {
    const b = z.object({ days: z.number().int().min(0).max(3650) }).strict().parse(req.body ?? {});
    const shift = b.days * 86_400_000;
    setEnv({ now: () => Date.now() + shift });
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true, now: new Date(Date.now() + shift).toISOString() };
  });
  app.post("/api/test/sandbox", async (req) => {
    const b = z.object({ on: z.boolean().nullable() }).strict().parse(req.body ?? {});
    setEnv({ sandbox: b.on ?? sandboxAtStart });
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // what Sila's due diligence found on a company, recorded as its run records it (diligence.ts checkParty), with the
  // registers' answers given here: the live suites don't depend on Wikidata, GLEIF or RDAP, whose reading the server's
  // diligence tests prove; Sila's reviewer then reviews the finding on its screen (web/tests/e2e-live/functions.cjs)
  app.post("/api/test/diligence", async (req) => {
    const b = z.object({ org: z.string().min(1).max(80), checks: z.array(z.record(z.string(), z.unknown())).max(6) }).strict().parse(req.body ?? {});
    const out = await execute(pool, systemCaller(), "diligenced", [b.org, { checks: b.checks }], `dd-test:${b.org}:${Date.now()}`);
    if (out.changed) bus.publish({ ...changeOf(out), orgs: [...out.orgs, OPERATOR] });
    return { ok: true };
  });
  // each post's integrity brief for the month just ended, made now as the daily round makes it on the first of the month
  // (main.ts round): a reset clears the briefs, and the round makes them again only at its next turn
  app.post("/api/test/briefs", async () => ({ made: await makeBriefs(pool, { publicUrl: config.PUBLIC_URL, seal: null }, (c) => bus.publish(c)) }));
  // the daily round's reminders and the day's e-mail, run now as main.ts round runs them from 07:00 in Kuwait: a live suite
  // that runs before that hour (CI's runs at night) still sees them (FUN-016: CUS-009, WEB-010, AUT-004; release run 433)
  app.post("/api/test/round", async () => {
    const day = roundDay(), ctx = { publicUrl: config.PUBLIC_URL };
    const r = await remindInPages(pool, day, ctx);
    const out = await execute(pool, systemCaller("system"), "sendDigests", [], `round:sendDigests:${day}`, ctx);
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { reminded: r.shipments.length, digests: !!out.changed };
  });
  app.post("/api/test/desks", async (req) => {
    const b = z.object({ desks: z.record(z.string().regex(/^[a-z0-9-]{1,20}$/), z.enum(["act", "preview"])).nullable() }).strict().parse(req.body ?? {});
    setEnv({ agencyDesks: b.desks ?? desksAtStart });
    // (as a start with AGENCY_DESKS does, main.ts: the files already shared reach the desks now on, and no longer the
    // ones off; a demo reset with the desks off left SF-26-0398 "Not sent to you" once PAFN's desk came on, release
    // run 476, agency-outcomes after agency-desk)
    await fillAgenciesLive(pool); await fillAgencyDesks(pool);
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // the newest e-mail to an address (`all`: the last fifty, newest first)
  // every request link's code, by the request: what the addressee reads in the e-mail Sila sent it (the suite plays each
  // party; a sender's own view never holds another party's code, audit KSEC-06)
  app.get("/api/test/links", async () => {
    const { rows } = await pool.query<{ data: { id: string; token?: string } }>("select data from requests");
    return Object.fromEntries(rows.map((x) => openRow("requests", x.data)).filter((d) => !!d.token).map((d) => [d.id, d.token]));
  });
  app.get("/api/test/mail", async (req) => {
    const q = req.query as { to?: string; all?: string };
    const to = String(q.to ?? "").toLowerCase();
    const { rows } = await pool.query<{ payload: { rendered?: { text: string; subject: string } }; status: string }>(
      `select payload, status from outbox where lower(coalesce(payload->>'to', payload->'rendered'->>'to', '')) = $1 order by id desc limit ${q.all ? 50 : 1}`, [to]);
    return q.all ? rows : rows[0] ?? null;
  });
  // every act done since the last reset, by the part its company plays: on the file it changed (the importer, a
  // supplier, the forwarder, the carrier's agent, the line, the broker, a bank), else by what the company is (customs,
  // an agency, Sila); `link`: through a request link. A live suite proves each function it is named for by these, as
  // that party (web/tests/e2e-live/functions.json, audit FUN-016)
  app.get("/api/test/acts", async () => {
    const { rows } = await pool.query<{ name: string; org: string; request: string | null; files: string[] | null }>(
      // (an act that changed no file, a message about one, is that file's: its party there; its arguments are sealed, so
      // the file is read from the message it wrote, by its sender and moment)
      `select c.name, c.org, c.request, coalesce(nullif(c.changed->'shipments', '[]'::jsonb), case when m.shipment is not null then jsonb_build_array(m.shipment) end) as files
       from commands c left join lateral (select shipment from messages where c.name = 'sendMessage' and from_org = c.org
         and by_person is not distinct from c.person order by abs(extract(epoch from created_at - c.created_at)) limit 1) m on true
       where c.status <> 'refused' order by c.created_at`);
    const ids = [...new Set(rows.flatMap((r) => r.files ?? []))], orgIds = [...new Set(rows.map((r) => r.org))];
    const files = new Map((await pool.query<{ id: string; data: Shipment }>("select id, data from shipments where id = any($1)", [ids])).rows.map((r) => [r.id, openRow("shipments", r.data)]));
    const orgs = new Map((await pool.query<{ id: string; data: Org }>("select id, data from orgs where id = any($1)", [orgIds])).rows.map((r) => [r.id, openRow("orgs", r.data)]));
    const KIND: Record<string, string> = { operator: "sila", customs: "customs", agency: "agency", broker: "broker", bank: "bank", carrier: "line", trading: "importer" };
    const parts = (org: string, s?: Shipment): string[] => {
      const out: string[] = [];
      if (s) {
        if (org === s.importer) out.push("importer");
        if (org === s.exporter || s.suppliers?.includes(org)) out.push("supplier");
        if (org === s.forwarder) out.push("forwarder");
        if (org === s.agent) out.push("agent");
        if (org === s.line) out.push("line");
        if (org === s.broker) out.push("broker");
        if (org === s.bank || org === s.sellerBank) out.push("bank");
        // (a company that declined its part is off the file: its part read from what it turned down)
        for (const d of turnedDownOf(s)) if (d.org === org && !out.includes(d.as)) out.push(d.as);
      }
      return out.length ? out : [KIND[orgs.get(org)?.kind ?? ""] ?? "other"];
    };
    const seen = new Set<string>();
    for (const r of rows) for (const party of (r.files?.length ? r.files : [undefined]).flatMap((f) => parts(r.org, f ? files.get(f) : undefined))) seen.add(`${r.name}\t${party}\t${r.request ? "link" : "seat"}`);
    return [...seen].map((x) => { const [name, party, via] = x.split("\t"); return { name, party, via }; });
  });
}
