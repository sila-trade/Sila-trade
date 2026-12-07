# The second audit: the work plan

7 December 2026. Covers all 63 verified findings (`REGISTER.csv`, the cards in `FINDINGS.md`) with the owner's answers
(`OWNER-ANSWERS-2.md`). The code hasn't changed since the audit's commit (`7f1b7a95`), so the cards' file and line
references hold. Each card gives the exact code. This plan fixes the order, settles every choice a card left open, and
corrects two cards with measurements taken today.

## What the measurements changed

1. **SC-03, a large brokerage's state.** Measured on the audit's 2,000-file brokerage (`npm run scale`,
   `sila_test_sc`), with a CPU profile:
   - Building the state takes 12.8 s; sending it takes 0.14 s. It is 29.5 MB as JSON, but only **594 KB compressed**.
     So its size was never the problem: the time is.
   - 95% of the time is spent working out each file's steps for the viewer (`view.ts viewFor`, then `withActs` and
     `releasedTo`, then `workflow/acts.ts actsNow`).
   - The main cause is one line, `workflow/trace.ts:263`. It renders the "Ready to declare" title again for every
     notice, for every file: 2,000 files × 300 notices.
   - Tried and measured, then reverted:
     - computing that title once per file: 12.8 s down to 3.6 s;
     - finding superseded documents through a set built once, not a scan of every document for each file
       (`bank.ts:267`, `bankSetDocs`): 3.6 s down to 2.6 s.
   - What remains: each file's steps are worked out twice (once in `releasedTo` through `stepsNow`, once in `withActs`
     through `actsSeenBy`), and each checklist row searches every request (`acts.ts:580`).
   - **So SC-03 is fixed in the computation, not by paging.** Target: under 1 s for 2,000 files. Paging the screens
     would rewrite every desk's lists and gain nothing while the state is under 1 MB compressed. This replaces the
     round 2 answer (Q7, paging). Paging is kept for when a desk's compressed state passes 5 MB.
2. **SC-08, the filing package.** Two of the three parts of the owner's design are already built:
   - the package is kept once for each check report (`recordPackagePdf`), in the encrypted store, in chunks;
   - it is already sent piece by piece (`blobStream`, `api.ts:114`).

   What's missing: it is **built on the download request**, in the server's own memory, with up to 150 MB of
   documents loaded at once (`api.ts:103`). The bank's set is built the same way. The fix is the build alone (B3.1).

## How it ships

1. One release (the owner, round 3).
2. Every fix goes on `wip/r0-2026-12-06`, one commit per finding (one per group where several share one change),
   pushed as it is made.
3. Each commit carries the finding's tests and passes `scripts/check.sh`, plus `--db` where server code or the database
   changed.
4. A finding's proof test moves from `server/test/zz-audit/` into the normal tests once it passes, so CI keeps it.
5. A fix that shows on a screen has a before and an after screenshot in `docs/audit/2/shots/`.
6. Two stages. Stage A holds the 14 critical and high findings. Stage B holds the other 49, area by area. The batch
   can be cut after stage A if the owner wants an earlier release.
7. Closing step, once all 63 are done:
   - every audit proof test is run once more (`SILA_AUDIT=1`) and must pass;
   - the batch merges into `sila-redesign`, and CI's release run is started by hand;
   - on the owner's word, it is deployed to Test, and `docs/build/RELEASES.md` is updated.
8. New database migrations, in this order:
   - `0043`: the guard on used signatures (SC-02);
   - `0044`: the file's id on signatures and the audit log, with the function that ends them (SC-05).

Sizes: S, under an hour; M, a few hours; L, about a day.

## Stage A: the 14 critical and high findings

| # | Finding | The change | Size |
|---|---|---|---|
| A1 | LW-01 (C) Israel | **One full-ban mechanism, built here and reused by LW-02 and LW-05:**<ul><li>`Requirement` gets `full: true`;</li><li>`trigger.ts` gets a party trigger `{ party: ["IL"] }`, read from the exporter's and the suppliers' registered country through a new `FileFacts.parties`;</li><li>`engine.ts lawBars` (:1488) turns a `full` prohibition that is met into a `measures` check with `ban: true`, which already holds the broker's approval (`open.ts banHolding`);</li><li>`actions.ts createShipment` (:1108, :1114), adding a supplier (:376) and changing the origin (:3475) refuse `prohibited` on a `full` prohibition;</li><li>`BARRED_ORIGINS` (`engine.ts:2619`) is replaced by this mechanism.</li></ul>Then `boycott` (`requirements.ts:138`) becomes `full`, on origin, place of loading and party, citing Law 21/1964 Arts. 1 and 2. `wizard-page.ts:154` shows the ban for the place of loading and the supplier. | L |
| A2 | LW-02 (H) North Korea | `lists.ts` `DPRK_BANNED`, with the codes of Res. 2270, 2321, 2371, 2375 and 2397, each with its paragraph. `R("unsc-dprk", …, full: true)` on origin or place of loading `KP`. The resolutions are registered in `law.ts`. | M |
| A3 | SC-01 (C) Changing the server's secret | `yearly.ts` `resealYearKeys` and `yearKeysHeld`. `main.ts:155` reseals them with the other tokens. `ops/keys.ts` and `scripts/check-keys.ts` report a lost year key. `MOVING-SERVERS.md` step 3. | M |
| A4 | SC-02 (H) The retention sweep stops | Migration 0043: a used signature may only lose its `ip` and `user_agent`. `yearly.ts:66` checks both columns. `sweepRetention` runs each part on its own and records `retention_last`. `ops/status.ts` gets a `retention` check. `main.ts:341` logs errors instead of swallowing them. Done after SC-09 (B2.1), which it depends on. | M |
| A5 | UI-01 (H) The importer can't end its broker's appointment | `trade/partners/page.tsx:135`: a confirmation (`Modal`) calls `endMandate`. No signature: the owner asked for a confirmation. `sign-drawer.tsx:263` shows a refusal in Sila's own words. A step in the live suite. | S |
| A6 | FL-02 (H) The broker files after its appointment ended | `brokerOff` (`actions.ts:5854`) also resets an approved declaration. `endMandate` records `endedHow`. `fileBlockers` (`procedure.ts:438`) refuses only an appointment the importer ended, not one ended by closing the company (OD-18: the verifier's correction). English words "not yet filed". | M |
| A7 | FL-01 (H) The seller closes a file the importer has paid for | `bills.ts titleWithImporter(st, s)` (advance paid, originals received or sent, eBL held). `policy.ts sellerEnds` (:659) requires it to be false. A refusal of its own, `paid_or_title_passed`, says why. | S |
| A8 | LW-03 (H) Sausages and animal fats | `kuwait-curate.mjs:151-153, 230`: the codes for prepared meat and fats added, with their exceptions. T3 and T2 regenerated. `research-load.test.ts:49` updated. | S |
| A9 | AG-01 (H) PAFN reads a partial ban as a whole one | `agency.ts:462, 700, 804`: `wholeBan` (it exists, `engine.ts:1476`). A partial ban is a reason in the call, not the plan. | S |
| A10 | DT-02 (H) Freight missing from box 28 | `procedure.ts:306`: a freight invoice the value uses holds the approval (`valuationUses`). | S |
| A11 | DT-01 (H) Invoices in two currencies | Each item shows its own currency, and the total is given by currency (`customsValue().invoice.byCurrency`): `pdf/filing.ts:99-118`, `broker/declaration/page.tsx:287-349`, `broker/package/page.tsx:180`. | M |
| A12 | DR-01 (H) Indian and Swiss amounts | `rules.ts amountIn` (:437): Indian grouping (1,50,000) and apostrophes (1'234.50) read correctly. An ambiguous figure is left for the sender, never guessed. | S |
| A13 | DR-02 (H) Dot thousands in weights | `amountIn` marks `1.234` as ambiguous. `readRows` works out the document's own convention once. Where it can't, confidence is capped at 0.6, so the sender confirms. | M |
| A14 | SC-03 (H) A large desk holds the server | As measured above:<ul><li>`trace.ts:263` renders the title once per file;</li><li>an index of superseded documents and of requests by file, built once per read and passed down (no hidden cache);</li><li>`view.ts` works out each file's steps once and reuses them in `releasedTo` and `withActs`.</li></ul>The proof test (2,000 files, the thread held under 1 s) passes. `server/scripts/load-test.ts` checks that a small request keeps a p95 under 300 ms while a desk loads. | M |

## Stage B: the 49 others, by area

### B1. Bans and the law

| # | Finding | The change | Size |
|---|---|---|---|
| B1.1 | LW-05 (M) Somali charcoal | `unsc-somali-charcoal` (`requirements.ts:135`) becomes `full` (mechanism A1). Res. 2806 (2025) para. 14 registered and cited. `somali-charcoal.test.ts:33` now expects the ban. | S |
| B1.2 | LW-04 (M) Exceptions with no source | `kuwait-curate.mjs:223, 230, 236`: an exception only where the circular's subject states one. `research.ts` asks the reviewer about the rest (`missing: ["except"]`). T3 regenerated. | S |
| B1.3 | LW-06 (M) Arabic labels on food | `R("pafn-label", …)` asked of the exporter before shipping (PAFN Arts. 12 to 14, 41, 42). GSO 9 registered by reference. | S |
| B1.4 | LW-08 (L) Halal for extracts and fats | `lists.ts:14` `HALAL_HS` gets the card's eleven codes. | S |
| B1.5 | LW-07 (L) Iraqi and Syrian antiquities | Named as prohibitions (Res. 1483 para. 7, Res. 2199 para. 17), **not as full bans**: they cover only goods removed illegally, which customs decides from their provenance. | S |

### B2. Keys, retention and the server's safety

| # | Finding | The change | Size |
|---|---|---|---|
| B2.1 | SC-09 (M) A year's key lost on a rollback | `yearly.ts keyOf`: the key is written through the pool, outside the command's transaction, and kept in memory only once it is stored. **Done first, before A3 and A4.** | S |
| B2.2 | SC-04 (M) Swept e-mails read as tampering | `sweepRetention`: the deletion is written to the ledger as a delete event, as the other sweeps do. The other sweeps are checked the same way. | S |
| B2.3 | SC-05 (M) Signatures and audit lines outlive the file | Migration 0044: `shipment` on `signatures` (filled by `beginSigning`, back-filled) and on `audit`. `sila_retention_end(ids)` ends them, with the guards lifted for that one statement. `OF_FILE` deletes them with the file; the ledger keeps hashes (round 1, Q5). Two code comments that cite CITRA's regulation for Sila are corrected (`auth.ts:222`, `bits.tsx:66`): it binds only CITRA's licensees. | M |
| B2.4 | SC-06 (M) API keys survive taking an account back | Keys revoked in `setPassword`, in the e-mail revert, and on request in "Sign out elsewhere". The e-mails say so. | S |
| B2.5 | SC-07 (M) A silent Keycloak holds requests | A 10 s timeout on every call to Keycloak (`oidc.ts`, `kc-admin.ts`). Simultaneous requests share one session check (`kc-session.ts`). | S |
| B2.6 | SC-10 (L) IPv4-mapped IPv6 redirects | `get.ts privateAddress` uses `net.BlockList` with the card's ranges. The address is resolved once and connected to as resolved. | S |

### B3. The filing package

| # | Finding | The change | Size |
|---|---|---|---|
| B3.1 | SC-08 (M) Memory for large packages | The owner's design, completed, for the package and the bank's set (`api.ts:522`, `:549`):<ul><li>built in the background in a `worker_threads` worker, capped at 192 MB, one at a time on the server, reading the documents one by one;</li><li>started when the broker prepares the declaration or the check report changes, and on the first download if missing;</li><li>the download serves the kept package or says it is being made;</li><li>a package whose documents are over 50 MB is made in numbered parts.</li></ul>The test: a 120 MB package builds without the server's heap passing 300 MB, and a second request meanwhile is answered. | L |

### B4. The declaration and its value

| # | Finding | The change | Size |
|---|---|---|---|
| B4.1 | DT-03 (M) A filed declaration changes with the tariff | `keptRatesNow` (`actions.ts:6750`) also keeps each line's tariff row and the parties' four numbers. `tariff.ts atRates` reads the kept lines. `sheetRowsNow` reads the kept numbers. | M |
| B4.2 | DT-04 (M) The watcher loses a change | `watch.ts checkSources`: the command's key is the change itself (old digest, new digest, when). | S |
| B4.3 | DT-06, DT-07 (L) Rounding and two box 28 totals | `roundTo("KWD")` at each step (`filing.ts sheetDutyNow`, `tariff.ts dutyLine`, `value.ts round3`). The value row reads `est.cifKwd`. One commit. | S |
| B4.4 | DT-09, DT-10 (L) Producer and fils in the package | `pdf/filing.ts leadPages`: each item's producer, and three decimals for dinars. One commit with A11's file. | S |
| B4.5 | DT-08 (L) Trade terms in the WCO data | `wco.ts:101`: the invoice's term when it states one. | S |
| B4.6 | DT-11 (L) Box 11 by air, box 8 | `declaration-form.ts NOT_ON_SHEET_BY_MODE`. Air gets a carrier row. `declaration-boxes.test.ts` checks each mode on its own. | S |
| B4.7 | DR-10 (L) The master air waybill's check digit | `entry.tsx:130` and `engine.ts:1662`: checked like the house waybill. | S |
| B4.8 | DT-05 (L) The Central Bank's rate | `fx.ts refreshRates` reads the Bank's own table. If the Bank's site doesn't answer from the host, the mirror stays, and the sheet names the mirror, not the Bank. | M |

### B5. Reading documents

| # | Finding | The change | Size |
|---|---|---|---|
| B5.1 | DR-06 (M) Pounds read as kilograms | `kgIn`: pounds converted, confidence capped at 0.85; where both are given, the kilograms are taken. With A12 and A13's code. | S |
| B5.2 | DR-03 (M) A document read as the invoice | `fields.ts callsIn`: the earliest call in the clause wins. Calls are read at 0.85 confidence, so the sender confirms. | S |
| B5.3 | DR-04 (M) Tables over several pages | `rules.ts table`: continues past a page break, skipping the repeated header. A cut table puts its lines in doubt. | M |
| B5.4 | DR-05 (M) A wrapped origin ends the table | `rules.ts wraps`: an origin cell continued below is joined. Pack 51 reads both lines. | S |
| B5.5 | DR-07 (M) A label taken as a value | `rules.ts everyLabeled` and `under`: label and value pairs side by side are recognised. | S |
| B5.6 | DR-08 (M) TIFF and WebP | `image.ts forPdf`: page by page to PNG. Then `kit.ts documentPages`, a PNG view for the original screen, and OCR page by page. | M |
| B5.7 | DR-09 (L) Hijri dates | `dateIn`: a year below 1900, or one marked هـ/AH, is skipped, and the next date is searched for. | S |
| B5.8 | DR-11 (L) "pcs" shown unmarked | `form-reading.ts:41`: the unit is left empty when the reading found none, so the sender picks it. Sila never puts a guess in. | S |
| B5.9 | DR-12 (L) The AI reader | `config.ts:100` setting, `reader.ts:30`, `reader.ts:107` fallback and `reader/claude.ts` removed, with the AI settings in the hosted settings file. CLAUDE.md's line changed to say documents are read by OCR and fixed rules only (the owner, 6 December). | S |

### B6. Credits and the banks

| # | Finding | The change | Size |
|---|---|---|---|
| B6.1 | FL-03 (M) Release recorded before the bank examined | `policy.ts bankReleaseDue` (:951): only once every set the bank received is released, accepted or delivered. | S |
| B6.2 | FL-04 (M) Unpaid after release | `recordBankRelease` (:5030) adds the release to the set. `bankAct` (:4524) refuses unpaid, returned, discrepant or dishonoured once a release is recorded. | S |
| B6.3 | FL-05 (M) Maturity credits told to settle now | `bank.ts importerAsk` (:588), `bankAct` (:4642), `remindDue` (:7078), and `bankSettled` not set before the maturity date. | M |
| B6.4 | FL-07 (M) Maturity counted from the wrong date | `maturityFrom`: from the shipment date (ISBP 745 B2(c)), and for "after sight" from the presentation (B5(a), B6). | S |
| B6.5 | FL-06 (M) Expiry on Kuwait's weekend | `lastDayOf` (`bank.ts:246`): the next open day for a credit available with any bank or with the issuing bank (UCP 600 Art. 29(a)). | S |
| B6.6 | FL-08 (L) Two sentences run together | `msg-catalogue.ts:2563`: `"{said} {next}"`. | S |

### B7. The agencies' desks

| # | Finding | The change | Size |
|---|---|---|---|
| B7.1 | AG-02 (M) MOH closes samples at release | `agencyDecides` takes the state as a required argument. Its three callers pass it. | S |
| B7.2 | AG-03 (M) "Checked" survives a corrected certificate | `submitDocument` (:1695): a new version of a document an agency reads clears that agency's checked mark. | S |
| B7.3 | AG-04 (M) Preview to acting keeps unsent files | `columns.ts fillPreviewDesks`, renamed `fillAgencyDesks`, runs at every start. | S |
| B7.4 | AG-05 (M) PAFN's sampling line disappears | `conformity.ts testsOwed`: skipped only once the desk has a plan. `AgenciesCard` shows the tests before customs. | S |
| B7.5 | AG-06 (L) A head of one post removes another's officers | `removeMember` (:6475): only from their own post, never an administrator. | S |

### B8. Screens and e-mails

| # | Finding | The change | Size |
|---|---|---|---|
| B8.1 | UI-02 (M) A two-digit year | `date-field.tsx`: typed text is taken only with a four-digit year, and save stays off while the field is wrong. `updateDates` refuses a day more than a year before the file opened. Notices show the year when it changes. | S |
| B8.2 | UI-03 (M) A correction e-mail held | `burst.ts`: a mail that joins the waiting batch is never "the same"; the subject and body are hashed together. | S |
| B8.3 | UI-04 (M) Ask Sila's team | `actions.ts:8679`: banks, shipping agents and lines may ask too, and get a Messages page in their menu (round 2, Q9). | S |
| B8.4 | UI-05 (M) The verify page | **Removed** (round 3, Q10): `app/verify/`, `GET /api/verify` (`routes/verify.ts`), and the links in the header, footer, sign-in, not-found and FAQ. The monthly brief's line (`pdf/brief.ts:79`) goes too. The live suites and server tests that open it are updated (`public.cjs`, `live.cjs`, scenarios 2, 3, 6; `r22-fixes`, `say-what-sila-checks`, `admin-routes`, `search`). The customs desk's look-up stays. | M |
| B8.5 | UI-06 (M) E-mails never sent (OD-20) | `ops/status.ts:65` counts expired and held mails. `mailCountsWords` names them. The Team page shows an invitation that never went, with "Send again". | M |
| B8.6 | UI-07 (L) E-mail language | Both languages in every e-mail, as today. Which comes first: the person's own once they sign in; before that, their company's country (`langOfCountry`: Arabic first for Kuwait, customs, the agencies and other Arabic-speaking countries, English first elsewhere). Changes:<ul><li>`auth.ts:526, 531` stop setting English at join;</li><li>the invitation token carries the language;</li><li>`POST /api/auth/lang` is written by the language switch.</li></ul> | S |
| B8.7 | UI-08 (L) "Your client registered" | `events.ts:71`: the link opens the client. | S |

## Settled in this plan (the cards left these open)

1. SC-03: fixed in the computation, not by paging (measured; this replaces round 2, Q7).
2. SC-08: built in a background worker, capped at 192 MB, in parts above 50 MB of documents. Neither of the card's two
   alternatives.
3. UI-01: a confirmation, not a signature.
4. DR-11: the unit left empty for the sender, never guessed.
5. FL-08: the catalogue's line fixed.
6. AG-06: heads of post limited to their own post; no new mark on people who joined from a link.
7. LW-07: named prohibitions, not full bans (decided on provenance).
8. DT-05: the Bank's own table, with the mirror as a fallback, named as the mirror.
9. UI-07: the existing country rule (`langOfCountry`) decides the order before sign-in. Every e-mail has both
   languages.
