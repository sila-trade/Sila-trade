import { FORM } from "./form";
import type { State } from "@core/types";

// The seeded credit file SF-26-0415 has every document in. Its certificate of origin once waited on the seller's
// confirmation of a stamp Sila read with low confidence, the step that brought the last document in; Sila no longer
// asks that after signing (the owner, 8 December: what it isn't sure of is left empty on the form). These tests take the
// certificate off the file at the start and have the seller send it as the last document, as the confirmation was.
const FILE = "SF-26-0415", seller = { org: "siam", person: "p-somchai" };
let held: Record<string, unknown> | undefined;

/** The certificate of origin off the file, to come in last. */
export function cooOff(st: State) {
  const s = st.shipments.find((x) => x.id === FILE)!, it = s.checklist.find((i) => i.type === "COO")!;
  const d = st.docs[it.doc!];
  held = { number: d.number, date: d.date, form: d.form, issuedIn: d.issuedIn, issuingBody: d.issuingBody?.en, producer: d.producer, lines: d.lines, legalised: d.legalised };
  s.docs = s.docs.filter((x) => x !== it.doc);
  delete st.docs[it.doc!];
  it.doc = undefined; it.state = "to_submit";
}
/** The seller sends the certificate of origin: the last document in. */
export function cooIn(st: State) {
  const s = st.shipments.find((x) => x.id === FILE)!, it = s.checklist.find((i) => i.type === "COO")!;
  const clean = Object.fromEntries(Object.entries(held ?? {}).filter(([, v]) => v !== undefined));
  FORM.submitDocument(st, seller, FILE, it.key, { name: "coo.pdf", size: 1000 }, "member", undefined, clean);
}
