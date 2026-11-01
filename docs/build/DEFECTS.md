# Every way a shipment goes wrong, and the walk that resolves it

READY-PLAN step 6. Each line: what goes wrong, who resolves it and how, and the walk that takes it to its resolution
(`server/test/journeys.test.ts`, the pace's name). A line with no walk is a gap, built in the order below.

| What goes wrong | Who resolves it, how | Walk |
|---|---|---|
| A document missing when due | Sila reminds its sender; the importer or broker adds it as received outside Sila where the sender won't use its link | `reminders`, the outsiders' walks |
| A document missing from a bank's set | The seller sends it on; the bank records it in | `originals-short`, `presents-short` |
| A document customs or an agency asks for | The importer's side asks whoever issues it, or answers itself | `customs-asks-docs`, `customs-asks`, `answered-in-words`, `question-follow-up` |
| A document wrong | Returned to its sender for correction, by the importer, the broker or a bank | `returns-invoice`, `returns-every`, `broker-returns`, `corrects-for-bank`, `flawed` |
| Documents disagreeing | Both flagged, either sender re-uploads | `flawed`, `invoice-differs`, `maturity-differs`, `invoice-other-buyer` |
| A document late | Reminded; its due date moves with the dates | `insurance-late`, `bank-late`, `takes-late`, `pays-late` |
| A new requirement mid-way | The file asks for it; the rule's release adds it | `rule-added`, `release-adds-rule`, `tariff-adds`, `tariff-changed` |
| A party declining | The importer (or whoever named it) names another | `supplier-declines`, `forwarder-declines`, `broker-declines`, `line-declines`, `agent-declines`, `appointment-declined`, `bank-declines`, `credit-declined` |
| A party named wrongly or replaced | Corrected while it has sent nothing; its link stops | `corrects-broker`, `broker-removed`, `line-removed`, `agent-removed`, `supplier-removed`, `forwarder-removed` |
| A party leaving or suspended | Its files pass to whoever replaces it, or wait | `broker-ended`, `broker-quits`, `supplier-suspended`, `broker-suspended`, `person-leaves`, `licence-lapsed` |
| A payment short, late, in another currency or into another account | The seller confirms what reached it; the rest follows. How much is owed is the sale's terms, which Sila holds no figure for: the currency and the account it went to are checked, the amount is not (the owner, 1 November) | `transfer-account`, `transfer-currency`, `pays-late` |
| A collection unpaid or a draft dishonoured | The seller instructs the bank: hold, return, protest, release to another | `unpaid-*`, `dishonoured`, `dishonoured-held`, `held-returned` |
| A bank refusing documents | Waived by the applicant, or corrected and presented again, or returned | `waived`, `not-waived`, `refused-twice`, `refused-returning`, `waiver-declined`, `instructions-honoured` |
| A credit amended, cancelled or drawn over several files | The beneficiary accepts or rejects; what is drawn comes off | `amended`, `amendment-declined`, `amendment-rejected`, `credit-cancelled`, `credit-kept`, `drawn-under-credit` |
| Dates moved | Every party hears; what waits on them moves | `dates-moved`, `arrival-moves` |
| The goods in before the original bills | A shipping guarantee, then the originals handed in | `shipping-guarantee` |
| A ban or a test ordered mid-way | The file stops or waits; lifted, it goes on | `measure-ban`, `ban-lifted`, `ban-cancels`, `measure-test` |
| The file cancelled at any stage | What was sent stays on the record | `cancel-*`, `cancelled`, `deleted` |
| Choices corrected after opening | Each by the party that makes it | `corrects-*`, `mode-moved`, `carriage-stated`, `telex-agreed`, `draws-later` |

## Gaps, in the order to build them

1. **Original bills lost in transit.** Resolved already: with the bills sent by courier and not received when the
   goods arrive, the importer records its bank's shipping guarantee and the delivery order goes against it
   (`shipping-guarantee`). Not walked: a set never found, the guarantee staying with the carrier until it releases it
   (recorded by hand).
2. **Goods short or damaged at arrival.** Out by the owner's decision (28 October): between the importer, the carrier,
   its insurer and customs (Maritime Law Art. 198; GCC CCL Arts. 33–34, 54). The survey report and the notice of claim
   can be added to the file as documents.
3. **The file opened after the goods arrived.** Walked (`opened-arrived`, every payment but a credit): the supplier is
   asked for its shipping documents at once, paid in advance or not; nothing waits for a proforma or a payment made long
   before; the file runs to its declaration.
4. **A credit presented later than 21 days after shipment, or after its expiry.** Walked (`presents-late`): Sila flags
   the late presentation and lets the seller go ahead; the bank refuses (UCP 600 Art. 14(c), 6(d)), holding the
   documents for the applicant's waiver; the importer waives and the bank honours.

## Run by hand in the browser

Each defect step 6 names, run on the local stack from an empty database by every party it reaches, each window saved
in English on a laptop and in Arabic on a phone (`web/tests/e2e-live/defects.cjs`, `defects-money.cjs`; the shots in
`web/tests/e2e-live/out/defects-*.png`, `money-*.png`). What the windows showed, and what was fixed:

| Defect | What the windows showed | Fixed |
|---|---|---|
| A wrong document (an invoice on FOB against a file on CIF) | Returned with the reason to the supplier; the importer told it has nothing to do | An Incoterm rule typed into the place box ("CIF Shuwaikh") now goes to the rule |
| Documents disagreeing (packing list 120 packages, invoice 150) | Both flagged, either sender corrects | The message named the weights too, which agreed: now only the figures that differ |
| A document returned (the broker returns the certificate of origin) | The supplier and the importer saw the reason, not who asked | Both are told who asked for the correction |
| A party declining (the supplier declines the order) | The supplier saw "You declined" three times, and its asks, dates and carriage still open; the importer read that the bill of lading waited for a payment on open account | Shown once, nothing more asked of it, and the policy stops it dating, routing or adding to the file; on open account or a collection a held document waits for the proforma invoice |
| A bank's refusal (certificate of origin unsigned; held for the waiver) | The importer told at once with the discrepancy and the bank's reference; the supplier sees it; the waiver signed; honoured on it | The bank's next act after a refusal (honour or return) was picked for it: now its own choice. A rendered invoice with no Incoterm read "· USD" |
| A payment short (USD 17,000 against a proforma of USD 18,000) | Sila's check flagged it, but neither party's window said so | Both payment steps say what the transfer is and what the proforma asks, before the supplier confirms what reached it |
| A document late (the ship date passed, the supplier's documents unsent) | Overdue on both sides | The importer's step said the bill of lading was overdue too: what is overdue and what is due later are now said apart |
