# Findings: the finish plan's defect log

`FINISH-PLAN.md` says how it is kept. A finding is recorded during a stage and fixed only after the stage's review, in
one batch. **S1** a wrong rule, a compliance problem, or a party blocked; **S2** misleading or wrong text; **S3**
cosmetic. Status: open, approved, deferred, rejected, fixed (with its test).

## Defects

| # | Stage | Sev. | Where | What it says | What it should say, and the source | Status |
|---|---|---|---|---|---|---|
| 1 | 0 | S2 | Issuing bank, credit with a shipping guarantee recorded, after the delivery order against it | "Waiting for the importer to settle"; nothing of the guarantee it issued | Its guarantee standing (reference, date) until an original bill is handed in and the agent returns it. Sila's guarantee flow (`server/test/guarantee.test.ts`); the bank's counter-indemnity stays outstanding until then | fixed (`guarantee.test.ts`: stands on the issuing bank's own screen) |
| 2 | 0 | S2 | Collecting bank (`titles.tsx`, `bank-acts.tsx`, `plan.ts`, the notices in `actions.ts`) | "Take on the collection", "You took on the collection" | The bank elects to handle the collection: URC 522 Art. 1(c) | fixed ("handle" on every screen, notice and e-mail; `order-and-collection.test.ts`, the live suites) |
| 3 | 0 | S3 | Shipping agent, before arrival | The banner and the delivery order's row both say it is issued once the goods arrive, with the date | Once per screen (the design rules) | fixed (the day once, on the delivery order's row; `pay-title.test.ts`) |
| 4 | 0 | S3 | Collecting bank, D/A, before maturity | The form's only choice reads "Draft paid at maturity" when the draft is paid early | The payment as the bank records it, early or at maturity | fixed ("Draft paid": the act's name, the notice, the bank's steps) |
| 5 | 0 | S2 | Supplier, file opened after the goods shipped | Asked for its proforma invoice first (seen on a screen taken before tonight's fixes) | Opened mid-shipment, the deal is behind it (`types.ts` `shippedAtOpening`). Confirmed in stage 2 on an open-account file opened after its ship date: the supplier's step is "Submit the proforma invoice … the sale's terms, on which the supplier ships and is paid later. Due 1 Oct 2026 (today)", before its shipping documents | fixed (`steps-order.test.ts`: shipping documents first; with 15 and 17) |
| 6 | 2 | S1 | The `measures` check (`engine.ts` `plainError`) | A body's ban covering the goods from their origin fails the check but only flags: the broker may approve the declaration | Held until put right: "a barred origin" holds (the owner's decision of 18 October, "Checks"); GCC CCL Art. 24 bars the admission of prohibited goods. A sampling measure (a test, not a ban) still only flags | fixed (`spec-checks.test.ts`: measures holds) |
| 8 | 2 | S1 | The `shelf-life` check (`engine.ts` 5g) | A food packing list without expiry dates runs no check: nothing is shown | PAFN Resolution 6/2023 Art. 15: the packing list gives every item's expiry date and batch; one without them is flagged to its sender | fixed (`trader-agency-checks.test.ts`: Art. 15) |
| 9 | 2 | S1 | The `vehicle-age` check (`engine.ts` `plainError`) | A vehicle more than ten years past its manufacture fails the check but only flags | Prohibited goods hold (the owner's decision of 18 October); MOCI Resolution 59/2010 bars the vehicle's import unless the Ministry exempts it | fixed (`law-bars.test.ts`: flags; the Ministry's exemption on the file) |
| 10 | 2 | S3 | The tariff's data | 9 of 13,430 lines (3801.10, 3815.19, 3914.00.10, 5402.69.10, 8505.11/19.10) have no short English name; each has a full one | Every line named in both languages; to see on screen in stage 3 where the short name shows | fixed (`tariff-every-line.test.ts`: its own short name in English) |
| 7 | 2 | S1 | The `math` check (`engine.ts`, the invoice adds up) | A line's amount, or the total, may differ by up to 0.5 of the currency (half a dollar; 500 fils in KWD) | To the currency's smallest unit on each line (the owner, 28 October) | fixed (`checks.test.ts`: the currency's smallest unit) |
| 11 | 2 | S1 | The registry's `vet-barred` (`regulation/lists.ts` `BARRED_ANIMALS`) | Fires on primates, lions, tigers, leopards, bears and wolves; its text names primates and carnivores only | Decree 151/2015 Art. 4 bars four groups, the same exception for all: (1) endangered wild animals (CITES, IUCN), (2) dangerous wild carnivores "such as lions, leopards, tigers, wolves, bears, crocodiles, weasels and jackals", (3) venomous and constricting reptiles, (4) primates. Crocodiles (0106.20.00.00.04) are named and not covered; hyenas (0106.19.90.00.07) are a dangerous carnivore; snakes (0106.20.00.00.01) are barred when venomous or constricting, which the line doesn't say (a condition) | fixed (`law-bars.test.ts`: every group the article names) |
| 12 | 2 | S1 | The registry: hazardous waste | Law 42/2014 Art. 27's total ban on importing hazardous waste shows only inside the text of the Environment Public Authority's waste approval, on the 133 lines that department releases; on clinical waste (3825.30), waste oils with PCBs (2710.91), waste pharmaceuticals (3006.92) and lead-acid battery scrap (8549.11–12) nothing mentions it | A prohibition requirement on the waste lines, standing as a condition like the other bans that turn on what the file doesn't say (Art. 1 defines hazardous waste by its properties: toxic, corrosive, flammable, explosive); the decision stays the Authority's and customs' | fixed (`law-bars.test.ts`: hazardous waste) |
| 13 | 2 | S2 | The importer, a DDP file, once the declaration is filed (`filing.ts` `dutyOnFiling`, the notice in `actions.ts` and the banner in `plan.ts`) | "The duty payment request comes to you on Customs eServices" | The request comes to the importer of record, and under DDP the supplier bears the duty (Incoterms 2020 DDP A9): say both, as the goods panel already does | fixed (`first-entry.test.ts`: DDP) |
| 14 | 2 | S1 | Customs, the value signal (`valuation.ts` `LOOK_CLOSELY`, `types.ts` `PostConfig`) | Every post compares at 50%; a post's head can set only the notice | The owner's decision B1 (16 October): one level, 50%, and the head of a post may set its own, from 10% to 90%, in the rules the head signs | rejected: the stage's own error. ADR 0029 (the owner, 23 October) replaced B1's per-post level: one level at every post, targeting set centrally (GCC Common Customs Law Art. 52) |
| 15 | 2 | S1 | The proforma's due date, open account and documentary collection (`catalog.ts` P-PROFORMA, `actions.ts` `paymentDates`) | Due by the shipping date, overdue after it (cleared only under a credit and payment in advance) | No due date under any payment: the seller issues it on accepting the order, which no rule times (the owner's decision A1, 16 October) | fixed (`practice-dates.test.ts`: no due date under any payment) |
| 16 | 2 | S1 | The `entry` check, animal products (`engine.ts`) | Only live animals are checked against the posts with a veterinary quarantine | GCC Veterinary Quarantine Law Art. 4(b): animal consignments, their products and wastes, enter only through approved points with a veterinary quarantine. Animal products declared at a post without one (Shuaiba) flagged, not held, until the Kuwaiti sources confirm (the owner, 28 October) | rejected: not Sila's to judge (the owner, 28 October) |
| 17 | 2 | S2 | The order of a party's documents and of the lists by date (`engine.ts` `cmpDate`, `plan.ts` `byDue`), found fixing 5 | An item or a file with no date sorts first: "~" stood for no date, and the locale's collation puts it before digits; so the step a party is told first was often an undated one (the proforma on a file opened late) | Undated last, as `cmpDate`'s own comment says: a plain comparison | fixed (`steps-order.test.ts`) |
| 18 | 2 | S3 | A company registering from a request link (`actions.ts` `claimAccount`), found by G3's walk check | Leaves no entry in the audit; registering directly leaves "Registered the company" | The same entry: "Registered the company from a request link" | fixed (`journeys.test.ts`: every act leaves its entry) |

## Coverage gaps (tests only, stage 2)

| # | What isn't walked | Proposed |
|---|---|---|
| G1 | A file opened after the goods shipped and before they arrive, under each payment (only after arrival is walked) | Walked: the pace `opened-shipped`, every payment but a credit's, in the triples and the turns; checked that the supplier is asked for its shipping documents at once and its step doesn't lead with the proforma (it caught finding 5's cause) |
| G2 | One multimodal bill with the buyer booking (EXW, FCA): walked with the seller's terms only | Walked: in the deals, under each of the 7 rules the road goes with (EXW, FCA, CPT, CIP, DAP, DPU, DDP), proven by the deals' own test |
| G3 | History's one entry per act, in both languages, with who and when: no walk checks it | Checked after every act on every walk: an entry in the file's History (or the company's audit, for an act on a company), in English and Arabic with who acted, never the same entry twice over |

## Stage 2 review: the findings by cause, one fix each

| Group | Findings | Cause | Proposed fix | Touches |
|---|---|---|---|---|
| A. A ban only flags | 6, 9 | `plainError` holds a failed check only on its list; `measures` isn't on it | A body's ban holds the broker's approval until lifted (a sampling measure still only flags); a vehicle past its age flags, and the Ministry's exemption, once the importer puts it on the file, shows on the check with its reference | `engine.ts`; every walk with a measure or a vehicle; the broker's approval screen |
| B. The registry short of its law | 11, 12 | Lists written narrower than the article | Crocodiles and hyenas barred, snakes as a condition (venomous or constricting), the text naming the four groups; hazardous waste as a condition on the waste lines, citing Law 42/2014 Arts. 1 and 27 | `regulation/lists.ts`, `requirements.ts`; the regulated walks |
| C. Decisions not built | 7, 8, 15 | Decided 16 to 28 October, not carried into the code | The invoice's sums to the currency's smallest unit; a food packing list without expiry dates flagged to its sender; the proforma without a due date under every payment | `engine.ts`, `valuation.ts`, `signals.ts`, the head's rules screen, `actions.ts` |
| D. The late file's supplier | 5 | The proforma comes first on every file | On a file opened after the goods shipped, the supplier's shipping documents come first and the proforma has no due date | `process.ts`, `plan.ts`; G1's walk |
| E. Words | 1, 2, 3, 4, 10, 13 | Each its own | The guarantee the issuing bank gave shown until returned; "handle" for a collecting bank (URC 522 Art. 1(c)); the delivery order's day said once; "Draft paid" without "at maturity" when paid early; the 9 tariff lines given their short English name; DDP's duty said to be the supplier's | `bank-acts.tsx`, `titles.tsx`, `plan.ts`, `actions.ts`, `filing.ts`, the tariff data |
| F. Coverage | G1, G2, G3 | Walks missing | As above | `journeys.test.ts` |

## To confirm on screen in stage 3

Fixed in code before the evening's screenshots were taken, not yet seen on a screen: the trust-receipt banner that
still said "pay"; the credit's payment step repeating the banner; the line's "submit it here.Due"; the D/A payment step
before the arrival; the late file's overdue documents and header.

## Questions for the owner

Answered 28 October (`FINISH-PLAN.md`, Decisions): no grace period for late files; the certificate rule kept as it is;
customs' rank for a failed check kept; what Sila blocks (explicit bans only; the rest shown, the body deciding).

Answered too: a body's recorded ban holds; a vehicle past its age flags, the Ministry's exemption recorded on the file.

## Parking lot (not defects)

| # | What | When |
|---|---|---|
| 1 | Nothing alerts anyone when hosted fails; the admin's monitoring page has to be looked at | Before real shipments |
