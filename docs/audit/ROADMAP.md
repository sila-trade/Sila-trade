# Sila: the roadmap from `release0` to a finished product

Rewritten on 6 December 2026 after the owner answered every question (`OWNER-ANSWERS.md`). It rests on the completion
audit (`PROMPT.md`), its register (`REGISTER.csv`: every finding, its group, severity and the lead's verification) and
the matrices (`matrices/`). Finding ids point to `findings/<GROUP>.md`, where each has its evidence, rule, fix and
guarding test.

How every release runs (CLAUDE.md): commits on a work branch, each with the tests it touches; one merge into
`sila-redesign`; CI's release run; Test; the owner's look; `main` and Production only on the owner's command. Every
fix lands with the test its finding names. One standing rule from the answers: **no notice without a purpose.**

## 1. Definition of done for the first product

The first product is done when each of these holds, each checked by the test or run named:

1. **The rules are what Kuwait bans and asks today.** Every ban in force loaded and reviewed (LKW-006); a lift ends
   only what it names (CR9-001); the research loader sound (W1-002 to W1-004, CR9-002, CR9-007). Checked by the
   research-load tests and the M1-circulars matrix rerun with no ban in force missing.
2. **What is filed is what Sila shows, and nothing changes after filing.** The sheet, the filing package and the WCO
   data agree (CR7-003, CR6-003, DEF-001, RUN-008). A correction after approval sends the declaration back to draft
   and tells the broker; after filing, nothing on the file changes (DOC-001). Checked by a declaration test over a
   partial invoice, two currencies and a correction before and after filing.
3. **The broker's approval stops only where it must:** a full ban; an empty box the declaration needs (invoice number,
   transport document number, delivery order number, each line's code, origin, quantity, value, weights); a document
   whose figures are on the sheet out for correction. Everything else warns everyone on the file. The delivery order
   comes after arrival and approval after it (box 5 of the form). A ban published after approval lets the broker file,
   flagged. Checked by the M13 holds matrix rerun.
4. **Numbers are what was typed and read:** Arabic digits, decimals and three-decimal dinars everywhere (CR10-001 and
   the digits, cents and reader classes). Checked by the F2 defect-classes matrix rerun with every site cleared.
5. **Every screen tells the truth:** each party's lead names an act it can take now, with its own button (W1-001,
   ACT-004); no refused act shows as done (CR3-003 class); every act is a button, one filled for the main act, links
   only to open or view; anything that ends, removes or cancels asks to confirm (SCR-013); the help is written for each
   party at each step. Checked by the lead probe over every walk state and the screen runs.
6. **Arabic prints:** every PDF embeds Inter and IBM Plex Sans Arabic (SCR-003, SCR-002). Checked by reading the PDFs'
   text back.
7. **Security for real companies' data:** staff API keys kept off the admin routes (SEC-A002, A003, PST-012); a
   separate app database login that can only add to the audit (SEC-A005); a files key (A006); virus scanning (A007);
   mail from an authenticated domain (A008, A020); the rest of SEC's mediums. MFA stays optional, and the privacy
   notice says so. Checked by the M10 routes matrix rerun and a penetration test by an outside firm.
8. **Importers pay:** KD 10 per shipment file, the first 3 free, no refund; a top-up balance on the company's profile
   or a one-off KNET or card payment when the shipment is set up; through Tap. Checked by a payment test in Tap's
   sandbox.
9. **Every function the first product lists runs end to end as its party in a live suite** (FUN-016). Checked by the
   release run, with the ZAP scan able to fail it (SEC-A015).

**Launch gates, outside the code:** the company incorporated, with a Kuwaiti bank account and Tap's merchant account;
the terms, the privacy notice and the eBL Rulebook naming it, checked by counsel (licences, liability insurance,
governing law, the data processing agreement, retention periods); hosting moved to Kuwait with a restore drill
performed there (SEC-A011, SEC-A009); the site, the decks and the film set to what the product does at launch.

## 2. Releases, in order

Sizes: S (a day), M (two to four days), L (a week or more), each with one release run.

### R0. `release0`, made safe to ship (M)

1. The research loader and lifts: CR9-001 (a lift ends only the codes and countries it names, the rest of the ban
   stays), W1-002 (lifts matched to bans in the same load, in date order), CR9-002 (an unknown country marked missing),
   W1-003 (PAAF's own references), W1-004 (live birds, 0106 too), CR9-007.
2. AGT-001: no KUCAS inspection report shown missing for Group III goods (new tyres, cars, motorcycles); AGT-002.
3. The demo data made true (WRD-007, WRD-008, WRD-009, W1-010).
4. Proof: the research-load and requirement tests, `scripts/check.sh`, CI's release run (never yet run on
   `release0`), Test.

### R1. Every ban in force (M)

1. LKW-006 and PST-010: the 30 poultry and meat bans in force (customs' list and the November PAFN chains) curated and
   loaded for the reviewer; MOCI 2161 to 2167/2025 (W1-007).
2. LKW-016 (bars by substance), AGT-005 (LPG cylinders), LKW-007 (no import licence asked where the Import Law
   excludes the goods), CR9-003 (origin rules per supplier), CR9-004, CR9-005, CR9-006, LKW-005, OD-60 (sports
   exhausts narrowed), OD-61 (PAFN's risk classes, Jordan's electronic certificates of origin).

### R2. The declaration (L)

1. DOC-001 as the owner set it (back to draft after approval; frozen after filing), DOC-002 and CR8-002 (customs'
   reviewed mark cleared), CR5-001, CR8-001, DEF-004, CR12-009.
2. The holds as set (definition of done, 3): OD-04, OD-05, HLD-001 (file with a ban flagged), OD-08 (no filing number
   demanded to record the release; customs' reference optional).
3. CR7-003, CR6-003, DEF-001, RUN-008, LKW-017 (a producer per line), CR10-002, OD-77, OD-79, OD-80.
4. SCR-002, SCR-003 (PDFs, bilingual, Arabic first on customs' copies).
5. CR2-003, CR12-001 (cancelling a file whose paper another repeats).

### R3. Numbers (M)

CR10-001; one shared parser for numbers and codes, Arabic digits and plain forms, used by every field and look-up
(CR3-010, CR7-004, DEF-005, CR5-007, CR10-005, RUN-009, SCR-016); money in the currency's smallest unit (CR1-004,
CR5-002, CR7-005, DEF-002); the reader's numbers and dates (PST-002, CR11-001 to CR11-007, CR4-005 to CR4-007,
CR11-016). The reader stays OCR and fixed rules; the AI provider is off for good.

### R4. The checks, the banks and the flow (L)

1. Checks: CR12-002 to CR12-008, DOC-003, DOC-004 and OD-49 (the insurance clauses), DOC-005, DOC-006.
2. Calendars: Kuwait's official public holidays as closed days (OD-47) and the weekend class (CR1-001, INT-002,
   DEF-006, DEF-008, PST-001, CR6-001, CR6-002, DEF-003).
3. Credits: the bank's credit is the one used when the bank submits it, otherwise the other party's (ACT-001); credits
   paid later (deferred payment, acceptance), thought through end to end (INT-003); the seller's one-time consent to
   presentation (OD-13); the credit application listing every document the file needs (OD-52); CR5-004, CR5-005,
   CR8-005, CR12-010, RUN-005, SCN-002, INT-008, INT-010, OD-50, OD-53.
4. Flow: any party asked for a document at any time (OD-09); closing refused once the transport document is issued,
   the file ending when the goods are cleared or the seller takes them elsewhere (OD-17, worked through in full);
   sea rules by air or road accepted the same way everywhere (INT-001); under EXW the transport document asked of
   whoever books the carriage (OD-48); a company may close with declarations pending (OD-18); Sila's removal leaves
   arrived files open (OD-16); the financing decline record and its notices removed (OD-11); OD-15, OD-20, OD-55,
   OD-56, OD-57, OD-74 to OD-76, OD-78, OD-82, OD-83, OD-88.

### R5. Screens (L)

1. SCR-013 first, then every act that ends, removes or cancels asks to confirm; W1-001 and SCR-015, ACT-004, ACT-003.
2. The button rule (OD-63): every act a button, one filled for the main act; links only to open, view or make light
   edits. The six clickable words become buttons or links (SCR-001).
3. Refused acts shown as refused and typed work kept (CR3-003, CR7-006, CR10-004, DEF-007); failures said (CR3-004,
   CR3-005, CR3-020, CR10-006).
4. The helper: the explainer boxes replaced by help written for each party at each step of the workflow (OD-69,
   OD-24).
5. Admin by permission (CR3-006 to CR3-008, CR10-008); the Suggestions pill never over content (OD-70); contrast and
   focus to WCAG AA (OD-68, PST-003, SCR-010); keyboard (CR3-011); phone and Arabic (SCR-004 to SCR-007, SCR-012);
   Inter with tabular figures (OD-64); date fields (OD-66); the 401 (OD-90); CR3-002.

### R6. Security and launch configuration (M, beside R2 to R5)

Settings and small code changes, on Test first; on Production only on the owner's command each time.

SEC-A002, SEC-A003, PST-012, SEC-A005, SEC-A006, SEC-A007, SEC-A008, SEC-A020, SEC-A004, SEC-A010, SEC-A012 to
SEC-A019, SEC-A022 to SEC-A026; CR4-009, CR2-001, CR4-011, CR4-001 and CR4-003 with OD-87 (screening Arab names),
CR4-002, SCR-017; retention to the periods counsel confirms (OD-73, PST-004 to PST-006, SEC-A013); the law watcher and
screening as they run (OD-29, OD-30).

### R7. Payments (M, once the company is incorporated)

The payment adapter and Tap (KNET, cards, Apple Pay): the company balance with top-ups, the one-off payment at
shipment set-up, KD 10 per file charged once at set-up, the first 3 files free, no refund, receipts and the
importer's statement. Tap's sandbox first; live with the merchant account.

### R8. The agencies (L, started now beside R1 to R5)

The owner: start the agencies' architecture now. The desks and their acts exist behind switches that the web client
never sets. The release: a server setting per desk replacing the code switches; RUN-010, CR7-008 and the agency
findings fixed; PAFN's desk run end to end with its acts on (E4 by the agency); then the next desk in the owner's
order of 29 November. On for a real agency only with its written agreement to a pilot.

## 3. The critical path to Production with real companies

1. R0, then R1 and R2 (the rules and the declaration, which customs and brokers rely on), with R6 beside them.
2. R3, R4, R5; R8 beside them.
3. The company incorporated; R7; the terms, the privacy notice and the Rulebook with counsel.
4. Hosting moved to Kuwait; a restore drill there; a penetration test by an outside firm and its findings fixed.
5. The site, the decks and the film set to the product as it launches.
6. Production, on the owner's command.

Beside it, not on it: the research brief for Fawaz (`RESEARCH-BRIEF.md`), the broker questions
(`BROKER-QUESTIONS.md`).

## 4. Cut or later, by the owner's answers

1. **Cut:** exports, re-exports and transit (FUN-001); creating invoices or other documents in Sila (FUN-002); Sila
   filing declarations itself, for now (OD-41); an AI reader (OD-27); self-declaring by the owner of the goods (Kuwait
   requires a licensed broker, ACT-005); clickable words (OD-63).
2. **Later:** the steps after filing, until the baseline is consolidated (OD-23); deposits and balances (D170 stands);
   assigning files to clerks and billing clients (OD-33); eBL exchange with other platforms and public chain anchoring
   (OD-25, OD-26); the port community system's acts (ACT-007, FUN-009); carriage exceptions and split payments
   (SCN-004, SCN-005); exemptions and regimes not yet carried (LKW-010, LKW-012); advance rulings and GCC-EFTA origin
   (LKW-002, LKW-018).

## 5. The consolidation tail

Placed in the releases that touch the same files: the notices outside the act and event tables and the event
table's fallbacks (R5, with ACT-003); the sentences composed by hand and the values made in code (R5, with CR3-002);
the messages moved as written (R5); the agencies' notices (R8).

## 6. What the audit did not reach

`COVERAGE-OF-THIS-AUDIT.md` in full. In short: 55% of the code read line by line (server 96%, screens 70%, rules core
34%), so each release reads the core files it touches line by line as it goes; the states the demo can't reach
(bank-held documents off Sila, goods consigned to a bank, agencies acting: R8 runs the last); the sources only
reachable from Kuwait; the ICC texts (graded Practice); 12,280 matrix rows "works, unproven", which the release run's
live suites close as FUN-016 is done.
