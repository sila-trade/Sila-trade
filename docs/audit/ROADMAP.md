# Sila: the roadmap from `release0` to a finished product

Made from the completion audit of 6 December 2026 (`PROMPT.md`), its register (`REGISTER.csv`, every finding with
its group, severity and the lead's verification), the matrices (`matrices/`) and the open questions
(`OWNER-DECISIONS.md`, `RESEARCH-BRIEF.md`, `BROKER-QUESTIONS.md`, `TO-VERIFY.md`). Finding ids point to
`findings/<GROUP>.md`, where each has its evidence, rule, fix and guarding test.

Releases go one at a time, on the owner's word, by CLAUDE.md's gate: commits on a work branch, one merge into
`sila-redesign`, CI's release run, Test, the owner's look, then `main` and Production on the owner's explicit command.
Every fix lands with the test its finding names.

## 1. Definition of done

**The MVP** (documents and Sila for Customs, live in Production, in Kuwait, with real companies) is done when each of
these is true and checked by the test or run named:

1. Hosted in Kuwait, with the data, the files and the sign-in there (SEC-A011, WRD-012): checked by the hosting
   record and a restore drill performed and timed on the new host (SEC-A009).
2. Every finding graded high is fixed, and every medium is fixed or carries an owner decision: checked by
   `REGISTER.csv` with no open high and each open medium linked to `OWNER-DECISIONS.md`.
3. Sign-in is government-grade: a second factor required for customs and Sila's staff (SEC-A001), staff keys kept out
   of the admin routes (SEC-A002, A003), the app's login unable to touch its own audit guards (SEC-A005), a separate
   files key (A006), virus scanning on (A007), mail delivered from an authenticated domain (A008, A020): checked by
   the M10 route matrix rerun and a penetration test by an outside firm.
4. The rules are right for what Kuwait bans and asks today: every ban in force loaded and reviewed (LKW-006), lifts
   lifting only what they name (CR9-001), the research loader sound (W1-002 to W1-004, CR9-002, CR9-007): checked by
   the research-load tests and the M1-circulars matrix rerun with no "missing" ban in force.
5. What the broker files is what Sila shows: the sheet, the package and the WCO data agree and are kept as approved
   and filed (DOC-001, CR7-003, CR6-003, DEF-001, LKW-017): checked by a declaration test over a partial invoice, two
   currencies and a correction after filing.
6. Numbers are what was typed and read: Arabic digits, decimals and three-decimal dinars everywhere (CR10-001, the
   digits class, the cents class, the reader's number classes): checked by the F2-defect-classes matrix rerun with no
   site left "recurs".
7. Every party's lead names an act it can take now, with its own button (W1-001, ACT-004), no act that ends or removes
   happens on one press (SCR-013), and no refused act shows as done (CR3-003 class): checked by the M8 lead probe over every walk state and the screen runs.
8. Arabic prints: every PDF embeds an Arabic font (SCR-003) and the package prints its labels (SCR-002): checked by
   the PDF tests reading the text back.
9. What Sila says publicly is true: a named legal entity in the terms, privacy notice and Rulebook (WRD-001); no claim
   of anchoring, MFA, interop, residency or source verification that isn't so (WRD-002, 003, 005, 012, 037): checked
   by the M12 matrix rerun.
10. Every function the MVP lists runs end to end as its party in a live suite (FUN-016): checked by the release run.
11. CI's release run passes on the commit, with the ZAP scan able to fail it (SEC-A015).

**Stage 2 (data: the pre-arrival screening pilot)** is done when customs' data channel and its simulator exist and
are tested (FUN-006), the pilot's charter and agreement are recorded, the risk analyst role exists (FUN-008), sanctions
screening matches Arabic names (CR4-001) and screens Kuwaiti parties, and every flow's data is marked confirmed by its
sender or only read (M14).

**Stage 3 (flow: the port community system)** is done when delivery orders, release and gate appointments run with
KPA and the terminals (ACT-007, FUN-009), payments go through KNET, carriage exceptions have paths (SCN-005), split
payments and refunds have paths (SCN-004, SCN-008), and eBL exchange with other platforms is live (W1-017, WRD-005).

**Stage 4 (core: the single window)**: by design not started. Exports, re-exports and transit (FUN-001), the steps
after filing (LKW-011), the exemptions not yet carried (LKW-012) and the regimes other than home use (LKW-010) are its
prerequisites, unless the owner moves exports into the MVP (`OWNER-DECISIONS.md`).

## 2. Releases, in order

Sizes: S (a day), M (two to four days), L (a week or more), with one release run each.

### R0. `release0`, made safe to ship (M)

`release0` carries the research's integration. Two of its parts are unsafe as they stand: a lift ends more than it
names, and the loader misses lifts and mislabels references. It ships only with:

1. CR9-001 (a lift ends only the codes and countries it names), W1-002 (lifts resolved against bans in the same load,
   in date order), CR9-002 (an unknown country marked missing, never "every origin"), W1-003 (PAAF's own references,
   the circular kept as the source), W1-004 (live birds: 0105 and 0106.31 to 0106.39), CR9-007.
2. AGT-001 (Group III goods under the local procedure: no inspection report shown missing), AGT-002 (the demo file).
3. The demo data made true (WRD-007, WRD-008, WRD-009, W1-010, AGT-002): the films, `/show` and the runs use it.
4. Proof: the research-load and requirement tests, `scripts/check.sh`, CI's release run (never yet run on `release0`),
   Test, the owner's look.

Waits on: nothing. Owner decisions: none.

### R1. Every ban in force, loaded (M)

1. LKW-006 and PST-010: the 30 poultry and meat bans in force from customs' list and the November PAFN chains,
   curated like T1 and T2 and loaded for the reviewer; MOCI 2161 to 2167/2025 (W1-007).
2. LKW-016 (bars by substance: R22, methanol, LPG cylinders, Minamata, Instruction 52/2022), AGT-005 (LPG cylinders,
   KOTC and KNPC only).
3. LKW-007 (the import licence not asked where the Import Law excludes the goods), CR9-003 (origin rules per
   supplier), CR9-004, CR9-005, CR9-006, LKW-005 (a marked local invoice for GCC goods).
4. Proof: M1-circulars rerun; the reviewer approves each ban on Test.

Waits on: RESEARCH-BRIEF items for the 2018 to 2021 texts (not blocking: the owner's rule for Body-graded bans
applies).

### R2. What is filed is what Sila shows (L)

1. DOC-001 (a correction after approval or filing: the declaration goes back to draft, or once filed the sheet is
   kept as filed and the difference flagged; Art. 49), DOC-002 and CR8-002 (customs' reviewed mark cleared and customs
   told), CR5-001, CR8-001, DEF-004, CR12-009 (every change that touches the sheet resets the preparation and the
   codes' confirmation).
2. CR7-003 (the package's items are the sheet's), CR6-003 and DEF-001 (each line in its own currency), RUN-008 (the WCO
   data lists the certificates and permits), LKW-017 (a producer per line), CR10-002 (codes confirmed only as the
   screen allows).
3. SCR-002, SCR-003 (PDFs embed an Arabic font; labels print).
4. CR2-003 and CR12-001 (cancelling a file whose paper another file repeats).
5. Proof: a declaration test with a partial invoice, two currencies and corrections before and after filing; the PDF
   text read back; M7 corrections rows rerun.

Owner decisions first: HLD-001 (filing and release recorded while a ban stands), LKW-008 and PST-011 (customs'
release reference required or optional, against D270 and Omar's PRC-01).

### R3. Numbers as typed and read (M)

1. CR10-001 (decimals in the B/L form), the Arabic digits class everywhere (CR3-010, CR7-004, DEF-005, CR5-007,
   CR10-005, RUN-009: one shared number and code parser, used by every field and every look-up).
2. The cents class (CR1-004, CR5-002, CR7-005, DEF-002): money in the currency's smallest unit everywhere.
3. The reader's numbers and dates (PST-002, CR11-001, CR11-002, CR11-003, CR11-006, CR11-007, CR4-005, CR4-006,
   CR4-007), CR11-016 (dates parsed strictly).
4. Proof: the F2-defect-classes matrix rerun with every site cleared; the reader tests on the recorded OCR set.

### R4. The checks and the banks (L)

1. The checks: CR12-003, CR12-004, CR12-005, CR12-006, CR12-002, CR12-007, CR12-008, DOC-003 (citations match the
   checks), DOC-004 and INT-005 (insurance risks and 110%), DOC-005 (the date of shipment as UCP 600 defines it),
   DOC-006.
2. Calendars: the weekend and holiday class (CR1-001, INT-002, DEF-006, DEF-008, PST-001, CR6-001, CR6-002, DEF-003),
   with Kuwait's public holidays as data.
3. Banks and credits: INT-003 (deferred payment, acceptance, negotiation), ACT-001 and ACT-002 (per the owner's
   decision), CR5-004, CR5-005, CR8-005, CR12-010, RUN-005, SCN-002 (a change of Incoterm under a credit goes to the
   bank as an amendment), INT-001 (per the owner's decision), INT-004, INT-008, INT-010.
4. Proof: the bank and credit walks, M6 rerun.

### R5. Screens that tell the truth (L)

1. SCR-013 first: ending a broker's appointment, and every other act that ends, removes, cancels or signs, opens a
   confirming dialog naming its effect. Leads: W1-001 and SCR-015, ACT-004, ACT-003 (the act table checked against
   its rules by a test).
2. Refused acts shown as refused, typed work kept (CR3-003, CR7-006, CR10-004, DEF-007), failures said (CR3-004,
   CR3-005, CR3-020, CR10-006).
3. The admin screens by permission (CR3-006, CR3-007, CR3-008, CR10-008), the Suggestions pill (W1-012), contrast and
   focus (PST-003, SCR-010), keyboard (CR3-011), phone and Arabic (SCR-004, SCR-005, SCR-007, SCR-006, SCR-012, W1-011), SCR-001, SCR-008, SCR-009, SCR-011,
   SCR-014, SCR-018; search by Arabic digits and plain numbers (SCR-016, with R3's parser); SCR-017 with CR4-002.
4. The clickable-words rule, once the owner settles it (`SCREENS.md`).
5. CR3-002: the wording check sees the screens' own text.
6. Proof: the screen runs (M11) repeated; the live suites.

### R6. Launch configuration and security (M, beside R2 to R5)

Settings and small code changes, each on Test first; on Production only on the owner's command each time.

1. SEC-A001 (MFA required for customs and Sila's staff), SEC-A002, SEC-A003, PST-012 (keys never for staff or customs
   seats), SEC-A005 (a separate app login with insert-only audit), SEC-A006 (FILES_KEY), SEC-A007 (ClamAV),
   SEC-A008 and SEC-A020 (a real mail transport; SPF, DKIM, DMARC on sila-trading.com), SEC-A004, SEC-A010,
   SEC-A012 to A019, A022 to A026.
2. CR4-009 (db:reset guarded by onProduction), CR2-001, CR4-011, CR4-001 and CR4-003 (screening and registry before
   screening goes on), CR4-002.
3. Retention: PST-004, PST-005, PST-006, SEC-A013, WRD-030 (purges built to the privacy notice, or the notice
   changed).
4. Proof: M10 routes rerun; a restore drill on Neon on a new branch, timed (SEC-A009).

### R7. The public word (S, beside any release)

WRD-001 (the legal entity, once the owner names it), WRD-002, WRD-003, WRD-004, WRD-005, WRD-006, WRD-010, WRD-011,
WRD-012, WRD-013 (the business plan, the owner's), WRD-026, WRD-027, WRD-031, WRD-032, WRD-037, and the lows.

### R8. Gaps that the MVP decision puts in or out (sized after the decisions)

FUN-001 exports, FUN-002 documents created in Sila, FUN-003 records and reports, FUN-004 the broker's desk work and
billing, WRD-026 pricing, SCN-001 (closing a file with goods at sea), SCN-003 (goods that can't be cleared), SCN-004
split payments, SCN-008 refunds, LKW-012 exemptions, LKW-018 GCC-EFTA origin, LKW-002 advance rulings, AGT-003,
AGT-010, AGT-021 (the agencies' own instruments and lists), RUN-010, RUN-011.

## 3. The critical path to Production in Kuwait

1. The owner's decisions that block code: `OWNER-DECISIONS.md`, the first group (legal entity, hosting, MFA policy,
   HLD-001, the release reference, the MVP scope).
2. R0, then R1 and R2: the rules and the declaration, which customs and brokers rely on.
3. R6 beside them: settings first on Test.
4. The move to hosting in Kuwait (SEC-A011): a provider chosen, the data, the files and Keycloak moved, a restore
   drill performed there.
5. A penetration test on the Kuwait host by an outside firm; its findings fixed.
6. R3, R4, R5 complete the MVP definition; R7 any time.
7. Production with real companies, on the owner's command.

Beside it, not on it: the research brief for Fawaz (`RESEARCH-BRIEF.md`), the broker questions
(`BROKER-QUESTIONS.md`), the agencies' wave 1 desks once agencies act on Sila.

## 4. The consolidation tail

From `docs/build/CONSOLIDATION-ROADMAP.md`, placed in the releases that touch the same files:

1. The 4 notices outside the act and event tables, and the 19 fallbacks on the event table: R5 (with ACT-003).
2. The 19 sentences composed by hand and the 132 values still made in code: R5 (with CR3-002).
3. The 307 messages moved as written: R7.
4. The agencies' notices: when agencies act on Sila.
5. The 2 document names the library gives to two documents: settled in consolidation phase 9 (CONS found no shared
   name left in `library.ts`).

## 5. What this audit did not reach

`COVERAGE-OF-THIS-AUDIT.md` lists it in full. In short:

1. Code read line by line: 59,416 of 108,669 lines (55%). The server is 96% read, the screens 70%, the rules core
   only 34%. The rest of the core was read in part or only by the probes that exercised it; 82 files were not read.
   A second pass on the core belongs inside R2 to R4, file by file, as each is touched.
2. The browser runs of states the demo can't reach: bank-held documents off Sila, goods consigned to a bank, agencies
   acting.
3. The sources only reachable from Kuwait (`RESEARCH-BRIEF.md`), and the ICC texts (graded Practice).
4. 12,280 matrix rows are "works, unproven": the code has them, but no test or run proves them yet. FUN-016 and the
   release run's live suites close most of them.
