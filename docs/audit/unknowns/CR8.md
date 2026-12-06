# CR8: to verify (suspected, not proved), and earlier items settled

Each item: what was seen, where, and what would settle it.

## Earlier items settled in CR8's ranges

1. **CR1 to-verify 1 (via CR5 item 1), a transport document without a date through `addDocument` or `attachEbl`.**
   Settled, not a defect: `attachEbl` (`actions.ts:2036-2044`) attaches only an eBL placed by `placeEbl`, which dates it
   from its `issuedAt` (`dated`, a required field of `receiveEbl` and `eblIssuedByCarrier`); `addDocument`
   (`actions.ts:2740-2747`) runs `formStated` and so `entryProblem`, which requires a transport document's date
   (`doc-fields.ts:27`, `DATED`), and `readDocument` dates every document it makes (`engine.ts:3327`). No path found
   in these ranges stores a bill, air waybill or consignment note without a date.
2. **CR5 suspicion 7, changing the post after the file reached customs.** Not settled here (`setCarriage` is CR5's
   range). Related, proved: CR8-006 (an unknown post on `createShipment`).
3. **CR5 suspicion 8, whether the declaration sheet stores anything at preparation.** Not settled (CR6's files). It also
   decides how far CR8-001 reaches: the approval reads the sheet as computed now, so the defect is the record of who
   prepared it, not a stale sheet.

## CR8's own suspicions

1. **`answerQuestion` on a cancelled file.** `actions.ts:6773-6789` checks the importer's side and that the question is
   open, but not that the file is cancelled, while `replyQuestion` does (`canReplyQuestion`, `policy.ts:732-733`,
   `!isCancelled`). The screen shows the button only through `canReplyQuestion`. Settle: cancel a file with an open
   question from customs, call `answerQuestion` through the route.
2. **`setIndustry` changes the industrial exemption certificate without rechecking the files.** `actions.ts:5853-5871`:
   a certificate removed or its codes narrowed leaves files whose `dutyExempt` rests on it (`basis: "industry"`, `cert`)
   as they were. Settle: record PAI's exemption on a file, then `setIndustry(null)`; read the file's duty estimate and
   `dutyExempt`.
3. **`publishBan` with a circular's day in the future, or a ban already recorded.** `actions.ts:7518-7560`: `since` is
   the issue day as given, not checked against today; the same `ref` for the same body and code can be recorded twice,
   making two measures and two notices on each file. Settle: publish the same circular twice and count the measures and
   the notices on one file; publish one dated next month and read `measuresFor` today.
4. **Agency sample and result days unchecked.** `recordSample` (`actions.ts:7432-7446`) and `recordResults`
   (`:7452-7468`) take any `on`: a sample drawn in the future, a result reported before its sample was drawn. `planAgency`
   checks its quarantine's days. Off in every build (`agenciesAct`). Settle: `recordResults` with a day before the
   sample's `on`.
5. **Origin proof "issued in the State" with goods of two GCC States on one certificate.** `engine.ts:2600-2640`: the
   claim's country is the first free line's; a certificate issued in the second State for its goods would read as issued
   in the wrong country. Whether one GCC certificate may cover goods of two States is M2's question (UEA 1981 Art. 3).
6. **`appointBroker` signed again for a file while a draft prepared by another brokerage exists.** Same root as CR8-001
   through `appointBroker` → `acceptShipment`; not probed separately.
7. **`pickAccount` after the importer's bank paid.** CR8-005 was proved before presentation; whether a change after
   payment reaches any bank screen (the advice, `sendAdvice`) was not run.

## Ranges not read (see the matrix)

1. `actions.ts`: 616-1024 in part (reach customs and agencies, tellDeclarant, papersToAccounts, retariffFiles,
   recheckFiles), 1260-1292 (nameSupplier), 1860-2005 and 2050-2429 (eBL answers, hand-over, the bill issued in Sila),
   2613-2711 and 2775-3005 (keepFileCodes, confirmCodes, requestItems, the order and its changes, declineRequest),
   6300-6424 in part (setPerms, ownership, closing accounts and companies).
2. `engine.ts`: 110-852, 990-1320 (less 1185-1270), 1360-1403, 1840-1867, 1888-2440, 2760-2838, 2910-3504 (checklist
   build, the rest of runChecks, blame, recheck, readDocument, standInLines).
3. `policy.ts`: about 65 `can*` rules beyond their signatures.
4. `tariff.ts`: 195-383 and 525-960 (names and Arabic tidying).
