# CR6: to verify, and the items settled for CR3

Agent CR6, 6 December 2026. Suspicions from the second part of the core's code review that were not proved, and the
two items CR3 left for CR1. Probe copies and outputs: `scratchpad/audit/CR6/`.

## Settled (CR3's items marked for CR1)

1. **The seed's bills fail the consignee check without fabricated documents** (CR3 unknowns 11). Settled: no defect on
   any hosted path. Every path that loads the scenario builds it with `fabricate` on, whatever the server's setting
   (`server/src/core/fixtures.ts:24`, `withEnv({ fabricate: true }, () => seed(at))`, used by `scripts/seed.ts`,
   `routes/test.ts`, `scripts/real-checks.ts`, `scripts/scale.ts`), and the documents it stores carry their consignee,
   so the checks run again with `fabricate` off still pass. Probe `zz-audit-CR6-seed.test.ts`, output `seed.out.txt`:
   seeded with `fabricate` off, the bills of SF-26-0398, 0389, 0361, 0415, 0353, 0416, 0418 have no `consignee` and the
   check fails; seeded with it on (or through `scenarioState("demo")`) and checked with it off, every one passes (`BL
   consignee gulf imp gulf`). Only tests that call `seed()` themselves with `fabricate: false` see the failing state.
2. **An Incoterm stored with the spaces typed** (CR3 unknowns 13). Settled for the checks: every rule that compares
   terms reads them through `incotermOf` (rule and trimmed place) or `samePlace` (`engine.ts:2262-2268` termsCheck,
   `:569`, `:2859`, `:3188`; `credit.ts:15,80`; `bank.ts:131,408`; `incoterms.ts` `termsOf`, `sellerCarries`,
   `buyerCarries`), and the entry form trims each field (`actions.ts:1313`, `applyEntered`). One raw comparison is left:
   `actions.ts:3295` and `:3491` (`correctDetails`: `next !== s.incoterm`) compare the corrected terms, rebuilt as
   `${rule} ${place}`, with the stored text. A file opened with inner double spaces (`termsAtOpening` keeps
   `d.incoterm.trim()`) and "corrected" to the same terms would record a change of delivery terms and run `reterms`.
   Not probed (CR5's file, `actions.ts`): settle with `correctDetails` on a file opened with `"CIF  Shuwaikh"` and
   terms `{ rule: "CIF", place: "Shuwaikh" }`; expect no history line.

## To verify

3. **The routing matrix's "never" rules and sending a document on.** `workflow/sees.ts` `NEVER` says the broker,
   carrier, customs and agencies never see the credit (UCP 600 Art. 4), and the supplier and seller's bank never see the
   delivery order or the import licence. `sendDoc` (`actions.ts:7311`, `policy.ts:535` `sendRecipients`) lets any
   party send any document it sees to any company on the file but customs and the agencies (the owner, 8 November:
   "anyone should be able to send any document ... to anyone"), and `seesDoc` lets the recipient see it
   before any other rule (`view.ts:110`, `sentTo`). So the importer may send the credit to its broker, or its financing letter to the
   seller, and `leaks()` would then report a breach on a walk. Which rule stands is the owner's: either `NEVER` gives way
   to a deliberate send (and `leaks` skips sent documents), or `sendRecipients` leaves out the roles `NEVER` names. For
   `OWNER-DECISIONS.md`.
4. **The monthly brief counts no agency measure.** `brief.ts` `SIGNALS` has no `measure` kind, while `signals.ts:177`
   raises `measure-<id>` signals (a body's ban or restriction on the goods); `briefOf` counts signals by kind, so a
   file under a measure is never counted among the brief's signals (its failed check is, under "A check failed", only
   if the measure fails a check). Settle with the agencies on: publish a measure, then `briefOf` over the post's files.
5. **A name read from a document matched to the wrong party.** `form-reading.ts:43-53` matches the consignee or the
   producer the reader read to the first party whose normalised name contains, or is contained in, the read name; a
   match is never marked doubtful. Two parties whose names nest ("Al Bahar" the forwarder, "Al Bahar Trading" the
   importer) could take the consignee to the forwarder without a flag for the sender to confirm (AI scope rule:
   the sender confirms what Sila read with low confidence). Settle with `withReading` on a bill whose consignee is
   "Al Bahar Trading Co." and parties named as above.
6. **The inbox calls a party with no part on the file a customs broker.** `inbox.ts:73` (`roleIn`): where
   `roleOn` gives no part and the company is not a bank, the label is "Customs broker". Settle: which companies can be
   in a file's folder with no `roleOn` part (a line, an agent, a party the clearance was left to).
7. **A step-order cycle.** `process.ts:307-312` (`arrange`): if `stepsAfter` ever had a cycle, `ready` is empty and an
   `undefined` step is pushed. No cycle was seen; `workflow/table.ts levels` throws on one in the orders, but
   `stepsAfter` is a separate graph. Settle with a check over every walk's step list.

## Coverage left

8. The page models and cards (`*-page.ts`, `*-card.ts`, `page.ts`, `page-opens.ts`) were exercised by one sweep
   (`zz-audit-CR6-sweep.test.ts`, output `sweep.out.txt`): 38,250 calls, every party of every seeded file at +0, +10 and
   +40 days, demo documents on and off, no exception. That shows they don't break on the seed; it does not show what
   each party sees is right, which the walks' screen checks and M11 cover. They are marked `partly` in the matrix.
9. Not read: the files the matrix marks `no` (the `*-words.ts` and `*-ui.ts`, `catalog.ts`, `parties.ts`,
   `store.ts`, `wco.ts`, `valuation.ts` beyond CR1, `regulation/` but `trigger.ts`, and the rest it names).
