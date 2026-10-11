import { randomUUID } from "node:crypto";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Org, Person } from "@core/types";
import { sandboxOn, silaAdminSeat } from "../auth/sandbox";
import { COOKIE, csrfFor, idleFor, readSession, type Session } from "../auth/sessions";
import type { Config } from "../config";
import { execute, HttpError } from "../core/execute";
import { projection } from "../core/projection";
import type { Bus } from "../http/bus";
import { isDeclared } from "@core/engine";
import { whoseTurn } from "@core/turn";
import { sendError, wsOfKind } from "../http/caller";
import { furnishSimulation } from "../ops/papers";
import { getStartingPoint, restoreStartingPoint, saveStartingPoint, SIMULATION } from "../ops/starting-points";
import { REAL_OFFICER, REAL_ORG } from "../core/world";
import { removeSimulation } from "../ops/remove-simulation";

// A sandbox (docs/adr/0017): Sila's admins open any party's seat, the way the demo's chooser opened any workspace, read
// the e-mails Sila sent, since the parties' mailboxes don't exist, and reset the workflow simulation: everything done
// since its start. Only where SANDBOX=on; elsewhere these answer 404.

export function sandboxRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  /** the session of a Sila admin (whichever seat is in use), in a sandbox */
  const adminOf = async (req: FastifyRequest): Promise<{ s: Session; admin: NonNullable<Awaited<ReturnType<typeof silaAdminSeat>>> }> => {
    if (!sandboxOn(config)) throw new HttpError(404, "not_found");
    const s = await readSession(pool, req.cookies[COOKIE]);
    if (!s) throw new HttpError(401, "signed_out");
    if (!s.mfaAt) throw new HttpError(401, "second_factor_needed");
    if (req.method !== "GET" && req.headers["x-sila-csrf"] !== csrfFor(config.APP_SECRET, s.id)) throw new HttpError(403, "csrf");
    const admin = await silaAdminSeat(pool, s.userId, s.sandboxBy ?? undefined);
    if (!admin) throw new HttpError(403, "sila_admins_only");
    return { s, admin };
  };
  const strict = (o: Org) => o.kind === "customs" || o.kind === "operator";
  /** the audit says a Sila admin opened a seat (or came back), with who and where */
  const log = async (admin: { person: Person; org: Org }, what: { en: string; ar: string }) => {
    const id = `AU-${randomUUID()}`, at = new Date().toISOString();
    const entry = { id, at, who: { en: `${admin.person.name.en} (${admin.org.short.en})`, ar: `${admin.person.name.ar} (${admin.org.short.ar})` }, what, ws: "admin", org: admin.org.id };
    await pool.query("insert into audit (id, at, org, ws, post, data) values ($1, $2, $3, 'admin', null, $4)", [id, at, admin.org.id, entry]);
  };

  /** Every company and body in the simulation, its people (with whether they have an account), and a link-only party's open links. */
  route("GET", "/api/sandbox/parties", async (req) => {
    const { admin } = await adminOf(req);
    // the simulation's parties only (core/world.ts): a real company's people, and real officers, sign in themselves
    const orgs = (await pool.query<{ data: Org }>(`select o.data from orgs o where not ${REAL_ORG("o.")} and o.data->'removed' is null order by o.id`)).rows.map((r) => r.data);
    // Sila's own people are real too: an admin sees only their own seat among them
    const people = (await pool.query<{ data: Person; user_id: string | null }>(`select p.data, p.user_id from people p where not p."left" and (not ${REAL_OFFICER("p.")} or p.id = $1) order by p.id`, [admin.person.id])).rows;
    const links = (await pool.query<{ data: { token: string; shipment: string; to: string; state: string } }>("select data from requests where state <> 'closed' order by id")).rows.map((r) => r.data);
    return {
      orgs: orgs.map((o) => ({
        id: o.id, name: o.name, short: o.short, kind: o.kind, ws: wsOfKind(o.kind), verified: o.verified ?? null, member: !!o.member, suspended: !!o.suspended,
        people: people.filter((p) => p.data.org === o.id).map((p) => ({ id: p.data.id, name: p.data.name, role: p.data.role, email: p.data.email, admin: !!p.data.admin, licence: p.data.licence ?? null, post: p.data.post ?? null, account: !!p.user_id })),
        links: links.filter((l) => l.to === o.id && l.state !== "done").map((l) => ({ shipment: l.shipment, token: l.token })),
      })),
    };
  });

  /**
   * The simulation's open files, each with whose turn it is: the parties with something to do now, what, and the seat
   * or the link to act from. A declared file (Sila's part done) or a cancelled one is left out.
   */
  route("GET", "/api/sandbox/files", async (req) => {
    await adminOf(req);
    const ids = (await pool.query<{ id: string }>(`select s.id from shipments s join orgs o on o.id = s.importer
      where not ${REAL_ORG("o.")} and not s.cancelled order by s.opened_at desc nulls last limit 200`)).rows.map((r) => r.id);
    if (!ids.length) return { files: [] };
    const st = await projection(pool, { kind: "seat", ws: "admin", org: "sila", person: "system" }, { files: ids });
    const people = (await pool.query<{ data: Person }>(`select p.data from people p where not p."left" and not ${REAL_OFFICER("p.")} order by p.id`)).rows.map((r) => r.data);
    const files = st.shipments.filter((s) => ids.includes(s.id) && !isDeclared(s)).map((s) => ({
      id: s.id, goods: s.goods, mode: s.mode, eta: s.eta ?? null, state: s.declaration.state,
      // shipped and not yet arrived: the simulation can move it to its arrival
      arrive: s.checklist.some((i) => ["BL", "EBL", "HBL", "SWB", "AWB", "HAWB", "CMR", "CIM"].includes(i.type) && !!i.doc) && (!s.eta || Date.parse(s.eta) > Date.now()),
      turns: whoseTurn(st, s).map(({ org, what }) => {
        const o = st.orgs[org];
        // a company with seats acts from one (customs from an officer at the file's post); a link party from its link
        const seat = people.find((p) => p.org === org && (o?.kind !== "customs" || !p.post || p.post === s.post));
        const link = st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open");
        return { org, name: o?.short ?? { en: org, ar: org }, what, person: o?.member || o?.kind === "customs" || o?.kind === "agency" ? seat?.id ?? null : null, token: link?.token ?? null };
      }),
    }));
    return { files };
  });

  /** Move a shipped file of the simulation to its arrival: the goods are here today. */
  route("POST", "/api/sandbox/arrive", async (req) => {
    const { admin } = await adminOf(req);
    const b = z.object({ shipment: z.string().max(40) }).safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid");
    const out = await execute(pool, { kind: "system", actor: { org: admin.org.id, person: admin.person.id } }, "simulateArrival", [b.data.shipment], `arrive:${b.data.shipment}:${randomUUID()}`, { publicUrl: config.PUBLIC_URL });
    if (out.changed && !out.quiet) bus.publish({ orgs: out.orgs, shipments: out.shipments });
    return { ok: true };
  });

  /** Open someone's seat as Sila's admin: the session works in it until they come back. */
  route("POST", "/api/sandbox/open", async (req) => {
    const { s, admin } = await adminOf(req);
    const b = z.object({ person: z.string().max(120) }).safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid");
    const row = (await pool.query<{ p: Person; o: Org; real: boolean }>(
      `select p.data as p, o.data as o, (${REAL_ORG("o.")} or ${REAL_OFFICER("p.")}) as real from people p join orgs o on o.id = p.org where p.id = $1 and not p."left"`, [b.data.person])).rows[0];
    if (!row) throw new HttpError(404, "no_such_seat");
    // a real company's or officer's seat is theirs alone, and so is each of Sila's own people's (the admin's own aside)
    const own = row.p.id === admin.person.id;
    if (row.real && !own) throw new HttpError(403, "real_company");
    await pool.query("update sessions set person = $2, sandbox_by = $3, idle_seconds = least(idle_seconds, $4) where id = $1",
      [s.id, row.p.id, own ? null : admin.person.id, idleFor(strict(row.o))]);
    if (!own) await log(admin, { en: `Opened ${row.p.name.en}'s seat at ${row.o.short.en} in the sandbox`, ar: `فتح مقعد ${row.p.name.ar} في ${row.o.short.ar} في بيئة الاختبار` });
    return { ok: true, ws: wsOfKind(row.o.kind) };
  });

  /** Back to the admin's own seat. */
  route("POST", "/api/sandbox/back", async (req) => {
    const { s, admin } = await adminOf(req);
    await pool.query("update sessions set person = $2, sandbox_by = null where id = $1", [s.id, admin.person.id]);
    return { ok: true, ws: "admin" };
  });

  /** The workflow simulation's start (`npm run simulation:start` saves it), if there is one. */
  route("GET", "/api/sandbox/simulation", async (req) => {
    await adminOf(req);
    const sp = await getStartingPoint(pool, SIMULATION);
    return { start: sp ? { at: sp.at } : null };
  });

  /** Reset the simulation to its start: everything done since is undone; whoever is signed in stays, in their own seat. */
  route("POST", "/api/sandbox/simulation/reset", async (req) => {
    const { admin } = await adminOf(req);
    const done = await restoreStartingPoint(pool, config, SIMULATION);
    if (!done) throw new HttpError(404, "no_simulation_start");
    // a start saved before the companies' papers were their accounts': they get them, and the start keeps them from now
    if ((await furnishSimulation(pool)).length) await saveStartingPoint(pool, SIMULATION, admin.person.name.en);
    await log(admin, { en: "Reset the workflow simulation to its start", ar: "أعاد محاكاة سير العمل إلى بدايتها" });
    return { ok: true, start: { at: done.at }, signInsRemoved: done.removed };
  });

  /**
   * Take the workflow simulation out of Sila for good (ops/remove-simulation.ts): `dryRun` says what would go and changes
   * nothing. Anything real tied to the simulation stops it.
   */
  route("POST", "/api/sandbox/simulation/remove", async (req) => {
    const { admin } = await adminOf(req);
    const b = z.object({ dryRun: z.boolean() }).strict().safeParse(req.body);
    if (!b.success) throw new HttpError(422, "invalid");
    const r = await removeSimulation(pool, config, { by: { org: admin.org.id, person: admin.person.id }, dryRun: b.data.dryRun || undefined });
    if (r.anomalies.length) return { ...r, refused: "real_tied_to_simulation" };
    if (!b.data.dryRun) {
      await log(admin, { en: `Removed the workflow simulation: ${r.orgs.length} companies, ${r.people.length} people, ${r.files.length} files`, ar: `أزال محاكاة سير العمل: ${r.orgs.length} شركة، ${r.people.length} شخصاً، ${r.files.length} ملفاً` });
      bus.publish({ orgs: r.orgs.map((x) => x.id), shipments: r.files });
    }
    return r;
  });

  /** The e-mails Sila sent, newest first, with the links in them: the parties' mailboxes, in a sandbox. */
  route("GET", "/api/sandbox/mail", async (req) => {
    await adminOf(req);
    // a real company's mail is its own: what Sila sent it (and its people's sign-in links) isn't the simulation's to read
    const { rows } = await pool.query<{ id: number; status: string; created_at: string; sent_at: string | null; payload: { rendered?: { to: string; subject: string; text: string }; to?: string } }>(
      `select o.id, o.status, o.created_at, o.sent_at, o.payload from outbox o
        where o.kind in ('account', 'mail')
          and not exists (select 1 from mails m join orgs g on g.id = m.to_org where o.kind = 'mail' and m.id = o.ref and ${REAL_ORG("g.")})
          and not exists (select 1 from people p join orgs g on g.id = p.org where (${REAL_ORG("g.")} or ${REAL_OFFICER("p.")})
            and lower(p.email) = lower(coalesce(o.payload->'rendered'->>'to', o.payload->>'to')))
          -- an account's mail only to someone of the simulation (a new address, or one on no seat, is nobody's to read)
          and (o.kind <> 'account' or exists (select 1 from people p join orgs g on g.id = p.org where not ${REAL_ORG("g.")} and not ${REAL_OFFICER("p.")}
            and lower(p.email) = lower(coalesce(o.payload->'rendered'->>'to', o.payload->>'to'))))
        order by o.id desc limit 500`);
    return {
      mails: rows.filter((r) => r.payload.rendered).map((r) => {
        const m = r.payload.rendered!;
        return { id: r.id, at: r.sent_at ?? r.created_at, to: m.to, subject: m.subject, text: m.text, links: [...new Set(m.text.match(/https?:\/\/\S+/g) ?? [])] };
      }),
      queued: rows.filter((r) => !r.payload.rendered && r.status === "pending").length,
    };
  });
}

