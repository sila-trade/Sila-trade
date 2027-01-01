import { DOC } from "./catalog";
import { matchesForWords } from "./count-words";
import type { Doc, Shipment, State } from "./types";
import { declarationOf } from "./engine";
import { paperNumber } from "./paper-number";
import { catalogued } from "./catalogued";
import { issuedByOf } from "./doc-words";
import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";

// Looking a number up on a customs or agency desk (components/sila/lookup.tsx), as the screen matches it and as the
// server finds files at posts the desk doesn't hold (server: core/projection.ts, lookupFiles).

/** A number as a file's numbers are compared with it: as Sila reads a paper's number (paper-number.ts), whatever digits,
 * case, spaces, hyphens or look-alike dashes it was typed or printed with (audit RUN-009, SCR-016, DEF-005). */
export const lookupKey = (q: string) => paperNumber(q);

/** Whether a file carries the number: one of its own references, or the number of a document on it the viewer sees. */
export const carries = (st: Pick<State, "docs">, s: Shipment, k: string) =>
  !!k && [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.refs.do, s.refs.container, s.refs.plate, declarationOf(s).tempNo, declarationOf(s).finalNo, ...s.docs.map((id) => st.docs[id]?.number)]
    .some((x) => !!x && paperNumber(x).includes(k));

/** The documents the viewer sees registered under the number, or with that fingerprint. */
export const registered = (st: Pick<State, "docs">, q: string) => {
  const k = paperNumber(q), sha = q.trim().toLowerCase();
  return k ? Object.values(st.docs).filter((d) => paperNumber(d.number) === k || d.fingerprint === sha) : [];
};

/** Whether a document was sent on Sila by its issuer: not added for another party, and sent by the company it is issued
 * by. Only such a document is marked verified on a desk's look-up; one another party added (received outside Sila) or a
 * company's paper (issued by its authority, sent by the company) is not (audit run 2 t7-03). */
export const sentByIssuer = (d: Pick<Doc, "addedFor" | "issuer" | "submittedBy">) => !d.addedFor && d.issuer === d.submittedBy;

/** Who issued a registered document, on a desk's look-up: as its issuer sent it (doc-words.ts issuedByOf); one its issuer
 * didn't send on Sila, by the issuer it states as read, else the party it is from, never as "sent by" it. */
const issuedOn = (st: Pick<State, "orgs">, d: Doc): Bi | undefined =>
  sentByIssuer(d) ? issuedByOf(st, d) : d.issuingBody?.en?.trim() ? d.issuingBody : st.orgs[d.addedFor ?? d.issuer]?.short;

/** The look-up page for a desk (lookup.tsx Lookup): the files it can see that carry the number, and the documents
 * registered under it, each viewable where its file was sent to the desk; said as the desk is (customs or an agency). */
export function lookupPage(st: State, visible: Shipment[], q: string, agency: boolean) {
  const k = q.trim().toLowerCase();
  if (!k) return undefined;
  const files = visible.filter((s) => carries(st, s, lookupKey(k)));
  // (customs: a file whose importer withdrew its access shows by its number alone, "Access withdrawn"; audit PRC-02)
  const withdrawn = agency ? [] : (st.noAccess ?? []).filter((w) => !files.some((s) => s.id === w.id) && lookupKey(w.id).includes(lookupKey(k))).map((w) => w.id);
  return {
    data: { files: files.map((s) => s.id), withdrawn },
    title: matchesForWords(files.length, q),
    none: agency ? catalogued("lookup.t1") : catalogued("lookup.t2"),
    docs: registered(st, k).map((d) => ({
      data: { doc: d.id, open: visible.some((x) => x.id === d.shipment) || !d.shipment },
      name: DOC[d.type].name, verified: sentByIssuer(d), issued: issuedOn(st, d),
      added: sentByIssuer(d) ? undefined : renderBi(msg("lookup.addedBy", { from: { org: d.submittedBy } }), { st }),
      closed: agency ? catalogued("lookup.t3") : catalogued("lookup.t4"),
    })),
  };
}
