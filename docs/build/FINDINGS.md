# Findings: the finish plan's defect log

`FINISH-PLAN.md` says how it is kept. A finding is recorded during a stage and fixed only after the stage's review, in
one batch. **S1** a wrong rule, a compliance problem, or a party blocked; **S2** misleading or wrong text; **S3**
cosmetic. Status: open, approved, deferred, rejected, fixed (with its test).

## Defects

| # | Stage | Sev. | Where | What it says | What it should say, and the source | Status |
|---|---|---|---|---|---|---|
| 1 | 0 | S2 | Issuing bank, credit with a shipping guarantee recorded, after the delivery order against it | "Waiting for the importer to settle"; nothing of the guarantee it issued | Its guarantee standing (reference, date) until an original bill is handed in and the agent returns it. Sila's guarantee flow (`server/test/guarantee.test.ts`); the bank's counter-indemnity stays outstanding until then | open |
| 2 | 0 | S2 | Collecting bank (`titles.tsx`, `bank-acts.tsx`, `plan.ts`, the notices in `actions.ts`) | "Take on the collection", "You took on the collection" | The bank elects to handle the collection: URC 522 Art. 1(c) | open |
| 3 | 0 | S3 | Shipping agent, before arrival | The banner and the delivery order's row both say it is issued once the goods arrive, with the date | Once per screen (the design rules) | open |
| 4 | 0 | S3 | Collecting bank, D/A, before maturity | The form's only choice reads "Draft paid at maturity" when the draft is paid early | The payment as the bank records it, early or at maturity | open |
| 5 | 0 | S2 | Supplier, file opened after the goods shipped | Asked for its proforma invoice first (seen on a screen taken before tonight's fixes) | Opened mid-shipment, the deal is behind it (`types.ts` `shippedAtOpening`); to verify in stage 2 | to verify |

## To confirm on screen in stage 3

Fixed in code before the evening's screenshots were taken, not yet seen on a screen: the trust-receipt banner that
still said "pay"; the credit's payment step repeating the banner; the line's "submit it here.Due"; the D/A payment step
before the arrival; the late file's overdue documents and header.

## Questions for the owner

1. A file opened after the goods shipped has its documents due the day it opened, and overdue from the next day. A
   grace period of a few days instead?

## Parking lot (not defects)

| # | What | When |
|---|---|---|
| 1 | Nothing alerts anyone when hosted fails; the admin's monitoring page has to be looked at | Before real shipments |
