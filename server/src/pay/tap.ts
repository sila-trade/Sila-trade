import type { Gateway, Method, Payment, Start } from "./gateway";

// Tap Payments (tap.company), through its Charges API: a charge in Kuwaiti dinars, the payer sent to Tap's page, Tap
// redirecting back with the charge's id and posting the charge to Sila's notify address; Sila reads the charge back from
// Tap with its secret key before believing either. Tap's test keys run the same API against its sandbox.
// https://developers.tap.company/reference/create-a-charge, /retrieve-a-charge

/** Tap's charge states that mean paid, still under way, or ended without payment. */
const PAID = new Set(["CAPTURED"]);
const PENDING = new Set(["INITIATED", "IN_PROGRESS", "AUTHORIZED"]);

/** KNET or a card (Apple Pay is offered on the card page where the payer's device has it). */
const SOURCE: Record<Method, string> = { knet: "src_kw.knet", card: "src_card" };

/** Dinars as Tap takes them: three decimals. */
const dinars = (fils: number) => Number((fils / 1000).toFixed(3));

type TapCharge = {
  id: string; status: string; amount: number; currency: string;
  metadata?: Record<string, string>; source?: { payment_method?: string; id?: string }; receipt?: { id?: string };
  transaction?: { url?: string };
};

export function tapGateway(opts: { key: string; api: string; merchant?: string; timeoutMs?: number }): Gateway {
  const call = async <T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> => {
    const r = await fetch(`${opts.api.replace(/\/$/, "")}${path}`, {
      method, signal: AbortSignal.timeout(opts.timeoutMs ?? 20000),
      headers: { authorization: `Bearer ${opts.key}`, accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await r.text();
    if (!r.ok) throw new Error(`tap ${method} ${path}: ${r.status} ${text.slice(0, 300)}`);
    return JSON.parse(text) as T;
  };
  return {
    name: "tap",
    async start(p: Start, urls) {
      const c = await call<TapCharge>("POST", "/charges", {
        amount: dinars(p.amount), currency: "KWD", customer_initiated: true, threeDSecure: true, save_card: false,
        description: p.description,
        // (the payer's card statement names Sila; the name at the top of Tap's page is the Tap account's business name,
        // set in Tap's dashboard, not by a charge: audit run 2 t2-15 saw the test account's "Tap Payments")
        statement_descriptor: "Sila",
        metadata: { org: p.org, person: p.person, back: p.back },
        reference: { transaction: `${p.org}-${Date.now()}` },
        receipt: { email: true, sms: false },
        customer: { first_name: p.payer.name.slice(0, 60), email: p.payer.email },
        ...(opts.merchant ? { merchant: { id: opts.merchant } } : {}),
        source: { id: SOURCE[p.method] },
        post: { url: urls.notify },
        redirect: { url: urls.redirect },
      });
      if (!c.transaction?.url) throw new Error("tap: the charge came back without its payment page");
      // (Tap's page in the payer's language: its address carries it, SIM-S1-207)
      const page = new URL(c.transaction.url);
      if (page.searchParams.has("language")) page.searchParams.set("language", p.lang);
      return { id: c.id, url: page.toString() };
    },
    async read(id: string): Promise<Payment> {
      const c = await call<TapCharge>("GET", `/charges/${encodeURIComponent(id)}`);
      const state = PAID.has(c.status) ? "paid" : PENDING.has(c.status) ? "pending" : "failed";
      return {
        id: c.id, state, amount: Math.round(Number(c.amount) * 1000), currency: c.currency,
        org: c.metadata?.org, person: c.metadata?.person, back: c.metadata?.back,
        method: /knet/i.test(`${c.source?.payment_method ?? ""} ${c.source?.id ?? ""}`) ? "knet" : "card", receipt: c.receipt?.id,
      };
    },
  };
}
