# 0012 · The reader fills every type's form from the first document, the sender confirms every field, and the reader is measured on every document

**Context.** Typing a document's fields is the slowest part of sending it. Sila reads an upload into those fields, but a
reader that is wrong in a way nobody notices is worse than typing, documents must stay in Kuwait in production, and what
a document says is for its sender to state.

**Decision.** (Revised 30 December 2026, audit 228 KRD-15, to say how the reader works.)
- No model reads documents (the owner, 6 December 2026; research/21_AI_SCOPE.md). Sila's own reader, fixed rules on the
  PDF's text and its OCR for scans, is the only reader (audit DR-12).
- The reader's only job is to fill the same fields a sender types, with a confidence and the words it read each one
  from. The fields for each document type come from one list shared with the entry form (`DOC_GROUPS`).
- Autofill is on for every document type from the first document (the owner, 16 October 2026; `reader.ts` `byDefault`).
  On the form every field stays editable, the sender signs what they confirm, and a field read below the confidence
  threshold is left empty and marked for the sender to fill. Sila's staff can turn Autofill off for a type and the
  reader goes on reading it and measuring itself without filling senders' forms.
- Every document a sender states from an uploaded file is compared, field by field, with what the sender stated and
  signed (agreed, corrected, missed). That comparison is the reader's measure, per document type and per reader version;
  a file is read once. `READER_BAR` (98%) over `READER_MIN` (50) documents is only what Admin › Autofill shows a type
  against: it turns nothing on or off. Sila's staff see how the reader performs, never a field to change.
- The evaluation harness (`npm run reader-eval`) runs the reader over labelled documents and reports accuracy per type
  and the fields it gets wrong; `npm run reader-samples` makes synthetic labelled documents for regression runs.

**Costs.** Senders who accept a wrong value inflate agreement, which is why every field read is tinted for the sender
to check against the document beside it, and why a type can be turned off while it is still measured. A new version of
the reader's rules restarts its measure.
