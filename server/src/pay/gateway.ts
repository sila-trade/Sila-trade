// The payment gateway behind one adapter (audit R7; the owner, 6 December: Tap, licensed by the Central Bank of Kuwait):
// a payment started for a company, the payer sent to the gateway's page (KNET, a card, Apple Pay), and the payment read
// back from the gateway itself, never from what the browser or a notice says, before Sila credits anything. Another
// licensed gateway replaces Tap by another implementation of Gateway.

/** How the payer pays on the gateway's page. */
export type Method = "knet" | "card";

/** A payment as the gateway holds it. `amount` in fils; `org`, `person` and `back` are what Sila gave it when it started. */
export type Payment = {
  id: string;
  state: "paid" | "pending" | "failed";
  amount: number;
  currency: string;
  org?: string;
  person?: string;
  back?: string;
  /** how it was paid, as the gateway names it (KNET, VISA, MASTERCARD, APPLE_PAY...) */
  method?: string;
  /** the gateway's receipt number */
  receipt?: string;
};

export type Start = { amount: number; org: string; person: string; back: string; method: Method; payer: { name: string; email: string }; lang: "en" | "ar"; description: string };

export interface Gateway {
  readonly name: string;
  /** Start a payment: the gateway's id for it and the page the payer is sent to. */
  start(p: Start, urls: { redirect: string; notify: string }): Promise<{ id: string; url: string }>;
  /** The payment as the gateway holds it now. */
  read(id: string): Promise<Payment>;
}

/** A gateway's id for a payment, as Sila takes it from a query or a notice: letters, digits and underscores. */
export const paymentId = (x: unknown): string | undefined => (typeof x === "string" && /^[A-Za-z0-9_]{6,80}$/.test(x) ? x : undefined);
