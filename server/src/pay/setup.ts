import { setEnv } from "@core/env";
import { type Config, onProduction } from "../config";
import type { Gateway } from "./gateway";
import { tapGateway } from "./tap";
import { simGateway, type SimGateway } from "./sim";

// The payment gateway Sila takes importers' payments through (audit R7; OD-42), as the deployment sets it: PAYMENTS=tap
// with Tap's secret key, or PAYMENTS=sim for the simulation off Production; the fee per file and the free files. Off by default: every file is free and nothing is recorded.
// A test key is refused on Production, and a live key anywhere else (config.ts).

let current: Gateway | null = null;
/** The gateway in use, if any (routes/pay.ts reads it per request: the test routes may switch it). */
export const gateway = () => current;

/** The simulation, where it is the gateway in use (pay/sim.ts). */
export const simulated = () => (current?.name === "sim" ? (current as SimGateway) : null);

export function usePayments(config: Config) {
  // (who receipts name as receiving the money: the server's settings, all of them or none; audit 228 KBS-04)
  const c = config;
  if (c.SELLER_NAME && c.SELLER_NAME_AR && c.SELLER_ADDRESS && c.SELLER_ADDRESS_AR && c.SELLER_REGISTRATION) {
    setEnv({ seller: { name: { en: c.SELLER_NAME, ar: c.SELLER_NAME_AR }, address: { en: c.SELLER_ADDRESS, ar: c.SELLER_ADDRESS_AR }, registration: c.SELLER_REGISTRATION, ...(c.SELLER_TAX_NUMBER ? { tax: c.SELLER_TAX_NUMBER } : {}) } });
  }
  if (config.PAYMENTS === "sim") current = simGateway();
  else if (config.PAYMENTS === "tap" && config.TAP_SECRET_KEY) current = tapGateway({ key: config.TAP_SECRET_KEY, api: config.TAP_API, merchant: config.TAP_MERCHANT_ID });
  else return;
  setEnv({ billing: { fee: config.PAYMENT_FEE_FILS, free: config.PAYMENT_FREE }, billingCode: config.PAYMENT_CODE });
}

/** The test routes' switch: charging on against a stand-in for Tap's API on this machine, or off again (routes/test.ts). */
export function paymentsForTests(on: { api: string; fee: number; free: number } | { sim: true; fee: number; free: number } | null) {
  current = !on ? null : "sim" in on ? simGateway() : tapGateway({ key: "sk_test_stand_in", api: on.api });
  setEnv({ billing: on ? { fee: on.fee, free: on.free } : undefined });
}

/** The key fits where it is used: a test key never on Production, a live key nowhere else. */
export function tapKeyFits(c: Pick<Config, "PUBLIC_URL" | "DATABASE_URL">, key: string) {
  return onProduction(c) ? !key.startsWith("sk_test_") : !key.startsWith("sk_live_");
}
