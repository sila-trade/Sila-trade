# The backlog: everything still open, in order

Made by the third audit (9 December 2026, audited commit `fbaa3707`). It replaces `docs/audit/REMAINING.md` as the place to work from. It merges the open and waiting rows of `docs/audit/3/CONSOLIDATED.csv`, every step of `REMAINING.md` and the third audit's findings (`docs/audit/3/REGISTER.csv`).

Order: by severity, then the trade flow before the agency desks, then what unblocks the most. Size: S (a day or less), M (a few days), L (a week or more).

1. **Hold a file whose transport document says it was loaded in a barred country (Israel, North Korea, Somalia for charcoal), whatever the importer typed at opening** (Critical, S)  
   IDs: RL-01.  
   Waits on: nothing.
   **Settled by the owner, 9 December: not to be fixed.** "Customs will block it anyway on arrival, and since they aren't selectable at the shipment set up the user knowingly hides it." The opening refuses the barred countries (LW-01's fix); a transport document naming one later is the importer's own concealment, and customs' system holds it at the declaration. `server/test/zz-audit/RL/RL-01.test.ts` stays as the record of the behaviour, outside CI.

2. **Apply the UN's arms bans in full: arms from Iran (Res. 1747 para. 5, back in force) and North Korea's tanks and armoured vehicles (heading 8710)** (High, S)  
   IDs: RL-02, RL-03.  
   Waits on: nothing.
   **Done on the work branch.** North Korea's list takes heading 8710 (`lists.ts DPRK_BANNED`); arms and related materiel from Iran (chapter 93 and 8710), made, shipped or bought there, are a full ban (`lists.ts IRAN_ARMS`, `requirements.ts unsc-iran-arms`, Res. 1747 (2007) registered in `law.ts`). The UN bars arms from Iran, not trade with it: Iran's other goods open. Tests: `server/test/full-bans.test.ts`.

3. **Keep a GCC anti-dumping duty Kuwait's customs hasn't instructed out of the line's duty and the declaration's totals, shown beside as not yet applied** (High, M)  
   IDs: ASG-10.  
   Waits on: nothing.  
   **Done on the work branch (9d3acd4b, before this backlog was written).** `tariff.ts dutyLine`: an uninstructed measure stays out of the line's duty, the file's total, the declaration's boxes and the WCO data, and is said beside with what it would come to. Tests: `server/test/uninstructed-duty.test.ts`.
   Note: From REMAINING.md step 2.5 (the owner, 9 December: "investigate, this is practice"); rated by the lead from that description (money on the declaration); not re-checked in this audit.

4. **Hosted security settings, on Test first and then on Production: the app's own database login, its own files key, virus scanning, backups apart with a restore drill, the mail records** (High, S)  
   IDs: SEC-A005, SEC-A006, SEC-A007, SEC-A009, SEC-A020.  
   Waits on: the owner's word for each change on Production; the mail records at Wix.

5. **Release the work branch's fixes to Test: closing an uncleared file, the second supplier's advance, any library document, the removed commands, the step 4 reading fixes** (Medium, S)  
   IDs: SCN-003, SCN-007, RUN-004, ACT-006, FUN-011, FUN-012, DOC-010, DOC-012, DOC-014, DOC-016.  
   Waits on: the owner's word for the release (CI's release run, then Test).  
   Note: Fixed on `claude/pensive-noether-7pxfae`, not on the audited commit. FUN-012's renamePersonAt stays (REMAINING.md 3.4). `server/test/audit3-g9-commands.test.ts` pins ACT-006 as open: update it when this lands.

6. **Read an export declaration's latest version, not its first, in the check, customs' export card, the value signals and the WCO data set** (Medium, S)  
   IDs: FD-01.  
   Waits on: nothing.
   **Done on the work branch.** `engine.ts exportDeclOf` reads the latest version, never one a newer version replaced; the check, customs' export card, the value signals and the WCO data all read it. Test: `server/test/export-decl-version.test.ts`.

7. **Say "approved", not "declared", on the broker's client page for declarations not yet filed** (Medium, S)  
   IDs: PS-03.  
   Waits on: nothing.
   **Done on the work branch.** One rule for every count by stage (`engine.ts countStage`): "approved" until the broker records the declaration filed in the customs system, "declared" once filed (the owner, 9 December). The broker's desk, its client page and customs' brief all read it. Test: `server/test/count-stage.test.ts`.

8. **Read a credit's fields by their tags without colons and across wrapped names: expiry, latest day to ship, days to present, documents called for, and the amendment's numbers** (Medium, M)  
   IDs: FD-02.  
   Waits on: nothing.
   **Done on the work branch.** A credit printed as a table of its SWIFT fields (tag, name, value; a name or a value wrapping onto the next row) is read field by field by its tag, as the message itself is (`rules.ts swiftTable`), and its dates whether written as SWIFT's YYMMDD or as a date. An amendment is a new version of the credit (type LC, not a type of its own): it now gives its credit's number, its own number and the new latest day to ship. Test: `server/test/reader-credit-table.test.ts`.

9. **Name only the documents not yet sent as "still to come" on customs' pre-arrival review card** (Medium, S)  
   IDs: PS-01.  
   Waits on: nothing.
   **Done on the work branch, at the root.** "Still to come" is one fact (`rows.ts stillToCome`: open, and no document filed); its 29 hand-written copies across the screens, the rules and the actions call it, customs' review card among them. Test: `server/test/still-to-come.test.ts`, which also fails if the copy is written out by hand again.

10. **Screens and words (REMAINING.md step 5): text outside the catalogue, failures said, pages that wait, Arabic wording, and the account page's three filled buttons** (Medium, M)  
   IDs: CR1-006, CR10-009, CR10-011, CR10-012, CR3-002, CR3-009, CR3-013, CR3-014, CR3-015, CR3-016, CR3-017, CR3-018, CR3-019, CR7-007, CR7-009, CR7-010, CR7-011, SCR-008, SCR-011, SCR-014, SCR-018, W1-013, W1-014, WRD-015, WRD-017, WRD-018, WRD-019, WRD-020, WRD-021, WRD-022, WRD-024, WRD-025, WRD-035, PS-06.  
   Waits on: nothing.  
   Note: PS-02's proof test (`audit3-ps-02.test.ts`) serves W1-013 and PS-04's (`audit3-ps-04.test.ts`) serves SCR-008 (the verifier refuted both as repeats of these).
   **PS-06 done on the work branch:** the account page's passkey and key acts are outlined; two-step sign-in's is the one filled act while it is off. Test: `server/test/account-acts.test.ts`. A check across every screen (one filled act each, in the live suites of CI's release run) is still to write.
   **Done on the work branch (9 December).** Every screen's words, the Arabic included, come from the core's word tables and catalogue: `check-wording` now fails any Arabic text written in a working screen, the live client or `format.ts` (the language switch alone names Arabic in Arabic). Failures are said (downloads, the daily e-mail switch, places, a bare account link, a closed bank-set link, an eBL's missing fields in both languages, the permission refusal with its reason); an admin's preview draws a desk's acts disabled; printed documents carry Kuwait's clock; the files asked for by address stay at the latest 40. Tests: `server/test/screen-fixes.test.ts`, `seed-addresses.test.ts`, `places-retry.test.ts`; the proofs `zz-audit/PS/PS-02` and `PS-04` pass. SCR-014: every word control that stands alone (85, the More toggle and the help button among them) is at least 24 px, and 44 px on a touch screen (`tap` in `web/src/components/ui.tsx`); a link inside a sentence keeps the text's height, as WCAG 2.2 SC 2.5.8 allows. **Seeded people sign in with `*.example.com` addresses** once Test's demo is reset.

11. **The server under strain (REMAINING.md step 6) and moving the coverage gaps' new tests into their suites; 42 of G8's refusal codes still need states the seed lacks** (Medium, M)  
   IDs: CR11-009, CR11-010, CR11-011, CR11-013, CR11-014, CR11-015, CR4-008, CR4-010, SEC-A021, PST-015, PST-013, W1-018.  
   Waits on: nothing.  
   Note: G6 to G9 now have tests in `server/test/zz-audit/{RL,FD,PS}/` (G6-value-card, G7-checks-planted, G8-refusals, G9-commands); each names the suite it belongs in.
   **Done on the work branch (9 December), but the mailbox's second approver (PST-015, the owner's).** A DCSA job is set aside after its tenth attempt (`dcsa.test.ts`); a download whose file loses a piece fails rather than ending short (`files-encrypted.test.ts`); "a day" limits count Kuwait's day (`limit-windows.test.ts`); onboarding names a carrier or a platform and refuses a code that is both (`dcsa-onboarding.test.ts`); the core boundary guard reads `import()`, `require()` and the browser shell; the stress run checks the ledger; Keycloak's error page is a 502 with its reason (`kc-unavailable.test.ts`); a sanctions list that fails waits 30 minutes before the next try (`screening.test.ts`); a currency is on ISO 4217's list (`form-limits.test.ts`); a phone's HEIC photo is refused with the reason, save it as JPEG (`api.test.ts`). The audit's proofs run in the suites: `server/test/audit3-*.test.ts` (G6 to G9, the re-checks and the functions; G9 and SCR-005 brought to ACT-006 and the owner's ruling of 9 December). Left in `zz-audit`: RL-01 (the owner: not to be fixed) and DT-05 (step 9). SEC-A021: a desk's shared read is turned into JSON once and each person's own notices, messages and briefs are joined to it (`kept-reads.test.ts`); 20 at once on a busy brokerage, 44 requests a second against 20 to 31 before, the state read's median 510 ms against 720 to 1180. PST-015's server lint: eslint's recommended rules on the server's code, scripts and tests, in `scripts/check.sh`. **Still open:** the mailbox's second approver (M10, the owner's decision).

12. **Prove SCR-004's fix (the Customs tab scrolling sideways on a phone in Arabic) with a test CI runs** (Medium, S)  
   IDs: SCR-004.  
   Waits on: nothing.  
   Note: Not counted as fixed: its only proof is a live step (`web/tests/e2e-live/audit/PS-recheck.cjs`, passed on stand PS) the verifier could not run. Move that step into the live suites.
   **Done on the work branch (9 December).** The crawl (`web/tests/e2e-live/crawl.cjs`, in CI's release run, Arabic on a phone) opens each file's Customs tab for the importer and the broker, and fails on any sideways scroll.

13. **Move the 91 functions' new tests into the suites their lines name, so CI runs them** (Medium, M)  
   IDs: FUN-016.  
   Waits on: nothing.  
   Note: All 91 tested by this audit (89 pass; F1-WEB-002 in part, PS-05; F1-WEB-001 left out, WRD-002).
   **In part (9 December):** the audit's server tests of the functions run in the suites (`server/test/audit3-*functions*.test.ts`). A live-suite step per function, by party, is REMAINING.md step 10.

14. **The owner's scope questions: document types Sila lacks, switch and split bills, the missing functions, the terms' words, the GCC producer's invoice, the signatory record** (Medium, M)  
   IDs: DOC-013, DOC-015, FUN-006, FUN-007, FUN-008, FUN-013, FUN-014, FUN-015, LKW-005, WRD-006, WRD-023, WRD-032.  
   Waits on: the owner's word on DOC-015, FUN-006, FUN-007 and FUN-015 (explained 9 December); Kuwait's list (WRD-032) on a fetch from Kuwait.  
   **Answered 9 December:** DOC-013 asked as "Other document" under its name; FUN-008 out of scope for now; FUN-013 no API yet; FUN-014 removed from scope. **Done on the work branch:** LKW-005 (a national invoice stands for the GCC certificate, Customs Instruction 58/2015, `origin-packing.test.ts`); WRD-006 ("send", إرسال, in the terms, the privacy notice and the film); WRD-023 (the guide names the Public Authority for Manpower or Social Affairs, Customs Instruction 11/2024; seats sign).

15. **The agencies' instruments, PAI's energy list, the GCC AEO texts and the areas' Arabic names** (Medium, S)  
   IDs: AGT-010, AGT-021, LKW-014, W1-006.  
   Waits on: Fawaz's source PDFs.

16. **The GCC anti-dumping law's other measure forms** (Medium, S)  
   IDs: LKW-004.  
   Waits on: U-LKW-03 (the measure forms and the four instructions' status).

17. **Customs' own tariff file and circulars as sources of record** (Medium, M)  
   IDs: PST-008, PST-009.  
   Waits on: a reader in Kuwait: customs' site refuses the build machine and Test.

18. **Launch gates outside the code: the company, the terms and data agreement with counsel, hosting in Kuwait** (High, L)  
   IDs: WRD-001, WRD-027, SEC-A011.  
   Waits on: the company's incorporation, counsel and a Kuwaiti host.  
   Note: High, but outside the code: listed after the code's mediums because nothing in the code unblocks it.

19. **Name a sea or road file opened at a carrier's code (CNNGB, CNSHA) after the port, not the airport** (Low, S)  
   IDs: RL-04.  
   Waits on: nothing.
   **Done on the work branch.** The lookup that ignored the carriage (`places.ts placeOf`) is removed; the opening and a correction of the delivery terms read a code by the file's carriage (`placeOn`). Test: `server/test/carrier-ports.test.ts`.

20. **Refuse an uploaded PDF whose open action, or a page's, goes to an outside address** (Low, S)  
   IDs: PS-05.  
   Waits on: nothing.
   **Done on the work branch.** For an action a PDF runs by itself the rule is turned round: on opening only showing one of its own pages is kept; every trigger (`/AA`) is refused; any other kind, named in the list or not, is refused. A link the reader clicks stays. Test: `server/test/scan.test.ts` ("actions a PDF runs by itself"); the repository's and the audit packs' 586 PDFs pass as before.

21. **Log the outbox id, never the address and subject, with the log transport** (Low, S)  
   IDs: PS-07.  
   Waits on: nothing.
   **Done on the work branch.** The log transport names the outbox row only; and the server's logger itself never writes an e-mail address, under any key a line passes it by (`app.ts LOG_REDACT`). Test: `server/test/log-redact.test.ts`.

22. **Name the privacy policy's real mail sender** (Low, S)  
   IDs: WRD-031.  
   Waits on: nothing.
   **Done on the work branch (9 December):** the policy names an e-mail delivery provider, and says Sila sends through the Gmail API from its own Google account only where Google is that provider (`web/src/lib/legal.ts`), true whichever transport the hosted setting picks.

23. **The Central Bank of Kuwait's own rate where the host reaches it; otherwise the sheet names the mirror** (Low, M)  
   IDs: DT-05.  
   Waits on: the Bank's table reachable from the host.
   **Done on the work branch (9 December).** The Bank's site answers from outside Kuwait: its page of every currency and its XML export (fils per unit), with the page's cookie, up to three tries; a short table is refused, and the mirror, the fallback, is named as the mirror and never writes over the Bank's day. Test: `server/test/audit3-dt-05.test.ts`.

24. **Payments: the payment adapter on Tap's sandbox, the company balance, receipts (R7)** (Not rated (a function to build), L)  
   IDs: R7.  
   Waits on: Tap's merchant account for going live.

25. **The next agency desks, in the owner's order of 29 November, and the desk gaps written down (R8's rest)** (Low, L)  
   IDs: R8, AGT-019.  
   Waits on: a real agency's written agreement to a pilot.

## Why four fixes came back, and what now holds each

Each earlier fix mended the one place its finding named, and its test proved only that place. The rule itself stayed written out by hand elsewhere, so the same fault survived next door.

- **LW-01 → RL-01:** the ban was checked at opening only. Settled by the owner (above): not reopened.
- **SCR-005 → PS-03:** "approved" and "declared" were labelled by hand on three screens; the fix renamed two. Now one rule, `countStage`, for every count.
- **SCR-007 → PS-01:** "still to come" was written out by hand 29 times; the fix mended the Documents tab. Now one fact, `stillToCome`, with a test that fails on a new hand-written copy.
- **SEC-A022 → PS-05:** the scanner refused a list of named kinds, so a kind it didn't name passed. Now, for actions a PDF runs by itself, only the harmless one is kept.
- **SEC-A008 → PS-07:** the fix changed a health line, not the log line. Now the logger hides e-mail addresses on every line.

