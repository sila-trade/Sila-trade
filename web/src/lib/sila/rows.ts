import type { ChecklistItem, Doc, ItemState, State } from "./types";

// The document rows' facts (docs/build/FACTS-PLAN.md): where a row stands and the document filed in it. Only these, the
// actions that write a row and the projection of who sees what read a row's state or its document; every rule, sentence,
// page and screen asks here (engine.ts holds the rest: isOpen, dueOf, isActionable).

type Row = Pick<ChecklistItem, "state"> | undefined;

/** Where a row stands: to send, sent and its reading to confirm, checked, or sent back for correction. */
export const rowStage = (it: Pick<ChecklistItem, "state">): ItemState => it.state;
/** Nothing is in yet: the row waits for its document. */
export const toSend = (it: Row) => it?.state === "to_submit";
/** Its document went back to its sender for correction (by a party, a failed check, or a bank). */
export const sentBack = (it: Row) => it?.state === "needs_correction";
/** Its document is in and what Sila read of it waits for its sender to confirm. */
export const awaitsConfirm = (it: Row) => it?.state === "in_review";
/** Its document is in and confirmed (checked, where the checks read it). */
export const rowChecked = (it: Row) => it?.state === "checked";

/** A document is filed in the row (its latest version), sent back or not. */
export const docIn = (it: Pick<ChecklistItem, "doc"> | undefined) => !!it?.doc;
/** The id of the document filed in the row. */
export const rowDocId = (it: Pick<ChecklistItem, "doc"> | undefined) => it?.doc;
/** The document filed in the row. */
export const rowDoc = (st: Pick<State, "docs">, it: Pick<ChecklistItem, "doc"> | undefined): Doc | undefined => (it?.doc ? st.docs[it.doc] : undefined);
