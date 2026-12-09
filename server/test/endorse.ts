import { COMMANDS } from "@core/actions";
import { titleNextNow } from "@core/bank";
import type { Actor } from "@core/policy";
import type { State } from "@core/types";

/** The holder endorses the eBL to the next party on the file's path, as the screens do: transferEbl to whoever
 * titleNextNow names (audit ACT-006: the separate endorseEbl command is gone). `acts`: the commands to send it through
 * (the walks count theirs). */
export function endorse(st: State, a: Actor, shipId: string, docId: string, acceptTerms = false, acts: Pick<typeof COMMANDS, "transferEbl"> = COMMANDS) {
  const s = st.shipments.find((x) => x.id === shipId)!;
  const doc = st.docs[docId];
  const to = doc?.ebl ? titleNextNow(st, s, doc.ebl, doc.consignee).find((x) => x.kind === "endorse")?.to : undefined;
  acts.transferEbl(st, a, shipId, docId, to ?? s.importer, "", "", acceptTerms);
}
