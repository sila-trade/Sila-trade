# DEF: past defect classes tried again everywhere, failures injected, volume (F2 methods 6, 7, 10)

Scope: F2 method 10 (every past defect class re-tried at every site it could recur), failures injected where provable
without the browser stacks, and volume where SEC (findings/SEC.md, M15) didn't measure. Matrices:
`docs/audit/matrices/F2-defect-classes.csv` (76 rows, 11 classes), `docs/audit/matrices/F2-failures.csv` (19 rows).

Findings: medium 4 (DEF-001, DEF-004, DEF-005, DEF-006), low 4 (DEF-002, DEF-003, DEF-007, DEF-008).

Probes (copied, removed from the repo): `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/DEF/`
(`zz-audit-DEF-*.test.ts`, outputs `*.out.txt`). Database probes ran on the agent's own `audit_def_test`, dropped after.

Severity: high (wrong data or decision, or a party misled on a legal or customs act), medium (a party misled or
blocked on a working path), low (misleading or untidy, with a way round).

## DEF-001 An invoice shipped in parts beside an invoice in another currency: the two are added in the first's currency

1. **Where:** `web/src/lib/sila/engine.ts:1262-1270` (`shippedInvoice`): `total` adds each pair's amount whatever its
   currency, and the lines keep no currency of their own. `together` (`engine.ts:1185-1197`) handles the same case
   (each line keeps its currency, no total); `shippedInvoice` replaces it as soon as one invoice is partial. Readers:
   `value.ts:60-75` (customs value, `inv.total` in `cur(inv)`), `filing.ts:100-108` (`dutyEstimate` on lines without a
   currency), `signals.ts:53`, `wco.ts:41`, `engine.ts:517, 2597, 2856`.
2. **Class:** a currency mixed into another's total (CR6-003, FINDINGS 68). New site.
3. **What happens:** a file with supplier A's USD invoice shipped in parts (400 of 1,000 fans, USD 4,000 on this file)
   and supplier B's EUR 5,000 invoice. `shippedInvoice` gives total 9,000 "USD"; the customs value is KWD 2,763
   (9,000 at the USD rate) instead of KWD 2,878 (4,000 x 0.307 + 5,000 x 0.33); the declaration sheet's duty takes the
   EUR line at the USD rate (KWD 76.75 for 82.50). The same two invoices with neither in parts value correctly
   (byCurrency USD 10,000 and EUR 5,000, KWD 4,720).
4. **What should happen:** each invoice's part in its own currency, converted at its own rate (as `together` does).
5. **Probe and output:** `zz-audit-DEF-money.test.ts`, test 1:
   `CONTROL (no parts): invoice {"amount":15000,"currency":"USD","kwd":4720,"byCurrency":[...USD 10000, EUR 5000]}`;
   `shippedInvoice total 9000 USD lines' currency [[4000,null],[5000,null]]`;
   `PROBE (one in parts): invoice {"amount":9000,"currency":"USD","kwd":2763} | expected kwd 2878`;
   sheetDuty lines `kwd 61.4` and `kwd 76.75`, total 138.15.
6. **Severity:** medium (customs value, duty estimate and customs' value comparison wrong on a multi-supplier file with a
   partial shipment; the broker files from the sheet).
7. **Fix:** in `shippedInvoice`, tag each line with its invoice's currency where the file's invoices differ and leave
   `total` undefined, as `together` does; round each part to its currency's unit (DEF-002).
8. **Guarding test:** `server/test/customs-value.test.ts`, a case "one invoice in parts beside another currency": the
   customs value is the sum of each part at its own rate.

## DEF-002 Money rounded to cents at four more places (dinar amounts lose their fils)

1. **Where:** `web/src/lib/sila/engine.ts:1247` (`lotOf`, a part-shipped line's value), `engine.ts:1270`
   (`shippedInvoice` total and after-import amount), `web/src/lib/sila/entry-rules.ts:53` `r2` used at
   `web/src/components/sila/entry.tsx:253` (the invoice form fills a line's value from quantity x price), and
   `web/src/components/sila/paper.tsx:148, 175` (the invoice paper prints each unit price with `toFixed(2)`).
   `minorUnits` (`web/src/lib/format.ts:122`) exists and `value.ts:74` uses it.
2. **Class:** money rounded to cents (CR1-004, CR5-002, FINDINGS 7). New sites.
3. **What happens:** a KWD invoice of 1,000 lines at 1.2345, shipped in parts, 10 on this file: the part's value is
   12.35, not 12.345, and the customs value reads 12.35. The invoice form fills 3 x 0.125 as 0.38 and 7 x 1.2345 as 8.64
   (the invoice says 0.375 and 8.642, and the math check counts to the fils: FINDINGS 7). The paper prints a unit price
   of 1.375 as 1.38 and 0.125 as 0.13.
4. **What should happen:** every amount to its currency's smallest unit (3 decimals for KWD, BHD, OMR).
5. **Probe and output:** `zz-audit-DEF-money.test.ts`, tests 2-3: `lotOf: [12.35] expected 12.345; minorUnits(KWD)= 3`;
   `shippedInvoice total: 12.35`; `customsValue invoice amount: 12.35`; `r2(3 * 0.125) = 0.38 | r2(7 * 1.2345) = 8.64`;
   `(1.375).toFixed(2) = 1.38 | (0.125).toFixed(2) = 0.13`.
6. **Severity:** low (fils; the sender can type the value; the paper misprints a unit price).
7. **Fix:** round with `minorUnits(currency)` at the four sites; print unit prices with `fmtPrice`.
8. **Guarding test:** `server/test/fils-rounding.test.ts`: a KWD part shipment and the form's line value keep 3 decimals.

## DEF-003 The act table counts arrival, loading and a draft's maturing by the moment, the rest of Sila by Kuwait's day

1. **Where:** `web/src/lib/sila/workflow/trace.ts:242-243` (`loaded`, `arrived`: `now >= Date.parse(s.etd|s.eta)`),
   `trace.ts:180` with `:274` (`maturing`: 7 x 24 hours before the maturity moment). Against `arrival.ts:12-14`
   (`arrivalCome` by Kuwait day), `engine.ts:954` (`isActionable`), `actions.ts:6886` (the draft's reminder at
   `left === 7` Kuwait days).
2. **Class:** hours instead of Kuwait days (CR1-005, CR6-002). New site.
3. **What happens:** an ETA with a time (the seed's are 02:23 to 03:52 UTC; any carried with its hour). On the arrival
   day at 00:30 Kuwait, `arrivalCome` is true and `observe` has no `arrived`: on SF-26-0418 the broker's lead reads
   "Approve the customs declaration" until the ETA's hour, then "Collect the delivery order". On SF-26-0415 the
   delivery order's row is actionable by Kuwait day while the act table says not arrived. A draft's reminder goes at
   the 07:00 round on day 7 while the importer's pay step appears only at the maturity's hour seven days before.
4. **What should happen:** every rule on dates counts Kuwait days (`format.ts:104-108`'s own rule).
5. **Probe and output:** `zz-audit-DEF-clock.test.ts`: `file SF-26-0418 eta 2026-10-05T03:28:00.000Z org mirqab |
   arrivalCome@00:30 true observe.arrived@00:30 false | lead@00:30 ..."declaration.approve"... | lead@eta+1m
   ..."do.collect"...`; `DO actionable by kwDay but act table not arrived: SF-26-0415`; 1 lead differing.
6. **Severity:** low (an ETA typed in a date field is stored at 00:00 Kuwait, which closes the gap; the gap shows on ETAs
   carried with an hour, the demo's among them).
7. **Fix:** `arrivalCome(s.eta, now)`, `departureCome(s.etd, now)` in `observe`; `maturing` by `kwDays(maturity, now) <= 7`.
8. **Guarding test:** a core test on a file with an ETA at 06:00 UTC: `observe(...).has("arrived")` equals
   `arrivalCome` at 00:30 and 23:30 Kuwait on that day.

## DEF-004 Another supplier's invoice or a duty exemption added after the declaration is prepared leaves it prepared

1. **Where:** `web/src/lib/sila/actions.ts:357` (`addInvoice`, allowed while `beingPrepared`, `policy.ts:118`) and
   `actions.ts:5879` (`recordDutyExempt`, allowed until approved, `policy.ts:363`). Neither does what `correctDetails`
   does at `actions.ts:3562-3570` (a prepared declaration goes back to be prepared, with what changed said to the broker).
2. **Class:** a change not resetting what depends on it (CR5-001, FINDINGS 69, DOC-001). New sites beside CR5-001's
   `setCarriage`.
3. **What happens:** on SF-26-0412, the broker's clerk prepares the declaration (draft, by p-mona). The importer then
   adds another supplier's invoice, or records goods returned or repaired abroad as exempt: the act goes through and the
   declaration stays "prepared by p-mona" from the file as it was. The licensed broker is asked to approve a draft whose
   suppliers or duty basis changed after it was prepared, with nothing saying so. The baseline `correctDetails`
   (delivery terms changed) sends it back to be prepared.
4. **What should happen:** the same as `correctDetails`: back to be prepared, an event in the history, the broker told.
5. **Probe and output:** `zz-audit-DEF-twins.test.ts`: `correctDetails terms (baseline) | prepare: ok
   {"state":"draft","by":"p-mona"} | act: ok | after: {"state":"not_ready","by":null}`; `addInvoice from another
   supplier | ... after: {"state":"draft","by":"p-mona"}`; `recordDutyExempt returned | ... after: {"state":"draft",
   "by":"p-mona"}`; `recordDutyExempt repaired | ... after: {"state":"draft","by":"p-mona"}`.
6. **Severity:** medium (the licensed broker approves a declaration presented as prepared on facts that changed).
7. **Fix:** one helper `reprepare(st, s, what)` called by `correctDetails`, `setCarriage`, `addInvoice`, `dropInvoice`
   and `recordDutyExempt`.
8. **Guarding test:** extend CR5-001's test: each of the five acts on a prepared declaration leaves it `not_ready`.

## DEF-005 Arabic-Indic digits are dropped or unmatched at seven more places, the signing code and customs' look-up among them

1. **Where:** `web/src/components/sign-drawer.tsx:260` (the code e-mailed for a signature: `replace(/\D/g, "")`);
   `web/src/lib/sila/lookup.ts:11, 21, 28` (customs' and agencies' look-up: no `latinDigits`);
   `server/src/routes/verify.ts:70, 95` (public verify by document number: `lower(number) = lower(q)`);
   `web/src/components/sila/entry.tsx:293` (an invoice line's HS code); `web/src/components/sila/change-email.tsx:105`
   (the PAI certificate's codes); `web/src/components/sila/circulars.tsx:112` (a ban's codes, Sila staff);
   `server/src/routes/api.ts:587, 597` (the tariff by code, and its search's digits).
2. **Class:** Arabic-Indic digits dropped (CR3-010, CR5-007, DAT-12). New sites; `latinDigits`
   (`web/src/lib/sila/paper-number.ts:34`) exists and `recordFiled` uses it.
3. **What happens:** a signer on an Arabic keyboard types the code "٤٨٢٩١٣": the field stays empty and they can't sign by
   code. An officer looks up "PGLU٦٢٨٤٤١٠٣٥٠" or "SF-٢٦-٠٤١٢": no file (the Latin form finds one). Anyone verifying
   "INV-٢٠٢٦-٠٠٩١" is told nothing is registered. The invoice form's HS code, the PAI certificate's codes and a ban's
   codes typed in Arabic digits come out empty (the certificate can't be saved; the ban form gets no codes).
4. **What should happen:** every typed number read through `latinDigits` (and NFKC) before it is compared or stored.
5. **Probe and output:** `zz-audit-DEF-digits.test.ts`: `sign-drawer.tsx:260 sign code '٤٨٢٩١٣' -> ""`;
   `lookup.ts lookupPage 'PGLU6284410350' files 1 | 'PGLU٦٢٨٤٤١٠٣٥٠' files 0`; `by file number 'SF-٢٦-٠٤١٢' files 0`;
   `verify ... equal? false | latinDigits would give INV-2026-0091`; `entry.tsx:293 ... -> ""`;
   `change-email.tsx:105 ... -> []`; `circulars.tsx:112 ... -> []`; `api.ts:587/597 '٨٤١٨' -> ""`.
6. **Severity:** medium (Arabic-first: a link party can't sign by code from an Arabic keyboard; customs' look-up and the
   public verify silently find nothing).
7. **Fix:** `latinDigits` in `lookupKey`/`registered`/`lookupPage`, in `/api/verify`'s `q`, in the sign-code field
   (map digits before stripping) and the server's code check, in the three code fields and the tariff routes.
8. **Guarding test:** `server/test/arabic-digits.test.ts` extended: each site fed Arabic-Indic and Persian digits.

## DEF-006 A credit expiring on Kuwait's weekend counts as expired on the extended last day: the importer's cancel then closes the file outright

1. **Where:** `web/src/lib/sila/policy.ts:827-833` (`creditStands`: `kwDay(k.expiry) >= today`, no extension), used by
   `actions.ts:3026` (`cancelShipment`) and `file-words.ts:224`; against `bank.ts:234-243` (`presentBy` with
   `bankOpenFrom`, UCP 600 Art. 29(a), Commercial Code Art. 373(2)).
2. **Class:** a weekend shift applied in one place and not another (CR1-001). New site.
3. **What happens:** a credit expiring Friday 4 December 2026, available with the issuing bank. Sila tells the seller to
   present by Sunday 6 December. On Thursday 3 December the importer's cancel asks the bank to cancel the credit (the
   file stays open, UCP 600 Art. 10(a)). On Sunday 6 December the same act closes the file at once: the seller's link
   stops on the last day it may still present.
4. **What should happen:** the credit stands through `presentBy`'s extended day where that day is later than the expiry.
5. **Probe and output:** `zz-audit-DEF-weekend.test.ts` (SF-26-0415, transport document taken off and ETA moved so
   nothing is shipped): `Thursday 3 Dec: creditStands true`; `cancel on Thursday (credit stands): ok` (asks the bank);
   `expiry now 2026-12-04T06:00:00.000Z | presentBy (Art. 29(a) extended) 2026-12-06T06:00:00.000Z | creditStands on
   Sunday 6 Dec false`; `importer cancels the file on Sunday 6 Dec without the credit's cancellation: ok | cancelled: true`.
6. **Severity:** medium (the beneficiary's presentation window cut by a day without its agreement; Art. 10(a)).
7. **Fix:** `creditStands` compares today with `kwDay(bankOpenFrom(k.expiry))` where the credit isn't available abroad
   (as `presentBy` does).
8. **Guarding test:** a core test: expiry on a Friday, cancel on the Sunday asks the bank, the file stays open.

## DEF-007 Five more screens go on as if a refused act went through

1. **Where:** `web/src/app/trade/partners/page.tsx:126` (appoint a broker by e-mail: the dialog closes and the address
   is cleared whatever the answer); `web/src/components/sila/file-view.tsx:605-607` (the same from a file: `onClose()`
   on a refusal); `web/src/components/sila/new-shipment.tsx:135-138` (the broker's appointment after the file opens:
   the draft is cleared and the file opened whatever the answer); `web/src/components/sila/paper-upload.tsx:150-154`
   (a company paper: the dialog closes); `web/src/components/sila/verify-company.tsx:169-170` (the verification details:
   closed).
2. **Class:** a refused act shown as done (CR3-003). New sites, not in CR3-003's list.
3. **What happens:** `command()` resolves `undefined` on a refusal (CR3-003's mechanism); these callers close the dialog
   or move on regardless, so the toast says the act wasn't done while the page has moved on and what was typed is gone.
4. **What should happen:** move on only on success; keep what was typed on a refusal.
5. **Probe and output:** proved-by-trace (each control to `command()` in `lib/sila/store.ts:166-167` and
   `lib/live/state.ts:256-259`, whose refusal path CR3-003 established). Not run in a browser (no browser stacks here).
6. **Severity:** low.
7. **Fix:** with CR3-003's `{ ok, out }` result, each caller acts on `ok`.
8. **Guarding test:** CR3-003's component test with a refusing transport, extended to these five.

## DEF-008 Public holidays: the extended last day for presenting and the Ministry of Information's ten working days skip the weekend only

1. **Where:** `web/src/lib/sila/bank.ts:245-251` (`bankOpenFrom`, the presentation's last day when the bank is closed)
   and `web/src/lib/sila/ending.ts:51-55` (`workingDaysAfter`, the printed-matter deposit "within ten working days").
2. **Class:** a weekend shift applied without Kuwait's public holidays (PST-001, which named `addBankingDays` only).
   New sites.
3. **What happens:** a credit's last day on Wednesday 25 February 2026 (National Day) stays 25 February; UCP 600 Art.
   29(a) moves it to the first day the bank is open, Sunday 1 March (25-26 February holidays, 27-28 weekend). Ten working
   days from Sunday 22 February 2026 read 8 March; with National and Liberation Day off, 10 March.
4. **What should happen:** one calendar of Kuwait's banking and official holidays, used by all three.
5. **Probe and output:** `zz-audit-DEF-holiday.test.ts`: `workingDaysAfter(22 Feb 2026, 10): 2026-03-08`;
   `bankOpenFrom(Wed 25 Feb 2026, National Day): 2026-02-25`; `addBankingDays(Tue 24 Feb 2026, 5): 2026-03-03`.
6. **Severity:** low (a deadline a day or two early around a holiday; the bank's own calendar governs).
7. **Fix:** with PST-001's fix, a holiday list in `home.ts` read by `addBankingDays`, `bankOpenFrom` and `workingDaysAfter`.
8. **Guarding test:** the three on dates around 25-26 February and Eid.

## Cleared, in brief (rows in the CSVs)

1. Failures injected: two outbox drains at once (30 queued, 30 sent once); an upload cut off mid-chunk (nothing kept);
   a crash between the files' write and the command log (nothing half-written); two daily rounds at once and a third
   the same day (each reminder once); two ledger batch builders at once (one batch, every event once); the Kuwait day
   boundary at 20:59/21:00 UTC (`isOverdue` flips at 21:00 UTC).
2. Volume: 61 suppliers on one file, 1,000 events on one file, 1,004 files in one importer's list: no failure; sizes
   noted (a file of 1,000 events is 366 KB; the importer's view 2.7 MB).
3. Classes cleared at every other site: the refreshers keep what they had on a failed fetch; deleting, removing or
   suspending a company loads every file its rule changes; the other day rules count Kuwait days.
