import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import { awaitsVerification, paysForFiles } from "@core/policy";
import { isAdmin } from "@core/roles";
import { billingSet } from "@core/env";
import type { Bus } from "../http/bus";
import { sendError, who } from "../http/caller";
import { hit, LIMITS } from "../auth/ratelimit";
import { paymentId } from "../pay/gateway";
import { recordStart, settle } from "../pay/record";
import { gateway, simulated } from "../pay/setup";

// Importers pay through the payment gateway (audit R7; pay/gateway.ts): a payment started from the company's billing or
// from setting up a file, the payer sent to the gateway's page, and back. Whichever comes first, the payer's return or
// the gateway's notice or the payments sweep, Sila reads the payment from the gateway itself and, once it is paid, adds it
// to the company's balance (pay/record.ts settle: the core's toppedUp, once per payment; its row's id is the payment's).
// Every payment is written down before the payer leaves for the gateway's page (audit 228 KBS-02). Off unless PAYMENTS is set.

/** The largest single payment: KD 5,000. */
// (a page of Sila's to come back to: a path on this site, never "//host", which a browser reads as another site's address)
export const BACK = /^\/(?!\/)[A-Za-z0-9/_-]{0,200}$/;
const MOST = 5_000_000;

export function payRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const base = config.PUBLIC_URL.replace(/\/$/, "");

  // a payment for the company: an amount in fils (at least the fee, at most KD 5,000), KNET or a card, and the page of
  // Sila's to come back to
  route("POST", "/api/pay/start", async (req) => {
    const w = await who(pool, config, req, { write: true, link: false });
    const b = billingSet(), g = gateway();
    if (!g || !b) throw new HttpError(409, "payments_off");
    // (the company's admin alone, decision 3, final audit FB-01; never before Sila verifies the company: policy.ts canTopUp)
    if (w.kind !== "seat" || w.key || !paysForFiles({ orgs: { [w.org.id]: w.org }, people: { [w.person.id]: w.person } }, w.caller.actor) || !isAdmin(w.person)) throw new HttpError(403, "not_yours");
    if (awaitsVerification({ orgs: { [w.org.id]: w.org } }, w.org.id)) throw new HttpError(409, "unverified");
    const q = z.object({ amount: z.number().int().min(b.fee).max(MOST), method: z.enum(["knet", "card"]), back: z.string().regex(BACK), lang: z.enum(["en", "ar"]).optional() }).strict().safeParse(req.body);
    if (!q.success) throw new HttpError(422, "invalid");
    if (!(await hit(pool, LIMITS.pay(w.person.id)))) throw new HttpError(429, "too_many_attempts");
    const started = await g.start({
      amount: q.data.amount, org: w.org.id, person: w.person.id, back: q.data.back, method: q.data.method,
      payer: { name: w.person.name.en || w.person.name.ar, email: w.person.email ?? w.org.email }, lang: q.data.lang ?? "en",
      description: `Sila: ${w.org.name.en}`,
    }, { redirect: `${base}/api/pay/return`, notify: `${base}/api/pay/notify` });
    await recordStart(pool, { id: started.id, gateway: g.name, org: w.org.id, person: w.person.id, amount: q.data.amount, method: q.data.method, back: q.data.back });
    req.log.info({ org: w.org.id, payment: started.id, amount: q.data.amount }, "payment started");
    return { url: started.url };
  });

  // the payer back from the gateway's page: the payment read from the gateway, credited once paid, and the payer sent on
  // to the page it started from, saying how it went
  route("GET", "/api/pay/return", async (req, reply) => {
    const g = gateway();
    if (!g) throw new HttpError(409, "payments_off");
    const id = paymentId((req.query as { tap_id?: unknown }).tap_id);
    if (!id) throw new HttpError(422, "invalid");
    const s = await settle(pool, config, bus, await g.read(id));
    const back = s.back && BACK.test(s.back) ? s.back : "/trade/settings/";
    return reply.redirect(`${back}?payment=${s.state}`, 303);
  });

  // the payment simulation's page (pay/sim.ts; web /pay/simulated): the payment its payer started, and the payer's
  // answer, paid or failed; then back through the return, as from the gateway
  const simOf = async (req: FastifyRequest) => {
    const s = simulated();
    if (!s) throw new HttpError(404, "not_found");
    const w = await who(pool, config, req, { write: req.method === "POST", link: false });
    if (w.kind !== "seat" || w.key) throw new HttpError(403, "not_yours");
    const id = paymentId((req.params as { id?: unknown }).id);
    if (!id) throw new HttpError(422, "invalid");
    return { s, id, person: w.person.id };
  };
  route("GET", "/api/pay/simulated/:id", async (req) => {
    const { s, id, person } = await simOf(req);
    const p = s.peek(id, person);
    if (!p) throw new HttpError(404, "not_found");
    return { amount: p.amount, method: p.method };
  });
  route("POST", "/api/pay/simulated/:id", async (req) => {
    const { s, id, person } = await simOf(req);
    const q = z.object({ paid: z.boolean() }).strict().safeParse(req.body);
    if (!q.success) throw new HttpError(422, "invalid");
    if (!s.end(id, person, q.data.paid)) throw new HttpError(404, "not_found");
    return { url: `/api/pay/return?tap_id=${id}` };
  });

  // the gateway's notice of a payment: only its id is taken from it; the payment itself is read from the gateway
  route("POST", "/api/pay/notify", async (req) => {
    const g = gateway();
    if (!g) throw new HttpError(409, "payments_off");
    const id = paymentId((req.body as { id?: unknown } | undefined)?.id);
    if (!id) throw new HttpError(422, "invalid");
    await settle(pool, config, bus, await g.read(id));
    return { ok: true };
  });
}
