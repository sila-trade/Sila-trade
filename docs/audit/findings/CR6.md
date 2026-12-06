# CR6: code review of `web/src/lib/sila`, second part (F2 method 1)

Agent CR6, 6 December 2026, on `release0` with the audit commits (54fd11b2). Scope: the 153 files CR1 left unread in
`docs/audit/matrices/F2-code-core.csv`, less `actions.ts`, `engine.ts`, `policy.ts`, `bank.ts`, `tariff.ts` (CR5).
Every finding was proved by a probe (a vitest file `server/test/zz-audit-CR6-*.test.ts`, run alone, then copied with
its output to `scratchpad/audit/CR6/` and removed from the repository). Suspicions not proved, and the two items CR3
left for CR1, are in `docs/audit/unknowns/CR6.md`. Per-file status: `docs/audit/matrices/F2-code-core-3.csv`.

Coverage: 156 rows in the matrix (the 153 files CR1 left, and `view.ts`, `signals.ts`, `filing.ts`, `process.ts` beyond
CR1's parts). Reviewed fully 22 files (2,699 lines); partly 30 (6,807 lines: the parts each row names, and 21 page models
and cards run through one sweep of every party on every seeded file, 38,250 calls, no exception); not reviewed 104
(17,898 lines: the `*-words.ts` and `*-ui.ts`, `catalog.ts`, `parties.ts`, `kyb.ts`, `law.ts`, `library.ts`, `guide.ts`,
`regulation/` but `trigger.ts`, `workflow/text-props.ts`, `combos.ts`, `messages.ts`, `sheet-props.ts`, and the rest the
matrix lists as `no`).

Findings: medium 1 (CR6-003), low 2 (CR6-001, CR6-002). CR3's two items for CR1 settled in the unknowns (no defect on
hosted; one raw comparison left in `actions.ts` for CR5).

Probe folder: `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR6/`.

Severity: high (wrong data or decision, or a party misled on a legal or customs act), medium (a party misled or
blocked on a working path), low (misleading or untidy, with a way round).

## CR6-001 A test report "valid 2 years from testing" fails on its anniversary when a 29 February falls between

1. **Where:** `web/src/lib/sila/agency.ts:482` (`paiChecks`, row "Technical evaluation valid on arrival") and
   `web/src/lib/sila/engine.ts:1942` (check `inspection-report`, CR5's file): `kwDays(arrival, tested) <= years * 365`.
   `web/src/lib/sila/conformity.ts:196-197` counts the same period in calendar years (`yearsAfter(ter.tested, 2|3)`).
2. **What happens:** the period is counted as 730 (or 1,095) days. A report tested on 10 January 2024 and goods arriving
   on 10 January 2026 (731 days, 2024 is a leap year) fail: "its test report TER-9 (tested 10 Jan 2024) runs out before
   the goods arrive". A report tested on 10 January 2025 and goods arriving on 10 January 2027 (730 days) pass. The same
   anniversary passes or fails by whether a 29 February lies between; the conformity standing on the same file
   (`conformity.ts`, calendar years) says the report is valid while the engine's check fails it.
3. **What should happen:** one rule, in calendar years from the test day (KUCAS guidelines §2, "2 years from testing, 3
   for a CB report"), as `conformity.ts` already counts: valid while `kwDay(arrival) <= kwDay(yearsAfter(tested, n))`.
4. **Probe:** `zz-audit-CR6-ter.test.ts` (seed, a KUCAS line 240110100000, a KTIR from an approved body covering the
   model). Output (`ter.out.txt`):
   `tested 2024-01-10 eta 2026-01-10 days 731 | agency ter: fail ... | engine inspection-report: fail Inspection report
   TIR-1: its test report TER-9 (tested 10 Jan 2024) runs out before the goods arrive`;
   `tested 2025-01-10 eta 2027-01-10 days 730 | agency ter: pass ... | engine inspection-report: pass`.
5. **Severity:** low (one day in four years per report; the engine's check is live, the agency's row is off with
   `agenciesOn`). The same class as CR1-005.
6. **Fix:** a shared `validFor(tested, years, arrival)` on `yearsAfter`, used by `engine.ts:1942`, `agency.ts:482` and
   `conformity.ts:196`.
7. **Guarding test:** tested 10 January 2024, arrival 10 January 2026 passes; arrival 11 January 2026 fails; the same
   with 2025 and 2027.

## CR6-002 A company paper reads "Expired" on its last valid day from 09:00 Kuwait time

1. **Where:** `web/src/lib/sila/papers-page.ts:45` (`left = validUntil - now`, `left < 0` gives "Expired", tone `bad`).
   The same hours-not-days count, for the "expires soon" flag only, at `client-page.ts:40-41` and `desk-page.ts:114`.
2. **What happens:** a date picked in a date field is stored as 09:00 Kuwait time on that day
   (`entry-rules.ts:234`, `entryOut`: `homeAt(day, "09:00")`), and `addPaper`/`renewPaper` store the paper's expiry so.
   On the paper's last day the page compares that instant with the clock: at 08:00 Kuwait it reads "Valid until 6 Dec
   2026" (warn), from 10:00 it reads "Expired" (bad). The engine treats the same licence as in force through that day
   (`engine.ts:1743`, `kwDay(il.validUntil) < kwDay(...)`): the file's checks pass while the company's papers page says
   the import licence has expired.
3. **What should happen:** dates on Sila are Kuwait days (O9): a paper is valid through its last day, "Expired" from the
   next day; the warning window counted in Kuwait days (`kwDays(validUntil, now)`).
4. **Probe:** `zz-audit-CR6-papers.test.ts` (seed, gulf's import licence set to expire 6 December 2026 as the form
   stores it). Output (`papers.out.txt`): `08:00 Kuwait | papers page: Valid until 6 Dec 2026 tone warn | engine licence
   check ... in force`; `10:00 Kuwait | papers page: Expired tone bad | engine licence check ... in force`;
   `23:30 Kuwait | papers page: Expired tone bad`.
5. **Severity:** low (one day per paper; the importer is told its licence lapsed while Sila's own checks hold it in
   force, and may renew needlessly or stop).
6. **Fix:** `const left = p.validUntil ? kwDays(p.validUntil, now) : Infinity`; expired when `left < 0`, soon when
   `left < PERIODS.paperExpiryWarnDays`; the same in `client-page.ts` and `desk-page.ts`.
7. **Guarding test:** a paper expiring today reads "Valid until" at 00:30 and at 23:30 Kuwait time, and "Expired" at
   00:30 the next day.

## CR6-003 The WCO declaration data puts a second invoice's lines in the first invoice's currency, and adds the two currencies into one amount

1. **Where:** `web/src/lib/sila/wco.ts:72` (`InvoiceAmount: inv?.total ?? lines.reduce(...)`, `currencyID: inv?.currency`),
   `:74` (`CurrencyExchange` for the first invoice's currency only), `:98` and `:103` (each line's
   `StatisticalValueAmount` and `ItemChargeAmount` in `inv?.currency ?? s.currency`). The file it makes is offered to the
   broker on the declaration sheet (`app/broker/declaration/page.tsx:247`) and to customs on the pre-arrival file
   (`app/customs/pack/page.tsx:115`), "for a customs system to take in" (`components/sila/wco.tsx`).
2. **What happens:** with two suppliers' invoices in two currencies, `together` (`engine.ts:1185-1197`) leaves the total
   undefined and tags each line with its own invoice's currency, and the declaration sheet converts each at its own rate
   (the line's customs value is right). The WCO data does not read the line's currency: on SF-26-0398 with a second
   invoice of EUR 1,000, `InvoiceAmount` is `{"value":33840,"currencyID":"USD"}` (USD 32,840 plus EUR 1,000 added as one
   figure), the EUR line reads `{"value":1000,"currencyID":"USD"}` next to its customs value of KWD 335 (converted at
   the euro's rate), and `CurrencyExchange` gives the dollar's rate only.
3. **What should happen:** each goods item's amounts in its own line's currency (`l.currency ?? inv.currency`), an
   invoice amount per currency (or none where the invoices differ, as the sheet's own "Currencies" row does,
   `filing.ts:314-316`), and an exchange rate for every currency the items use (WCO Data Model: the invoice amount and
   the exchange rate are per currency; boxes 26 and 27 of the declaration).
4. **Probe:** `zz-audit-CR6-wco.test.ts` (seed, SF-26-0398's invoice in USD, a second part in EUR). Output
   (`wco.out.txt`): `InvoiceAmount {"value":33840,"currencyID":"USD"} CurrencyExchange
   [{"CurrencyTypeCode":"USD","RateNumeric":0.307}]`; items `... {"stat":{"value":1000,"currencyID":"USD"},
   "line":{"value":1000,"currencyID":"USD"},"cv":{"value":335,"currencyID":"KWD"}}`.
5. **Severity:** medium (the file meant for a customs system declares a euro amount as dollars and a total that adds two
   currencies; a system or a broker taking it in files a wrong invoice value). Only files with invoices in more than one
   currency.
6. **Fix:** in `wcoDataset`, the line's currency for each item, `InvoiceAmount` per currency (from
   `value.ts` `byCurrency`, as the sheet), and `CurrencyExchange` for each currency other than the dinar.
7. **Guarding test:** a file with a USD and a EUR invoice: every item's `currencyID` is its invoice's, no amount adds
   two currencies, and `CurrencyExchange` has both rates.
