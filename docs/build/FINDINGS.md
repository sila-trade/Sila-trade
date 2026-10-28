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
| 19 | 3 | S2 | The proforma's timing in words (`plan.ts` `due`, the milestone label on its row), found on the importer's banner on a D/P file and the supplier's row on a late file | "Proforma invoice, due before the goods ship"; its row "Before shipping" | No timing: the seller issues it on accepting the order, which no rule times (the owner's decision A1; finding 15 removed the date, not the words) | fixed (`screen-words.test.ts`: the proforma's day said nowhere; `catalog.ts` `dueWords`, every screen asks it) |
| 20 | 3 | S2 | The issuing bank, a credit with a shipping guarantee, once it released the documents (`party-screen.tsx`) | "This space is closed": its guarantee isn't seen, though it still stands | The space stays open to the issuing bank while its guarantee is out, as it does for goods consigned to a bank or an eBL it holds; the line finding 1 added then shows (it is in the bank's plan, `guarantee.test.ts`) | fixed (`guarantee.test.ts`: the file stays before the issuing bank until its guarantee comes back; `view.ts` `bankKeeps`) |
| 21 | 3 | S2 | The importer waiting on the supplier (`plan.ts` `when`), CFR on open account | "Invoice, packing list, certificate of origin and B/L, due 8 Nov 2026": the bill of lading is due 26 Nov, as its own row says | Each day with its own documents ("…, due 8 Nov; the B/L, due 26 Nov"), as the overdue and not-yet-due ones already are; the supplier's "4 of 5 still to upload · due 8 Nov" says the next day ("next due 8 Nov") | fixed (`screen-words.test.ts`: each day with its own documents; the supplier's count says how many are due that day) |
| 22 | 3 | S2 | The supplier on a file opened after the goods shipped (`party-screen.tsx` the order card, `policy.ts` `canAcceptOrder`) | "Accept Gulf Horizon Trading's order: Accept the order / Decline it", for goods it has shipped | The sale stands once the goods have shipped: no order to accept; a supplier wrongly named still declines the file with its reason, as the forwarder, line and agent do | fixed (`screen-words.test.ts`: no order to accept once the goods shipped; the supplier may still decline the file) |
| 23 | 3 | S3 | The seller under a credit or a collection, once the bank acted (`party-screen.tsx`) | The bank's act in the banner ("Complying presentation, honoured") and again in the "Presented to Qibla Bank" card under it | Once per screen (the design rules) | fixed (the live suite `defects-money.cjs`: the bank's act once on the seller's page) |
| 24 | 3 | S3 | The collecting bank and the importer, D/A before acceptance (`plan.ts` steps) | The bank's step repeats its banner ("Waiting for Gulf Horizon Trading to accept the draft"); the importer's payment step repeats its banner's ask ("Qibla Bank asks you to accept the draft for USD 1,000") | Once per screen; the credit's payment step no longer repeats its banner | fixed (the live suite `everyone-air.cjs`: the bank waits once; the importer's step names the ask only when the banner doesn't) |
| 25 | 3 | S3 | The seller, a transport document its forwarder sent for it (`party-screen.tsx` the "From" cards) | The bill of lading (or sea waybill) under "Asked of you" and again under "From Origin Freight Ltd" | Once: the "From" card leaves out what fills one of the party's own items | fixed (the forwarder's document once, under its name; seen in stage 4's crawl) |
| 26 | 3 | S3 | The seller's collection instruction card | Heading "Collection instruction", its row "Collection instruction: proceeds to …" | The row without the heading's words (the design rules) | fixed (the row without its heading's words; seen in stage 4's crawl) |
| 27 | 3 | S3 | The stage bar on a file opened after the goods shipped | "Opened 29 Oct" before "Shipped 19 Oct" | The stages in the order they happened | fixed (the stages in the order they happened; seen in stage 4's crawl) |
| 28 | 3 | S3 | The seller sending the originals by courier | The banner "Send the originals to Gulf Horizon Trading" and, under it, a card with the same title and a second "Record sending them" | One: the banner points to the form | fixed (the live suite `balance.cjs`: asked once) |
| 29 | 3 | S3 | The seller before its first document (D/P) | Three dark buttons: "Upload the proforma invoice" (banner), "Accept the order" (card), "Upload" (row); two do the same | One primary act on the screen | fixed ("Accept the order" a secondary button: the first document accepts it too) |
| 30 | 3 | S3 | The collecting bank, its request for acceptance | "Upload a new request" in the step and "New version" of the same request under "Also sent by you" | One way to replace it | fixed (the live suite `everyone-air.cjs`: one way to replace the request) |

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

## Stage 3 review: the findings by cause, one fix each

Decided by recorded rules (the owner's decision A1, finding 1's intent, the design rules in CLAUDE.md, the trade's
practice): nothing here is the owner's to decide.

| Group | Findings | Cause | Proposed fix | Touches |
|---|---|---|---|---|
| G. The proforma's timing | 19 | Finding 15 removed its date, not its milestone's words | No timing for the proforma anywhere a document's timing is said (banners, its row, the new shipment's list): one rule in the core that every screen asks | `plan.ts`, `party-screen.tsx`, `new-shipment.tsx`, a core helper |
| H. A list's dates | 21 | The waiting banner gives every document the first one's day | Each day with its own documents, overdue first; the supplier's count says "next due" | `plan.ts` `when`, `party-screen.tsx` |
| I. The guarantee after the release | 20 | The bank's space closes when its part on the credit ends | It stays open to the issuing bank while its guarantee is out, read-only as after a release | `view.ts` or `party-screen.tsx`, `guarantee.test.ts` |
| J. The late file's order | 22 | The order card doesn't know the goods shipped | On a file opened after the goods shipped, no order to accept; the supplier may still decline the file with its reason | `party-screen.tsx`, `policy.ts` |
| K. Once per screen | 23–30 | Each its own | The bank's act said once on the seller's screen; the D/A steps without their banner's words; the forwarder's transport document once; the instruction's row without its heading; the stage bar in date order; the originals' banner pointing to its form; one dark button for the first act; one way to replace a bank's request | `party-screen.tsx`, `plan.ts`, `bank-acts.tsx`, the stage bar |

## To confirm on screen in stage 3

Confirmed on the fixed build (28 October, the walks' saved states loaded into the live build, every party's file screen in
English on a laptop and Arabic on a phone, `scratchpad/m3/`): the trust-receipt banner ("Sign Qibla Bank's trust receipt
for USD 1,000"); the credit's payment step no longer repeats the banner; the D/A step before the arrival; the late
file's supplier asked for its shipping documents first (finding 5). Stage 2's fixes on screen: "handle the collection"
(2), the guarantee on the issuing bank's screen while it works on the file (1; once it released, finding 20), the agent's
delivery order with its day once (3), "Draft paid" (4), the DDP notice (13). Not a defect: a D/A importer a week before
maturity reads "Pay the draft for USD 1,000 by 30 Nov 2026" (the shot's clock, moved by whole days, fell short of the
week); the place "Origin" in English on Arabic screens is the walks' test data.

## Questions for the owner

Answered 28 October (`FINISH-PLAN.md`, Decisions): no grace period for late files; the certificate rule kept as it is;
customs' rank for a failed check kept; what Sila blocks (explicit bans only; the rest shown, the body deciding).

Answered too: a body's recorded ban holds; a vehicle past its age flags, the Ministry's exemption recorded on the file.

## Parking lot (not defects)

| # | What | When |
|---|---|---|
| 1 | Nothing alerts anyone when hosted fails; the admin's monitoring page has to be looked at | Before real shipments |
| 2 | A DDP seller sees nothing of the duty it bears once the declaration is filed (it knows its terms; the importer is told) | Stage 5 or later |
