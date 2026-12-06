# Wave 3 run list, by party (from F1)

Made by agent FUN, 6 December 2026, from `docs/audit/matrices/F1-functions.csv`: every function Sila has, fully or
partly, that no live suite drives as its party (its "exercised by" ends in "wave 3"). 91 functions; 80 go into the 28
runs below, one runner per party (IMP-062, now driven by `defects.cjs`, rides along in W3-IMP-04). The other 11 have
nothing yet to run (the missing part is the finding) and are listed at the end.

How to run (PROMPT §3.7): the local stack on `release0` (`scratchpad/up.sh`, `serve.sh`), an empty database or the
state a named live suite leaves, real-looking documents (`scripts/packs/`, `web/tests/e2e-live/scenario/docs.cjs`,
`cast.cjs`), each party in its own browser, English on a laptop and Arabic on a phone for each run's last screen.
Screenshots logged in `docs/build/MANUAL-RUNS-LOG.md` under the run's id. Each expected outcome says what law, rulebook
or practice wants; a difference is a finding only once reproduced (§3.6).

Runs marked "switch" need a switched-off feature on for the run (`agenciesOn`, `agenciesAct`, `afterFilingOn`,
`helpOn`, `EBL_INTEROP`): run each twice, off (as Test and Production run it: the function must not show, and nothing
may wait on it) and on (as it would launch).

---

## Importer (runner 1)

### W3-IMP-01 Company papers and settings
1. Functions: F1-IMP-004, IMP-017, IMP-019, IMP-018.
2. Start: an importer verified on an empty database (`empty.cjs` up to verification), its import licence uploaded with
   a validity ending inside `PERIODS.paperExpiryWarnDays`; a second importer with no files.
3. Steps: open the home page; renew the licence; give the customs code and the contact address; open a file and see
   the declaration sheet's importer box; close the second company; try to close the first while its file is live.
4. Expected: the home page names the licence and its last day before it lapses; a file not yet declared reads the
   renewed licence (the consignee check passes on it); the customs code appears where Instruction 19/2024 puts the
   importer's code on the sheet; closing is refused while a file it is on is live, and once allowed its seats and
   appointments end and its counterparts are told. Also note whether the broker's own licence is ever warned of (it is
   not on its desk, `desk-page.ts:114`).

### W3-IMP-02 Lists outside a file
1. Functions: F1-IMP-010, IMP-013, PUB-006.
2. Start: the database `everyone-ebl.cjs` leaves, plus one person invited to a second company.
3. Steps: open Partners, Documents (sent and received), and switch workspaces as the person in two companies.
4. Expected: partners are the supplier, forwarder, broker and bank met on its files, never another supplier's
   counterpart (`strangersOn`); each document shows its version, sender and file; the two seats never mix data.

### W3-IMP-03 The order changed after acceptance; prices differ from the proforma
1. Functions: F1-IMP-022, IMP-023.
2. Start: a sea file on open account, FOB, the supplier's proforma in and its order accepted.
3. Steps: the importer changes the Incoterm to CFR and a quantity; the supplier accepts; a second change is withdrawn
   before the supplier answers; the supplier's invoice comes in at prices other than the proforma's; the importer
   confirms the price change.
4. Expected: under CFR the seller contracts the carriage (Incoterms 2020 A4) and the buyer owes no freight document;
   the checklist is rebuilt and each party told; the withdrawn change leaves the order as accepted; the proforma check
   passes on the importer's word, named with who and when.

### W3-IMP-04 Documents beyond the rules
1. Functions: F1-IMP-062, IMP-063, IMP-065, IMP-066, IMP-067, CMP-001, CMP-004.
2. Start: a sea file for LED panels (KUCAS-regulated) on open account, supplier and forwarder on links, broker appointed.
3. Steps: the importer asks the supplier for its sales contract, and for a second document it withdraws before anything
   is sent; asks the KUCAS inspection report as good to add; opens what came in; shares the contract with its broker;
   sends the invoice on to the forwarder; adds a weight certificate from the library; writes a message about one
   document.
4. Expected: each ask reaches the supplier's link with what it is for; the withdrawn one leaves no trace on the link but
   stays in the history; the KUCAS report says what it gets the importer (PAI's local route otherwise, `22` §6.4); the
   step moves on once the importer opens the answer; the broker sees the shared contract, customs nothing unreleased;
   the message is kept and never edited.

### W3-IMP-05 The credit amended, cancelled, declined, advised
1. Functions: F1-IMP-044, IMP-074, SUP-016, BNK-004, BNK-005, BNK-008, BRK-019.
2. Start: the state `everyone.cjs` leaves (a credit uploaded by the bank on its link), and a second file asking a credit.
3. Steps: the importer asks its bank to amend the credit; the bank declines with its reason; the importer asks
   cancellation; the bank sends it; the supplier keeps the credit; the bank records the outcome; on the second file the
   bank declines to issue and the importer asks another bank; the bank sends its advice of documents arrived; the
   broker asks the importer for a corrected copy of a presented document and the importer asks the seller.
4. Expected: amending or cancelling binds only with the issuing bank's and the beneficiary's agreement (UCP 600
   Art. 10(a)): refused, the credit stands until it expires and the seller may still ship and present; every decision
   shows as the bank's under its reference, never Sila's; the declined credit's reason reaches the importer.

### W3-IMP-06 A bank outside Sila, and goods consigned to a bank
1. Functions: F1-IMP-047, BNK-009, BNK-010.
2. Start: a D/P collection by sea, the collecting bank not on Sila; a second file whose bill is consigned to the bank,
   the bank on its link.
3. Steps: the importer pays at its bank and records the release, signed; on the second file the bank records the
   originals received under its reference, then releases the goods to the importer.
4. Expected: under D/P the documents go against payment only (URC 522 Art. 7); the delivery order and the collection
   stay flagged until the release is recorded; each record carries the bank's reference.

### W3-IMP-07 Insurance by Incoterm
1. Functions: F1-IMP-054.
2. Start: three files: CIF, CIP and FOB.
3. Steps: open each; the seller sends the insurance certificate under CIF and CIP.
4. Expected: CIF asks cover at least Institute Cargo Clauses (C) and CIP clauses (A), 110% of the value, in the
   contract's currency (Incoterms 2020 A5); FOB asks the buyer for nothing (B5). INT-005 and INT-011 predict the
   comparison and the help text fail: record what shows.

### W3-IMP-08 Reminders and free time
1. Functions: F1-IMP-084, WEB-010, AUT-004.
2. Start: a file with one document due tomorrow and one overdue at the supplier; a delivery order stating free time.
3. Steps: run the daily round (the server's morning job, the test clock moved); read the test mailbox; open the file.
4. Expected: one reminder per party, added to its open request, overdue first; the free time's last day shown and the
   declaration's documents due by it (no law sets a day to lodge; the carrier's free time is the cost, `engine.ts:84`).

### W3-IMP-09 After filing and re-export (switch)
1. Functions: F1-IMP-091, IMP-097, CUS-018, BRK-023, BRK-026.
2. Start: a food file declared and filed with its number; `afterFilingOn` and `agenciesAct` off, then on.
3. Steps: the importer tries to mark the goods released before and after the filing's number; with the switches on,
   record duty paid, PAFN's sample and outcome (re-export), the gate pass, goods collected, the container returned.
4. Expected: release only after filing (owner, 5 December); customs' release carries customs' reference (LKW-008
   predicts it is optional); off, none of these steps shows and nothing waits on them; on, each body's decision is
   recorded with its reference and never shown as Sila's.

### W3-IMP-10 Messages, comments and reminders across the year
1. Functions: F1-SUP-019, AUT-005, CMP-004 (with the supplier's runner if separate).
2. Start: a supplier verified on file A (`everyone-ebl.cjs`); the same importer opens file B with it.
3. Steps: open file B; the supplier writes to the importer and its broker about file B.
4. Expected: the supplier's standing carries to file B with no new verification; messages reach only companies on the
   file, or a broker and its client.

## Supplier, forwarder and line (runner 2)

### W3-SUP-01 A collection's instruction, and an unpaid collection
1. Functions: F1-SUP-017 (with BNK-007).
2. Start: a D/A collection by sea, both banks on links.
3. Steps: the seller gives its collection instruction (proceeds account, charges, protest); the importer doesn't
   accept; the seller instructs the collecting bank, then on goods consigned to the bank.
4. Expected: the instruction holds what URC 522 Art. 4 lists; protest only if instructed (Art. 24); the bank acts on
   the instruction and records it under its reference; documents go back or to the party named.

### W3-FWD-01 The forwarder's desk
1. Functions: F1-FWD-005, FWD-006, FWD-008.
2. Start: a forwarder with an account on three importers' files at different stages.
3. Steps: open the list; decline a booking on a fourth file with its reason; add a booking confirmation and a VGM from
   the library.
4. Expected: files by stage and next act, sea, air and land; a decline only while the forwarder has sent nothing, the
   importer told with the reason and asked to name another; the VGM carried as the shipper's (SOLAS VI/2), no check
   claimed on it.

### W3-LIN-01 The line declines; eBLs to other platforms (switch)
1. Functions: F1-LIN-009, WEB-006.
2. Start: a file with the line asked for its bill; for PINT, the stand-in platform of `ebl.cjs`.
3. Steps: the line declines with its reason; with `EBL_INTEROP` off then on, the holder sends an eBL to the other
   platform.
4. Expected: the supplier is told and names another; off, no screen offers another platform and the site's claim
   (WRD-005) stands against it; on, the other platform's signed receipt ends Sila's hold.

## Broker (runner 3)

### W3-BRK-01 The client page, the codes, the WCO data, a bank set
1. Functions: F1-BRK-009, BRK-012, BRK-016, BRK-020, BRK-027, WEB-007.
2. Start: the state `everyone.cjs` leaves.
3. Steps: open the client page; confirm the codes; download the WCO data for the approved declaration and read it
   against the WCO Data Model's import declaration; make a document set for the importer's bank; open the library.
4. Expected: usual suppliers and HS codes used, by client; who confirmed the codes and when, seen by the importer; the
   WCO file carries every line's 12-digit code, origin, value, the duty estimate and the parties as the sheet does;
   the set verifies by its reference.

### W3-BRK-02 A broker asked to open a file
1. Functions: F1-BRK-010.
2. Start: a brokerage with an active appointment.
3. Steps: look for a way to open a shipment for the client; try the command through the API key of a broker seat.
4. Expected: the owner's 3 November decision: no shipment opened by a broker for its client; the screen offers none
   and the server refuses with a reason (if it opens, compare with `22` §4 and report the difference).

### W3-BRK-03 Search across the desk
1. Functions: F1-BRK-025.
2. Start: a brokerage with twenty files across five clients.
3. Steps: search by bill number, invoice number, client, supplier.
4. Expected: each finds its file; nothing from a client that ended the appointment.

## Bank (runner 4)

### W3-BNK-01 Questions through the link
1. Functions: F1-BNK-015.
2. Start: a credit file with the bank on its link.
3. Steps: the bank asks the importer a question; the importer answers.
4. Expected: the thread stays on the file, seen by the bank and the importer's side only.

(The bank's other wave-3 functions run in W3-IMP-05 and W3-IMP-06.)

## Customs (runner 5)

### W3-CUS-01 Look-up by each identifier
1. Functions: F1-CUS-006.
2. Start: the state `everyone-road.cjs` leaves (a filed declaration by road) and one sea file not shared with customs.
3. Steps: as an officer at the post and as the pre-arrival desk, look up by declaration number, bill, air waybill,
   road note, container, truck plate and document number; then the unshared file's numbers.
4. Expected: each finds the shared file's pack; the unshared file shows nothing beyond the verify page's answer (`07`
   §4: customs sees only what traders share).

### W3-CUS-02 The arrivals e-mail and the post's notice
1. Functions: F1-CUS-009, CUS-011.
2. Start: Shuwaikh's head and an officer; two shared files, one arriving inside the post's notice period, one after.
3. Steps: the head sets the notice period; the officer turns on arrivals in the daily e-mail; run the morning round.
4. Expected: the file inside the window is e-mailed at once, the other in the officers' daily e-mail (`22` §4); the
   arrivals list only its post's files.

### W3-CUS-03 The brief and the post's numbers
1. Functions: F1-CUS-010, CUS-021.
2. Start: a month of files at one post (the scenario's database).
3. Steps: the head opens the brief, makes the month's PDF, prints it.
4. Expected: aggregates only, no trader named (`05` §2 item 4), problems caught before filing, files with a Sila pack;
   the PDF's fingerprint kept and verifiable.

### W3-CUS-04 The access log and the export declaration
1. Functions: F1-CUS-012, CUS-019, CUS-022.
2. Start: a shared file whose supplier sends an export declaration valued 27% above the invoice.
3. Steps: the officer opens the pack and the law behind a requirement; the importer opens its file's history.
4. Expected: the signal names the gap and the duty at stake; the importer sees that customs viewed it, by post and
   when; the law page cites the instrument and article.

## Agencies (runner 6, switch: `agenciesOn` and `agenciesAct`)

### W3-AGY-01 PAFN's desk on a food file
1. Functions: F1-AGY-001, AGY-002, AGY-003, AGY-004, AGY-006, AGY-007, AGY-010, AUT-003.
2. Start: rice from India by sea (`everyone-ebl.cjs`), PAFN's head and inspector.
3. Steps: the head sets the backstop days; the inspector opens the file, checks the documents, plans the inspection
   with its day, asks a document, records a sample, its results and the outcome with PAFN's reference; the importer
   corrects the goods to a line PAFN doesn't approve.
4. Expected: Resolution 6/2023 Arts 34 to 37 for the sample (batch, quantity, seal, laboratory); every decision recorded
   as PAFN's, with its reference; told once when the goods leave its remit, and the file leaves its desk. With the
   switches off, none of this shows to the trade (MVP-PLAN §1).

## Sila's team (runner 7)

### W3-SIL-01 Suspend, fix, remove a company
1. Functions: F1-SIL-004.
2. Start: a supplier on two live files; an importer registered twice.
3. Steps: suspend the supplier, try acts as its people, reinstate; fix a typo in a name; remove the duplicate importer.
4. Expected: a suspended company's people can't act on any request (server refusal, `22` §8); everyone on its files is
   told; the removed company's links and sign-ins end, its own files are cancelled and their parties told, the record
   stays for the audit.

### W3-SIL-02 Rules and research
1. Functions: F1-SIL-006, SIL-008.
2. Start: two running files, one not declared, one declared.
3. Steps: add a rule, turn one off, publish; load the curated research files and approve a ban read from its text.
4. Expected: the undeclared file takes the change (a new item asked of its owner), the declared one doesn't; the ban
   shows on a file whose goods and origin it covers, as a block only for a full prohibition, otherwise a flag
   (principle 9). Coordinate with W1's 2a run so it is not done twice.

### W3-SIL-03 Team, deletion, diligence
1. Functions: F1-SIL-003, SIL-010, SIL-016.
2. Start: Sila's owner and two staff seats.
3. Steps: give a colleague a permission, try to give one the giver lacks; delete a person's account at their request;
   review a due-diligence finding.
4. Expected: only permissions the giver holds; the owner's own untouchable; the deleted person's seats and sign-in end,
   their name stays on what they did; the finding's call recorded with why.

### W3-SIL-04 Sila's own pages with content
1. Functions: F1-SIL-009, SIL-011, SIL-012, SIL-013, SIL-024.
2. Start: after W3-SIL-01 to 03.
3. Steps: read the audit log for those acts; turn a monitored check red (stop the mail transport); open the overview,
   the suggestions and the desks preview.
4. Expected: every act logged with who, workspace and time; the red check alerts the admin; counts match the runs;
   the desks preview offers no act the admin can't take (W1-013 predicts it does).

### W3-SIL-05 The sandbox's clear
1. Functions: F1-SIL-015.
2. Start: Test-like sandbox on; then sandbox off.
3. Steps: clear every file in the sandbox; open `/admin/reset` with the sandbox off.
4. Expected: in the sandbox every file goes as its importer's delete would take it; outside it the page offers nothing
   (W1-014 predicts it offers "Clear every file").

## Public (runner 8)

### W3-PUB-01 Uploads screened on the production stack
1. Functions: F1-WEB-002.
2. Start: the production stack (`uploads.cjs`'s set-up, ClamAV on).
3. Steps: upload a PDF carrying the EICAR test string; then the same with `CLAMAV=off` as Render runs.
4. Expected: refused and nothing kept with the antivirus; with it off the file is kept (SEC-A007), against the security
   page's "Uploads screened".

---

## Nothing to run yet (the gap is the finding)

F1-CMP-003 (maker and checker at trading companies), CMP-005 and IMP-095 (retention: PST-004), CMP-011 (tracking
through port events: FUN-009), CMP-016 (directories), CMP-017 (reports: FUN-003), BNK-016 (a bank's case list),
BNK-017 (duplicate financing: FUN-013), SIL-014 (help, `helpOn` set by nothing: W1-017), WEB-001 (anchoring: WRD-002),
WEB-005 (recognised in law: LKW-015).

## Size

| Runner | Runs | Functions |
|---|---|---|
| 1 Importer (with the bank's, the supplier's and customs' parts of its files) | 10 | 36 |
| 2 Supplier, forwarder, line | 3 | 6 |
| 3 Broker | 3 | 8 |
| 4 Bank | 1 | 1 |
| 5 Customs | 4 | 8 |
| 6 Agencies (switch) | 1 | 8 |
| 7 Sila's team | 5 | 12 |
| 8 Public | 1 | 1 |
| Total | 28 | 80 run, 11 with nothing to run |
