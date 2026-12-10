import { randomBytes } from "node:crypto";
import type { Gateway, Method, Payment, Start } from "./gateway";

// The payment simulation (the owner, 10 December): Test runs the whole payment, the first free files, the fee at set-up
// and the top-up, before Tap's merchant account is open. The payer is sent to Sila's own page (web /pay/simulated) in
// place of the gateway's, says whether the payment goes through, and comes back as from the gateway; Sila reads the
// payment from here, as it reads Tap's. No money moves and no card or KNET details are asked. Refused on Production
// (config.ts). A payment is held in memory: one the server restarts through is lost, and the payer starts again.

type Held = Payment & { started: number };

export type SimGateway = Gateway & {
  /** The payment its payer sees on the simulated page: only the person who started it, while it is open. */
  peek(id: string, person: string): { amount: number; method: Method; back: string } | undefined;
  /** The payer's answer on the simulated page: paid, or failed. */
  end(id: string, person: string, paid: boolean): boolean;
};

export function simGateway(): SimGateway {
  const held = new Map<string, Held>();
  const open = (id: string, person: string) => { const h = held.get(id); return h && h.person === person && h.state === "pending" ? h : undefined; };
  return {
    name: "sim",
    async start(p: Start) {
      // (a day is long enough to answer a payment page)
      for (const [k, v] of held) if (Date.now() - v.started > 86_400_000) held.delete(k);
      const id = `SIM_${randomBytes(9).toString("hex")}`;
      held.set(id, { id, state: "pending", amount: p.amount, currency: "KWD", org: p.org, person: p.person, back: p.back, method: p.method, started: Date.now() });
      return { id, url: `/pay/simulated/?id=${id}` };
    },
    async read(id: string): Promise<Payment> {
      const h = held.get(id);
      if (!h) return { id, state: "failed", amount: 0, currency: "KWD" };
      const { started: _, ...p } = h;
      return p;
    },
    peek(id, person) {
      const h = open(id, person);
      return h ? { amount: h.amount, method: h.method ?? "card", back: h.back ?? "/trade/settings/" } : undefined;
    },
    end(id, person, paid) {
      const h = open(id, person);
      if (!h) return false;
      h.state = paid ? "paid" : "failed";
      if (paid) h.receipt = "SIMULATED";
      return true;
    },
  };
}
