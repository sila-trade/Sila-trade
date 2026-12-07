import type { Bi } from "../i18n";
import { DOC } from "./catalog";
import { matchesForWords } from "./count-words";
import type { Shipment, State } from "./types";
import { declarationOf } from "./engine";
import { paperNumber } from "./paper-number";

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

/** The look-up page for a desk (lookup.tsx Lookup): the files it can see that carry the number, and the documents
 * registered under it, each viewable where its file was sent to the desk; said as the desk is (customs or an agency). */
export function lookupPage(st: State, visible: Shipment[], q: string, agency: boolean) {
  const k = q.trim().toLowerCase();
  if (!k) return undefined;
  const files = visible.filter((s) => carries(st, s, lookupKey(k)));
  const b = (en: string, ar: string): Bi => ({ en, ar });
  // (customs: a file whose importer withdrew its access shows by its number alone, "Access withdrawn"; audit PRC-02)
  const withdrawn = agency ? [] : (st.noAccess ?? []).filter((w) => !!w.withdrawnAt).filter((w) => !files.some((s) => s.id === w.id) && lookupKey(w.id).includes(lookupKey(k))).map((w) => w.id);
  return {
    data: { files: files.map((s) => s.id), withdrawn },
    title: matchesForWords(files.length, q),
    none: agency ? b("No file sent to you carries this number.", "لا يحمل أي ملف مرسل إليكم هذا الرقم.") : b("No file sent to customs carries this number.", "لا يحمل أي ملف مرسل إلى الجمارك هذا الرقم."),
    docs: registered(st, k).map((d) => ({
      data: { doc: d.id, open: visible.some((x) => x.id === d.shipment) || !d.shipment },
      name: DOC[d.type].name, from: st.orgs[d.submittedBy]?.short,
      closed: agency ? b("Registered on Sila. File not sent to you", "مسجّل في صلة، والملف غير مرسل إليكم") : b("Registered on Sila. File not sent to customs", "مسجّل في صلة، والملف غير مرسل إلى الجمارك"),
    })),
  };
}
