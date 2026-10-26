import type { Shipment, State } from "./types";

// Looking a number up on a customs or agency desk (components/sila/lookup.tsx), as the screen matches it and as the
// server finds files at posts the desk doesn't hold (server: core/projection.ts, lookupFiles).

/** A number as a file's numbers are compared with it: lower case, without spaces. */
export const lookupKey = (q: string) => q.trim().toLowerCase().replace(/\s/g, "");

/** Whether a file carries the number: one of its own references, or the number of a document on it the viewer sees. */
export const carries = (st: Pick<State, "docs">, s: Shipment, k: string) =>
  !!k && [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.refs.do, s.refs.container, s.refs.plate, s.declaration.tempNo, s.declaration.finalNo, ...s.docs.map((id) => st.docs[id]?.number)]
    .some((x) => x?.toLowerCase().replace(/\s/g, "").includes(k));

/** The documents the viewer sees registered under the number, or with that fingerprint. */
export const registered = (st: Pick<State, "docs">, q: string) => {
  const k = q.trim().toLowerCase();
  return k ? Object.values(st.docs).filter((d) => d.number.toLowerCase() === k || d.fingerprint === k) : [];
};
