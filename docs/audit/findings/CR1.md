# CR1: code review of `web/src/lib/sila` (F2 method 1)

Agent CR1, 6 December 2026, on `release0` (a19b447e plus the audit commits). Scope: the 197 `.ts` files of the domain
core. Every finding below was proved by a probe (a vitest file under `server/test/zz-audit-CR1-*.test.ts`, run alone,
then copied to `scratchpad/audit/CR1/` and removed from the repository). Suspicions not proved are in
`docs/audit/unknowns/CR1.md`.

Coverage: 197 files, 54,919 lines. Reviewed fully 20 files (1,859 lines), partly 24 (27,283 lines, the parts named
in the matrix), not reviewed 153 (25,777 lines): `docs/audit/matrices/F2-code-core.csv` lists each. The review stopped
for time inside `actions.ts` (about 7,500 of its 8,595 lines unread), `engine.ts` (about 3,000 unread), `policy.ts`
(lines 140-1,276) and `workflow/events.ts`, `workflow/flows.ts`, `agency.ts`, `catalog.ts`, `parties.ts`, the `*-words.ts`
and `*-ui.ts` and `*-page.ts` files, `regulation/*` but `antidumping.ts` and `circular.ts`.

Findings: high 1 (CR1-003), medium 1 (CR1-001), low 5 (CR1-002, 004, 005, 006, 007).

Probe folder: `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR1/`.

## CR1-001 A presentation on the extended last day reads as late (UCP 600 Art. 29(a))

1. **Where:** `web/src/lib/sila/bank.ts:413-415` (row "Presented before expiry") and `bank.ts:434-438` (row "Within
   21 days of shipment"), against `bank.ts:233-243` (`presentBy`, `bankOpenFrom`).
2. **What happens:** `presentBy` moves a last day that falls on Kuwait's weekend to the next banking day (UCP 600 Art.
   29(a)), but `againstTerms` compares the presentation day with the bare expiry and the bare 21 days. A credit expiring
   on Friday 4 December 2026: Sila tells the seller to present by Sunday 6 December, and a set made on Sunday 6 December
   gets "Presented before expiry: no" ("Set made 6 Dec 2026; the credit expires 4 Dec 2026"). A bill dated 13 November
   with 21 days to present: `presentBy` gives 6 December; a set made that day gets "Within 21 days of shipment: no"
   ("presented 23 days later").
3. **What should happen:** the same extension in both: a presentation on or before the extended day complies (UCP 600
   Art. 29(a); Commercial Code Art. 373(2), which `presentBy` cites).
4. **Probe:** `zz-audit-CR1-weekend.test.ts`. Output: `presentBy 2026-12-06T00:00:00.000Z`, `row false Set made 6 Dec
   2026; the credit expires 4 Dec 2026`; `presentBy 2026-12-06T09:00:00.000Z row Within 21 days of shipment false The bill
   of lading shows shipment on 13 Nov 2026, and the documents are presented 23 days later`.
5. **Severity:** medium. Sila's pre-check is advice (the bank examines), but it marks a complying presentation as
   discrepant on the day Sila itself named as the last, and those rows hold the set back (`presentation().held`).
6. **Fix:** one function for "the last day to present" (`presentBy`'s, with `bankOpenFrom` where the credit is available
   with the issuing bank) and compare `kwDay(presented) <= kwDay(lastDay)` in both rows.
7. **Guarding test:** a credit expiring on a Friday and a 21-day period ending on a Friday; a set presented on the
   following Sunday passes both rows; one presented on Monday fails.

## CR1-002 The rule shown beside the transfer check says the amount is checked; it isn't. "account" has a rule and no check, "added" a check and no rule

1. **Where:** `web/src/lib/sila/check-law.ts:60-65` (`transfer`, `account`), against `engine.ts:1867-1888` (the
   transfer check compares currency and account only: "How much is owed ... Sila holds no figure for them and checks
   none (the owner, 1 November)") and `engine.ts:1537` (`CHECK.added`, no entry in `CHECK_LAW`).
2. **What happens:** the check card (`components/sila/checks.tsx:108`) shows under the transfer check "The importer's
   transfer matches the proforma: the amount and currency it asks before shipment, to the account it names". A transfer
   of USD 16,000 against a proforma of USD 48,000 passes ("USD 16,000 to 6222 0210 0102 3456"). `CHECK_LAW.account`
   describes a check of the seller's verified account that the engine no longer runs (the owner, 6 November, engine.ts
   comment). The "added" check (documents added beyond the checklist) shows no rule.
3. **What should happen:** the rule says what the check does: currency and account, not the amount (the owner's
   decision of 1 November). `account` removed; `added` given its rule.
4. **Probe:** `zz-audit-CR1-checklaw.test.ts`. Output: `engine keys without a rule: [ 'added', 'form', 'issued',
   'maker', 'producer', 'zone' ]` (the last five are origin-proof sub-checks shown under `origin`), `rules without an
   engine key: [ 'transfer', 'account' ]` (`transfer` is built by a local helper with a literal key, so it does run),
   `check: pass USD 16,000 to 6222 0210 0102 3456`.
5. **Severity:** low (wrong words on a check card; no wrong decision).
6. **Fix:** reword `CHECK_LAW.transfer.rule`; drop `account`; add `added`; type `CHECK_LAW` as `Record<CheckKey | "transfer", ...>` so a key without a check fails to compile.
7. **Guarding test:** every key of `CHECK_LAW` is a key some check is built with, and every top-level check key has an
   entry.

## CR1-003 The importer is told to mark the goods released while they are at sea, and its button does another act

1. **Where:** `web/src/lib/sila/workflow/acts.ts:418-421` (`release.record`, `due: ["decl:filed"]`, `saysWhen`), and
   its lead words (`workflow/act-words.ts:97-99` `onceMsg`; `msg-catalogue.ts:3882` `plan.release.record`).
2. **What happens:** `release.record` is a waiting act of the importer from the file's opening, so its words, "Mark the
   goods released once customs releases them", are the importer's lead or one of its "also" lines before the
   declaration is even prepared. On the seed at 6 December: SF-26-0418 (eta 10 December, not arrived, declaration
   `not_ready`) and SF-26-0416 (the same) carry it in `also`; in the demo (`fabricate` on) it is SF-26-0418's title, with
   the primary button "Record the originals received" (`billsIn`), a different act. The command itself refuses
   (`recordRelease`: `releaseDue`, `not_arrived`).
3. **What should happen:** the act appears only once the declaration is filed and the goods have arrived (D302; the
   owner, 5 December, PRC-01), and a lead and its button are one act (the design rule: the one thing to do now).
4. **Probe:** `zz-audit-CR1-lead.test.ts`. Output (fabricate off): `AT-SEA SF-26-0418 not_ready {"t":"Waiting for
   Jebel Ali Distribution to correct the bill of lading", ..., "also":["Mark the goods released once customs releases
   them"]}`; (fabricate on): `AT-SEA SF-26-0418 not_ready {"t":"Mark the goods released once customs releases
   them","pr":{"kind":"billsIn","label":"Record the originals received"}}`. Confirms PLATFORM-REVIEW §6 item 1. The
   button comes from `workflow/act-plan.ts:114-115,129`: on a waiting lead the primary is whatever act of its own the
   party can take (`billsIn` while `canReceiveBills`), unrelated to the title; where such an act exists, it is the thing
   to do now and should lead.
5. **Severity:** high (the importer's main instruction on a common state is wrong, and contradicts the act it offers).
6. **Fix:** give `release.record` an `entry` of `decl:filed` (and `arrived`), so it is not a waiting act before; and
   have `planFor` take the primary action from the same act as the title.
7. **Guarding test:** for every seed file and every party, a lead naming an act whose command would refuse now is a
   failure; specifically SF-26-0418 at sea has no release line.

## CR1-004 Two invoices' after-import amounts are added to two decimals, not to the currency's unit

1. **Where:** `web/src/lib/sila/engine.ts:1192` (`together`: `Math.round(... * 100) / 100`).
   The same rounding to the cent, whatever the currency, at `engine.ts:1247` (`lotOf`: each line of an invoice shipped
   in parts) and `engine.ts:1270` (`shippedInvoice`: the part's total and after-import amount); and, not probed, at
   `actions.ts:4822` and `actions.ts:4830` (the seller's new amount and the amount against which the bank releases, in
   `instructCollection`).
2. **What happens:** a file with two dinar invoices (parts) on D terms, each stating what its price includes after
   import (0.125 and 0.250 KWD): the combined amount is 0.38, and the customs value 1,499.62 instead of 1,499.625. A
   dinar invoice shipped in parts, 3 of 10 units at KWD 1.125: the part's line is valued 3.38, not 3.375, and so is its
   total, which the customs value and the duty estimate are worked from.
3. **What should happen:** sums exact to the currency's smallest unit (fils for KWD: `minorUnits`), as `value.ts:207`
   already does (audit DAT-14).
4. **Probe:** `zz-audit-CR1-money.test.ts`. Output: `together afterImport: 0.38 customs value afterImport:
   {"kwd":0.38,"amount":0.38,"currency":"KWD"} kwd: 1499.62 invoice kwd: 1500`; `part lines: [[3,1.125,3.38]] total:
   3.38`.
5. **Severity:** low (dinar, Bahraini or Omani prices are uncommon on imports; the error is a few fils per line).
6. **Fix:** one helper, `roundTo(currency, n)` with `10 ** minorUnits(currency)`, used at every one of these places.
7. **Guarding test:** the probe's two cases give 0.375 (customs value 1,499.625) and 3.375.

## CR1-005 "Within a year" for re-imported foreign goods is counted in hours from the moment of recording

1. **Where:** `web/src/lib/sila/actions.ts:5899` (`recordDutyExempt`, basis `returned`: `Date.parse(day) >= Date.parse(t)
   - 365 * DAY`).
2. **What happens:** the export declaration's day (a Kuwait day, stored as midnight UTC) is compared with the recording
   moment less 365 times 24 hours. The same Kuwait day, 1 October 2026, with an export declaration of 1 October 2025:
   accepted when recorded at 02:00 Kuwait time, refused ("over_a_year") at 09:00. A leap year shifts it a day more.
3. **What should happen:** dates on Sila are Kuwait days (O9, `format.ts` kwDays): compare `kwDay`s, the export day
   plus one calendar year against the day the goods come back (their arrival, else today), never the hour of the click.
4. **Probe:** `zz-audit-CR1-year.test.ts`. Output: `02:00 -> ok | 09:00 -> over_a_year`.
5. **Severity:** low (the anniversary day only; the importer cannot record an exemption it may be due, and the broker
   then claims none).
6. **Fix:** `kwDay(addYears(on, 1)) >= kwDay(arrivalDayOf(st, s) ?? t)`.
7. **Guarding test:** the probe at both hours gives the same answer; 1 October 2025 to 1 October 2026 is within a
   year, 30 September 2025 is not.

## CR1-006 A failed load of a country's places is kept as an empty list until the page is reloaded

1. **Where:** `web/src/lib/sila/places.ts:59` (`loadPlaces`: `.catch(() => [] as Row[])`, then `lists.set(c, list)`).
   The same pattern, not probed, at `kb.ts:35` (the circulars, cached as `null`).
2. **What happens:** a network error on the first fetch of `/data/locode/<country>.json` caches an empty list for that
   country; every later call returns it without fetching again. The transport and insurance forms ask the place to be
   picked from that list (`entry-rules.ts:193-194`, "Pick the place it was loaded at from the list"), so the sender
   cannot sign until it reloads the page. `tariff.ts:110` does this right: it forgets the failed load and tries again.
3. **What should happen:** a failed load is not cached; the next call fetches again (as `loadTariff`), and the form
   says the list could not be loaded.
4. **Probe:** `zz-audit-CR1-places.test.ts` (fetch stubbed: the first call throws, the second would answer). Output:
   `calls: 1 first: 0 second: 0 placesOf: 0`.
5. **Severity:** low.
6. **Fix:** on a rejected fetch, `loading.delete(c)` and leave `lists` unset.
7. **Guarding test:** the probe expects two calls and one place on the second.

## CR1-007 The delivery order holds the approval and the filing, under a comment that calls it a flag

1. **Where:** `web/src/lib/sila/procedure.ts:392-408` (`beforeGoods`: the comment "Flags: the licensed broker may go
   ahead", then `no_delivery_order` built with `blocker`, not `flag`); used by `approveBlockers` (`:353`) and
   `fileBlockers` (`:422`).
2. **What happens:** on SF-26-0412 (sea, declaration prepared, delivery order not in), `approveBlockers` returns the
   refusals `missing, missing, missing, no_delivery_order`; `no_delivery_order` has no `flag`, so `needNone` refuses the
   approval. The other item in `beforeGoods`, `not_arrived`, is a flag as the comment says.
3. **What should happen:** either the comment says it holds (D471 calls it "the delivery order's hold", 11 November),
   or, under the owner's rule of 5 December that only a full prohibition blocks (`engine.ts:2963-2969`, "flag, never
   block"; PROMPT §1 principle 9), it becomes a flag recorded when the broker goes past it. Which one is the owner's:
   for `OWNER-DECISIONS.md`, with the other holds `approveBlockers` keeps (`correction_open`, `missing`,
   `not_released`, `incomplete`, `no_arrival`, `bank_documents`, `bank_release`), M13's rows.
4. **Probe:** `zz-audit-CR1-do.test.ts`. Output: `SF-26-0412 sea draft refusals: missing,missing,missing,no_delivery_order
   | no_delivery_order flag? false`. Confirms PLATFORM-REVIEW §5 rules 2.
5. **Severity:** low as a code defect (the comment); the principle question it raises is the owner's.
6. **Fix:** after the owner's word, the comment and the builder agree.
7. **Guarding test:** `approveBlockers` on a prepared sea file without the delivery order: `no_delivery_order` with the
   kind the owner decides.
