# What is left, in order (8 December 2026)

**Work from `docs/audit/3/BACKLOG.md` now** (the third audit, 9 December 2026): it merges every step below, the open and
waiting findings of both earlier audits and the third audit's own, in one ordered list. This page is kept as the record.

Test runs batch JJ (00b210df): the first audit's releases R0 to R6 and R8's first part, and the second audit's fixes but
DT-05. This page is what remains, checked against every finding in `REGISTER.csv`, every owner decision
(`OWNER-DECISIONS.md`, `OWNER-ANSWERS.md`), the second audit (`2/PLAN.md`) and the build plan (`research/23`).

How it was found: 124 findings of the register (16 medium, 107 low, 1 unrated) were never placed in `ROADMAP.md`, never
put to the owner and never fixed; the roadmap had taken the findings the lead verified (the criticals and highs) and
those that became questions. They are placed below, area by area, with the roadmap's own leftovers. Each step lands as
commits on the work branch with the tests its findings name; steps 1 to 6 go to Test as one release, on the owner's
word.

## Void (nothing to do)

The verify page is removed (UI-05): CR10-003, CR10-010, WRD-010, WRD-011. RELEASES.md is current: W1-016.

## Steps

1. **The registry extract (S). Done (c6bea3b7).** CR4-003: the registration number found only as a whole token of the
   extract, never as digits run together from other figures. From the roadmap's R6, never done.
2. **Rules and the law corpus (M).** The agencies: AGT-003, AGT-004, AGT-006 to AGT-010, AGT-019 to AGT-021, AGT-023,
   AGT-024. The corpus: LKW-001, LKW-003, LKW-004, LKW-014, CR9-008 to CR9-011, W1-005, W1-006. Practice cited right:
   INT-009, INT-011. The tariff and circulars as sources of record: PST-008, PST-009.
   Done (b83bb8a0 and the next commit): AGT-003, 004, 006 to 009, 020, 023, 024; LKW-001, LKW-003 (the GCC Rules of
   Implementation held; Kuwait's Decree 200/2003 and MOF 30/2003 registered as unverified); CR9-008 to 011; W1-005;
   INT-009, INT-011; LKW-004's law registered. Waiting:
   1. Done from the corpus (9 December): W1-006 (the areas of MOCI 216, 217 and 139/2026 in Arabic: the decisions print
      them in Latin letters), AGT-021 (PAI's energy-efficiency registration flagged by product group from its start
      date, SGS 26/06/2026, Practice), LKW-014 (the importer's GCC authorised economic operator certificate on its
      account and in box 44). AGT-010's instruments are registered; reading Circular 66/2020's table waits on customs'
      site, with item 3.
   2. LKW-004's measure forms and the four instructions' status (U-LKW-03).
   3. PST-008 and PST-009: customs' site refused Sila's build machine "for security reasons" (8 December). Customs'
      own tariff file and the circulars feed need a reader in Kuwait, or one read-only try from Test on the owner's word.
      The owner said yes (9 December); no Render key on that machine, so the one try was made from it instead: refused
      the same way ("not allowed to view due to security reasons", KGAC Command Center). Not tried again. Fawaz's
      texts for item 1: the repo holds his summaries and customs' list of 841 circulars (number, date, subject), not
      the PDFs (`sources/`, `A1-*.pdf`): the decisions' area tables, Circular 66/2020 and the two AEO texts wait on them.
   5. ASG-10, a GCC anti-dumping measure Kuwait's customs hasn't instructed (gazettes 47 and 56; the owner, 9
      December: "investigate, this is practice"). Practice, from customs' own list: Kuwait applies each GCC measure by
      an instruction of its own (batteries 102/2017, 32/2021, 41/2023, 64/2025; aluminium 69/2021, 16/2025; cement and
      tiles 22/2025; sanitary ware 25/2025), from a day the instruction sets, and suspended the tiles and cement duties
      for years by Cabinet decision 851/2020 while the GCC measure stood; the connectors of Gazette 47 (from 26
      September 2024) have no instruction in the list to 23 September 2026. MicroClear charges what customs instructed.
      Today `tariff.ts dutyLine` adds such a duty into the line's duty while its words say customs may not collect it.
      Fix: an uninstructed duty stays out of the line's duty, the file's total and the declaration's boxes; the line
      shows it beside, with its amount, as a GCC duty Kuwait hasn't applied yet; once customs instructs it, it is
      charged from the instruction's day.
   4. AGT-019 is a note for the desks' switch-on: PAAF's permit number on the health certificate, EPA's re-export and
      release under undertaking.
3. **Flow and commands (M).** Dates and days: CR1-005, CR5-003, CR7-001. Who may act: CR8-003, CR8-004, CR8-006,
   CR10-007, CR12-011, HLD-003, HLD-004, RUN-001. Banks: CR5-006, CR5-008. Parties and files: CR7-002, RUN-004,
   RUN-006, RUN-011, SCN-003, SCN-006, SCN-007, SCN-009. The commands no screen sends and the checks' own rules: ACT-006,
   CR1-002, W1-008.
   Done (434a7025, 3478c012 and the next commit): CR1-005, CR5-003, CR7-001, CR8-003, CR8-004, CR8-006, CR10-007,
   CR12-011, HLD-003, HLD-004, RUN-001, CR5-006, CR5-008, CR7-002, RUN-006. CR1-002 and W1-008 were already fixed
   (the transfer rule says currency and account; `added` has its rule; the guard reads `CHECK`). Settled without a change:
   1. RUN-011: a rule's change takes an unsent packing list off before the invoice is in, as a file opened now has
      none: the owner's rule of 31 October. Only the demo's older files carry the earlier row; reseeding them changes 25
      tests' fixtures, left for a reseed of the demo.
   2. SCN-009: a second registration of a known commercial registration is flagged to Sila's reviewer as a high issue
      ("Not on Sila already"), the backstop the review was built as; not refused.
   SCN-006 done (its lead offers closing the file, not another supplier); SCN-003's first part done (a held file's lead
   offers closing only where it can be closed). Done on 9 December: SCN-003 (below; close-uncleared.test.ts) and
   RUN-004 (the importer's "Add a document" offers every paper of the library it holds, under its name: the commercial,
   origin, certificate and general families and its insurance, claim and remittance; not the supplier's invoice, packing
   list, proforma and order response, a credit's beneficiary's certificate, a Kuwaiti agency's approval, or what a carrier, a bank, customs
   or a registry issues; add-from-library.test.ts). Left in step 3, each a function of its own:
   1. SCN-003 (done), closing a file whose goods weren't cleared (the owner, 9 December). No new act and no new field: the
      ordinary close, with its reason. Before the declaration is filed, the importer closes the file even once the goods
      have arrived (canClose and cancelShipment's "arrived" refusal go). After it is filed, the broker or the importer
      closes it; a file closed after filing without a release reads "Closed, not cleared by customs", derived, not
      chosen. What happens to the goods (re-export, destruction, abandonment) is customs' and the broker's, in customs'
      system: not recorded. recordAfterFiling's "reexport" and "destroy" (off behind afterFiling) are removed.
   2. SCN-007: a second supplier under advance payment gets its own order, proforma and payment. **Built on 9 December,
      taken out of the release on 10 December** (CI release run 433): the walks of a second supplier paid in advance
      found the act table never carried its deal. Its documents were asked before its proforma (its proforma step was
      hidden from its own screen as a money step, and no act held its invoice for its payment); its proforma counted as
      the first supplier's ("in:PROFORMA") and opened the first supplier's payment steps; the importer's transfer to it
      had no act (the first supplier's "advance.pay" makes every SETTLE row); and no act lets it confirm its money
      arrived. To do: its own acts for the transfer and the confirmation, its proforma and transfer kept out of the
      first supplier's events, its documents waiting on its own payment, its own steps always on its screen; then the
      turn "two-suppliers" under advance in every walk. Until then a further supplier is asked for its documents at
      once, as before.
   3. RUN-004 (done): any document of the library added to the file under its name.
   4. ACT-006 (done, 9 December): the walks and signing tests move from endorseEbl to transferEbl (test/endorse.ts),
      recordIndustry's to recordDutyExempt with "industry"; both commands leave the API. renamePersonAt stays as it is,
      tested as its party (FUN-012: audit3-g9-commands.test.ts).
4. **Documents and reading (M).** DOC-007 to DOC-012, DOC-014, DOC-016, CR4-004, CR2-004, CR11-012.
   Done: DOC-007, DOC-008, DOC-009 (b2cb165f, b48969c5); DOC-011 by the owner's answer of 8 December (a field Sila
   isn't sure of is left empty and flagged; the review after signing removed). A food packing list's package size is
   carried and read, not yet required: the packs and tests that send food packing lists are made again first.
   Also done: CR4-004 (a country in a phrase: the name the phrase gives first, the longer where two start together,
   Arabic names read), CR2-004 (a page without its size asked it first, a large one drawn down to the cap), CR11-012
   (a shared-container bill goes to DCSA as LCL; a number over 20 characters is said, never cut). Done on 9 December:
   DOC-010 (a TIR carnet is a transit document of its own: its form asks the issuing association, the holder, the
   vehicle, the seals, the customs offices of departure and destination and the manifest's packages and weight, its
   reader reads them, and it is no transport document; tir-carnet.test.ts), DOC-016 (a house bill and a charter-party
   bill state to order or straight on their forms; their originals stay the file's bill's to state in its sending step,
   as neither is ever the file's checklist bill; title-bill-forms.test.ts), DOC-014 (the demo's documents all carry
   their numbers: the audit's probe read the tests' seed, made as the real product makes documents; a guard,
   demo-numbers.test.ts) and DOC-012 (below). Step 4 is done. For DOC-012, Mihak's reader research (`Mihak-UAE`, branch build-industrial,
   `docs/research/reader-practice.md`, 8 December; same no-AI rule) gives the method, each tried on Sila's measured
   set (`measured.json.gz`, 81 documents) and kept only if no field gets worse unseen:
   1. a figure proven by the document's own arithmetic (quantity times price is the amount, the lines add to the
      total) is sure; one that doesn't prove is flagged, whatever Tesseract's confidence;
   2. the two readings Sila already makes of each page agree before a figure outside a sum counts as sure;
   3. a bar per type and field, measured on the set, in place of one bar for every field;
   4. each correction a sender makes to a field Sila was sure of counted as a missed error, to see where it slips.
   Done on 9 December, each measured on the 81 documents: 1 (an invoice line's quantity times price against its amount,
   the lines against the total: a figure that proves holds, one that doesn't is marked; no field got worse, four fewer
   marked needlessly); 4 (a field read as sure and corrected is "slipped", counted per type on the reader's page); and
   the finding's fields: a credit's clause measured by the documents its form ticks (0 to 3 of 4), a capital I read as a
   small l in a code and a lumen read as "Im" (the health certificate's reference 4 to 8 of 8; the one field read
   wrongly as sure gone), an Arabic form's Incoterm place in its own box (22 to 26 of 34), "الطرود" and "الوزن القائم
   (كغ)" as labels. Floors raised: 501, 512, 60, 69 (were 494, 504, 57, 67). Not done: 2, as the OCR service already
   cross-checks PaddleOCR with Tesseract; 3, as 81 documents are too few to set a bar per field without guessing. What
   is still missed is damaged print (a label read as "CFR : th byt", "الشغيبة" for "الشعيبة"): no fixed rule reads it.
5. **Screens and words (M).** Text outside the catalogue: CR3-002 with CR10-012 (from the roadmap's R5, never done).
   Failures said and pages that wait: CR3-009, CR3-013 to CR3-019, CR1-006, CR7-007, CR7-009 to CR7-011, CR10-009,
   CR10-011, SCR-008, SCR-011, SCR-014, SCR-018, W1-013, W1-014. In-product wording: WRD-015, WRD-017 to WRD-022,
   WRD-024, WRD-025, WRD-035.
   **Done on the work branch, 9 December** (audit 3's BACKLOG.md item 10), SCR-014's word controls included (24 px,
   44 px on a touch screen).
6. **The server under strain (S).** CR11-009 to CR11-011, CR11-013 to CR11-015, CR4-008, CR4-010, SEC-A021; the
   coverage gaps G6 to G9 (PST-013, W1-018); PST-015.
   **Done on the work branch, 9 December** (audit 3's BACKLOG.md items 11 and 12), SEC-A021 (a desk's read
   made into JSON once, each person's part joined to it) and PST-015's server lint included, but the mailbox's second
   approver (M10, the owner's).
7. **Payments (M), R7.** The payment adapter on Tap's sandbox: KD 10 per file (the owner, 10 December; KD 25 before) charged once at set-up, the first 3 free,
   no refund; a company balance with top-ups and a one-off KNET or card payment; receipts and the importer's statement.
   Live once the company has Tap's merchant account.
   **Built on the work branch, 9 December; off until switched on.** `PAYMENTS=tap` with Tap's secret key (a test key
   refused on Production, a live one anywhere else), `PAYMENT_FEE_FILS` (25000) and `PAYMENT_FREE` (3). Each file charged
   once as it is set up, to its importer (core `billing.ts`): a free file or the fee from the balance; short of it, the
   file isn't opened and the new file's last step offers to pay the fee by KNET or card (the draft kept). A payment is
   believed only once Sila reads it back from Tap as paid, from the payer's return or Tap's notice, and is added once
   (`toppedUp`). Settings has Billing: the balance, the free files left, a top-up and the statement with each payment's
   reference. The statement is its own append-only table (`charges`, 0045). Tested: `server/test/billing.test.ts`, and
   the live suite `payments.cjs` against a stand-in for Tap's API. Left: a test key for Tap's sandbox to try the real
   pages (asked for when the owner wants it), and the merchant account for live payments.
   **The payment simulation, 10 December (the owner: "I want a simulation").** `PAYMENTS=sim` sends the payer to Sila's
   own "Test payment" page in place of Tap's: the amount and KNET or card, no money moving and no card or KNET details
   asked, and two answers, the payment goes through or fails. Everything after it is the real path (read back, added
   once, the statement), and the statement records it as the simulation's (`SIM_…`), never as Tap's. Refused on
   Production (config.ts). Tested: `billing.test.ts`, `sandbox-sign-in-config.test.ts`, `payments.cjs`. On Test once
   `PAYMENTS=sim` is set on the Test service (the owner's word).
8. **Hosted security settings (S), R6's settings.** On Test first, then on Production on the owner's word each time:
   the app's own database login that can only add to the audit (SEC-A005), its own files key (SEC-A006), virus scanning
   (SEC-A007, OD-28), backups kept apart from the provider with a restore drill (SEC-A009). The mail records SPF, DKIM
   and DMARC for `sila-trading.com` (SEC-A020) at Wix, on the owner's word.
   The owner, 9 December: virus scanning later, plugged in at the normal deployment (SEC-A007); no outside backup now
   (SEC-A009); the mail records yes (SEC-A020: waits on the Wix key and the sending address); SEC-A005 and A006 wait on
   the Render and Neon keys and the owner's word.
9. **The Central Bank's rate (M), DT-05.** The Bank's own table read where the host reaches it; where it doesn't, the
   mirror kept and the sheet naming the mirror, not the Bank.
   **Done on the work branch, 9 December.** The Bank's "Foreign Currencies Exchange Rates" page (every currency) and its
   XML export, read with the page's cookie, up to three tries; a table short of the whole one is refused. The mirror is
   the fallback, named as the mirror, and never writes over a day the Bank's table is held for. Test:
   `server/test/audit3-dt-05.test.ts`.
10. **Every function proved as its party (L), FUN-016.** A live-suite step for each of the 91 functions no suite runs
    yet, by party, in the release run. The audit's server tests of the functions run in the suites (9 December).
    **Done on the work branch, 9 December: 85 of the 91.** `web/tests/e2e-live/functions.json` names each function's
    suite; every suite proves its own from the acts the server logged by party (`/api/test/acts`). New suites:
    `functions.cjs` (Sila's team, the rules, a circular, two companies for one person, due diligence reviewed, a
    company closing), `functions-demo.cjs` (on the demo: the forwarder, broker, agent, seller, bank and importer's own
    acts, the monthly brief), `functions-credit.cjs` (a credit declined, a credit cancelled, a seller verified from a
    link and carried to its other file), `agency-desk.cjs` (PAFN's desk, switched on for the suite); steps added to
    `everyone.cjs` (the bank releasing goods consigned to it) and `defects-money.cjs` (a price change agreed). A rule
    switched off and on now says which (`toggleRule`, the same switch twice within seconds was taken as one). The six
    left are the owner's: the steps after filing are off in the MVP (IMP-097, BRK-023, BRK-026; OD-23), no file opened
    by a broker for its client (BRK-010), and a preparer and signatory at trading companies and the archive's retention
    not built (CMP-003, CMP-005). The four new suites join CI's live matrix on the owner's word.
11. **The agencies (L), R8's rest.** The next desks in the owner's order of 29 November; on for a real agency only with
    its written agreement to a pilot.

## For the owner

1. The site and legal pages say what Sila doesn't do: every record anchored to a public blockchain, every document
   "verified at its source", staff and officers signing in with a second factor, a price list (WRD-002, WRD-003,
   WRD-037, WRD-026). Left as they are (the owner, 8 December).
2. Scope, answered by the owner on 9 December: the four document types are asked for as "Other document" under their
   names, not added (DOC-013); customs' assignment and lanes are out of scope for now (FUN-008); no API for anyone yet
   (FUN-013); the public look-up before an account is removed from scope (FUN-014); switch and split bills (DOC-015),
   the customs data channel and its pilot (FUN-006), the agent's cargo list (FUN-007) and the warehouse release
   (FUN-015) not now.
3. Words in the terms: the importer's sending of documents is "send" (إرسال), done (WRD-006). Kuwait's national list
   is to be screened (WRD-032): its source refuses requests from outside Kuwait, so it waits for a fetch from there.
4. For a broker: a GCC producer's national invoice stands for the certificate of origin (LKW-005, Customs Instruction
   58/2015), done; the signatory record is the Public Authority for Manpower's or the Ministry of Social Affairs'
   (Customs Instruction 11/2024), and in Sila whoever the company's admin gives a seat signs (WRD-023), done.
5. Hosted, 9 December: no second approver for the mailbox; virus scanning waits for the normal deployment; the outside
   backup not now; the mail records (SPF, DKIM, DMARC) at Wix approved, to be added once this session has the Wix key
   and knows the sending address's domain.

## Outside the code (launch gates)

The company incorporated, with a Kuwaiti bank account and Tap's merchant account; the terms, the privacy notice, the
data processing agreement and the eBL Rulebook with counsel (WRD-001, WRD-027, OD-36 to OD-39); hosting moved to Kuwait
with a restore drill there (SEC-A011, OD-35); a penetration test by an outside firm; the site, the decks and the film
set to the product at launch (OD-43 to OD-45). Production runs batch W until the owner ships a later one.
