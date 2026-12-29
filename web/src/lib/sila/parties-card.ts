import type { Bi } from "../i18n";
import { msg, renderBi } from "./msg";
import { termOf } from "./mode-words";
import { kwDay } from "../format";
import { heldBack } from "./bank";
import { importerSeat, agentRoleOf, isActionable, isOpen, orderOf, rowSender, sharedWithCustoms } from "./engine";
import { partyLinkWords, partyOwesWords, sentCountWords, waitingWords } from "./file-words";
import { partyLabel } from "./plan";
import { type Actor, byLink, releaseTargets } from "./policy";
import type { Shipment, State } from "./types";
import { throughBanks } from "./types";
import { CUSTOMS, currentDocs, releasePlan, seesDoc, toRelease, usersOf } from "./view";
import { requestDone, requestOpen, requestOpened, requestReminded } from "./rows";
import { brokerAwaited, clearanceParty } from "./stage";
import { catalogued } from "./catalogued";

// The file's parties card (file-view.tsx PartiesCard), as one reader on the importer's side sees it: everyone on the
// file, each one's role and where it stands, what it still owes, its link and its reminder, and how many documents the
// parties they are sent on to have. The screen lays it out and decides nothing; the walks read the same
// with the page that draws it (page.ts), so the same scenario reads the same, for every company (the owner, 5 November).

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * A party's role on the file: the one name for it on every page that lists the file's parties (Who's on this file, the
 * parties card, a company's window, a release, the inbox). Run 2 of the manual runs, 15 November: Who's on this file
 * built its own, "Forwarder and forwarder's agent", where the parties card read "Forwarder and agent at the port".
 */
export function roleOn(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): Bi {
  if (org === CUSTOMS) return b("", "");
  // (the broker first: for a client off Sila it holds the importer's seat, yet customs, the agencies and the broker itself
  // read the client as the importer of record and the brokerage as its broker, as the declaration's boxes 6 and 38 do;
  // past it, the seat is the importer's alone; A to Z audit t5-02)
  if (org === s.broker || org === brokerAwaited(s)) return catalogued("partiesCard.t2");
  if (importerSeat(s, org)) return catalogued("partiesCard.t1");
  // the importer's bank, under a credit or a collection
  if (org === s.bank && throughBanks(s)) return s.payment === "lc" ? catalogued("partiesCard.t3") : catalogued("bankWords.t5");
  // (any of the file's suppliers: manual run M8 F82, "Request a document" listed the second without its part)
  if (org === s.exporter || !!s.suppliers?.includes(org)) return catalogued("partiesCard.t4");
  // (where the goods arrive, by the file's mode: a file by road read "at the port")
  if (org === s.forwarder && org === s.agent) return renderBi(msg("parties.forwarderAndAgent", { where: termOf(s, "arrivalAt") }));
  if (org === s.forwarder) return catalogued("partiesCard.t5");
  // the file's line is its line, also while it is asked for the delivery order until its agent at the port is named
  // (actions.ts askLine): a line in Oman read "Shipping agent" at Doha Port (manual run 3, 15 November)
  if (org === s.line) return catalogued("linkWords.t26");
  if (org === s.agent) return agentRoleOf(st, s);
  // the party the importer left the customs clearance to (only that, where it has no other part on the file)
  if (org === clearanceParty(s)) return catalogued("partiesCard.t6");
  if (st.orgs[org]?.kind === "agency") return catalogued("partiesCard.t7");
  return b("", "");
}

/** The parties card for one reader (`org`, working as `ws`: "broker" or the trade). `now`: the moment it is read. */
export function partiesCard(st: State, s: Shipment, org: string, a: Actor, ws: string | undefined, now: number) {
  // sending documents on: to whom this party sends, and what is waiting (one returned for correction waits for it)
  const targets = releaseTargets(st, a, s).filter((o) => o !== CUSTOMS || sharedWithCustoms(s));
  const docs = currentDocs(st, s);
  const waiting = targets.length ? (s.autoRelease ? (releasePlan(st, s)?.docs.length ?? 0) : toRelease(st, s).length) : 0;
  const uses = (o: string, d: string) => !!st.docs[d] && usersOf(st, s, st.docs[d].type, d).includes(o);
  const count = (o: string) => ({ n: docs.filter((d) => seesDoc(st, s, o, d)).length, of: docs.filter((d) => seesDoc(st, s, o, d) || uses(o, d)).length });
  // the requests for documents (a bank's are on its own exchange space): the importer's side sees them all
  const asker = ws === "broker" || importerSeat(s, org);
  const reqs = st.requests.filter((r) => r.shipment === s.id && (requestOpen(r) || requestDone(r)) && st.orgs[r.to]?.kind !== "bank" && (r.from === org || asker));
  const reqOf = (o: string) => reqs.filter((r) => r.to === o).sort((x, y) => (requestOpen(x) ? 0 : 1) - (requestOpen(y) ? 0 : 1))[0];
  // the importer's bank, under a credit or a collection
  const bank = throughBanks(s) ? s.bank : undefined;
  const ids = [...new Set([s.exporter, s.forwarder, s.line, s.agent, s.importer, s.broker, bank, ...targets, ...reqs.map((r) => r.to)])]
    .filter((o): o is string => !!o && (o === CUSTOMS || !!st.orgs[o]));
  // a reminder for what it can send now (not what waits on a credit, a payment or the goods' arrival)
  const chase = (o: string) => s.checklist.filter((i) => rowSender(s, i) === o && isOpen(i) && isActionable(i, s, now) && !heldBack(st, s, i)).map((i) => i.key);
  const today = (iso?: string) => !!iso && kwDay(iso) === kwDay(new Date(now).toISOString());
  return {
    data: { targets, ids },
    waiting, sub: waitingWords(waiting),
    rows: ids.map((o) => {
      const r = reqOf(o), link = !!r && byLink(st, o), sent = targets.includes(o) ? count(o) : undefined;
      const keys = requestOpen(r) && asker ? chase(o) : [], lw = r ? partyLinkWords(st, r, now) : undefined;
      return {
        data: { org: o, request: r, keys },
        you: o === org,
        // customs, or a party not on Sila: named by its part on the file
        label: o !== org && (o === CUSTOMS || !st.orgs[o]) ? partyLabel(st, s, o) : undefined,
        role: roleOn(st, s, o),
        // where it stands: its link opened or not, on Sila, or how many of its documents it has
        status: link ? { words: lw!.opened, opened: !!requestOpened(r!) } : r ? { words: catalogued("partiesCard.t8") } : sent && sent.of > 0 ? { words: sentCountWords(sent.n, sent.of) } : undefined,
        // the e-mail its link went to, which the importer's side may correct
        email: link && asker && !!st.orgs[o],
        // the supplier's documents wait on its answer to the order until it gives it
        unanswered: !!r && o === s.exporter && !orderOf(s) ? catalogued("partiesCard.t9") : undefined,
        owes: r ? partyOwesWords(st, s, o) : undefined,
        // (to the company that sent it: where Sila e-mailed the link; its code is the addressee's alone, so the sender
        // neither opens nor shares it, audit KSEC-06)
        link: link && requestOpen(r!) ? { emailed: lw!.emailed, ...(r!.token ? { seesWhat: lw!.seesWhat, token: r!.token } : {}) } : undefined,
        // (its e-mail never went: the sender corrects the address and Sila sends it again)
        notSent: link && requestOpen(r!) && r!.mailNotSent ? catalogued("partiesCard.t10") : undefined,
        // (as the documents' list: a party asked or reminded today isn't reminded again that day)
        remind: !keys.length ? undefined : today(requestReminded(r!)) ? catalogued("partiesCard.t11") : today(r!.at) ? catalogued("partiesCard.t12") : undefined,
        canRemind: keys.length > 0 && !today(requestReminded(r!)) && !today(r!.at),
      };
    }),
  };
}
