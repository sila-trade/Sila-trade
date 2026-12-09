import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Pool } from "pg";
import { z } from "zod";
import type { Config } from "../config";
import { execute, HttpError, systemCaller } from "../core/execute";
import { canSetCustomsCode } from "@core/policy";
import { billingSet } from "@core/env";
import type { Bus } from "../http/bus";
import { sendError, who } from "../http/caller";
import { changeOf } from "../http/refresh";
import { hit, LIMITS } from "../auth/ratelimit";
import { type Payment, paymentId } from "../pay/gateway";
import { gateway } from "../pay/setup";

// Importers pay through the payment gateway (audit R7; pay/gateway.ts): a payment started from the company's billing or
// from setting up a file, the payer sent to the gateway's page, and back. Whichever comes first, the payer's return or
// the gateway's notice, Sila reads the payment from the gateway itself and, once it is paid, adds it to the company's
// balance (the core's toppedUp, once per payment: its row's id is the payment's). Off unless PAYMENTS is set.

/** The largest single payment: KD 5,000. */
const MOST = 5_000_000;

export function payRoutes(app: FastifyInstance, pool: Pool, config: Config, bus: Bus) {
  const route = (method: "GET" | "POST", url: string, handler: (req: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url, handler: async (req, reply) => { try { return await handler(req, reply); } catch (e) { return sendError(reply, e); } } });
  const base = config.PUBLIC_URL.replace(/\/$/, "");

  /** A paid payment credited once to the company it was started for; nothing for one not paid, or not in dinars. */
  async function credit(p: Payment): Promise<boolean> {
    if (p.state !== "paid" || p.currency !== "KWD" || !p.org || !(p.amount > 0)) return false;
    const done = (await pool.query("select 1 from charges where id = $1", [`PAY-${p.id}`])).rowCount;
    if (done) return true;
    const out = await execute(pool, systemCaller(p.person ?? ""), "toppedUp",
      [p.org, { ref: p.id, amount: p.amount, method: p.method === "knet" ? "knet" : "card", ...(p.receipt ? { receipt: p.receipt.slice(0, 80) } : {}), ...(p.person ? { by: p.person } : {}) }],
      `pay:${p.id}`, { publicUrl: config.PUBLIC_URL, config });
    if (out.changed) bus.publish(changeOf(out));
    return true;
  }

  // a payment for the company: an amount in fils (at least the fee, at most KD 5,000), KNET or a card, and the page of
  // Sila's to come back to
  route("POST", "/api/pay/start", async (req) => {
    const w = await who(pool, config, req, { write: true, link: false });
    const b = billingSet(), g = gateway();
    if (!g || !b) throw new HttpError(409, "payments_off");
    if (w.kind !== "seat" || w.key || !canSetCustomsCode({ orgs: { [w.org.id]: w.org }, people: { [w.person.id]: w.person } }, w.caller.actor)) throw new HttpError(403, "not_yours");
    const q = z.object({ amount: z.number().int().min(b.fee).max(MOST), method: z.enum(["knet", "card"]), back: z.string().regex(/^\/[A-Za-z0-9/_-]{0,200}$/) }).strict().safeParse(req.body);
    if (!q.success) throw new HttpError(422, "invalid");
    if (!(await hit(pool, LIMITS.pay(w.person.id)))) throw new HttpError(429, "too_many_attempts");
    const started = await g.start({
      amount: q.data.amount, org: w.org.id, person: w.person.id, back: q.data.back, method: q.data.method,
      payer: { name: w.person.name.en || w.person.name.ar, email: w.person.email ?? w.org.email }, lang: "en",
      description: `Sila: ${w.org.name.en}`,
    }, { redirect: `${base}/api/pay/return`, notify: `${base}/api/pay/notify` });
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
    const p = await g.read(id);
    const ok = await credit(p);
    const back = p.back && /^\/[A-Za-z0-9/_-]{0,200}$/.test(p.back) ? p.back : "/trade/settings/";
    return reply.redirect(`${back}?payment=${ok ? "paid" : p.state}`, 303);
  });

  // the gateway's notice of a payment: only its id is taken from it; the payment itself is read from the gateway
  route("POST", "/api/pay/notify", async (req) => {
    const g = gateway();
    if (!g) throw new HttpError(409, "payments_off");
    const id = paymentId((req.body as { id?: unknown } | undefined)?.id);
    if (!id) throw new HttpError(422, "invalid");
    await credit(await g.read(id));
    return { ok: true };
  });
}
