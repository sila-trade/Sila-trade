# To verify: suspected, not proved

Completion audit, 6 December 2026 (agent CONS). What the groups suspected and could not prove (PROMPT §3 rule 6), with
what would settle it. Each item keeps its group's id (`unknowns/<group>.md`, item number). Status, in brackets:

1. **[Open]** not settled;
2. **[Proved: id]** a later group proved it; the finding is in `REGISTER.csv`;
3. **[Dropped: by]** a later group showed it is not a defect;
4. **[Answered: where]** a read or a document settled it;
5. **[Moved: where]** it belongs to another hand-back file (an owner decision, a research task, a broker question).

Paths are relative to the repository; probes are in the session scratchpad's `audit/<group>/`.

## A. The rules core (`web/src/lib/sila`)

1. **[Dropped: CR8 settled 1, CR5 1] CR1-1** A transport document without a date crashes the credit pre-check
   (`bank.ts:401, 434`). No path stores a bill, air waybill or consignment note without a date (`addDocument` runs
   `entryProblem`; `attachEbl` only places a dated eBL).
2. **[Dropped: CR5 2] CR1-2** `renewPaper` skips `canKeepPapers`: only a holder's own company acts, and only trading
   companies, brokers, carriers and banks hold papers. The rule's place is still `policy.ts` (one line).
3. **[Dropped: CR5 4] CR1-3** A credit drawn on another file in another currency counts as nothing drawn: such an
   invoice fails its own credit check; the count is conservative.
4. **[Open; mechanism proved by CR5 3] CR1-4** A currency the day's rate table drops keeps its old rate under the new
   date (`tariff.ts:970-973`); after a restart it has none. Settle: a month of `ref_fx_rates` on Test (read only):
   does the Central Bank's source ever drop a currency it published the day before?
5. **[Proved: CR5-002] CR1-5** The seller's new collection amounts rounded to the cent.
6. **[Open] CR1-6** The circulars' file, once failed, is never loaded again (`kb.ts:35`). Settle: what reads
   `circulars` and what it shows when null.
7. **[Open] CR1-7** The items' CIF on the sheet may not add up to the customs value where the invoice's total differs
   from its lines (`filing.ts:118`, `value.ts:225`). Settle: three lines, the total one unit off; compare box 28's sum.
8. **[Moved: RESEARCH-BRIEF T36] CR1-8** No notional insurance in the customs value when the buyer didn't insure.
9. **[Open] CR1-9** Who reads the banks' dealings (`view.ts:445-447`): every bank on a file reads the money stages;
   an applicant-only step is matched to a bank by its short name. Settle (M10): a seller's bank and an importer's bank
   on one file; two banks with one short name.
10. **[Answered: owner decision, CR5 6] CR1-10** `examineBy` is dead code by the owner's 6 November decision; it and
    the comment at `actions.ts:4569` go (OWNER-DECISIONS OD-14).
11. **[Open] CR1-11** 27 refusals and 6 flags written as literal bilingual strings in `procedure.ts` and 2 in
    `actions.ts`. Settle: run `check-wording.mjs` and compare with CONSOLIDATION-ROADMAP row 27's 19.
12. **[Dropped: CR5 7, low] CR1-12** A draft's maturity reminder only on days 7 and 1: the round runs once a Kuwait
    day and resumes a half-done day; a whole day down skips it.
13. **[Moved: OWNER-DECISIONS OD-21] CR1-13** Commands with no `policy.ts` call (classified by CR5 8: no real gap).
14. **[Open; partly answered by CR6 1] CR1-14** The core's defaults are the demo's (`env.ts:43` `fabricate: true`,
    `eblOn()` on unless set). The seed paths build with `fabricate` on and their stored documents pass with it off.
    Settle: every server entry point (jobs, `server/scripts`) sets `fabricate: false` before any command.
15. **[Open] CR1-15** `approveBlockers` matches a missing transport document by its English label in a sentence
    (`procedure.ts:350`); a capitalised label adds the "no arrival" refusal twice. Settle: a file whose transport
    document is the first missing row; count the refusals.
16. **[Open] CR5-own-1** The bank is e-mailed on every round after an accepted draft matures (`actions.ts:6890-6893`).
    Settle: the probe on a collection file, counting `reminder.draftMatured` over three rounds.
17. **[Open; Moved: OD-07] CR5-own-2** `recordAfterFiling(release)` records customs' release while a full ban holds
    (switched off). Settle: publish a ban on a filed file's line, then record the release through it.
18. **[Open] CR5-own-3** A release day before the goods arrived on a file filed before arrival
    (`actions.ts:6599-6602`). Related: OD-02.
19. **[Open] CR5-own-4** `eblToPaper` while an amendment is open (CR5-005's class).
20. **[Open] CR5-own-5** A broker whose appointment ends keeps its open requests, the documents released to it and the
    codes it confirmed (`brokerOff`, `actions.ts:5677-5703`). Settle: end an appointment on such a file; read the
    broker's view and its request links.
21. **[Open; Moved: OD-18] CR5-own-6** An approved, unfiled declaration keeps a broker whose appointment ended. Law to
    read: CCL Arts. 108-110 (whether an approval survives).
22. **[Answered: CR12 settled 1] CR5-own-7** Changing the post after the file reached customs: every officer still
    sees it; customs gets no notice (OD-19).
23. **[Answered: CR12 settled 2] CR5-own-8** The sheet stores only the preparation record; the approval reads the file
    as it is (CR5-001, CR8-001, DOC-001).
24. **[Open; checks answered by CR6 2] CR3-13 and CR6-2** An Incoterm stored with typed spaces: every check reads it
    through `incotermOf`; `correctDetails` (`actions.ts:3295, 3491`) still compares the raw text. Settle:
    `correctDetails` on a file opened with "CIF  Shuwaikh" and the same terms: expect no history line.
25. **[Moved: OD-15] CR6-3** The routing rule's NEVER against sending a document on.
26. **[Open] CR6-4** The monthly brief counts no agency measure (`brief.ts` SIGNALS has no `measure`). Settle with
    agencies on: publish a measure, then `briefOf`.
27. **[Open] CR6-5 and CR9-10** A name read from a document matched to the wrong party when names nest
    (`form-reading.ts:43-53`, `namedAs`, `sheet-props.ts`), never marked doubtful. Settle: `withReading` on a bill to
    "Al Bahar Trading Co." with "Al Bahar" the forwarder on the file.
28. **[Open] CR6-6** The inbox calls a party with no part on the file "Customs broker" (`inbox.ts:73`).
29. **[Open] CR6-7** A cycle in `stepsAfter` would push an undefined step (`process.ts:307-312`). Settle: a check
    over every walk's step list.
30. **[Proved: CR7-005, DEF-002] CR7-8** Two-decimal rounding in the rules core.
31. **[Open; partly proved: DEF-005, CR10-005] CR7-9** Arabic-Indic digits: the screens' and the core's places are
    proved; whether the reader (`server/src/reader`) and the server normalise them the same way is open.
32. **[Open] CR7-10** `planAgency` takes a booking without a place (`actions.ts:7394-7410`), before agencies act.
33. **[Proved: CR12-011] CR8-own-1** `answerQuestion` on a cancelled file.
34. **[Open] CR8-own-2** `setIndustry` changes the industrial exemption certificate without rechecking the files that
    rest on it. Settle: record PAI's exemption, then `setIndustry(null)`.
35. **[Open] CR8-own-3** `publishBan` with a future issue day, or the same reference twice: two measures and two
    notices. Settle: publish one circular twice; publish one dated next month.
36. **[Open] CR8-own-4** Agency sample and result days unchecked (switched off). Settle: results dated before the
    sample.
37. **[Moved: RESEARCH-BRIEF T19] CR8-own-5** One GCC certificate covering goods of two States.
38. **[Open] CR8-own-6** `appointBroker` signed again while another brokerage's draft exists (CR8-001's root).
39. **[Open] CR8-own-7** `pickAccount` after the importer's bank paid: does the change reach any bank screen?
40. **[Moved: OD-60] CR9-1** Sports exhausts on every 8708.92 line.
41. **[Open] CR9-2** Tobacco seed for sowing: 1209.99 or 1207.99 (HS Explanatory Notes to 12.07 and 12.09; readable
    from here). Needed for CR9-004's fix.
42. **[Moved: OD-88] CR9-3** Airlines' IATA codes refused as carrier codes.
43. **[Open] CR9-4** BIC: ISO 9362:2014 allows digits in the first four characters; `validBic` takes letters only.
44. **[Open] CR9-5** UK company numbers with prefixes such as "R0" fail `diligence.ts:181`. Settle: Companies House's
    prefix list.
45. **[Open] CR9-6** The dangerous goods declaration offered for chemicals only (`library.ts:363`); lithium batteries
    (IMDG Code 3.3 SP 188, UN3480, UN3481) need one. Settle with the IMDG and IATA texts; broker question B-DOC-3.
46. **[Open] CR9-7** `kybStatus` reads "verified" once `kyb.since` is set (`kyb.ts:126-135`). Settle: a revoked
    verification.
47. **[Moved: BROKER-QUESTIONS T13-047] CR9-8** GAFTA preferences for Syria.
48. **[Moved: RESEARCH-BRIEF T37] CR9-9** Kuwait's banks against CBK's chart.
49. **[Fixed: CR2-003] CR12-own-1** On the server, cancelling the earlier of two files with the same paper may fail
    (`slice.ts` loads the other read-only; `persist.ts:36` throws). Settle: a db-lane test cancelling SF-26-0353 with
    SF-26-0416 present. Related, proved: CR12-001, CR2-003.
50. **[Open] CR12-own-2** A bank's release or guarantee can't be dated before the opening except on a paper bill
    (`policy.ts:982`).
51. **[Open] CR12-own-3** Checks that read today's date run again only on an act or a restart (`recheckFiles` at start
    only). Settle: a file without an ETA and a certificate valid to tomorrow; move the clock two days.
52. **[Open] CR12-own-4** `receiveEbl` sets a holder that isn't a party to the file (`actions.ts:1994`).
53. **[Moved: RESEARCH-BRIEF T27] CR12-own-5** Food expiring on its arrival day counted as lapsed (Res. 6/2023 Art.
    17).
54. **[Open] CR12-own-6** `blComplete` needs packages on every line: a bulk eBL could not be issued
    (`engine.ts:3136-3139`).
55. **[Moved: OD-18] CR12-own-7** A brokerage closes with an approved declaration not filed (seen in the probe).
56. **[Open] CR12-own-8** KUCAS report quantity summed across units (`engine.ts:1939`).
57. **[Open] CR12-own-9** SF-26-0389's seeded shelf-life detail names a date on no document (W1-010's class).
58. **[Open] CR12-own-10** `conformityOf` replaces only the first " or " (`tariff.ts:885`).
59. **[Open] CR12-own-11** A corrected document on the earlier file leaves the later file's duplicate check as it
    was (`actions.ts:1597`; CR12-001's root).
60. **[Open] DEF-1** `samplesClaimNow` and `sheetDutyNow` add two invoices' lines across currencies at the first
    invoice's rate (DEF-001's class). Settle: a no-commercial-value file with two invoices in two currencies.
61. **[Open] DEF-2** `recordIndustry` after the declaration is prepared (likely DEF-004). The seed importer holds no
    PAI certificate.
62. **[Open] DEF-3** `dropInvoice` and `recordExemption` after the declaration is prepared.
63. **[Moved: OD-20] DEF-4** An account e-mail that timed out is never sent again.
64. **[Open] DEF-6** An upload cut off on the wire (the route reads the whole body first: `routes/api.ts:413-445`).
65. **[Open] DEF-7** Two processes running due diligence at once: double outside calls (`diligence.ts`).
66. **[Open] HLD-TV1** `no_invoice` (`actions.ts:385`): no opening lacks the first invoice and packing list; read
    `catalog.ts`'s baseline rules to settle whether the guard is dead.
67. **[Open] HLD-TV2** `client_names_supplier` and `importer_draws` in `correctDetails`: why the probe was refused
    `not_importer` first, and whether pre-O15 files on Test or Production still have a broker as `createdBy`.
68. **[Open] HLD-TV3** 69 refusal codes never provoked; `walk-coverage.mjs` in CI's release run, extended to refusal
    codes, would say which ever fire (W1-018, G8).
69. **[Open] HLD-TV4** `supplier_delivers` under DAP and DPU: Incoterms 2020 B7 puts import clearance on the buyer;
    do the screens say who bears it?
70. **[Open] HLD-TV5** Entry-rule branches with no named test (`entry-rules.ts:162-201`); the credit's insurance cover
    capped at 200% (`:201`), where UCP 600 Art. 28(f)(ii) sets a floor of 110% and no ceiling.
71. **[Proved: W1-001] CR3-10** The importer's lead at sea; its cause in `workflow/acts.ts:683` still to read.
72. **[Answered: CR6 1] CR3-11** The seed's bills fail the consignee check without fabricated documents: no hosted
    path seeds that way.
73. **[Open] CR3-12** Refused commands kept under their key and replayed (DAT-13's design): whether a refusal should
    be stored at all. See also C.3.
74. **[Open] CR10-9** Whether the approval or the filing package re-check the codes a broker confirmed (CR10-002).
75. **[Open] CR10-10** The admin home's counts read the whole state; whether a live admin seat's projection holds
    every company and verification.
76. **[Open] U-RUN-08** Seed files that don't hold together, seen in passing (W1-010's class): Izmir reminded of three
    overdue documents on SF-26-0405 while its link still asks it to accept the order; PAFN's seeded notice sends
    SF-26-0398 to Shuwaikh though it flies to the airport; SF-26-0398's delivery order from Al-Mirqab Brokerage; Al-Wafra
    "Booking confirmed" and still able to decline it.

## B. The server (`server/src`, `server/scripts`)

1. **[Open] CR2 U-01** Migration 0027 rewrote `shipments.data` outside the ledger; a changed file reads as tampered.
   Settle: `GET /api/ledger/check` on Test as Sila's admin (read only). CR4: still open.
2. **[Proved: CR4-011] CR2 U-02** Keycloak sign-ins deleted before the command commits.
3. **[Dropped: CR4] CR2 U-03** A refused daily e-mail blocks the round: `sendDigests` has no refusal.
4. **[Proved: CR11-008] CR2 U-04** E-mails dropped after two hours never reported.
5. **[Open] CR2 U-05** The same English subject twice to one address in 30 minutes held for good (`mail/burst.ts:57-59`),
   request links included. Settle: two different requests e-mailing one party on one file within 30 minutes (CR11
   couldn't reach it: no e-mail queued on SF-26-0412, customs refused on SF-26-0405).
6. **[Proved: CR4-010] CR2 U-06** A failing sanctions list fetched every two minutes.
7. **[Proved: CR11-011] CR2 U-07** "A day" limits count UTC days.
8. **[Dropped for `removeOrg`: CR11; CR2-003 stands] CR2 U-08** Other commands meeting CR2-003's read-only file.
   `deleteShipment`'s second load is writable.
9. **[Proved: CR11-009] CR2 U-09** A DCSA job leased again for ever.
10. **[Dropped: CR4] CR2 U-10** The chain recorder missing a change: the sum of versions only grows on a live file.
11. **[Dropped: CR11] CR2 U-11** `kybCarried` sharing its key space: a caller's own choice, its own cost.
12. **[Dropped: CR11] CR2 U-12** The tariff search passes `%` and `_`: public data, capped at 50.
13. **[Open] CR2 U-13** Stopping may cut an e-mail in flight (`main.ts:164`, three senders); `main.ts` not read by
    CR4 or CR11.
14. **[Proved: CR11-010] CR2 U-14** A download ends short without an error.
15. **[Open] CR4-own-1, 2** Screening misses chains and cross-script names (moved: OD-87); beside CR4-001.
16. **[Dropped: CR4] CR4-own-3** The hooks' "invitation stops" step matches nothing; every acceptance path refuses a
    person who left.
17. **[Open] CR4-own-4** `/api/auth/invite/accept` sets `people.user_id` without `user_id is null`
    (`routes/auth.ts:513`); no path makes two live invitations for one seat.
18. **[Open] CR4-own-5** `refresh-tariff.ts compile` reads any duty text with "FREE" (or إعفاء) as 0%, and PAI's codes
    lose trailing zeros; latent for the next refresh.
19. **[Open; Production answered] CR4-own-6 and CR3-9** `SANDBOX` has no Production guard in `config.ts`. Production
    runs with `SANDBOX` not set (HOSTED-SETTINGS §2), so nothing is exposed today; the missing guard stays.
20. **[Open] CR4-own-7** Keycloak token calls have no time-out (`auth/oidc.ts:98`, `kc-admin.ts:17, 36`).
21. **[Moved: OD-65] CR4-own-8** The integrity brief and PDFs in English only (Arabic becomes "?"; SCR-003 proved the
    PDFs).
22. **[Open] CR11-own-1** `asShown`'s character class (`reader/rules.ts:911`) is a range from "/" to U+066C; latent.
23. **[Open] CR11-own-2** MT700 40E read from text drops "URR" ("UCPURR LATEST VERSION").
24. **[Open] CR11-own-3** DCSA endorsement chain sends every step as `ENDORSE_TO_ORDER`, `transferred` left out
    (`dcsa/carrier.ts:128-131`); interop off.
25. **[Open] CR11-own-4** A carrier's `SURR` for a request Sila marked failed still surrenders the eBL
    (`dcsa/carrier.ts:178`).
26. **[Open] CR11-own-5** `check-values.mjs` and `check-facts.mjs` miss values written another way.
27. **[Open] CR11-own-6** `text-audit.mjs` gate D1 ("Sila deciding") reads the English only.
28. **[Open] CR11-own-7** `reader-samples.ts` makes container numbers that fail ISO 6346 nine times in ten.
29. **[Open] CR11-own-8** `/register/` (an invitation's token in the query) not in `PRIVATE` (`http/search.ts`).
30. **[Open] CR11-own-9** `dcsa/td.ts` clips names, cities and streets silently.
31. **[Open] CR10-7** `inviteOrg` and `addMember` accept a malformed address unless the route's schema refuses it.
    Settle: `POST /api/commands/addMember` and `handOver` with "not-an-email".
32. **[Open] CR10-8** `/api/admin/people/delete` takes any person id: confirm deleting a customs officer's account this
    way is intended.
33. **[Open] PST RU-DR-14** A NUL character in a command's text (Postgres JSONB refuses it): a db-lane probe.
34. **[Open] PST RU-DR-09** No PDF worker: does a large filing package block other requests? The M15 load test.
35. **[Open] SEC U5** A consistent rewrite of the evidence ledger by the app's own login, undetected while anchoring is
    off (careless rewrites were detected). Settle: a script that rewrites one file's chain with recomputed hashes and
    runs `/api/ledger/check`; then with anchoring on a local chain. Rows KW05, TH29.
36. **[Open] SEC U8, U12** Keycloak's stored password hash and the breached-password list `sila.txt`; whether the
    e-mailed signing code to a bank is stored hashed.

## C. Screens: browser runs on the local stack (`release0`)

1. **[Open] CR3-1, W1-TV1, FIND-73** The 401 in the console on every signed-in page (PLATFORM-REVIEW §6.6): `/trade/`
   signed in, DevTools Network with "Preserve log": the URL, initiator and status.
2. **[Open] CR3-2, CR7-4** Escape and focus with a dialog and the sign drawer (or a document) open together.
3. **[Open] CR3-3** A second press within five seconds after a refusal replays the old refusal
   (`lib/live/keys.ts:131-137`).
4. **[Open] CR3-4** The file's status shown twice (header badge and lead) in every stage.
5. **[Open] CR3-5** A 200-page PDF on a 390 px phone (`components/live/original.tsx:158-179`).
6. **[Open] CR3-6** The customs desk switching posts after a failed `wantPosts`.
7. **[Open] CR3-7** Arabic at 390 px on the sign drawer (the signer's name truncated; method labels outside the
   catalogue, CR3-002).
8. **[Open] CR3-8** The login page's tagline at physical left in Arabic.
9. **[Open] CR7-1** The supplier's "Update" greyed with no reason on its link (CR7-001 on screen).
10. **[Open] CR7-2** Which refusals reach the document form after its own checks pass (CR7-006 item 5).
11. **[Open] CR7-3** Tabs without arrow keys on Messages, with a screen reader.
12. **[Open] CR7-5** The telex release reference prefilled with the tracking number (CR7-011 in practice).
13. **[Open] CR7-6, 7** The server's filing package PDF with a partial invoice, and a GCC claim not met on it
    (CR7-003 parts 1 and 2).
14. **[Open] CR10-1** The bill's decimal typed by hand (CR10-001 on screen); CR10-2 the number fields' phone keyboard
    at 390 px.
15. **[Open] CR10-3** Customs' "ask for a corrected document" on a cancelled file.
16. **[Moved: OD-89] CR10-4** The agency desk keeping arrived files.
17. **[Open] CR10-5** Two look-ups on the verify page in quick succession on a slow network.
18. **[Open] CR10-6** The goods picker's "first 10 lines" when exactly 10 match.
19. **[Open] W1-TV4** How customs' card labels a row from an optional rule (SF-26-0415's KUCAS report): required or
    optional (beside AGT-001, OD-62).
20. **[Open] SCR-TV1** The home page at 390 px: 3,000 px of empty space in a full-page capture; likely sections that
    rise on scroll. Check on a phone and with reduced motion.
21. **[Open] SCR-TV2** Seven links with no accessible name on the declaration sheet's "Or attach each document on its
    own" list.
22. **[Open] SCR-TV3** SF-26-0398 (air): "Airport of arrival, Box 20" empty while the post is the airport (M7).
23. **[Open] SCR-TV4** The shipping line sees the importer's payment terms and step list on SF-26-0377: need to know
    (M10).
24. **[Open] SCR-TV5** "Record the originals received" on SF-26-0418 opened nothing (W1-001's button).
25. **[Open] SCR-TV6** The papers page's "View" buttons the probe couldn't press.
26. **[Open] SCR-TV7** The duty exemption, the guarantee and other `guide.tsx` words reachable only through SCR-001's
    invisible word.
27. **[Open] DEF-5** DEF-007's five screens traced, not run.
28. **[Open] PST RU-LB-18, RU-DR-04** Two tabs opening the same new file make two files.
29. **[Open] PST RU-WL-12 [Proved: DOC-002, CR8-002]** Customs' "reviewed" mark not reset by a replaced document;
    whether the officer is told some other way stays to see on screen.
30. **[Open] ACT-U7** The Arabic leads and step lists not compared with the English (`planFor` read in English only).

## D. Hosted systems and operations (read only)

1. **[Answered: HOSTED-SETTINGS] SEC U1** Render's live settings for Test and Production: read on 6 December (all
   four services; `FILES_KEY`, `APP_DB_ROLE`, `MONITOR_TOKEN`, `STORAGE_LIMIT_MB` not set; `CLAMAV` off; mail through
   Gmail; `SANDBOX` on Test only; 0.5 CPU, 512 MB, Frankfurt). SEC-A004 to A008 stand on them.
2. **[Answered: LKW-006 lead note, HOSTED-SETTINGS] W1-TV8** Whether the November PAFN chains were reviewed on Test:
   Test's `measures` holds 2 demo measures only.
3. **[Open] W1-TV2, REVIEW-ITEMS A.15** CI's release run on `release0` (a19b447e): GitHub's API was refused through
   the proxy. Settle: the Actions runs for that commit.
4. **[Open] SEC U2** TLS on the hosted platforms (versions, ciphers, certificate, HSTS, OCSP): a scan by the owner.
   Rows M10-asvs V9.1.1 to V9.1.3, V9.2.1, V9.2.4, V13.2.6.
5. **[Open] SEC U3** Neon's plan, its restore window, its backups' encryption and region: the owner's console. Rows
   OP15, OP16, V8.1.6.
6. **[Open] SEC U4, OP33, OP34** Costs per month today and at launch: the owner's invoices and the Kuwait host
   (OD-35).
7. **[Open] SEC U7** An eBL's title moved through a holder's e-mailed link, and by a stolen link (TH12).
8. **[Open] SEC U9** Whether the hosted Keycloak realms carry the repository's settings (brute-force protection,
   password policy, `sslRequired`): each admin console.
9. **[Open] SEC U10, OP30** Whether the nightly load workflow runs and passes on `main`.
10. **[Open] SEC U11** 129 of M10-asvs's 183 "works and right" rows rest on reading only ("[read, not run]").
11. **[Open] SEC U13** Subdomain takeover exposure of `sila-trading.com` beyond the apex, `www` and TXT.
12. **[Open] PST M14-T-blob_chunks** Whether files stored before encryption ("pg") remain on Test or Production: one
    read-only count.
13. **[Open] OP15, OP16, OP32** The hosted upload limit, a busy broker's monthly growth on real files, and the cold
    start of a sleeping service.
14. **[Open] U-RUN-05, U-RUN-06** ClamAV on (no stack with clamd here); a red health check reaching the admin (needs a
    mail transport stopped).
15. **[Open] PST READY-1, READY-4, READY-5** Render's plan record, a penetration test record, the PDF seal
    certificate.

## E. Law, rulebooks and the research (readable from outside Kuwait)

1. **[Open] V-INT-1** Whether the bill drafted in Sila carries Arabic (read its PDF in both languages). The law half
   (Art. 176(2)'s reach) is RESEARCH-BRIEF T33.
2. **[Open] V-INT-2** Kuwait's accession to the 1968 Visby Protocol and the 1979 SDR Protocol (depositary: Belgium).
   `law.ts:323` records the Hague Rules 1924 (accession 25 July 1969) without the text.
3. **[Open] DOC M7-G-14** Whether Kuwait is party to the CMR Convention (UN treaty collection), so whether Art. 6's
   particulars bind a road note into Kuwait.
4. **[Moved: RESEARCH-BRIEF T32] V-INT-3** Law 20/2014 Arts. 2, 3 as replaced by Decree-Law 148/2025.
5. **[Moved: BROKER-QUESTIONS K-INT-7] V-INT-4** URC 522 Art. 26(c)(iii) "within 60 days".
6. **[Open] V-INT-5** MLETR Art. 12: no independent assessment of reliability exists (audit, P&I, ISO 27001).
7. **[Open] V-INT-6** The Incoterm place typed with its spaces (`entry.tsx`): no test of its own (PROMPT §2).
8. **[Moved: RESEARCH-BRIEF T37] V-INT-7** Kuwaiti banks and eUCP.
9. **[Open] V-INT-8** ISBP 821 paragraph numbers in the code (E5, E6, E25, E26): the ICC text isn't held.
10. **[Open] LKW-C1** The research's A9 file names swapped (Law and Rules of Implementation, both languages).
11. **[Open] LKW-C2** In-force status of every ban row in M1-circulars derived from the list's chains, not read;
    LKW-006's 30 rows may shrink (T14).
12. **[Open] LKW-C3** M1-circulars' 635 "not applicable" rows rest on subject-line classes: read a sample of 30.
13. **[Open] LKW-C4** M1's Commercial Code (771) and Maritime Law (333) rows verdicted by chapter range.
14. **[Open; related proved: DOC-001] LKW-C5** Whether `correctDetails` is refused after the filing (CCL Art. 49;
    M2-HU-SEA-15). DOC-001 proved a corrected document after filing changes the sheet.
15. **[Open] LKW-C6** Who sees the declaration sheet (CCL Art. 51; `sees.ts:31`): no test asserts the supplier and
    banks never see it.
16. **[Proved: W1-001] LKW-C7** PLATFORM-REVIEW §6.1's lead at sea.
17. **[Moved: BROKER-QUESTIONS B-WRD-3] LKW-C8** The duty payment request on eServices said on an ordinary file.
18. **[Moved: RESEARCH-BRIEF T22] LKW-C9** GCC-Singapore.
19. **[Moved: OD-73] LKW-C10** Retention in years.
20. **[Open] AGT-C (screened rows)** 765 M1-agencies rows "not applicable" by a keyword screen; read the screened rows
    of Law 42/2014 (105), Fire Force Law 13/2020 (111), CITRA Law 37/2014 (56) and its regulation (40).
21. **[Moved: RESEARCH-BRIEF T29] U-AGT-10, U-AGT-12** Quad bikes; toys.
22. **[Moved: RESEARCH-BRIEF T34] U-AGT-11** Agency 11 on boats.
23. **[Open] W1-TV3** G7 by measure, not by name: `walk-coverage.mjs` in CI's release run.
24. **[Open; partly proved: INT-004; partly answered: CR12 settled 1] W1-TV5** WORKFLOW-GAPS §7 rows 1, 4 and 7: row 7
    (EXW under the banks) is INT-004; row 4 (the post changing after loading) is accepted on a shared file (CR12 H2);
    row 1's FCA half is open.
25. **[Open] W1-TV6** 264 A1 files where the prompt says 262 circulars: the folder's README or fetch list.
26. **[Moved: OD-61] W1-TV7** T7 and T9 not landed.
27. **[Open] W1-TV9** `law.ts` cites a law firm's site as an instrument's source (26 entries with `naserlawyer.com`,
    e.g. Law 43/1964 at `law.ts:232`), against PROMPT §3 rule 5.
28. **[Open] PST NOV-GT-1 to 77** Matched to Sila's test groups by HS code and body (37 specific, 40 catch-all); not
    compared test by test.
29. **[Moved: RESEARCH-BRIEF T18, T31] PST NOV-TX** 16 instruments not found in `law.ts`.
30. **[Open] PST "fixed (record only)"** 136 M17 rows where the earlier audit records a fix with no test or code to
    check: M11 and M12 to confirm or reopen.
31. **[Open] PST MRL-R15-29-LOGGED** The "Logged, not changed" blocks of runs 15 to 29 (MANUAL-RUNS-LOG 913-1468) are
    one M17 row, not enumerated item by item.
32. **[Open] SCN-3** The CCL's articles on re-export and abandonment of goods that can't be released, and how customs
    orders re-export or destruction of goods banned after shipment (rows X-E4-05, X-C06, X-C27, X-C29, SCN-003).
    The corpus holds the CCL; M2-AFT-03 marks Arts. 166-171 not applicable.
33. **[Moved: OD-14] SCN-7** The issuing bank late beyond five banking days.
34. **[Open] WRD-M2** Three sentences to read against CCL Arts. 27(1) and 48 and Instruction 24/2026:
    `decl.bank.guarantee` ("customs takes the copies against the importer's undertaking ... the invoice within 90
    days"), `lead.planOf.560` (the declaration only after arrival, by mode, with land pre-clearance) and `guide.ts:160`
    (pre-clearance lapses after 30 days: Instruction 24/2026 says so, M2-HU-LAND-02).
35. **[Open] WRD-M4** Seed SF-26-0389: date molasses (dibs) under HS 2009.89; read against the Explanatory Notes.
36. **[Open] WRD-M10** The security page's "uploads screened, scripts and embedded content refused" with `CLAMAV=off`
    (SEC-A007), and "every action logged, including every time a file is opened" and the FAQ's "Every view is logged
    in the file" for trade parties: rows M12-SITE-017, -019, M12-FAQ-003, to confirm against M10.
37. **[Open] PST RU-RD-02, 03, 05, 06, 08, 09, 12, 13, 17, 18, RU-LB-05** The Russian fork's reader findings, with the
    reader off on Test: to confirm against M7 (DOC-011, DOC-012 and CR11-001 to -007 proved others of the class).
38. **[Open] PST RU-DOP-01, RU-DT-01, RU-WL-09, RU-LB-11, RU-DT-04, RU-DR-10** The declaration sheet's documents and
    values: to confirm against M7 and M11 (RUN-008, CR7-003 and DOC-001 proved others of the class).
39. **[Open] PST RU-SEC-06, RU-SEC-17** To confirm against M10.
40. **[Open] PST WG-7.1, 7.2, 7.4, 7.6, 7.7** "To build" on 27 October, not traced on `release0`: row 2 looks built
    (`engine.ts:1274-1281`, REVIEW-ITEMS B.5); row 6 (transhipment, field 43T, the insurance's risks) has no code
    (`grep 43T` 0; OD-49); rows 1, 4 and 7 as item 24 above. Each needs a test or a run.

## F. Runs that would prove "works, unproven" rows (not run here)

1. **[Open] R-INT-1** The deals sweep of the release run (every payment with every rule, carriage and booking): M5
   rows B1, A4, A6, B7 across payments.
2. **[Open] R-INT-2 to R-INT-9** INT-001 by hand (FOB by air, then corrected to CFR); EXW by sea under a credit; a
   credit expiring on a Friday, presented on the Sunday; A10 and B10 notices for FOB, CFR, CIP, DAP; credits under
   eUCP with paper beside; D/A with an eBL through dishonour; Murabaha under D/P and by road; advance and open account
   on EXW by road and DDP by air.
3. **[Open] LKW-D1 to D8** A land file through pre-clearance at Nuwaiseeb; an air file from arrival to release; each
   exemption basis (diplomatic, military, charity, KDIPA); a specific-duty and a postponed line on the sheet; customs'
   pre-arrival review on the value card; a bill of exchange under D/A through protest; a ruled ban loaded from T1 and
   T2 and seen on a file; an access and an erasure request.
4. **[Open] AGT-D1 to D3** E4 with agencies acting (a PAFN high-risk meat file, a PAI tyre file); a tyre and a new-car
   file as customs before and after AGT-001's fix; `m4.py` again once T25 and T26 are in.
5. **[Open] DOC runs** Reader accuracy on the packs (print each, read with `readWithRules`, compare per type and
   field); the local OCR path (`tesseract` not installed here); 465 M7 rows read nowhere by a measured document; the
   agency's "checked" mark after a correction (M7-C-07); the bill amendment, the telex change and a corrected
   transport document's dates (M7-C-17, C-20, C-27); origin proofs `issued` and `zone` (M7-CK-29); the e-mails a
   correction sends; the screens showing a corrected version.
6. **[Open] ACT-U4, U5, U6** Whether the seller's bank is told of non-payment (URC 522 Art. 26(c)(iii)); the 212 M8
   cells "unknown" (pairs shares 2 to 4 and the regulated shares would reach them, about two minutes each); notices
   checked state by state against everyone the law says must be told (17 acts never done).
7. **[Open] U-RUN-02, U-RUN-03, U-RUN-10** States the demo can't reach without the live suites (a set presented under
   a credit, a credit declined, a collection at a bank, goods consigned to a bank, D/A, a delivery order with free
   time, a sea file for a forwarder's VGM); no test clock (overdue cases from the demo's dates only); the volume run
   (twenty files across five clients).
8. **[Open] F1-runs "not run" (13)** F1-IMP-074, BRK-019, BNK-004, BNK-005, IMP-047, BNK-009, BNK-010, IMP-084,
   BNK-007, BRK-020, AGY-003, SIL-008, SIL-011.
9. **[Open] SCN-8, SCN-9** Agency acts as the agency (no server setting); the full regulated, turns, deals and
   outsiders shares (only their quick samples ran).

## G. Arabic wording: for a native reader

1. **[Open] Q-AR-1** The catalogue's Arabic as a whole (3,265 messages; read by script only): at least the notices,
   leads and bank messages, about 1,050.
2. **[Open] Q-AR-2, TEXT-AUDIT** Verbs for a company follow its name's gender case by case: is the masculine default
   right, or should the part always lead?
3. **[Open] Q-AR-3** "يُفرج عن المستندات" for a bank's release of documents under URC 522, or "يسلّم المستندات"?
4. **[Moved: BROKER-QUESTIONS B-WRD-7] Q-AR-4** "تفويض" or "توكيل" for the broker's appointment.
5. **[Open] Q-AR-5** `history.applyGoods.addedBy` "تُفرج عنه {by}": read as the body that releases, not a release
   given?
6. **[Open] Q-AR-6** The site's Arabic register: professional Gulf business Arabic, not translated English?
7. **[Open] SCR-N1** "يستحق التدقيق" and "يستحق التحقق" on customs' screens: distinct enough?
8. **[Open] SCR-N2** The admin screening screen's singular imperative ("افحص مجدداً") against the polite plural.
9. **[Moved: BROKER-QUESTIONS B-SCR-1] SCR-N3** "قيد التخليص" for an approved declaration not yet lodged.
10. **[Open] SCR-N4** Avatar initials "فا", "خا" or "ف م".
11. **[Open] SCR-N5** "عربي" on a phone and "العربية" on a desktop: one form.
12. **[Open] SCR-N6** The e-mail footer "هذا الرابط لـنينغبو إيفربرايت", or "هذا الرابط موجّه إلى ...".
13. **[Open] TEXT-AUDIT** Goods named the same in Arabic on both sides of a correction's arrow (the short name stops at
    the heading).
14. **[Open] Run 24** "2,600 كراتين": after a number above ten the noun is singular ("2,600 كرتونة").

## H. Users' suggestions (PROMPT §3 rule 12)

1. **[Answered: HOSTED-SETTINGS §5]** Production: none. Test: two, both from 30 October, neither about the product (a
   scripted test line from a supplier's link on SF-26-01048; a two-letter greeting from customs' seat on SF-26-01046).
   No finding and nothing to answer; neither was marked handled.
