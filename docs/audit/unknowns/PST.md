# Unknowns and limits of agent PST (M14, M17), 6 December 2026

## How the sources were read

1. **The Russian fork's answers.** Read with the Artifact tool (version 1796234668-b452, "Sila: which of the 201
   findings to address (QA 02.12.2026)"). The artifact has no "FIX", "OPS", "M" or "RU" labels: its verdicts are Yes
   134, No 44, Later 8, Prod 8, Plan 7. Read as: FIX = a Yes on Sila's shared core (server, reader, documents, banks,
   flow); OPS = the 8 Prod items; not findings here = Yes items on Russian law, data and forms (RC, CA, CW, RG,
   DT-05/06, RL-01, LB-03/10, RF-04/07, PP-05 ...), and every No, Later and Plan. 99 rows are in M17 (91 FIX, 8 OPS);
   the other 102 are left out by that reading. The lead may want a different cut.
2. **Omar's audit.** His handover and developer file are not in the repository. 58 commits from 34ba618a to 083a3164
   rebuilt into 59 finding rows (DEC-04, DEC-05 and DEC-07 among them) plus 4 commits without an id and 19 waiting ids. Every core-lane test those commits added was run, one
   file at a time: 46 files, all passed. The db-lane tests were not run (audit rule): withdrawn, declaration-number,
   large-invoice, screening, idempotency-key, maintenance-lost-update, sweep-named, sila-permissions,
   db-connection-lost, secret-change, slice-load, accounts-hardening, admin-routes, duplicate-race.
3. **Omar's waiting list.** PRC-09, SEC-04, SEC-05, ARC-02 to ARC-10, PLN-02, PLN-05 to PLN-09 and LWG-01: no
   description anywhere (git log --all, docs, research, code comments, every branch of this clone). Listed as unknown.
   A lead, not evidence: his ARC-01 is the fork's AR-02 and his ARC-12 the fork's SEC-18, so ARC-02 to ARC-10 may be
   the fork's AR-03 to AR-10 (pagination, pack from one file, background recheck, cost-based limit, migration lock,
   object storage and backups, idempotency, monitoring). Only Omar's file settles it.
4. **History before 30 November is not in this clone** (shallow: the oldest commit is cbb9cc5e). Earlier fixes are
   proved by the test or the code at file:line, never by a commit; "the commit" is given only for release0's own.
5. **"Fixed (record only)": 136 rows.** The earlier audit records the fix and names no test or code this agent could
   check in the time (mostly wording and screens: AUDIT-15NOV N items, research/12, 14, 19, FINDINGS F-numbered fixes,
   DEFECTS' by-hand table). They need M11 (screens) and M12 (words) to confirm or reopen.
6. **Walk-proved rows** (JOURNEY-AUDIT, EBL-AUDIT, BANKS-AUDIT, PATHWAY-AUDIT, DEFECTS gaps 3-4, FINDINGS walks): the
   walks were not run here (audit rule: no walks); they stand on CI's release run 421 of batch II and the walk record.

## Unknown rows, and what would settle each

1. RU-RC-10, M14-R-sanctions: whether Kuwait publishes its own designations list (the committee for UNSC 1373) that
   screening should read. A search, then the source's URL; research brief.
2. RU-WL-12: customs' "reviewed" mark is never reset when a document is replaced (`actions.ts:7093-7105`). Whether the
   officer is told of the new version some other way: a by-hand run (M9/M11).
3. RU-DR-09: no PDF worker; whether a large filing package blocks other requests: the load test in M15.
4. RU-DR-14: a NUL character in a command's text; Postgres JSONB refuses `\u0000`: a db-lane probe.
5. RU-LB-18, RU-DR-04: two tabs opening the same file make two files: a by-hand run.
6. RU-RD-02, RD-03, RD-05, RD-06, RD-08, RD-09, RD-12, RD-13, RD-17, RD-18, LB-05: the reader, off on Test: M7.
7. RU-DOP-01, DT-01, WL-09, LB-11, DT-04, DR-10: the declaration sheet's documents and values: M7 and M11.
8. RU-SEC-06, SEC-17: M10.
9. WG-7.1, 7.2, 7.4, 7.6, 7.7 ("to build", 27 October): not traced on release0; each needs a test or a run.
10. WG-4.1 to 4.7, REGGAP-K8, NOV-BQ: broker questions; BROKER-QUESTIONS.md.
11. READY-1, READY-4, READY-5: Render's plan, a pen test record, the PDF seal certificate: hosted settings (not read).
12. M14-T-blob_chunks: whether files stored before encryption ("pg") remain on Test or Production: one read-only count.
13. M14-R-tariff, M14-R-fx, M14-R-law-table, M14-R-posts: as-of dates and secondary sources stated; the primary texts
    are in Kuwait (customs' tariff file, CBK's rate rule, MicroClear's office codes): research brief.
14. EBL-D6: whether the owner answered "open account: the seller endorses at shipment"; not found in RUN-PLAN.
15. MRL-R15-29-LOGGED: the "Logged, not changed" blocks of runs 15 to 29 (MANUAL-RUNS-LOG.md:913-1468) are one row;
    not enumerated item by item.
16. NOV-GT-1..77: matched to Sila's test groups by the HS codes the row names and the body (scripted); whether each
    group's tests equal the row's tests was not compared. 37 match a specific group, 40 only a body's catch-all group.
17. NOV-TX: an instrument counts as landed when its number and year are in `law.ts` (scripted), or for four texts held
    as files; 16 not found, among them Law 110/2015 (the GCC anti-dumping law Sila's measures rest on) and MOH
    Resolutions 341-345 and 387-389/2025: for M1.

## For OWNER-DECISIONS (not findings: the owner decided)

1. PLN-01 and 0fc2aa6a: the home page keeps "every document verified at its source" and "anyone can prove a document is
   genuine" (owner, 5 December), while Verify now says only "unchanged since it was uploaded" because Sila doesn't check
   a document with its issuer. The law and principle 8 vs. the owner's wording: evidence for the owner.
2. 15NOV D1 and TEXT-TL3: the goods title differs by language (PLATFORM-REVIEW 6.8); the owner kept the titles (15 Nov).
3. The owner questions MRL-M4 to MRL-M149, the runs' R15-19, R19, R21, R28, R29 questions, and V2, V3, V6, V14, V17,
   V18, V20, V23, V25, V26: open, no D-row answers them (grep of RUN-PLAN.md).
4. R19-D1 (contrast) is a theme change the owner was asked to approve on 2 October (PST-003).
5. R19-D5: explainer boxes "kept for now" against the design rules.

## Not reached

1. M17: Fawaz's December records (657, T1-T13) are agent W1's; research/24 and 25 (named in the prompt's §2, not in
   this brief) not rowed.
2. M17: the November research's 841-circular list and 114 derived bans as one row each (M1 rows the circulars).
3. M14: per-field rows (each table is one row with its fields' purpose); readers checked against `projection.ts` by
   reading, not by a run per party.
4. Hosted: no Render setting, Test or Production database row (bans reviewed on Test, suggestions, blob storage kinds)
   was read. customs.gov.kw was fetched once from this audit's network (a public government page, read only).
