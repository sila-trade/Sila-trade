import type { Q } from "../db/q";

/** Queue a document for the reader to read and be measured against (in the command's transaction), in the queue of the
 * company that stated it (reader.ts drainReads: fair between companies, audit run 2 t8-03). */
export async function queueMeasure(q: Q, docId: string, org: string) {
  await q.query("insert into outbox (kind, ref, payload) values ('reader', $1, $2)", [docId, { doc: docId, org }]);
}
