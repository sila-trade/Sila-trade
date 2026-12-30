import { connect } from "../src/db/client";
import { loadConfig } from "../src/config";
import { execute, systemCaller } from "../src/core/execute";

// A payment taken back (audit 228 KBS-02), as a line with a negative amount on the company's statement:
//   node dist/scripts/payment-reversal.js <payment> refund|chargeback <reference> <fils>
// <payment>: the gateway's id of the payment Sila credited; <reference>: the gateway's id of the refund, or the
// chargeback's reference from the gateway; <fils>: the amount taken back. A refund is made in the gateway first (Tap's
// dashboard) and recorded here after; a chargeback once the gateway reports it. One plain node command, so it runs as a
// Render job. Running it again with the same reference changes nothing.
const [payment, kind, ref, fils] = process.argv.slice(2);
const amount = Number(fils);
if (!payment || (kind !== "refund" && kind !== "chargeback") || !ref || !Number.isInteger(amount) || amount <= 0)
  throw new Error("usage: payment-reversal <payment> refund|chargeback <reference> <fils>");
const config = loadConfig();
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
try {
  const row = (await pool.query<{ org: string; state: string }>("select org, state from payments where id = $1", [payment])).rows[0];
  if (!row || row.state !== "paid") throw new Error(`no paid payment ${payment}`);
  const out = await execute(pool, systemCaller(""), "paymentReversed", [row.org, { kind, payment, ref, amount }], `reverse:${ref}`, { publicUrl: config.PUBLIC_URL, config });
  console.log(out.replay ? `already recorded: ${ref}` : `recorded the ${kind} ${ref} of ${amount} fils on payment ${payment} (${row.org})`);
} finally { await close(); }
