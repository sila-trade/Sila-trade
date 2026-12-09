# FD: documents, reading, the file's flow, roles and money (third audit)

Audited commit `fbaa3707` (worktree `/home/user/sila-audit3`). Tests' database `sila_test_fd`; stand `sila_stand_fd` on
`http://localhost:8106`.

## 1. Covered and not covered

**Covered**

- Re-check of all 101 rows of `recheck-FD.csv`: each proof test run on the audited commit (67 core files, 5 database files in `sila_test_fd`); the eight rows registered without a proof got one (`server/test/zz-audit/FD/recheck-no-proof.test.ts`, `CR4-009.test.ts`). 101 hold, none regressed.
- The 40 FD functions of `functions-91.csv`, each run as its party (core tests `functions-credit`, `functions-bank`, `functions-trade`; seven screens on the stand with Playwright, English and Arabic, laptop and phone width: `web/tests/e2e-live/audit/fd-pages.cjs`, 28 steps, screenshots `docs/audit/3/shots/FD/F1-*.png`).
- Coverage gaps G7 (every check id planted and seen to fire) and G9 (the command matrix by a static scan, the three screenless commands run).
- New findings from `git log 7f1b7a95..fbaa3707` in the FD area: export declarations and versions (FD-01); the reader's changes (246adeaf, 29ec2508: unsure values emptied and flagged, numeric line fields at 0 read as unstated by the engine, `stated` in form-reading; DR-01/DR-02 amounts probed on 18 forms: Indian, Swiss, dot thousands, KWD three decimals, tonnes); credits and collections (282871d9: maturity credits, Art. 29(a) extension of expiry and last day, which a minimum of the two then extended gives the same day; latest shipment not extended; maturity from presentation or on-board date); ending and closing (fe9b0578); check digits (ISO 6346 letter values, IATA mod 7, IBAN and LEI mod 97).
- Realistic pack: `scripts/packs/vas-48-52.cjs` generated and every document of its five shipments read by Sila's reader (31 PDFs: proformas, invoices with their planted defects and corrections, packing lists, GCC certificates, bills, air waybills, consignment note, delivery orders, credits, amendment, request for payment). All read right but the credits and the amendment (FD-02).
- Work-branch fixes SCN-003, RUN-004, ACT-006, DOC-010, DOC-012, DOC-014, DOC-016, SCN-007 still show on this commit, as expected: not findings.
- Not defects (checked and set aside): `db:reset` accepts Test's database `sila` (the script is for development, test and staging by its own words); the credit's documents-required clause running on into fields 48 and 49 in pack 52 (no document type comes of it).

**Not covered, and why**

- The packs were read, not run start to end through the stand's screens: one pack is a day of manual uploads across five parties; the rules replay of every pack already runs in `server/test/packs-*.test.ts`. The Arabic packs (`nour-*`) were not read.
- Matrices M6, M7 (794 rows), M8 (4,011 rows), M9 and F2-defect-classes: tallied, not re-walked row by row. The F2 rows still marked "recurs" are DEF-001 to DEF-008, RL's to re-check; the three "unknown" rows (filing.ts:103, :142 mixed currencies; recordIndustry) were read, not proven: the repair share in `sheetDutyNow` takes the first invoice's total against every invoice's lines, which only matters for goods repaired abroad on a file with more than one supplier (not raised: no walk made).
- eBL title and DCSA beyond the functions in the list, guarantees and financing beyond BNK-*, bank calendars beyond Art. 29(a): no time left after the above.
- Hosted Test: not used (the stand covered every screen asked). Times on the stand's screens show "(GMT+0)" in a headless browser set to UTC: the time zone shown is PS's area, not pursued.
- No law source reached from this machine (ICC rules are sold, not published): where a card cites UCP 600 or SWIFT it says "uncertain".

## 2. Cards

### FD-01 A corrected export declaration is ignored: the check, customs' export card and the value signals keep reading the first version

| Field | |
|---|---|
| **ID** | FD-01 |
| **Reopens** | new |
| **Severity** | Medium |
| **Section** | 5. Documents |
| **Title** | A seller's corrected export declaration is ignored: the file keeps failing on its first version, and customs reads the old figures |
| **Where** | Supplier → request link (or workspace) → file → Documents → Export declaration → "Send a new version"; then Importer/Broker → file → Checks ("Invoice matches the export declaration"); Customs → shared file → Goods and value (export card, value review) |
| **What it's about** | The exporting country's export declaration is compared with the commercial invoice, product by product (6-digit HS): quantities, and values on the same basis (docs/build/PRACTICE-REVIEW.md B3). A difference is a check failure the broker sees, and customs' pre-arrival review gets it as a signal with the duty at stake. A sender corrects its own added document by adding a new version, which supersedes the first. |
| **What's wrong** | `exportDeclOf` (engine.ts:2937) returns `docOf(…, "EXPORTDECL")` (only a checklist row or a question's answer) or else the **first** EXPORTDECL in `s.docs`, never the version that supersedes it. Walk: SF opened by gulf (CFR, 100 pcs LED lights at USD 10); the seller adds export declaration EXP-26-1 stating 140 pcs: the check fails "LED panel lights: 140 pcs on the export declaration, 100 on the invoice". The seller adds version 2 (100 pcs, `supersedes` = v1, `version` 2): the check still fails with the same words; `exportDeclOf` returns version 1; `exportGaps(...).qty` still lists the line. The same stale document feeds customs' export card (customs-card.ts:102), the value review and the signals (signals.ts:92, 143) and the WCO data set (wco.ts:59). |
| **What it threatens** | The importer and broker see a difference that was corrected and cannot clear it (extra work, a declaration prepared under a failing check). Customs' pre-arrival review is shown an export value or quantity that the exporter corrected, with duty "at stake": it may query the value or hold the file for a difference that no longer exists. |
| **How it should be** | The export declaration read anywhere is its latest version: the one no other EXPORTDECL on the file supersedes (the latest `at` among them). After v2, the check passes and `exportDeclOf(...).version` is 2. |
| **The fix** | `web/src/lib/sila/engine.ts` `exportDeclOf`: `return docOf(st, s, "EXPORTDECL") ?? s.docs.map((id) => st.docs[id]).filter((d): d is Doc => d?.type === "EXPORTDECL" && !s.docs.some((o) => st.docs[o]?.supersedes === d.id)).sort((a, b) => b.at.localeCompare(a.at))[0];` (the same rule value.ts:57 and engine.ts:3276 already use). |
| **The test** | `server/test/zz-audit/FD/FD-01.test.ts` (move to `server/test/checks.test.ts`): the seller adds v1 (140 pcs) then v2 (100 pcs) replacing it; asserts the export check's detail no longer says "140 pcs", its state is `pass`, `exportDeclOf(...).version` is 2 and `exportGaps(...).qty` is empty. |
| **Basis** | Sila's own rule that a document's latest version is the one that counts (`addDocument` "a new version … replaces the latest one", actions.ts:2866); the check itself is practice (docs/build/PRACTICE-REVIEW.md B3). No law is at issue. |
| **How checked** | Core walk on the audited commit; proof test fails at `expect(c.detail.en).not.toContain("140 pcs")` ("LED panel lights: 140 pcs on the export declaration, 100 on the invoice"). Run: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/FD/FD-01.test.ts`. |
| **Confidence** | Checked |
| **For the developer** | `web/src/lib/sila/engine.ts:2936-2938` (exportDeclOf); readers: `engine.ts:2954` (exportGaps), `engine.ts:2985` (exportCheck), `customs-card.ts:102`, `signals.ts:92`, `signals.ts:143`, `wco.ts:59` |
| **Screenshot** | Not taken: the walk is in the core; the stand's demo has no export declaration on a file. |


### FD-02 A credit printed with its field tags and wrapped field names: its expiry, latest day to ship, period for presentation and (51) documents called for are not read; its amendment gives only its date

| Field | |
|---|---|
| **ID** | FD-02 |
| **Reopens** | new |
| **Severity** | Low |
| **Section** | 6. Reading |
| **Title** | Sila's own pack credits (51, 52) are read without their expiry, latest day to ship and period for presentation; the amendment without its credit's number, its number and the new latest day to ship |
| **Where** | Importer (or bank) → file → Documents → Letter of credit / Amendment → upload → the form Sila fills from its reading |
| **What it's about** | A credit printed as a bank's advice: one row per MT700 field, its tag ("31D"), the field's name in a narrow column that wraps ("Date and place of" / "expiry", "Latest date of" / "shipment", "Period for" / "presentation", "Documents" / "required"), its value on the right. This is the layout of Sila's own manual-run packs (`scripts/packs/vas-48-52.cjs`, made by `web/tests/e2e-live/scenario/docs.cjs`). |
| **What's wrong** | The reader knows these fields two ways, and this print fits neither: `swiftFields` (rules.ts:1097) needs the tag between colons (`SWIFT_TAG` = `:31D:`), and the label rows (rules.ts:159-161, 1831) need the whole name on one line. Generated pack 51's credit reads number, date, bank, amount, currency, available with and rules, but no `validUntil` (31D 2026-12-15), `latestShipment` (44C 2026-11-20), `presentationDays` (48: 21) nor `calls` (46A); pack 52's credit lacks the first three (15 days); its amendment (type LCA) reads only its date (0.7): no credit number, no amendment number, no new latest day to ship (44C 2026-11-20, was 2026-11-06). |
| **What it threatens** | The sender types four of the credit's terms by hand, with nothing flagged (a field never read is not marked for doubt). Expiry and documents are required on the form, so they get typed; the latest day to ship and the period are not: left empty, Sila holds the credit with no latest day to ship (its "Shipped in time" row does not run) and with the 21-day default (bank.ts:55) where the credit says 15, so a presentation on day 16 to 21 may pass Sila's "Presented in time" row though it is late under the credit's own terms. |
| **How it should be** | A row that opens with a credit field's tag (with or without colons, a tab or space after it) is that field, whatever its name's wrapping; its value is what stands in the value column, through the following rows up to the next tag, the name column's wrapped words left out. A date printed in full (2026-12-10) is read as well as SWIFT's YYMMDD. |
| **The fix** | `server/src/reader/rules.ts`: give `swiftFields` the rows (`rows`, with cells) for a credit, and accept a row whose first cell starts with a known MT700/MT707 tag (`/^(20|23|26E|27|30|31C|31D|31E|32B|33B|34B|39A|40A|40E|41A|41D|42C|42P|43P|43T|44A|44B|44C|44D|44E|44F|45A|46A|47A|48|49|50|59|71B|78|79Z)\b/`) without colons; its value is the cells at or right of that row's last cell's x, and a following row adds only its cells at or right of that x (the wrapped name's word sits left of it). In the credit block (l. 1173-1176) read each date with `swiftDate(x) ?? dateIn(x)?.slice(0,10)`, and 48's days with the existing regex (it reads "15 days after …"). |
| **The test** | `server/test/zz-audit/FD/FD-02.test.ts` (move to `server/test/reader-credit.test.ts` or beside `packs-43-52.test.ts`): generates pack 48-52 into a temporary folder, reads 51's and 52's credits and 52's amendment with `readWithRules`, and expects 51: `validUntil` 2026-12-15, `latestShipment` 2026-11-20, `presentationDays` 21, `calls` naming the packing list; 52: 2026-12-10, 2026-11-06, 15; the amendment: number STB-ILC-26-1252, amendment 1, latest shipment 2026-11-20. |
| **Basis** | Sila's own reader rules (it already reads 31D, 44C, 48 and 46A by tag and by name, rules.ts:159-161, 1169-1208) and its own packs (`scripts/packs/README.md`: every pack is replayed; the reading of the credit is not). UCP 600 Art. 14(c) (21 days unless the credit says otherwise) and SWIFT's MT700 field list: source not reached from here: uncertain. |
| **How checked** | `node scripts/packs/vas-48-52.cjs` then `READER_OCR=off npx tsx scripts/read-file.ts LC|LCA <file>` (and `--lines`); proof test fails on the audited commit at `expected '' to be '2026-12-15'`, `'2026-12-10'` and `'STB-ILC-26-1252'`. Run: `cd server && READER_OCR=off SILA_AUDIT=1 npx vitest run test/zz-audit/FD/FD-02.test.ts`. |
| **Confidence** | Checked (reading); the late presentation passing is traced in code (bank.ts:55, 237, 449), not walked. |
| **For the developer** | `server/src/reader/rules.ts:1085` (SWIFT_TAG), `:1097-1107` (swiftFields), `:1169-1208` (the credit block), `:1829-1849` (calls by label); `web/src/lib/sila/bank.ts:55` (default 21 days) |
| **Screenshot** | Not taken: the gap is in what the reader returns; the stand's upload form would show the fields empty with no mark. |


## 3. Re-check table

| id | verdict | proof test (path) | note |
|---|---|---|---|
| ACT-001 | holds | server/test/credits-r4.test.ts |  |
| ACT-002 | holds | server/test/financing.test.ts (line 214: the importer's decline refused `bank_declines`) | The register said "none"; financing.test.ts already asserts it. |
| ACT-004 | holds | server/test/bank-terms.test.ts ; server/test/lead-takeable.test.ts ; server/test/waiting-asks.test.ts |  |
| ACT-003 | holds | server/test/journeys.test.ts ; server/test/lead-takeable.test.ts |  |
| CR1-001 | holds | server/test/calendar.test.ts ; server/test/days.test.ts |  |
| CR1-004 | holds | server/test/fils-rounding.test.ts |  |
| CR1-005 | holds | server/test/duty-exempt.test.ts |  |
| CR10-001 | holds | server/test/zz-audit/FD/recheck-no-proof.test.ts (CR10-001) | Static: gross and volume through NumberField; parseAmount keeps 14300.5, 0.5, 12.75. No DOM test library in the repo, so no keystroke test (a live step would be the full proof). |
| CR10-002 | holds | server/test/declaration-changes.test.ts |  |
| CR10-004 | holds | server/test/command-outcome.test.ts | As CR7-006: helper-level proof; team.tsx:47, questions.tsx, share-link.tsx:36, suggestions page `unsaved` traced. |
| CR10-005 | holds | server/test/arabic-digits.test.ts |  |
| CR10-006 | holds | server/test/tariff-load-failed.test.ts |  |
| CR10-007 | holds | server/test/who-may-act.test.ts |  |
| CR10-008 | holds | server/test/zz-audit/FD/recheck-no-proof.test.ts (CR10-008) | An everyday seat (p-omar) has no `accounts`/`ops`; the controls and menu entries are gated by canDeleteAccount, canAddOrg, staffCan(ops). |
| CR12-001 | holds | server/test/cancel-shared-paper.test.ts ; server/test/duplicate-race.test.ts |  |
| CR12-002 | holds | server/test/checks-r4.test.ts ; server/test/duplicate-race.test.ts |  |
| CR12-003 | holds | server/test/checks-r4.test.ts |  |
| CR12-004 | holds | server/test/checks-r4.test.ts |  |
| CR12-005 | holds | server/test/checks-r4.test.ts |  |
| CR12-006 | holds | server/test/checks-r4.test.ts |  |
| CR12-007 | holds | server/test/checks-r4.test.ts |  |
| CR12-008 | holds | server/test/checks-r4.test.ts |  |
| CR12-009 | holds | server/test/declaration-changes.test.ts |  |
| CR12-010 | holds | server/test/credits-r4.test.ts |  |
| CR12-011 | holds | server/test/who-may-act.test.ts |  |
| CR4-001 | holds | server/test/screening-arab-names.test.ts |  |
| CR4-002 | holds | server/test/scan.test.ts | scan.test.ts's timing assertion (<2000 ms) failed once under four parallel workers (2232 ms); passes alone. Not a regression. |
| CR4-003 | holds | server/test/kyb-rules.test.ts |  |
| CR4-004 | holds | server/test/reader-country-page.test.ts |  |
| CR4-005 | holds | server/test/reader-rules.test.ts |  |
| CR4-006 | holds | server/test/reader-rules.test.ts |  |
| CR4-007 | holds | server/test/reader-rules.test.ts ; server/test/reader-unit-blank.test.ts |  |
| CR4-009 | holds | server/test/zz-audit/FD/CR4-009.test.ts (database test, own probe database) | Refuses sila_production* with NODE_ENV unset; canary survives. Test's hosted database `sila` is still accepted, as the script states ("development, test and staging only"): not a defect. |
| CR4-011 | holds | server/test/after-commit.test.ts |  |
| CR5-001 | holds | server/test/declaration-changes.test.ts |  |
| CR5-002 | holds | server/test/fils-rounding.test.ts |  |
| CR5-003 | holds | server/test/ending.test.ts |  |
| CR5-004 | holds | server/test/credits-r4.test.ts |  |
| CR5-005 | holds | server/test/credits-r4.test.ts |  |
| CR5-006 | holds | server/test/checks.test.ts |  |
| CR5-007 | holds | server/test/arabic-digits.test.ts |  |
| CR5-008 | holds | server/test/collecting-bank-replaced.test.ts |  |
| CR6-001 | holds | server/test/calendar.test.ts |  |
| CR6-002 | holds | server/test/zz-audit/FD/recheck-no-proof.test.ts (CR6-002) | Valid at 00:30 and 23:30 Kuwait on its last day, Expired at 00:30 next day. |
| CR6-003 | holds | server/test/journeys.test.ts ; server/test/parts-currencies.test.ts |  |
| CR7-001 | holds | server/test/dates-update.test.ts |  |
| CR7-002 | holds | server/test/zz-audit/FD/recheck-no-proof.test.ts (CR7-002) | Static order check: the guard returns before correctDetails (file-view.tsx:712). No DOM test library for a component test. |
| CR7-003 | holds | server/test/package-producer.test.ts |  |
| CR7-004 | holds | server/test/arabic-digits.test.ts |  |
| CR7-005 | holds | server/test/duty-rounding.test.ts ; server/test/fils-rounding.test.ts |  |
| CR7-006 | holds | server/test/command-outcome.test.ts | The proof tests the helper (`sent`, `notDone`) only; the listed screens were traced: each now awaits the wrapper's boolean (send-doc.tsx:43, bank-acts.tsx:224/247/312, questions.tsx:75/78/143, share-link.tsx:36). |
| CR7-008 | holds | server/test/agency-preview.test.ts |  |
| CR8-001 | holds | server/test/declaration-changes.test.ts |  |
| CR8-002 | holds | server/test/declaration-changes.test.ts |  |
| CR8-003 | holds | server/test/declaration-changes.test.ts ; server/test/desk-posts.test.ts ; server/test/outsiders.test.ts |  |
| CR8-004 | holds | server/test/who-may-act.test.ts |  |
| CR8-005 | holds | server/test/credits-r4.test.ts |  |
| CR8-006 | holds | server/test/who-may-act.test.ts |  |
| DOC-001 | holds | server/test/declaration-changes.test.ts ; server/test/declaration-kept.test.ts |  |
| DOC-002 | holds | server/test/declaration-changes.test.ts |  |
| DOC-003 | holds | server/test/core-spec.test.ts |  |
| DOC-004 | holds | server/test/checks-r4.test.ts |  |
| DOC-005 | holds | server/test/checks-r4.test.ts ; server/test/reader-rules.test.ts ; web/tests/e2e-live/lib.cjs |  |
| DOC-006 | holds | server/test/checks-r4.test.ts |  |
| DOC-007 | holds | server/test/food-reads.test.ts ; server/test/health-cover.test.ts |  |
| DOC-008 | holds | server/test/food-reads.test.ts ; server/test/pl-containers.test.ts |  |
| DOC-009 | holds | server/test/food-reads.test.ts ; server/test/packs-23-32.test.ts ; server/test/practice-rules.test.ts |  |
| DOC-011 | holds | server/test/zz-audit/FD/recheck-no-proof.test.ts (DOC-011) | No resolveReview command; the owner's 8 December decision (empty and flagged before signing) holds: see the reader section. |
| HLD-001 | holds | server/test/ban-after-approval.test.ts |  |
| HLD-003 | holds | server/test/decline-request.test.ts |  |
| HLD-004 | holds | server/test/appointment-standing.test.ts:180; server/test/zz-audit/FD/recheck-no-proof.test.ts (HLD-004) | Fix chosen: branches kept with a note (actions.ts:1096, 1150). |
| RUN-001 | holds | server/test/customs-code.test.ts |  |
| RUN-002 | holds | server/test/removal.test.ts |  |
| RUN-005 | holds | server/test/credits-r4.test.ts |  |
| RUN-006 | holds | server/test/mail-kinds.test.ts |  |
| RUN-008 | holds | server/test/parts-currencies.test.ts |  |
| RUN-009 | holds | server/test/admin-routes.test.ts ; server/test/arabic-digits.test.ts |  |
| RUN-010 | holds | server/test/agency-goods-change.test.ts |  |
| SCN-001 | holds | server/test/close-shipped.test.ts |  |
| SCN-002 | holds | server/test/credits-r4.test.ts |  |
| SCN-006 | holds | server/test/supplier-swap.test.ts |  |
| FL-02 | holds | server/test/appointment-ended-filing.test.ts ; server/test/close-company-filing.test.ts |  |
| FL-01 | holds | server/test/seller-close-title.test.ts |  |
| DR-01 | holds | server/test/reader-indian-swiss.test.ts |  |
| DR-02 | holds | server/test/reader-dot-thousands.test.ts |  |
| DR-08 | holds | server/test/image-pages.test.ts |  |
| DR-10 | holds | server/test/master-awb.test.ts |  |
| FL-03 | holds | server/test/bank-release-outside.test.ts ; server/test/bank-release-waits.test.ts ; server/test/bills.test.ts |  |
| FL-04 | holds | server/test/release-recorded-final.test.ts |  |
| FL-05 | holds | server/test/credit-pays-at-maturity.test.ts |  |
| FL-06 | holds | server/test/calendar.test.ts ; server/test/credit-expiry-weekend.test.ts |  |
| FL-07 | holds | server/test/credit-maturity-from.test.ts |  |
| DR-03 | holds | server/test/reader-credit-calls.test.ts |  |
| DR-04 | holds | server/test/reader-pages.test.ts |  |
| DR-06 | holds | server/test/reader-pounds.test.ts |  |
| DR-07 | holds | server/test/reader-field-table.test.ts |  |
| DR-09 | holds | server/test/reader-hijri.test.ts |  |
| DR-11 | holds | server/test/reader-unit-blank.test.ts |  |
| DR-12 | holds | server/test/config.test.ts |  |
| FL-08 | holds | server/test/credit-examined-sentences.test.ts |  |
| DR-05 | holds | server/test/reader-origin-beside-units.test.ts |  |

All 67 core proof files ran in one vitest call (66 passed, scan.test.ts timing flake, passes alone); the 5 database proof files (admin-routes, after-commit, desk-posts, duplicate-race, removal) passed on `sila_test_fd` (30 tests). Tally so far: 101 holds, 0 regressed, 0 without a proof.

## 4. Functions now tested

| function | party | test | suite it belongs in | result |
|---|---|---|---|---|
| F1-IMP-010 | importer | web/tests/e2e-live/audit/fd-pages.cjs (F1-IMP-010, en/ar, laptop/phone) | e2e-live crawl.cjs | passes |
| F1-IMP-013 | importer | web/tests/e2e-live/audit/fd-pages.cjs (F1-IMP-013) | e2e-live crawl.cjs | passes |
| F1-IMP-022 | importer, supplier | server/test/zz-audit/FD/functions-trade.test.ts | core: order-change.test.ts | passes |
| F1-IMP-023 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: run-fixes.test.ts | passes |
| F1-IMP-044 | importer | server/test/zz-audit/FD/functions-credit.test.ts | core: credit-order.test.ts | passes |
| F1-IMP-047 | importer | server/test/zz-audit/FD/functions-bank.test.ts | core: bank-release-outside.test.ts | passes |
| F1-IMP-054 | importer | server/test/zz-audit/FD/functions-trade.test.ts (askOptional T-INSBUYER, cover carried) | core: insurance-buyer.test.ts | passes (partly: as the row says) |
| F1-IMP-063 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: insurance-buyer.test.ts | passes |
| F1-IMP-065 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: send-doc.test.ts | passes |
| F1-IMP-066 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: send-doc.test.ts | passes |
| F1-IMP-067 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: choices.test.ts | passes |
| F1-IMP-074 | importer | server/test/zz-audit/FD/functions-bank.test.ts | core: bank-present.test.ts | passes |
| F1-IMP-084 | importer | server/test/zz-audit/FD/functions-trade.test.ts (free time from the DO on the importer's view) | core: practice-dates.test.ts | passes (partly: no charges carried) |
| F1-IMP-091 | importer | server/test/zz-audit/FD/functions-trade.test.ts (afterFiling on: release, gate, delivered) | core: ending.test.ts | passes |
| F1-IMP-097 | importer | server/test/zz-audit/FD/functions-trade.test.ts (agency refusal recorded by the importer) | core: ending.test.ts | passes (partly: no re-export file) |
| F1-SUP-016 | supplier | server/test/zz-audit/FD/functions-credit.test.ts | core: credit-order.test.ts | passes |
| F1-SUP-017 | supplier | server/test/zz-audit/FD/functions-bank.test.ts (terms, instructCollection return, goods to the bank) | core: collection-dishonour.test.ts | passes |
| F1-SUP-019 | supplier | server/test/zz-audit/FD/functions-trade.test.ts; functions-bank.test.ts | core: messages | passes |
| F1-FWD-005 | forwarder | web/tests/e2e-live/audit/fd-pages.cjs (F1-FWD-005) | e2e-live crawl.cjs | passes |
| F1-FWD-006 | forwarder | server/test/zz-audit/FD/functions-trade.test.ts | core: decline-request.test.ts | passes |
| F1-FWD-008 | forwarder | server/test/zz-audit/FD/functions-trade.test.ts (booking added and sent to the supplier) | core: send-doc.test.ts | passes (partly: no rule uses them) |
| F1-LIN-009 | line | server/test/zz-audit/FD/functions-trade.test.ts | core: decline-request.test.ts | passes |
| F1-BRK-009 | broker | web/tests/e2e-live/audit/fd-pages.cjs (F1-BRK-009) | e2e-live crawl.cjs | passes |
| F1-BRK-010 | broker | server/test/zz-audit/FD/functions-trade.test.ts (refused client_opens: the owner, 3 November) | core: appointment-standing.test.ts | passes (refusal is the owner's rule) |
| F1-BRK-019 | broker | server/test/zz-audit/FD/functions-bank.test.ts | core: bank-present.test.ts | passes |
| F1-BRK-020 | broker | server/test/zz-audit/FD/functions-bank.test.ts (refused: OWNER-DECISIONS.md:526) | core: bank-present.test.ts | passes (refusal is the owner's rule) |
| F1-BRK-025 | broker | web/tests/e2e-live/audit/fd-pages.cjs (F1-BRK-025: search "0398" keeps SF-26-0398, drops SF-26-0377) | e2e-live crawl.cjs | passes |
| F1-BNK-004 | bank | server/test/zz-audit/FD/functions-credit.test.ts | core: credit-order.test.ts | passes |
| F1-BNK-005 | bank | server/test/zz-audit/FD/functions-bank.test.ts | core: bank-flow.test.ts | passes |
| F1-BNK-008 | bank | server/test/zz-audit/FD/functions-credit.test.ts | core: credit-order.test.ts | passes |
| F1-BNK-009 | bank | server/test/zz-audit/FD/functions-bank.test.ts | core: bank-flow.test.ts | passes |
| F1-BNK-010 | bank | server/test/zz-audit/FD/functions-bank.test.ts | core: owner-13nov.test.ts | passes |
| F1-BNK-015 | bank | server/test/zz-audit/FD/functions-bank.test.ts (message to the importer, addressed to it alone) | core: messages | passes |
| F1-BNK-016 | bank | web/tests/e2e-live/audit/fd-pages.cjs (F1-BNK-016: the bank's /trade list) | e2e-live crawl.cjs | passes (partly: no case view by credit or due date) |
| F1-BNK-017 | bank | server/test/zz-audit/FD/G7-checks-planted.test.ts (duplicate: the same invoice on a second file fails) | core: checks.test.ts | passes for customs' check (partly: no bank-facing service, FUN-013) |
| F1-CMP-001 | importer | server/test/zz-audit/FD/functions-trade.test.ts | core: send-doc.test.ts | passes |
| F1-CMP-004 | importer | server/test/zz-audit/FD/functions-trade.test.ts (a message about the invoice) | core: messages | passes |
| F1-CMP-011 | importer | server/test/zz-audit/FD/functions-trade.test.ts (status from Sila's own acts) | core | passes (partly: no port events, FUN-009) |
| F1-WEB-006 | line (public) | web/tests/e2e-live/audit/fd-pages.cjs (/platform/ebl names DCSA) | e2e-live public.cjs | passes (partly: interop off, WRD-005) |
| F1-AUT-005 | Sila (automatic) | server/test/zz-audit/FD/functions-trade.test.ts (kybCarried tells the buyer) | core: links-keys.test.ts | passes |

40 of 40 tested as their party; none failed. Core runs: `cd server && SILA_AUDIT=1 npx vitest run test/zz-audit/FD/functions-*.test.ts` (32 tests). Live: `cd web && BASE=http://localhost:8106 node tests/e2e-live/audit/fd-pages.cjs` (28 steps: 7 pages x en/ar x laptop/phone, all pass; screenshots `docs/audit/3/shots/FD/F1-*.png`). The live script signs in once per person through the sandbox's sign-in (its limit is 10 per account an hour).

## 5. Coverage gaps G7 and G9

### G7: the check ids planted in a walk

`server/test/zz-audit/FD/G7-checks-planted.test.ts` (12 tests, all pass; belongs as walk turns in `server/test/journeys.test.ts`).
Each check is planted through the sender's own act (its form, or the importer's act) on a file the importer opened, the
broker took and the seller accepted, and seen to fire; where the check sends the document back, the row is
`needs_correction`; each but `export` is then cleared by the sender's correction:

| check | planted as | fires | cleared by |
|---|---|---|---|
| duplicate | the same supplier's invoice number sent on a second file | fail, names the first file | a new invoice number |
| export | export declaration 140 pcs, invoice 100 | fail, "140 pcs on the export declaration, 100 on the invoice" | **not cleared by the seller's new version: FD-01** |
| references | air waybill 512-33018842 | warn, "should be 5" | 512-33018845 |
| issuer | the importer adds the supplier's invoice for it (received outside Sila) | warn | the supplier's own copy |
| licence | the importer renews its licence to 5 Nov, arrival 10 Nov | fail | renewed to 2027 |
| invoice-maker | lipstick invoice without the local agent | warn, "gives the local agent or distributor" | maker and agent named |
| type-approval | CITRA approval for X-100, invoice X-100 and X-200 | fail, back to the importer | approval covering both |
| vehicle-age | used car of 2012 | fail | 2021 |
| entry | live sheep at Shuaiba | fail | the importer moves the post to Shuwaikh |
| measures | a ban on raw poultry from Portugal published | fail, ban | origin corrected to Spain |
| conditions | the same ban, prepared poultry under its exception | warn | (a condition: shown, not cleared) |
| shelf-life | packing list expiry on the arrival day (seed SF-26-0398) | fail, PL back to the seller | (target test shows the correction) |
| inspection-report | KUCAS report from an unapproved body (SF-26-0377) | fail, back to its sender | (as above) |
| gmark | G-mark certificate lapsing the day before arrival (SF-26-0377) | fail, back to its sender | (as above) |
| transfer-balance | no such check in the engine any more | asserted absent | |

### G9: the commands no screen sends

`server/test/zz-audit/FD/G9-commands.test.ts` (5 tests, all pass; belongs in `server/test/walk-commands.test.ts`). A
static scan of the audited commit: every command a person sends (REGISTRY, not system-only) has a store wrapper or a
server route that sends it (`closeAccount`, `deleteAccountOf`); every one but three is imported from the store and used
by a screen (the scan counts the ternary sends: `askImporter` in file-view.tsx:995, the guarantees in
bank-space.tsx:375). The three without a screen are the matrix's G9-024 `endorseEbl`, G9-090 `renamePersonAt` and
G9-145 `recordIndustry` (ACT-006, fixed on the work branch, so expected on this commit). Each is run here: Sila's staff
rename a customs officer (refused to anyone outside Sila, and at a company Sila doesn't staff); `recordIndustry` is a
one-line alias of `recordDutyExempt("industry")`; `endorseEbl` stays a second entry for the act the screens send as
`transferEbl`. The matrix's other 196 rows ("works") hold on this commit by the same scan.

## 6. Good things

- The reader reads Sila's own pack documents well: of 31 PDFs only the credits' tag-and-wrapped-name layout fails; invoices, packing lists, certificates, bills, air waybills and delivery orders give every field with the planted defects intact (another credit's number, a bundle count 50 over).
- What the reader isn't sure of is emptied and flagged, never left as a guess; a line figure emptied becomes 0, and the engine reads 0 as not stated (`!!l[k]`), so no check runs on it.
- Amount reading holds on the formats probed (Indian lakh and crore, Swiss apostrophes, dot thousands decided from the whole document, KWD's three decimals, tonnes to kilograms), and an ambiguous weight is left for the sender.
- Check digits are right: ISO 6346's letter values skipping multiples of 11, IATA's mod 7, IBAN and LEI mod 97.
- Credits follow UCP 600 closely: Art. 29(a) extends the expiry and last day only where the presentation is to a bank here, the latest day to ship is never extended, "after B/L date" runs from the on-board date, a deferred credit settles at maturity with the importer reminded.
- Every one of the 101 earlier fixes holds; every command a person sends has a sender and a policy rule; every check id fires when planted.
