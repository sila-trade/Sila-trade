import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Config } from "../config";
import { keycloakOn } from "../auth/accounts";
import { allKcUsers, deleteKcUser } from "../auth/kc-admin";
import { createStaff } from "../auth/staff";
import { loadScenario, loadState } from "../core/fixtures";
import { openRow } from "../core/sealed";
import { connect } from "../db/client";
import { tx } from "../db/q";
import type { Bus } from "../http/bus";
import { paymentsForTests } from "../pay/setup";
import type { Org, Shipment, State } from "@core/types";
/** The append-only evidence: its guards refuse a truncate, a delete or a change; a test reset lifts them for its own database. */
const GUARDED = ["audit", "ledger_events", "ledger_batches", "signatures", "charges"];

// Test-only routes, for the end-to-end suite against a live server: put the database back to a scenario, and read the
// last e-mail sent to an address (there is no mailbox in tests). Refused in production (config.ts).

export function testRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus) {
  // (they reset the platform and read anyone's mail: only on this machine, never on an address others reach; audit SEC-A018)
  if (!config.TEST_ROUTES || config.NODE_ENV === "production" || !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/.test(config.PUBLIC_URL)) return;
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
    if (b.staff) await createStaff(pool, config, b.staff);
    // (charging off again: a suite switches it on for itself, below)
    paymentsForTests(null);
    // what was read before is read again (http/kept.ts)
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // charging per file switched on, against a stand-in for Tap's API on this machine (web/tests/e2e-live/payments.cjs), or off
  app.post("/api/test/payments", async (req) => {
    const b = z.object({ on: z.boolean(), api: z.string().regex(/^http:\/\/127\.0\.0\.1:\d{2,5}(\/.*)?$/).optional(), fee: z.number().int().min(1000).default(25000), free: z.number().int().min(0).default(3) }).strict().parse(req.body ?? {});
    paymentsForTests(b.on && b.api ? { api: b.api, fee: b.fee, free: b.free } : null);
    bus.publish({ orgs: ["*"], shipments: [], quiet: true });
    return { ok: true };
  });
  // the newest e-mail to an address (`all`: the last fifty, newest first)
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
      "select name, org, request, changed->'shipments' as files from commands where status <> 'refused' order by created_at");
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
      }
      return out.length ? out : [KIND[orgs.get(org)?.kind ?? ""] ?? "other"];
    };
    const seen = new Set<string>();
    for (const r of rows) for (const party of (r.files?.length ? r.files : [undefined]).flatMap((f) => parts(r.org, f ? files.get(f) : undefined))) seen.add(`${r.name}\t${party}\t${r.request ? "link" : "seat"}`);
    return [...seen].map((x) => { const [name, party, via] = x.split("\t"); return { name, party, via }; });
  });
}
