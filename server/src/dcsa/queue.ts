import type { Q } from "../db/q";

/** Queue an eBL that was sent to another platform (the command's hook, in its transaction); dcsa/pint.ts sends it. */
export async function queueTransfer(q: Q, docId: string) {
  await q.query("insert into outbox (kind, ref, payload) values ('pint', $1, $2)", [docId, { doc: docId }]);
}
