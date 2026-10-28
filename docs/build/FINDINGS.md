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
| 6 | 2 | S1 | The `measures` check (`engine.ts` `plainError`) | A body's ban covering the goods from their origin fails the check but only flags: the broker may approve the declaration | Held until put right: "a barred origin" holds (the owner's decision of 18 October, "Checks"); GCC CCL Art. 24 bars the admission of prohibited goods. A sampling measure (a test, not a ban) still only flags | open |
| 8 | 2 | S1 | The `shelf-life` check (`engine.ts` 5g) | A food packing list without expiry dates runs no check: nothing is shown | PAFN Resolution 6/2023 Art. 15: the packing list gives every item's expiry date and batch; one without them is flagged to its sender | open |
| 9 | 2 | S1 | The `vehicle-age` check (`engine.ts` `plainError`) | A vehicle more than ten years past its manufacture fails the check but only flags | Prohibited goods hold (the owner's decision of 18 October); MOCI Resolution 59/2010 bars the vehicle's import unless the Ministry exempts it | open |
| 10 | 2 | S3 | The tariff's data | 9 of 13,430 lines (3801.10, 3815.19, 3914.00.10, 5402.69.10, 8505.11/19.10) have no short English name; each has a full one | Every line named in both languages; to see on screen in stage 3 where the short name shows | open |
| 7 | 2 | S1 | The `math` check (`engine.ts`, the invoice adds up) | A line's amount, or the total, may differ by up to 0.5 of the currency (half a dollar; 500 fils in KWD) | To the currency's smallest unit on each line (the owner, 28 October) | open |
| 11 | 2 | S1 | The registry's `vet-barred` (`regulation/lists.ts` `BARRED_ANIMALS`) | Fires on primates, lions, tigers, leopards, bears and wolves; its text names primates and carnivores only | Decree 151/2015 Art. 4 bars four groups, the same exception for all: (1) endangered wild animals (CITES, IUCN), (2) dangerous wild carnivores "such as lions, leopards, tigers, wolves, bears, crocodiles, weasels and jackals", (3) venomous and constricting reptiles, (4) primates. Crocodiles (0106.20.00.00.04) are named and not covered; hyenas (0106.19.90.00.07) are a dangerous carnivore; snakes (0106.20.00.00.01) are barred when venomous or constricting, which the line doesn't say (a condition) | open |
| 12 | 2 | S1 | The registry: hazardous waste | Law 42/2014 Art. 27's total ban on importing hazardous waste shows only inside the text of the Environment Public Authority's waste approval, on the 133 lines that department releases; on clinical waste (3825.30), waste oils with PCBs (2710.91), waste pharmaceuticals (3006.92) and lead-acid battery scrap (8549.11–12) nothing mentions it | A prohibition requirement on the waste lines, standing as a condition like the other bans that turn on what the file doesn't say (Art. 1 defines hazardous waste by its properties: toxic, corrosive, flammable, explosive); the decision stays the Authority's and customs' | open |
| 13 | 2 | S2 | The importer, a DDP file, once the declaration is filed (`filing.ts` `dutyOnFiling`, the notice in `actions.ts` and the banner in `plan.ts`) | "The duty payment request comes to you on Customs eServices" | The request comes to the importer of record, and under DDP the supplier bears the duty (Incoterms 2020 DDP A9): say both, as the goods panel already does | open |
| 14 | 2 | S1 | Customs, the value signal (`valuation.ts` `LOOK_CLOSELY`, `types.ts` `PostConfig`) | Every post compares at 50%; a post's head can set only the notice | The owner's decision B1 (16 October): one level, 50%, and the head of a post may set its own, from 10% to 90%, in the rules the head signs | open |

## To confirm on screen in stage 3

Fixed in code before the evening's screenshots were taken, not yet seen on a screen: the trust-receipt banner that
still said "pay"; the credit's payment step repeating the banner; the line's "submit it here.Due"; the D/A payment step
before the arrival; the late file's overdue documents and header.

## Questions for the owner

1. A file opened after the goods shipped has its documents due the day it opened, and overdue from the next day. A
   grace period of a few days instead?
2. A certificate that doesn't cover the goods: a health certificate for other batches, or a batch shipped without its
   certificate of analysis, holds the approval (exact identifiers); a G-mark or CITRA approval for other models, or an
   inspection report not for the consignment, flags (model names vary in how they are written). Keep the difference?
3. Animal products' point of entry: Sila holds live animals declared at a post without a veterinary quarantine
   (Decree 151/2015 Art. 5 names the six); the GCC law's Art. 4(b) reads wider, the animals' products too. Only
   Shuaiba is affected. Apply it to animal products as well?

## Parking lot (not defects)

| # | What | When |
|---|---|---|
| 1 | Nothing alerts anyone when hosted fails; the admin's monitoring page has to be looked at | Before real shipments |
