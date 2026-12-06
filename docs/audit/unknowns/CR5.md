# CR5: to verify (suspected, not proved), and CR1's to-verify items settled

Each item: what was seen, where, and what would settle it.

## CR1's to-verify items in CR5's files

1. **CR1 item 1, a transport document without a date crashes the credit pre-check.** Partly settled: an eBL placed from
   another platform or issued by a carrier always carries its date (`actions.ts:1962`, `date: r.issuedAt`, a required
   ISO field in `server/src/core/registry.ts` `receiveEbl` and `eblIssuedByCarrier`). Not settled: `addDocument` and
   `attachEbl` (`actions.ts:2015-2047`, 2740-2772, not read). Settle as CR1 said, through those two.
2. **CR1 item 2, `renewPaper` skips `canKeepPapers`.** Settled, not a defect in practice: `renewPaper` acts only on a
   paper the caller's own company holds (`actions.ts:5548`), and only trading companies, brokerages, carriers and banks
   ever hold one (`addPaper` checks `canKeepPapers`, `actions.ts:5573`); the server's seat excludes people who left
   (`server/src/auth/account-deletion.ts:19`, `apikeys.ts:43`). The rule's place is still `policy.ts` (CLAUDE.md: every
   action's rule there): a one-line consistency fix, `need(canKeepPapers(st, a), ...)` at the top.
3. **CR1 item 4, a currency the day's table drops keeps its old rate under the new date.** Mechanism proved
   (`zz-audit-CR5-e.test.ts`, probe H: after `setRates({USD, XYZ}, 1 Dec)` then `setRates({USD}, 2 Dec)`, `ratesAsOf`
   reads 2 December and 100 XYZ still converts to 50.000 KWD). Also seen: `server/src/reference/fx.ts:23-28` keeps only
   the latest day's rows and `latestRates` (`:36-40`) reads only that day, so after a restart the dropped currency has no
   rate at all, while a server that did not restart still converts with the old one. Settle: whether the source ever
   publishes a day without a currency it published the day before (a month of `ref_fx_rates` on Test, read only).
4. **CR1 item 3, a credit drawn on another file in another currency counts as nothing drawn.** Settled, not a defect:
   an invoice in another currency than the credit's fails its own file's credit check (`engine.ts:2511`,
   `engine.creditCheck.1`) and cannot be drawn under it; an invoice in but not presented, or refused and not cancelled, is
   counted, which reserves the amount until the file is cancelled (`drawnElsewhere` skips cancelled files,
   `engine.ts:1345`). Conservative, not overstating what is left.
5. **CR1 item 5, collection amounts rounded to the cent.** Proved: CR5-002.
6. **CR1 item 10, the five banking days to examine are never used.** Settled: by the owner's decision ("how long the bank
   takes to examine is the bank's to answer for under its credit, not Sila's to time: the owner, 6 November",
   `actions.ts:4391`) Sila shows no examination limit; `examineBy` (`bank.ts:81`) is dead code, and the comment at
   `actions.ts:4569` still cites it. Not a gap; the dead function and the stale comment go.
7. **CR1 item 12, a draft's maturity reminder only on day 7 and day 1.** Settled as to the round: the round runs once a
   Kuwait day, keyed by the day, and a server that restarts mid-round takes the pages it had not
   (`server/src/ops/round.ts:9-19`); a whole day missed (server down all day) skips that reminder, nothing catches up.
   Low. See item 8 below for what was seen on the bank's side.
8. **CR1 item 13, commands with no `policy.ts` call, classified.** From `server/src/core/registry.ts`: system-only
   (`system: true`): `claimAccount`, `recordPackagePdf`, `recordSetPdf`, `opsAlert`, `recordBrief`, `setOwnEmail`,
   `papersToAccounts`, `recheckFiles`, `retariffFiles`, `fillOwner`, `askToJoin`, `screened`, `diligenced`,
   `kybCarried`, `surrenderAnswered`, `eblAnswered`, `receiveEbl`, `eblIssuedByCarrier`, `publishRules`, `sendDigests`,
   `regulationChanged`; link acts: `openedLink`, `joined`; self-scoped: `setDigest`, `markRead` (the caller's own person
   and notices), `renewPaper` (item 2); delegating to a command that checks: `endorseEbl` (`transferEbl`),
   `releaseDocuments`, `recordBankAct` (`bankAct`, `canActOnSet`), `honourCollection` and `refuseCollection`
   (`answerPresentation`, `canAnswerPresentation`), `recordIndustry`, `appointBrokerByEmail`; Sila's staff, checked by
   `needPerm` in `actions.ts` and `ws: ["admin"]` in the registry: `decideAlert`, `suspendOrg`, `editOrg`, `addRule`,
   `toggleRule`, `reviewFinding`. No real gap found; whether `needPerm` belongs in `policy.ts` is the owner's reading,
   as CR1 said. `remindDue` is system (`registry.ts:525`).

## CR5's own suspicions

1. **The bank is e-mailed on every daily round after an accepted draft matures.** `actions.ts:6890-6893`: `left <= 0`
   fires `reminder.draftMatured` on every round (20-hour gap) until the bank records the draft paid or dishonoured,
   where the comment and the event say "on the day". Probe `zz-audit-CR5-d.test.ts` showed `set.remindedAt` moved to
   each of days +30 to +33, but the bank's mail of each day carried another subject (a leftover letter-of-credit request
   from the probe's own change of payment), so the notice itself was not isolated. Settle: the probe on a file opened
   as a collection (no LC row), counting `reminder.draftMatured` notices to the bank over three rounds.
2. **`recordAfterFiling` records customs' release while a full ban holds.** `recordRelease` refuses it (`banHolding`,
   `actions.ts:6596`; `policy.ts:305`); `recordAfterFiling(release)` (`actions.ts:6631-6635`) and `canRecordAfterFiling`
   (`policy.ts:308`) do not check it. Off in every build. Settle: publish a ban on a filed file's line (`publishBan`),
   then record the release through `recordAfterFiling`.
3. **A release day before the goods arrived.** `recordRelease` checks the day against the filing, not against the
   arrival (`actions.ts:6599-6602`): a declaration filed before arrival can carry a release dated between the filing and
   the arrival. Settle: a file filed before its arrival day (pre-arrival filing), arrival recorded, release dated the day
   before the arrival.
4. **`eblToPaper` while an amendment is open.** Same gap as CR5-005, read not probed (`actions.ts:1733-1743`).
5. **A broker whose appointment ends keeps what it was given.** `brokerOff` (`actions.ts:5677-5703`) takes the broker off
   files not declared, but leaves its open requests, the documents released to it (`s.releases`), the codes it
   confirmed (`s.codes`) and its open requests to the importer (`brokerAsk`). Settle: end an appointment on a file with
   documents released to the broker, then read the broker's view of the file and its request links.
6. **A declaration approved but not filed keeps a broker whose appointment ended.** `brokerOff` skips files where
   `isDeclared` (approved or later), so the broker whose appointment ended can still file it in MicroClear and record the
   number. Whether an approval survives the appointment's end is a question for M2 (Common Customs Law Arts. 108-110).
7. **Changing the post after the file reached customs.** `setCarriage` changes `s.post` on a file shared with customs
   (`customs.shared`) and tells only the file's parties (`actions.ts:3687-3689`): the old post's officers lose the file
   and the new post's find it, with no notice to either. Settle: share SF-26-0412 with customs, move its post, read both
   posts' desks and notices.
8. **CR5-001's reach.** Whether the declaration sheet stores anything at preparation (it seems computed live from the
   file), which decides whether the approval reads the new post's sheet or an old one. Settle: `declaration-page.ts`,
   `filing.ts` (CR6's files).
