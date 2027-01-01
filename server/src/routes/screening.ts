import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { staffWith } from "../http/staff";
import type { Pool } from "pg";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Bus } from "../http/bus";
import { sendError, who } from "../http/caller";
import { diligenceDue, type DiligenceCtx } from "../diligence/diligence";
import { inWorker, notYet, requestOf } from "../ops/jobs";
import { recordNational, screeningStatus, type ScreeningCtx } from "../screening/screening";
import { z } from "zod";

// Sanctions screening for Sila's admin: the lists as last fetched (or why a fetch failed), how many companies and
// signatories are screened, and screening again now (after a list update, or to check a company that just arrived);
// and due diligence on one party again now.

export function screeningRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus, screening: ScreeningCtx | null, diligence: DiligenceCtx | null = null) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const admin = async (req: FastifyRequest, write = false) => {
    return staffWith(await who(pool, config, req, { write, link: false }), ["ops"]);
  };
  const quiet = { info: (o: object, m?: string) => app.log.info(o, m), warn: (o: object, m?: string) => app.log.warn(o, m) };

  route("GET", "/api/screening", async (req) => {
    await admin(req);
    // (Kuwait's national list as entered, for the reviewer to lift a listing by its decision: audit 228 KRC-05)
    const national = (await pool.query<{ ref: string; kind: string; names: string[]; countries: string[]; decision: string | null; listed_on: string | null }>(
      "select ref, kind, names, countries, programs[1] as decision, listed_on from sanction_entries where list = 'kw' order by listed_on desc nulls last, ref")).rows;
    return { on: !!screening, ...(await screeningStatus(pool)), national };
  });

  // (the lists fetched and everyone due screened by the worker, not in this request: audit t2-01; ops/jobs.ts)
  route("POST", "/api/screening/run", async (req, reply) => {
    const w = await admin(req, true);
    if (!screening) throw new HttpError(409, "screening_off");
    const r = await inWorker(pool, `screening:${w.kind === "seat" ? w.person.id : ""}:${requestOf(req)}`, { job: "screening", org: w.viewer.org, by: `staff:${w.kind === "seat" ? w.person.id : ""}` }, () => bus.wakeMailer(), config.PDF_WAIT_MS);
    if (!r.done) return notYet(reply, { working: true });
    return { on: true, ...(r.result as object), ...(await screeningStatus(pool)) };
  });

  // Kuwait's national list: a decision of its Committee, entered by Sila's reviewer from the Committee's mail, with its
  // number and day (audit 228 KRC-05); everyone is screened against the new version by the worker
  const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
  const DECISION = z.string().trim().min(1).max(80);
  const NAME = z.string().trim().min(2).max(200);
  const NATIONAL = z.discriminatedUnion("act", [
    z.object({ act: z.literal("list"), decision: DECISION, decided: DAY, kind: z.enum(["person", "entity", "vessel", "aircraft"]), names: z.array(NAME).min(1).max(20), countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(10).default([]) }),
    z.object({ act: z.literal("delist"), decision: DECISION, decided: DAY, ref: z.string().trim().min(1).max(100) }),
  ]);
  route("POST", "/api/screening/national", async (req) => {
    await admin(req, true);
    const got = NATIONAL.safeParse(req.body);
    if (!got.success) throw new HttpError(400, "bad_decision");
    try { return { ...(await recordNational(pool, got.data)), ...(await screeningStatus(pool)) }; }
    catch (e) { if ((e as { status?: number }).status === 404) throw new HttpError(404, "not_listed"); throw e; }
  });

  // due diligence on one party, now (docs/adr/0021): Sila's admin asking again after the party changed something
  route("POST", "/api/diligence/run", async (req) => {
    await admin(req, true);
    if (!diligence) throw new HttpError(409, "diligence_off");
    const org = String((req.body as { org?: unknown } | undefined)?.org ?? "");
    if (!/^[\w.-]{1,120}$/.test(org)) throw new HttpError(400, "bad_org");
    const r = await diligenceDue(pool, diligence, quiet, (c) => bus.publish(c), 1, org);
    if (!r.checked.length) throw new HttpError(404, "not_checked");
    return r;
  });
}
