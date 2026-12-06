# CR5: code review of the core's unread parts (F2 method 1, second part)

Agent CR5, 6 December 2026, on `release0` plus the audit commits (d89ff5c3). Scope: the parts of `actions.ts`,
`engine.ts`, `policy.ts`, `bank.ts` and `tariff.ts` CR1 left unread. Every finding below was proved by a probe (a vitest
file under `server/test/zz-audit-CR5-*.test.ts`, run alone with `npx vitest run <file> --silent=false`, then copied to
`scratchpad/audit/CR5/` and removed from the repository). Suspicions not proved are in `docs/audit/unknowns/CR5.md`.

Coverage: `docs/audit/matrices/F2-code-core-2.csv` lists what was read, by line range. The commands that move money,
title, the declaration and the release, corrections and cancellations were read first; about 3,900 of the 7,500 unread
lines of `actions.ts` were read, and the parts of `engine.ts`, `policy.ts` and `tariff.ts` named in the matrix.

Findings: medium 2 (CR5-001, CR5-004), low 6 (CR5-002, 003, 005, 006, 007, 008).

Probe folder: `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR5/`.

## CR5-001 Changing the post or the mode after the declaration is prepared leaves it prepared

1. **Where:** `web/src/lib/sila/actions.ts:3627-3691` (`setCarriage`), against `actions.ts:3563-3570` (`correctDetails`:
   a change to what the sheet is made from sends a prepared declaration back to be prepared, `history.correctDetails.prepareAgain`).
2. **What happens:** `setCarriage` is allowed while the declaration is `draft` (line 3630) and changes the customs post,
   the mode (sea to air deletes the bill's kind, the draft bill, the line and the originals, line 3650) and, where Sila
   filled it, the Incoterms place (lines 3662-3669). The declaration stays `draft`, prepared by the same person. On
   SF-26-0412 prepared by Mona (not licensed), the importer moves the post from Shuwaikh to Shuaiba: the file reads
   post `shuaiba`, declaration `draft`, `preparedBy p-mona`. `correctDetails` treats a change of the delivery terms, the
   goods, the payment or the transport document as one that needs the declaration prepared again; `setCarriage` changes
   the customs office the declaration is lodged at, and can change the terms too, without it.
3. **What should happen:** the same rule in both: a change to what the sheet is made from (the post, the mode, the
   terms) sends a prepared declaration back to be prepared, with the history line and the broker told, as
   `correctDetails` does; or `setCarriage` refuses once the declaration is prepared.
4. **Probe:** `zz-audit-CR5-a.test.ts` (probe A). Output: `prepare: ok draft shuwaikh CFR Shuwaikh`, `setCarriage: ok |
   post: shuaiba | terms: CFR Shuwaikh | declaration: draft p-mona`.
5. **Severity:** medium (the licensed broker approves a declaration prepared for another post or mode: it hears the
   carriage notice every party gets, but the preparation is not undone, unlike every other change to the sheet's
   sources; state contradictory between two commands).
6. **Fix:** move `reprepare` out of `correctDetails` into one helper (`prepareAgain(st, s, changed)`) and call it from
   `setCarriage` when the mode, the post or the terms change.
7. **Guarding test:** prepare SF-26-0412, then `setCarriage` to another post: the declaration is `not_ready`, its history
   says it is to be prepared again, and the broker is told.

## CR5-002 The seller's new amount on an unpaid collection is rounded to the cent (settles CR1 to-verify 5)

1. **Where:** `web/src/lib/sila/actions.ts:4822` (`instructCollection`, `amend`: `Math.round(terms.amount * 100) / 100`)
   and `actions.ts:4830` (`deliver`, the amount the party pays: the same).
2. **What happens:** a dinar collection (invoice KWD 1,500.000) goes unpaid; the seller instructs the bank to present
   again for KWD 999.375. The instruction and `set.amended` record 999.38, five fils more than the seller asked, and the
   bank's next advice is built from it (`sendAdvice`, line 4529, `set.amended?.amount`).
3. **What should happen:** amounts kept to the currency's minor unit (fils for KWD, `minorUnits`), as `value.ts:207`
   does and CR1-004 asks for the engine.
4. **Probe:** `zz-audit-CR5-a.test.ts` (probe B). Output: `amend: ok instruction.amount: 999.38 amended:
   {"amount":999.38,...}`.
5. **Severity:** low (dinar collections are uncommon; the error is under 10 fils, but it is the amount the bank asks).
6. **Fix:** CR1-004's `roundTo(currency, n)` with the set's currency (`dueFrom(st, set).currency`) at both lines.
7. **Guarding test:** the probe's case gives 999.375; a USD amount of 999.375 is refused or kept to cents as the
   currency's unit says.

## CR5-003 What customs shows after the filing can be recorded with a day before the filing

1. **Where:** `web/src/lib/sila/actions.ts:6617-6651` (`recordAfterFiling`), against `actions.ts:6602` (`recordRelease`
   refuses a release day before the filing, `before_filing`). The same in `recordStep` (`actions.ts:6670`): only a
   future day is refused.
2. **What happens:** with `afterFiling` on (off in every build today, `env.ts:105`; on at launch of after-filing), on
   SF-26-0377 filed on 1 October, the broker records customs' release on 20 September: accepted and stored
   (`release: {"ref":"REL-1","on":"2026-09-20",...}`). The importer's own `recordRelease` with the same day is refused
   `before_filing`. Neither command checks the goods' arrival day.
3. **What should happen:** one rule for the day of anything customs or a body did after the filing: on or after the
   filing day, not in the future (and a release not before the arrival day), in both commands.
4. **Probe:** `zz-audit-CR5-a.test.ts` (probe C). Output: `file: ok filed 2026-10-01T09:00:00.000Z`,
   `recordRelease: before_filing | recordAfterFiling: ok`.
5. **Severity:** low (switched off today; a wrong date in the record of a customs decision once it is on).
6. **Fix:** a shared `afterFilingDay(s, on)` check used by `recordRelease`, `recordAfterFiling` and `recordStep`.
7. **Guarding test:** `recordAfterFiling` and `recordStep` refuse a day before `filedAt`, as `recordRelease` does.

## CR5-004 A collecting bank can surrender an eBL from another platform for delivery

1. **Where:** `web/src/lib/sila/actions.ts:1839-1853` (`surrenderElsewhere`) and its rule `policy.ts:1189-1190`
   (`canSendEblAway`), against `actions.ts:1721-1723` (`surrenderEbl`: `not_entitled`, `not_honoured`,
   `collecting_bank`).
2. **What happens:** an eBL whose carrier is on another platform (DCSA PINT), held by the collecting bank on a file paid
   by collection: `surrenderEbl` refuses it (`collecting_bank`: "A bank holding the eBL for a collection hands it to the
   buyer against payment or acceptance, or returns it: it doesn't take delivery of the goods"), but `surrenderElsewhere`
   sends it to the carrier for delivery (`state: transferring, purpose: surrender`). The same command also skips the
   entitled-holder check and, under a credit, the rule that a bank takes delivery only against documents it honoured.
3. **What should happen:** the same conditions whatever platform the carrier is on: URC 522 Art. 10(a) (a bank takes no
   action on the goods), UCP 600 Art. 16 (refused documents are held or returned), and the entitled holder
   (`entitledHolder`).
4. **Probe:** `zz-audit-CR5-b.test.ts` (first case). Output: `surrenderEbl: collecting_bank | surrenderElsewhere: ok |
   eBL: transferring {...,"purpose":"surrender"}`.
5. **Severity:** medium (title: the goods go for delivery to a party the rules say may not take them; reachable once eBL
   exchange with other platforms is on, which is built and switched off).
6. **Fix:** one `maySurrender(st, s, doc, a)` with the three checks of `surrenderEbl`, called by both commands.
7. **Guarding test:** the probe's state: `surrenderElsewhere` refused `collecting_bank`; under a credit before
   `complying`, refused `not_honoured`.

## CR5-005 An eBL whose amendment is asked can still be sent to another platform

1. **Where:** `web/src/lib/sila/actions.ts:1819-1833` (`sendEblAway`) and `actions.ts:1733-1743` (`eblToPaper`), against
   `actions.ts:2438` (`transferEbl`) and `actions.ts:1720` (`surrenderEbl`): "asked to be amended, it is with its issuer
   until reissued: it doesn't move meanwhile (DCSA, surrender for amendment)".
2. **What happens:** an eBL issued in Sila, its holder having asked the issuer for an amendment (`s.bl.amend`):
   `transferEbl` refuses `amendment_open`; `sendEblAway` sends it to a bank on another platform (`state:
   transferring`). `eblToPaper` has no such check either (read, not probed).
3. **What should happen:** no move of title while the amendment is open, whichever way it moves.
4. **Probe:** `zz-audit-CR5-b.test.ts` (second case). Output: `transferEbl: amendment_open | sendEblAway: ok | eBL:
   transferring`.
5. **Severity:** low (switched off with eBL exchange; the issuer then reissues a bill already gone elsewhere).
6. **Fix:** the `amendment_open` check in `canSendEblAway` (or a shared `eblMovable`), used by `sendEblAway`,
   `surrenderElsewhere` and `eblToPaper`.
7. **Guarding test:** the probe's state: `sendEblAway` refused `amendment_open`.

## CR5-006 Goods under a heading the export declaration doesn't have read "Infinity% more"

1. **Where:** `web/src/lib/sila/engine.ts:2894` (`exportCheck`: `Math.abs(x.invoiceValue / x.exportValue - 1)`), with
   `exportGaps` (`engine.ts:2854-2884`) marking a heading on the invoice alone as apart when both are on the same rule.
2. **What happens:** an export declaration that codes the goods under another six-digit heading than the invoice (both
   FOB): the check reads "Porcelain tiles 60×60, matt: declared for export from Spain at EUR 0 FOB, while the invoice
   says EUR 80,640 FOB, Infinity% more", beside "declared ... at EUR 77,414 FOB, while the invoice says EUR 0 FOB, 100%
   less" for the same goods.
3. **What should happen:** a heading on one document only is said as such (not declared for export, or not on the
   invoice), with no percentage; the percentage only where both values are above zero.
4. **Probe:** `zz-audit-CR5-c.test.ts`. Output: `SF-26-0353 fail | ... EUR 0 FOB, while the invoice says EUR 80,640 FOB,
   Infinity% more`.
5. **Severity:** low (wrong words on a check the importer, the broker and customs read).
6. **Fix:** in `exportCheck`, a separate message for a group with `exportValue === 0` or `invoiceValue === 0`.
7. **Guarding test:** the probe's state: no "Infinity" and no "EUR 0" in the check's detail.

## CR5-007 A tariff code typed in Arabic-Indic digits finds nothing

1. **Where:** `web/src/lib/sila/tariff.ts:445-450` (`searchTariff`: `/^[\d .]+$/` tests Latin digits only; `tokens`
   then treats U+0660-0669 as an Arabic word). Callers pass the field as typed (`components/sila/tariff-codes.tsx:57`,
   `components/sila/kb.tsx:63`).
2. **What happens:** "8418" finds five lines; "٨٤١٨" and "۸۴۱۸" find none. An importer or broker on an Arabic keyboard
   typing the code gets an empty list. `recordFiled` already turns Arabic digits into Latin ones for the same reason
   (`latinDigits`, audit DAT-12).
3. **What should happen:** the code found whatever digits it is typed in.
4. **Probe:** `zz-audit-CR5-e.test.ts` (probe G). Output: `latin: ,,,, | arabic-indic: 0 | extended (Persian) digits: 0`
   (five results in Latin digits).
5. **Severity:** low (Arabic-first: the classification field fails silently in Arabic digits).
6. **Fix:** `const s = latinDigits(q.trim())` at the top of `searchTariff`.
7. **Guarding test:** `searchTariff("٨٤١٨")` equals `searchTariff("8418")`.

## CR5-008 A collecting bank replaced after it took the collection on keeps its space on the file and is not told

1. **Where:** `web/src/lib/sila/actions.ts:4071-4103` (`nameBank`), against `actions.ts:4111-4134` (`askAnotherBank`, under
   a credit: the first bank's requests close, its releases end, what it owed comes back to the importer, and it hears
   `credit.bankWithdrawn`) and `actions.ts:5026-5031` (`answerCollection`, declined: the same closing).
2. **What happens:** on SF-26-0405 (collection, D/P) the importer names Qibla Bank, which takes the collection on
   (`collecting: accepted, QB-COL`). Before anything is presented the importer names another bank: `nameBank` sets the new
   bank and deletes `s.collecting`, but Qibla's request stays open (`until 2026-10-31`), and Qibla gets no notice or
   e-mail. It keeps its link to a file it no longer collects on, and does not learn the collection it accepted was
   withdrawn.
3. **What should happen:** as `askAnotherBank` does: the replaced bank's open requests close (`withdrawn`, `until` now),
   its releases end, what it owed returns to the importer, and it is told the collection was withdrawn (the principal's
   instruction, URC 522 Art. 1(c), 4).
4. **Probe:** `zz-audit-CR5-f.test.ts` (a second licensed bank added to the seed state). Output: `name second: ok | bank
   now: zbank | collecting: undefined | qibla told: 0 | qibla open requests: [{"until":"2026-10-31T09:00:00.000Z",...}]`.
5. **Severity:** low (a bank keeps sight of a file it left, and its desk shows a collection that is not its; nothing
   was presented to it, which `nameBank` checks).
6. **Fix:** in `nameBank`, when `s.bank` was set and differs, run the withdrawal `askAnotherBank` runs (one helper for
   both), whatever the payment.
7. **Guarding test:** the probe's steps: Qibla's requests on the file are done with `withdrawn` set, and it has one
   notice saying the collection was withdrawn.
