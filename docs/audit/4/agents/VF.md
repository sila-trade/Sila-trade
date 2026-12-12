# VF: the verifier's findings (audit 4, commit 4ec21b59)

## What I covered, and what I didn't

Covered:
- All 36 cards (RL-01 to RL-06, FD-01 to FD-11, PS-01 to PS-19). Each was reproduced from its own text, or, where the
  card is about code or the release system, its rule was read at its file and line.
- My own reproductions are in `docs/audit/4/repro/VF/`, with run copies in `server/test/zz-audit4/VF/`:
  - `VF-RL.test.ts` covers RL-01 to RL-06.
  - `VF-FD.test.ts` covers FD-01, 02, 03, 04, 06 and 10.
  - `VF-PS06.test.ts` covers PS-06.
  - `VF-stand.cjs` covers FD-05, FD-08 with PS-07, FD-11, PS-02, PS-03, PS-08, PS-10 and PS-11, on PS's stand at 8107.
  - `VF-PS16.cjs` covers PS-16 on the same stand.
  - `VF-deploy-gate.mjs` replays deploy.mjs's own lines, extracted at run time, over the real check runs of 4ec21b59.
- I also ran PS's two check scripts on temporary copies: `check-wording-jsx.sh` for PS-12 and `check-core-boundary.sh`
  for PS-13.
- Every statement of law, date and figure was re-checked at the source given. Official or not is noted per card.
  - The UN resolutions were read at documents.un.org: 1718 and 1874 there; 1747 in the UN's Russian text, from a Bank
    of Russia copy.
  - The Montreal Convention was read at EUR-Lex.
  - GCC laws were read in Sila's corpus (`web/public/law/*.json`, which says which copies are official).
  - OWASP ASVS was read in version 5.0.0, OWASP's own text. The PS cards cite 4.0.3's numbering, and I renumber those.
  - The figures in PS-04 and PS-05 come from the Actions API (`gh api`, REST, read only), runs 430 to 449.
- All 115 re-check rows, in `recheck-VF.csv`.
  - Every "does not hold" row was verified at its rule, by my own reproduction or by running the auditor's script.
  - For the "holds" rows, I read the rule named. I ran 58 of the test files they name, all on `sila_test_vf`, and all
    passed: 203 + 168 + 104 + 17 + 46 tests.

Not covered, and why:
- No live suite (`web/tests/e2e-live/*`), no walk, no lane and `api.test.ts` were run. The brief forbids them, and
  `api.test.ts` wipes Keycloak's users. Rows whose proof is a live suite (FUN-016, LL-01, OO-17) were held on reading
  `functions.json` and `lib.cjs provedFunctions`.
- Hosted Test and Production were not opened. B-05 was held on RELEASES.md and the run record.
- I did not repeat the auditors' own stand walks for SCR-011, SCR-018, CR3-016, MM-01, B-24 and OO-16, or PS's crawl of
  19 people. I read the code for each and accepted the walk.
- UCP 600 and URC 522 (ICC publications) are not public. Their citations in FD-01, FD-04 and FD-09 stay "not reached".
  FD-03's citation is dropped (see its corrections).
- PS-19's "Keycloak imports the realm only on first start" was read in the Dockerfile and from Keycloak's
  `--import-realm` behaviour. No sign-in service was restarted to show it.
- PS-17 and PS-09 are confirmed in code only. A bounce cannot be produced here, and the stand's analytics has no
  partly-recorded month.

## Verdicts

| id | verdict | what changed |
|---|---|---|
| RL-01 | corrected | What's wrong: a pistol case drops MOI weapons only; What it threatens: "may" |
| RL-02 | confirmed | none |
| RL-03 | corrected | What it threatens: reached once RL-02 is fixed; "may" |
| RL-04 | corrected | The fix: read the national digits or the Arabic, not the English names (two GCC English names are wrong) |
| RL-05 | corrected | Severity Medium to High; What it threatens "may"; The guard over-catches and misses; Basis: official copies |
| RL-06 | confirmed | none |
| FD-01 | corrected | What it threatens "may"; Basis: Maritime Law Art. 185(1) and Montreal Art. 13(1) read |
| FD-02 | corrected | The fix: routing to needAmend locks the importer out; The guard restated |
| FD-03 | corrected | Basis: roadmap F9, the URC citation dropped |
| FD-04 | corrected | Reopens NN-04; Confidence "Likely" to Checked |
| FD-05 | confirmed | none |
| FD-06 | corrected | Reopens OO-14; Severity Low to Medium |
| FD-07 | corrected | Reopens NN-02 |
| FD-08 | corrected | merged into PS-07 |
| FD-09 | corrected | What it threatens limited to goods not in containers, not on a multimodal document; Confidence Checked |
| FD-10 | corrected | the admin's later save is refused, not dropped; the notice part removed; Reopens OO-11 |
| FD-11 | corrected | Where, The fix and For the developer: the Arabic sentences only, right lines |
| PS-01 | corrected | Severity High to Medium; What's wrong "a second later"; How checked command |
| PS-02 | confirmed | none |
| PS-03 | corrected | The fix: no "files" permission exists; Basis: ASVS 5.0.0 numbering |
| PS-04 | confirmed | none |
| PS-05 | corrected | Title and What's wrong: coverage time and cancellations; The fix: no needs on walks |
| PS-06 | corrected | Basis: ASVS 5.0.0 V5.2 |
| PS-07 | confirmed | keeps FD-08 |
| PS-08 | corrected | Title and What's wrong: the overview asks /api/ops only |
| PS-09 | confirmed | none |
| PS-10 | confirmed | none |
| PS-11 | confirmed | none |
| PS-12 | confirmed | none |
| PS-13 | confirmed | none |
| PS-14 | corrected | What's wrong and How checked: 205 files, 193 without a floor |
| PS-15 | confirmed | none |
| PS-16 | confirmed | none |
| PS-17 | confirmed | none |
| PS-18 | corrected | Basis: ASVS 5.0.0 V16.2.5; Confidence: the SMTP library's wording read |
| PS-19 | confirmed | none |

Counts: 15 confirmed, 21 corrected (one of them a merge), 0 refuted.

## Corrections

#### RL-01 corrections
What's wrong: Without the question asked, acetone (2914.11), sulphuric acid (2807.00.10) and ephedrine (2939.41) get "Approval from the Ministry of Interior (MOI), Forensic Laboratories Department". With it asked, the checklist keeps one item only: the MOH permit. The same holds for a medicine with a pistol (MOI weapons dropped), with a drone (DGCA and MOI security dropped) and with fireworks (MOI dropped). Six cases of six fail
What it threatens: The importer may ship precursors, weapons or drones holding only MOH's permit; at the port customs may hold the goods for the missing MOI or DGCA approval (GCC CCL Art. 24). It is the exact case the question exists for: the more regulated the goods, the more the file leaves out

#### RL-03 corrections
What it threatens: Once RL-02 is fixed (today the Arab certificate cannot reach its own item, so this state is reached only with the keys set apart), the broker may copy into MicroClear a duty that overstates what customs charges; the importer may pay or dispute a figure Sila made up, and the sheet contradicts the file's own summary

#### RL-04 corrections
The fix: Read the split from the national subheading's digits (the 7th and 8th: 11 or 31 for the clearance year or the next, 12 or 32 for earlier) or from the line's Arabic own name, never from English names: the GCC English whole names of 870324110001 and 870324119999 say "preceeds the model of the clearing year", the opposite of the line, its Arabic and its digits; fix "preceeds" in the data (8 English whole names carry it)

#### RL-05 corrections
Severity: High
What it threatens: A Kuwaiti importer may procure military aircraft, helicopters, warships or their parts from Iran (or military aircraft from North Korea) through Sila with no warning, against a Security Council measure binding on Kuwait (UN Charter Art. 25)
The guard: Over the whole tariff: every line whose own name, English or Arabic, says military, combat, warship, war boat, submarine (the vessel), for arms or for military purposes is on ARMS, or is named in the guard's list of exclusions with its reason (helmets, tents, uniforms and braids where the list so chooses; 890690900002, ships for laying submarine cables, which the word "submarine" catches); the air combat simulators 880521000001 and 880521000002 (military training equipment), which none of the card's words catch, are on ARMS or named as an exclusion. A data guard over every line, not one file
Basis: UNSC Res. 1747 (2007) para. 5 (all States shall prohibit the procurement of arms and related materiel from Iran, whether or not originating there), read in the UN's Russian text (a Bank of Russia copy of the official text); reapplied from 27 September 2025 under Res. 2231 (2015) paras. 11-12, as Sila's own rule says; Russia and China dispute the reapplication. UNSC Res. 1718 (2006) para. 8(a)(i) and (b) (combat aircraft, attack helicopters, warships, related materiel including spare parts; procurement prohibited), read at documents.un.org (official, French text), and Res. 1874 (2009) para. 9 (all arms and related materiel), read at documents.un.org (official, Russian text); in force on 12 Dec 2026

#### FD-01 corrections
What it threatens: Under D/P the goods may be released against a delivery order before the importer pays: the seller may lose the security the collection gives it, and the collecting bank its control of the documents. Money: High.
Basis: The owner's decision of 11 December (docs/build/PRODUCT-ROADMAP.md F3, every credit or collection on a paper bill, built; F7 the multimodal bill). Kuwait Maritime Commercial Law (Decree-Law 28 of 1980) Art. 185(1): the carrier delivers the goods to the lawful holder of the bill of lading or of the delivery order (Sila's corpus, an unofficial naserlawyer copy). For the air leg there is no statutory bill of title: Montreal Convention 1999 Art. 13(1), read at EUR-Lex (the EU's official text), entitles the consignee to delivery on arrival; the hold rests on Sila's own rule that the multimodal bill is a bill of title in originals. URC 522 Art. 7 (ICC Publication 522, 1995 revision, in force): text not reached, uncertain.

#### FD-02 corrections
The fix: In policy.ts, closesUncleared = (s, a) => isDeclared(s) && !isReleased(s) && !isCancelled(s) && !!a.person && (a.org === s.importer or (filedInCustoms(s) && !!s.broker && a.org === s.broker)); cancelShipment keeps its isDeclared branch. The card's first fix (branching on filedInCustoms, so an approved, unfiled file falls to needAmend) would refuse the importer too: needAmend refuses an approved declaration (actions.ts:3026, code "declared"), and no one could close the file. How it reads already follows filedInCustoms (catalog.ts).
The guard: Over every declaration state (draft, approved, filed, audited, released) and every party: the importer may close at every state before release, the broker only once filedInCustoms; the file reads Cancelled before filing and "Closed, not cleared by customs" from filing. Extend close-uncleared.test.ts to loop the states.

#### FD-03 corrections
Basis: The owner, 11 December: a bank's own reference on every bank act (docs/build/PRODUCT-ROADMAP.md F9, "Bank reference required on every bank act", built; the comment on actions.ts bankRef). The URC 522 citation is dropped: its text was not reached. answerCollection's own comment ("with its own reference if it gives one", actions.ts:5279) is older than F9 and is changed with the fix.

#### FD-04 corrections
Reopens: NN-04 (its claim fails for a credit the bank issued: VF)
Confidence: Checked (code and test: a credit the bank issued that calls INV, SWB, COO and INSCERT makes lines.0.packages, netKg, grossKg and marks required, with the credit as the reason).

#### FD-06 corrections
Reopens: OO-14 (a delivery order coming on the free time's last day is never warned: VF)
Severity: Medium

#### FD-07 corrections
Reopens: NN-02 (each required box names its reason: not for the goods-line boxes)

#### FD-08 corrections
Reopens: CR3-014, merged into PS-07 (one cause, file-view.tsx:961; PS-07 keeps it)

#### FD-09 corrections
What it threatens: A bill showing transhipment of goods not in containers, on a transport document other than a multimodal one, under a credit that prohibits transhipment, may pass Sila's check unless the sender types the port; containers and multimodal documents already pass by rule (bank.ts:460-470, as UCP 600 allows).
Confidence: Checked (code).

#### FD-10 corrections
Reopens: OO-11 (the admin can no longer assign a client whose team holds a person who left: VF)
Title: A person removed from the brokerage stays on the clients assigned to them ("Handled by" still names them), and every later save of that client's team by the admin is refused
What's wrong: m.team is written only by actions.ts:6581 assignClient; removing a person does not take them off any m.team, and app/broker/clients/page.tsx:114 lists them. The picker starts from m.team but draws no box for a person who left, so the admin cannot untick them, and every later save is refused not_colleague, with another person ticked or as it stands (VF-FD.test.ts: MDT-GULF-MIRQAB after p-mona left). The assignment's only effect is the desk's order (app/broker/page.tsx:172).
What it threatens: A client shown as handled by someone who has gone, and a team the admin can no longer change.
How it should be: Removing a person takes them off every client's team (back to the whole team when none is left); the admin's save takes whoever is ticked among the current team.
The fix: In the person-removal command, filter m.team of the company's appointments and delete it when empty; the picker (app/broker/clients/page.tsx) starts from m.team filtered to the current team.

#### FD-11 corrections
Where: Any party: Record (PDF), the footer's Arabic sentence. The customs monthly brief has the same (brief.ts:85-86). The Opened row, the bank set's and the filing sheet's dates are values beside two-language labels, not inside an Arabic sentence.
The fix: day(iso, lang = "en") with an Arabic format, and the Arabic sentences that carry a day (record.ts footer, brief.ts footer) pass "ar".
For the developer: kit.ts:69; record.ts:69-70; brief.ts:85-86.

#### PS-01 corrections
Severity: Medium
What's wrong: replaced(r) is true for any cancelled check run when some other check run of the same job (by jobOf, which maps "walks (1 of 6)" and "walks (3 of 6)" to the one job "walks") started later and was not cancelled. The parts of one matrix start seconds apart, so a cancelled part is "replaced" by a sibling that never ran its share. Replayed on 4ec21b59's real check runs: walks (1 of 6) cancelled: DEPLOYED (walks 3 started 1 s later); live (features) cancelled: DEPLOYED (live (ebl) started a second later); server (2 of 2) cancelled: DEPLOYED; walks (3 of 6) cancelled (no later sibling): refused; live (ebl) failed: refused.
How checked: node docs/audit/4/repro/PS/deploy-replaced.mjs docs/audit/4/repro/PS/check-runs-4ec21b59.json: deploy.mjs's decision lines verbatim over the real check runs of 4ec21b59 (suites 132077868435 push and 132078033288 release), each case changed one field at a time. VF: docs/audit/4/repro/VF/VF-deploy-gate.mjs, the lines extracted from deploy.mjs at run time, agrees.

#### PS-03 corrections
The fix: In the record route: if (v.ws === "admin") throw new HttpError(404, "not_found"); or, if Sila's staff are to keep it, require staffCan(…, "preview") (the desk preview's permission; PERMS holds no "files") and appendAudit the download, as previewOf audits each viewing.
Basis: PROMPT-AUDIT-4 section 6, PS item 3: "the file's PDF record only for its parties". OWASP ASVS 5.0.0 (in force; OWASP's own text) V8.2.2 (data-specific access only for consumers with explicit permission) and V16.3.2 (authorization decisions logged, access to sensitive data included); the card's V8.2 and V4.1 are version 4.0.3's numbering.

#### PS-05 corrections
Title: One concurrency group for push and release runs: every push run 430 to 448 was cancelled by a later run (its release run, or the next push), and the release run takes 30 to 35 minutes and 339 to 377 job-minutes, not the 25 and 250 claimed
What's wrong: The owner's flow pushes the batch to sila-redesign and then starts the release run by hand on the same ref; with one group, a later run cancels the one in progress: push runs 430 to 448 were all cancelled, by their release run or (436) by the next push, and release run 438 was itself cancelled by push 439. In 433 the push run would have caught reader-credit-table (core) and in 442 commands.test.ts (db), both failures that cost a whole release run. Times across release runs 433 to 449: wall 29.6 to 35.0 min (claimed about 25); billed 339 to 377 job-minutes (claimed a failed run about 250); the walks comment says about 20 min a job, the parts took 15.9 to 35.0; server (1 of 2) 20.6 to 27.8 min against (2 of 2) 4.4 to 6.8 (the db parts are dealt alternately by name, and part 1 holds walk-commands.test.ts, which re-runs the core lane); coverage re-runs the core lane again (the job 12.9 to 23.4 min, its core step 12.4 to 22.7).
The fix: ci.yml: the concurrency group includes the event (ci-${{ github.ref }}-${{ github.event_name }}), so a release run no longer cancels the push run; in the release run, the server and web jobs end with a step under if: failure() that cancels their own run (gh run cancel ${{ github.run_id }}, the job given permissions actions: write), so a cheap failure stops the rest without making walks wait (needs: [server, web] on walks would add the server job's 20 to 28 minutes to the wall time); test.mjs deals SILA_DB_PART by weights.json as the core lane does; coverage reuses walk-commands' core run; RELEASES.md and CLAUDE.md state 30 to 35 min and about 350 job-minutes.

#### PS-06 corrections
Basis: OWASP ASVS 5.0.0 (in force; OWASP's own text) V5.2, File Upload and Content (5.2.2: an uploaded file's content matches what it claims to be); the card's V12.2 is version 4.0.3's numbering.

#### PS-08 corrections
Title: admin/analytics catches its read with .catch(() => {}), and the overview asks /api/ops of every staff seat
What's wrong: The server says why (403 no_permission with its words) but the Analytics page drops it: the rules editor sees the header "Analytics, across every file on Sila" and nothing else. The overview (app/admin/page.tsx:31) asks /api/ops of every staff seat and drops its refusal too; for the rules editor it answers 403 with a console error. /api/admin/analytics is asked by the Analytics page only.

#### PS-14 corrections
What's wrong: Only actions, plan, policy, bank, procedure, agency, view, engine, parties, credit, originals and review are floored; the other 193 of the 205 files can lose every test unseen.
How checked: Code; file count of web/src/lib/sila (205 .ts files, none of them tests).

#### PS-18 corrections
Basis: The privacy policy's retention (web/src/lib/legal.ts: the e-mails Sila sends are kept twelve months); OWASP ASVS 5.0.0 (in force; OWASP's own text) V16.2.5 (sensitive data in logs follows its protection level); the card's V7.1 is version 4.0.3's numbering.
Confidence: Medium: for SMTP the mail library appends the receiving server's reply to the error message (nodemailer 10.2.1, smtp-connection _formatError, "Can't send mail - all recipients were rejected: " and the reply), and a refused recipient's reply commonly quotes the address; Brevo's and Gmail's wording not reproduced.

## How I reproduced each card

The RL cards are in `repro/VF/VF-RL.test.ts`, with output in `VF-RL.out.txt`: 8 tests fail, each showing its defect,
and 1 passes as a control.
- **RL-01**: G-NARC asked on acetone, sulphuric acid, ephedrine, a medicine with a pistol, a drone and fireworks.
  - 6 of 6 cases lose G-AGENCY.
  - The pistol case loses MOI weapons only; the forensic approval never applied to it.
  - engine.ts:345, :586 and requirements.ts:322 are as cited.
  - GCC CCL Art. 24 and MOH 340/2025 Arts. 3 and 7 read in the corpus.
  - The precursor lines carry agencies [29, 30, 81].
  - The guard as worded passes on G-COO-VET and G-COO-FOOD (COO, no issuer), as it should.
- **RL-02**: GCC tiles and Arab goods on one file.
  - Both items are keyed COO, and the Arab certificate (CAI-ARAB-1) lands on the GCC item as "checked".
  - The Arab item stays to_submit.
  - The claims read arab: pass, gcc: pending, and the sheet's total is 0.
- **RL-03**: with the keys set apart by hand, GCC met and Arab failed.
  - The GCC line is charged at 5%, KWD 153.500, and the sheet totals 307.000.
  - The summary says "About KWD 154.000".
  - This is a separate rule from RL-02 (one whole-file flag) and stays a separate card.
- **RL-04**: 16 of the 24 model-year lines give no check for a car of the wrong year.
  - All 24 are at 5%.
  - Two GCC English whole names are inverted ("preceeds"), which corrects the fix.
- **RL-05**: the card's 18 lines.
  - From IR, 18 of 18 open; from KP, 15 of 18 open. A pistol from IR is refused (control).
  - The guard's words, run over the whole tariff, catch 890690900002 (cable-laying ships). They miss 880521000001 and
    880521000002 (air combat simulators).
  - The third audit rated the same failing claims (its RL-02 and RL-03) High, so the severity goes to High.
- **RL-06**: the G-NARC item reads "Import licence from the Ministry of Health (MOH), Drug and Medical Products
  Registration and Control Administration". The rule's own label is the narcotics permit.

The FD cards are in `repro/VF/VF-FD.test.ts`, with output in `VF-FD.out.txt`, and on the stand (`VF-stand.cjs`).
- **FD-01**:
  - SF-26-0417 by sea holds bill_at_bank.
  - Air multimodal SF-26-0413 (cad/dp), SF-26-0985 (cad/da) and SF-26-0817 (lc) have billOfTitle true and no
    bill_at_bank.
- **FD-02**: SF-26-0361, approved and not filed.
  - The broker's cancel goes through, and the file reads "Cancelled".
  - needAmend refuses approved declarations (actions.ts:3026), which shows the card's fix is wrong.
- **FD-03**:
  - The collection, accepted and declined with ref "  ", is recorded with ref "".
  - The bank declines financing with no ref, and it passes.
  - Roadmap F9 says a reference is required on every bank act.
- **FD-04**: an issued credit calling INV, SWB, COO and INSCERT. formRequires then requires packages, netKg, grossKg and
  marks, with the credit's reason.
- **FD-05**: on the stand, SF-26-0412 has 9 checks in the importer's state and 0 in its record PDF; SF-26-0377 has 13
  and 0. The roadmap's line 130 says "(documents, history, checks)" built.
- **FD-06**: warned at 3 and 1 days left; not at 4, 2 or 0. actions.ts:7340 is as cited.
- **FD-07**: by code. entry-rules.ts:169 and :226 require with no reason, and form-needs.test.ts reads doc-fields rows
  only.
- **FD-08**: on the stand, the record route answers 500 and nothing new appears on the page. It is the same line as
  PS-07, so it is merged.
- **FD-09**: by code. doc-fields.ts:209 has read: undefined. bank.ts:460-470 lets containers and multimodal documents
  through.
- **FD-10**: MDT-GULF-MIRQAB, p-mona assigned, then removed.
  - She stays in m.team.
  - The admin's save is refused not_colleague, both with another person ticked and as it stands.
  - No notice names her.
- **FD-11**:
  - In the record PDF (`out/SF-26-0412-importer.pdf`), the Arabic footer reads "في Dec 2026 12".
  - record.ts:69-70 and brief.ts:85-86 put day() inside the Arabic sentence.
  - bank-set.ts and filing.ts use it in value columns.

The PS cards:
- **PS-01**: `VF-deploy-gate.mjs` extracts deploy.mjs's lines 52-60 at run time and runs them on the check runs I
  fetched (`check-runs-4ec21b59.json`, identical to PS's copy).
  - Cancelling walks 1/6, walks 6/6, server 2/2 or live (turns) deploys.
  - Cancelling walks 3/6 or coverage, or a timed_out part, is refused.
  - Output in `VF-deploy-gate.out.txt`.
- **PS-02**: on stand PS I inserted a failed outbox row for ML-01, then deleted it. REQ-0412's mailNotSent stays
  undefined. Every stand mail row holds tokenSealed, not token.
- **PS-03**: on the stand, mariam (reviewer) and omar (rules editor) both get 200 application/pdf for SF-26-0412 and
  SF-26-0415. The audit holds 10 rows before and 10 after. PERMS has no "files".
- **PS-04**: from the job logs of runs 433 (48455222105) and 442 (48651827023).
  - The failures are as the card lists.
  - The preflight runs first shares only (preflight.sh:23-27), and the shares are dealt round-robin (journeys.test.ts
    3740, 3748).
- **PS-05**: from `gh api` over release runs 433 to 449.
  - All the card's figures match, except coverage (12.9 to 23.4) and which run cancelled 436 and 438.
  - ci.yml:9, :11, :28-30 and :145, and CLAUDE.md:46 and :49, are as cited.
- **PS-06**: `VF-PS06.test.ts`.
  - A /URI open action with a nested /S /GoTo is admitted, inline and by reference.
  - Controls: /GoTo is admitted; a plain /URI is refused; /Launch with a nested /S /GoTo is refused by its name.
  - PS's own test also fails 3 of 4 here.
- **PS-07**: file-view.tsx:961 `download(...).catch(() => undefined)`. On the stand a 500 says nothing.
- **PS-08**: on the stand as omar.
  - /admin/analytics shows only its header (403 /api/admin/analytics).
  - /admin/ shows one failed call (403 /api/ops). app/admin/page.tsx asks only /api/ops.
- **PS-09**: by code. ops.ts sums duty.amount beside count(*), and the page shows the sum as the month's duty.
- **PS-10**: on the stand. /request/, /request/bank-set/ and /request/bl/ with no token still read "Loading…" after
  12 s; /verify-email/ says the link isn't complete.
- **PS-11**: on the stand, a touch phone (pointer: coarse) at 390 px. 17 buttons are under 44 px (Open menu 40, Help 34,
  Notifications 34, Request a document 38, Record (PDF) 38).
- **PS-12**: `check-wording-jsx.sh` on a temporary copy.
  - Arabic and English JSX text pass, and a lone "، " and "؛ " pass.
  - An Arabic literal is caught (control).
  - ARABIC is U+0621 to U+064A.
- **PS-13**: `check-core-boundary.sh` on a temporary copy.
  - `'react'`, `'./store'` and `import "./store"` pass; the double-quoted forms are caught.
  - import() and require() are already read in either quote. The fix's other forms remain right.
- **PS-14**: coverage-floor.mjs:16 lists 12 files. `web/src/lib/sila` holds 205 .ts files (no tests among them), not
  204.
- **PS-15**: crawl.cjs lists 8 people: reviewer, head, officer, desk, broker, clerk, importer and colleague. There is no
  agency, bank, carrier, agent, forwarder or rules editor.
- **PS-16**: `VF-PS16.cjs` on the stand, mariam at 390 px. With the names lengthened, the page scrolls 249 px in English
  (the "Sanctions lists" tab pushed off) and 178 px in Arabic. Before lengthening: 0.
- **PS-17**: by code. No bounce, DSN or webhook intake anywhere in server/src. The outbox marks a mail "sent" on the
  provider's acceptance.
- **PS-18**: outbox.ts:236 logs `err: e.message`, and LOG_REDACT is key paths only (app.ts:67). For SMTP, nodemailer
  appends the server's reply to the message.
- **PS-19**: deploy.mjs:81-91 redeploys the sign-in on any change under infra/keycloak. The Dockerfile imports with
  `--import-realm`, which leaves an existing realm as it is. 11d416bb changed realm-sila.json.

## Duplicates and merges

- **FD-08 and PS-07** have one cause (file-view.tsx:961). FD-08 is merged into PS-07, which keeps it.
- **FD-11**: no PS card is about the PDF's English dates, so there is no merge.
- **PS-03 and FD's record-access proof**:
  - FD's walk counted Sila as a party and its good note says "only for the file's parties".
  - FD's OO-13 row holds for its own claim (the record exists and reaches the parties; others get 404).
  - Sila's staff reading any company's record with no permission and no audit line is PS-03's defect, and PS-03 keeps
    it.
- **RL-02 and RL-03** reopen the same claim (OO-03) but are different rules: the item key, and the whole-file flag.
  Both stay.
- **RL-01 and RL-06** stay apart. One is the one-slot rule; the other is the item's name.
- **PS-04 and PS-05** both reopen LL-02 but are different rules: the preflight's shares, and the concurrency group and
  claims. Both stay.
- **PS-02 and PS-17** stay apart: the token lookup, and bounces never taken in.

## Decisions

1. No card is refuted: each one reproduced. Where a card's own detail was wrong (FD-02's fix, FD-10's "drops
   silently", PS-08's second call, PS-05's coverage figure), I corrected the field and kept the card.
2. RL-05: severity raised from Medium to High.
   - The third audit rated the same failing claims High.
   - The prompt's table puts "goods held, fines" at High.
   - I did not take it to Critical ("break the law"), because importing military aircraft or warships also needs
     licences outside Sila.
3. PS-01: severity lowered from High to Medium.
   - The gate's failure harms no company directly. It lets an unproved part reach Test, and Production still needs the
     owner's word after seeing Test.
   - In the table, that is "an error in part of the cases", not money or goods.
4. FD-06: severity raised from Low to Medium. A delivery order coming on the free time's last day is never warned, and
   one coming with 2 days left misses the first warning. That is the table's "an error in part of the cases", where the
   cost is demurrage.
5. FD-10 stays Low. The team only orders a desk, so being unable to change it is small, even though the save is refused
   rather than dropped. I dropped the "not told" part: no owner rule asks for a notice of assignment.
6. Re-check rows. A claim holds only where its rule holds over every case the claim names. On that rule I changed four
   of FD's "holds" rows to not held, and corrected the cards' Reopens to them:
   - NN-02, by FD-07.
   - NN-04, by FD-04.
   - OO-11, by FD-10.
   - OO-14, by FD-06.

   I kept OO-01 held (FD-09 is the reader's coverage; the check holds on the confirmed field) and OO-13 held (PS-03 is
   another claim). CR3-013 stays held: the browser-printed brief is a page, not a document. All 20 "does not hold" rows
   are not held, each reproduced. That makes 91 held and 24 not held.
7. OWASP is cited in version 5.0.0, the one in force on 12 December 2026. PS-03, PS-06 and PS-18 are renumbered. The
   requirement each card rests on is unchanged.
8. The UN texts were read in official languages at documents.un.org (1718 in French, 1874 in Russian). 1747 was read in
   the UN's Russian text through a Bank of Russia copy, since the UN's own hosts for it were blocked here.
9. Stand changes:
   - Both stands (8106 and 8107) were reset to the demo scenario before my walks.
   - On `sila_stand_ps` the outbox row `('mail','ML-01','{}','failed',8)` was inserted and then deleted (1 row).
   - No Keycloak user was created, edited or deleted. No product file was changed and nothing was committed.
   - My scratch test `server/test/zz-audit4/VF/tmp/` was deleted. The run copies in `server/test/zz-audit4/VF/` are
     left for the lead.
