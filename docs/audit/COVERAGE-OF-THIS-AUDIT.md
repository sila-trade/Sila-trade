# Coverage of this audit

Completion audit, 6 December 2026 (agent CONS). What the matrices enumerated and gave a verdict, what the code review
read, and what was not reached and why. Counts are by script over the committed CSVs (the session scratchpad's
`audit/CONS/table.py`, `code.py`, `code2.py`), as they stood at 16:50 on 6 December; a matrix committed later is not in
them.

## 1. The matrices: rows enumerated and rows by verdict

Every row of every matrix carries a verdict (no empty verdict cell in any CSV). Groups wrote their verdicts in their
own words; the table maps them to PROMPT §4's six, plus two the groups used:

1. **Works, unproven:** traced to Sila's code or rule, with no run that exercised it. PROMPT §4 rule 4 says reading the
   code is not evidence, so these rows have a verdict and still wait for proof (TO-VERIFY §F names the runs).
2. **Not run:** a wave-3 run planned and not done (F1-runs only).

Mapping of the groups' own words: F1-functions "has" as works, unproven, "partly" as missing, "n/a" as not
applicable; F2-defect-classes "cleared" as works and right, "recurs" as bug; F2-failures "cleared" as works and right;
M13 "right (not a hold)", "right", "right (switch)", "right (record check)" and "works and right (...)" as works and
right, "hold, law partly (to verify)" as unknown, every hold no law justifies or beyond the law as wrong (12 rows, all
in OWNER-DECISIONS §1); M17 "fixed" and "landed" as works and right, "fixed (record only)" and "landed (catch-all
group only)" or "(partly)" as works, unproven, "fixed (partly)", "open ..." and "not landed" as missing, "no longer
applies ..." as not applicable.

| Matrix | Rows | Works and right | Works, unproven | Missing | Bug | Wrong | Not applicable | Unknown | Not run |
|---|---|---|---|---|---|---|---|---|---|
| F1-functions | 269 | 0 | 177 | 88 | 0 | 0 | 4 | 0 | 0 |
| F1-runs | 84 | 51 | 0 | 2 | 11 | 7 | 0 | 0 | 13 |
| F2-defect-classes | 76 | 31 | 0 | 0 | 41 | 0 | 0 | 4 | 0 |
| F2-failures | 19 | 18 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| G9-commands | 199 | 196 | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| M1-agencies | 952 | 0 | 154 | 15 | 0 | 2 | 765 | 16 | 0 |
| M1-circulars | 841 | 14 | 75 | 55 | 0 | 0 | 635 | 62 | 0 |
| M1-gcc-kuwait | 1,588 | 46 | 170 | 58 | 0 | 2 | 1,306 | 6 | 0 |
| M1-international | 433 | 175 | 56 | 46 | 1 | 15 | 130 | 10 | 0 |
| M2-customs-procedures | 66 | 18 | 13 | 22 | 0 | 2 | 6 | 5 | 0 |
| M3-agency-procedures | 109 | 11 | 34 | 16 | 0 | 1 | 6 | 41 | 0 |
| M4-tariff | 13,490 | 2,185 | 10,359 | 569 | 0 | 200 | 0 | 177 | 0 |
| M4-tariff-headings | 803 | 149 | 547 | 84 | 0 | 6 | 0 | 17 | 0 |
| M5-incoterms | 297 | 187 | 41 | 4 | 0 | 11 | 48 | 6 | 0 |
| M6-payment | 110 | 63 | 8 | 20 | 1 | 3 | 14 | 1 | 0 |
| M7-documents | 794 | 256 | 465 | 24 | 13 | 12 | 16 | 8 | 0 |
| M8-parties-acts | 4,010 | 3,781 | 0 | 3 | 8 | 6 | 0 | 212 | 0 |
| M8-practice-acts | 86 | 51 | 0 | 15 | 0 | 7 | 3 | 10 | 0 |
| M9-exceptions | 103 | 74 | 0 | 16 | 3 | 4 | 3 | 3 | 0 |
| M9-generated | 55 | 42 | 0 | 10 | 0 | 3 | 0 | 0 | 0 |
| M10-asvs | 286 | 183 | 0 | 9 | 2 | 32 | 45 | 15 | 0 |
| M10-routes | 1,682 | 1,617 | 0 | 0 | 3 | 62 | 0 | 0 | 0 |
| M10-threats | 46 | 25 | 0 | 1 | 0 | 18 | 1 | 1 | 0 |
| M11-controls | 3,963 | 3,433 | 0 | 0 | 2 | 405 | 0 | 123 | 0 |
| M11-screens | 714 | 24 | 0 | 0 | 23 | 667 | 0 | 0 | 0 |
| M12-words | 4,159 | 4,061 | 0 | 3 | 1 | 65 | 1 | 28 | 0 |
| M13-holds | 417 | 404 | 0 | 0 | 0 | 12 | 0 | 1 | 0 |
| M14-data | 81 | 44 | 0 | 16 | 1 | 3 | 8 | 9 | 0 |
| M15-operations | 34 | 16 | 0 | 6 | 2 | 4 | 0 | 6 | 0 |
| M16-business | 37 | 10 | 0 | 14 | 0 | 6 | 0 | 7 | 0 |
| M17-earlier | 788 | 360 | 181 | 122 | 0 | 0 | 29 | 96 | 0 |
| **All** | **36,591** | **17,525** | **12,280** | **1,221** | **113** | **1,555** | **3,020** | **864** | **13** |

Notes:
1. `F1-sila-side.csv` (283 rows: 199 commands, 84 pages) is Sila's own side, the index each function was traced
   against; it carries no verdict by design. `F2-code-*.csv` is the code review (§2).
2. M13's 14 rows for the owner (OWNER-DECISIONS §1) are its 12 "wrong", its one "unknown" (HLD-R338, `bank_release`,
   the law partly) and HLD-R275 (works and right, with a law question: OD-02).
3. M11-screens marks a view "wrong" if anything on it is (667 of 714 views); M11-controls is the per-control verdict.
4. Rows that are "unknown" go to `RESEARCH-BRIEF.md` (Kuwait only), `BROKER-QUESTIONS.md` (a broker only) or
   `TO-VERIFY.md` (settleable here by a run or a read); the group's id is kept on each.

## 2. The code review (F2): files read, merged across reviewers

Twelve reviewers (`F2-code-core`, `-core-2` to `-6`, `-server`, `-server-2`, `-server-3`, `-web`, `-web-2`, `-web-3`).
A file counts as read fully if any reviewer read the whole of it, or the reviewers' line ranges read in full cover
it; partly if any part was read or scanned; not read otherwise. Line counts are the files' on `release0`.

| Area | Files | Read fully | Partly | Not read | Lines | Lines read line by line |
|---|---|---|---|---|---|---|
| `web/src/lib/sila` (the rules core) | 197 | 57 | 58 | 82 | 54,919 | 18,908 (34%) |
| `web/src` (screens, site, other libraries) | 258 | 150 | 108 | 0 | 30,845 | 21,594 (70%) |
| `server/src` | 125 | 121 | 4 | 0 | 17,490 | 16,724 (96%) |
| `server/scripts` | 38 | 32 | 6 | 0 | 4,462 | 2,165 |
| `server/drizzle` (migrations, SQL) | 41 | 2 | 39 | 0 | 953 | 25 |
| **Source in the brief** | **659** | **362** | **215** | **82** | **108,669** | **59,416 (55%)** |
| `server/drizzle/meta` (generated snapshots) | 42 | 0 | 0 | 42 | 181,281 | skipped as briefed |

Not in the code review's brief: the tests (`server/test`, 437 files; `web/tests`, 108) and the top-level `scripts/`
(39). They were run or read only where a group's probe needed them.

Not read, in the rules core (82 files): the word, UI and page modules (`*-words.ts`, `*-ui.ts`, `*-page.ts`,
`*-card.ts` among them: `bank-words`, `link-words`, `trade-ui`, `admin-ui`, `file-words`, `goods-words`, `sheet-words`,
`agency-words`, `checklist-words`, `ebl-words`, `acts-words`, `site-words` and the rest), and these logic files:
`types.ts`, `guide.ts`, `countries.ts`, `wizard-page.ts`, `page.ts`, `msg.ts`, `set-page.ts`, `hs-chapters.ts`,
`request-message.ts`, `mail.ts`, `terms.ts`, `desk-groups.ts`, `went-ahead.ts`, `bidi.ts`, `me.ts`, `monitoring.ts`,
`titles.ts`, `tariff-core.ts`, `broker-window.ts`. Their wording was checked by M12's pattern scan (7,969 pairs); the
page models were exercised by one sweep (38,250 calls, every party of every seeded file at three dates, no exception:
CR6), which shows they don't break, not that they are right.

Read partly, in the rules core (58 files), the largest: `actions.ts` (8,312 of 8,595 lines read line by line; ranges
616-1024 in part, 1260-1292, 1860-2005, 2050-2429, 2613-2711, 2775-3005, 6300-6424 in part were left by CR8, some
picked up by CR12 and CR5), `msg-catalogue.ts` (3,975, by script), `engine.ts` (2,738 of 3,504: 3160-3504 not read),
`workflow/act-words.ts` (1,724), `tariff.ts` (241 of 1,065: 195-383 and 525-960, names and Arabic tidying), `bank.ts`
(193 of 992), `view.ts`, `agency.ts`, `workflow/acts.ts`, `catalog.ts` (182-254 and 603-736 not read), `seed.ts`,
`file-page.ts`, `filing.ts`, `law.ts` (215-440 by script only), `process.ts`, `diligence.ts` (1-81 and 236-450 not
read), `plan.ts`, `store.ts`, `library.ts`, `workflow/text-props.ts` (140-389 not read), `bills.ts`, `parties.ts`
(167-339, the title rules, not read), `review.ts` (150-254 not read), and about 65 `can*` rules of `policy.ts` beyond
their signatures.

Read partly elsewhere: `server/src/db/schema.ts` (763) and the three DCSA specification files (queried, not read
whole); the scripts `check-facts.mjs`, `check-reads.mjs` (81-146), `check-wording.mjs` (its detectors, 1-199),
`phrasebook.mjs` (61-105), `stress.ts` (151-289); `server/src/reader/rules.ts` read whole by the third server reviewer
(CR4 had left 796-1838). In `web/src` 108 files were scanned for every defect class and grepped for swallowed errors,
digit stripping, clickable non-buttons and dialogs closing on refusal, not read line by line; the largest:
`components/site/shell.tsx` (521), `lib/legal.ts` (450), `app/globals.css` (371), `components/ui.tsx` (360; Modal and
the focus trap read), `components/sila/bits.tsx` (334), `lib/i18n.ts` (325), `components/sila/circulars.tsx` (287),
`components/hero-video.tsx` (273), `lib/legal-ebl.ts` (263), `components/sila/kyb.tsx` (212). M11's control-by-control
pass (3,963 controls on 714 views) covers their controls on screen.

## 3. What was not reached, and why

### Runs not run

1. **The walks and the release run's full shares.** No walk was run on this machine (the audit's rule: the machine is
   shared, a walk set is too heavy); only the quick samples of the regulated, turns, deals and outsiders shares ran
   (SCN). Rows that depend on them stand on CI's release run 421 of batch II and the walk record (PST, SCN, INT R-INT-1).
2. **CI's release run on `release0`.** Not proven: GitHub's API was refused through the session's proxy (W1,
   REVIEW-ITEMS A.15).
3. **The live suites.** Not run (the briefs forbade browser stacks beyond the local manual runs); states only they reach
   were not reached (U-RUN-02: a set presented under a credit, a credit declined, collections at a bank, goods
   consigned to a bank, D/A, a delivery order with free time, a forwarder's sea file).
4. **The db lane.** Omar's 14 db-lane test files (withdrawn, declaration-number, large-invoice, screening,
   idempotency-key, maintenance-lost-update, sweep-named, sila-permissions, db-connection-lost, secret-change,
   slice-load, accounts-hardening, admin-routes, duplicate-race) were not run; his 46 core-lane files were, all passed
   (PST). CR12's read-only-row suspicion needs a db-lane probe.
5. **By-hand runs not done.** 13 F1-runs rows "not run"; round 2's runs 2 to 29 (26 remain), E4 by the agency, E8 to E12
   by hand (E8 was run by SCN), the pass over the screens outside a file (REVIEW-ITEMS B.2); no commercial value by air
   past the delivery order; credit, D/P, D/A and Murabaha configurations by hand (SCN: two to three hours each).
6. **INT's nine wave-3 runs, LKW's eight, AGT's three and DOC's reader runs** (TO-VERIFY §F).
7. **The reader's accuracy** on the packs was never measured; `tesseract` isn't installed here, so the local OCR path
   was judged from 81 recorded answers only; 465 M7 rows are read by no measured document (DOC).

### States not reachable

1. **Switches with no server setting:** agencies on, agencies acting, after filing and help are set only in code
   (`env.ts`); eBL exchange is a constant (`pint.ts:53`). Their "on" cases ran only in the core walks, never as the
   party (RUN U-RUN-01, SCN 8, W1-017). Screening, due diligence, the regulation watcher, anchoring with a chain and the
   reader with a model each answered "off" to staff locally and were not exercised on (SEC).
2. **No test clock:** the daily round runs once a day; overdue and due-soon cases came from the demo's dates (U-RUN-03).
3. **M8's 212 unknown cells:** a lawful party never permitted in the states the runs reached (the line's amendment of
   an issued bill, paper in place of an eBL, a remitting bank forwarding an eBL, short collections, the arrival notice,
   consolidation, rail, the airport handler's release, Sila's verification and bank accounts, a company's suspension and
   removal with open files, a duplicate registration); 17 acts never done in the corrected runs (ACT U5, U6).
4. **M13's 69 refusal codes never provoked** (a bank set, a collection past acceptance, an eBL in a bank's hands, KYB
   state, a switched-off desk) (HLD).
5. **Volume:** twenty files across five clients (everyone-ebl's state) was not available; eight demo files used
   (U-RUN-10).
6. **ClamAV on and a red health check:** no clamd here; stopping the mail transport needs a setting the stack lacks
   (U-RUN-05, U-RUN-06).

### Matrices enumerated by class, not unit by unit

1. **M1-gcc-kuwait:** EA 2001 Arts. 4-33 grouped; the anti-dumping law's Rules of Implementation and the boycott law
   not enumerated (texts not held); the Commercial Code (771) and Maritime Law (333) verdicted by chapter range (LKW).
2. **M1-circulars:** 635 "not applicable" by subject-line class (personnel, company, seals, internal, export,
   narcotics schedules, passengers); a sample of 30 to read (LKW).
3. **M1-agencies:** 765 "not applicable" by a keyword screen; the 115 uncited provisions with an import word were read
   one by one (AGT).
4. **M14:** one row per table with its fields' purpose, not per field; readers checked against `projection.ts` by
   reading, not by a run per party (PST).
5. **M17:** the Russian fork's QA artifact read as 99 rows (91 FIX, 8 OPS) of its 201 (PST's reading of the verdicts;
   the lead may cut it otherwise); the November 841-circular list and 114 derived bans one row each; research/24 and 25
   and Fawaz's December records not rowed in M17 (W1 holds them); the "Logged, not changed" blocks of runs 15 to 29
   one row; 136 rows "fixed (record only)" (PST).
6. **M12:** word modules other than `guide.ts`, `faq.ts`, the site and the legal texts scanned by pattern only; the
   public account pages and `/show`'s scenes by pattern; the Arabic and Saudi decks, the plan and `brand/onepager` not
   read; the e-mail templates in `server/src/mail` left to M11 (WRD). The Arabic of the catalogue was read by script,
   not by a native reader (TO-VERIFY §G).
7. **M10-asvs:** of 183 "works and right", 54 rest on a run of this audit and 129 on reading the code or configuration
   ("[read, not run]") (SEC).
8. **F1-functions:** "exercised by" is a static match of walk files to commands, not a coverage run; no test was run
   by that agent (FUN).
9. **F2 defect classes not re-tried:** a figure that can't be counted shown as zero; a cancelled file still on the
   agencies', banks' and broker's desks; the last licensed person leaving (a post's head, a bank's last officer, a
   company's last admin); a missing date sorting first; check digits beyond the forms fixed; an amount in the file's
   currency instead of its document's; two counts of one thing disagreeing; failures not injected: the database
   dropped mid-act, a stale tab (DEF).
10. **ACT:** joining and leaving (registration, licence checks, screening, AML) listed and not exercised; leads read in
    English only.

### Sources not reachable from outside Kuwait

1. **customs.gov.kw**: refuses robots and proxies; circulars after 23 September 2026 and pre-2019 PDFs not held (one
   public page was fetched once from this audit's network, read only; PST).
2. **PAFN's file server** (decision PDFs), **website.paaf.gov.kw** (down from Kuwait too on 29 October and 5
   December), **ksm.pai.gov.kw**, **bawaba.pai.gov.kw:4443**, **eservices.pai.gov.kw**, **moh.gov.kw** portals,
   **e.gov.kw** service pages, **citra.gov.kw** service and decision pages, **epa.gov.kw** PDFs.
3. **Kuwait Al-Youm** texts (subscribers only) and **MicroClear** (code lists, office codes, statuses: not published).
4. **People only Kuwait has:** no licensed broker, bank officer or KGAC official was asked (T13's 75 "not asked").

All four go to `RESEARCH-BRIEF.md` (T14 to T40) and `BROKER-QUESTIONS.md`.

### Hosted systems

Read on 6 December (HOSTED-SETTINGS.md): Render's settings for the four services, the FX tables, the suggestions and
the table owners on both databases. Not read: the ledger check on Test (CR2 U-01), the old unencrypted blob rows (M14),
Keycloak's realms and stored credentials (SEC U8, U9), Neon's plan and restore window, TLS as served, the costs, GitHub
Actions' run history (TO-VERIFY §D).

## 4. The groups' hand-back files this file rests on

Unknowns from all 26 groups (ACT, AGT, CR1 to CR12, DEF, DOC, HLD, INT, LKW, PST, RUN, SCN, SCR, SEC, W1, WRD) were
merged into `OWNER-DECISIONS.md` (90 decisions, 9 items settled by law or rule), `RESEARCH-BRIEF.md` (27 tasks, T14 to
T40), `BROKER-QUESTIONS.md` (110 numbered questions, plus the November sheet's 16 asked per goods group) and
`TO-VERIFY.md` (221 items: 167 open, 11 proved, 10 dropped, 7 answered, 26 moved). Nothing was dropped without a note
saying where it went.
