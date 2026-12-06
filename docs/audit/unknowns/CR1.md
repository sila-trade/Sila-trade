# CR1: to verify (suspected in `web/src/lib/sila`, not proved)

Each item: what was seen, where, and what would settle it.

1. **A transport document without a date crashes the credit pre-check.** `bank.ts:401` and `:434` call
   `kwDay(shippedOn(tr))`; with no `date`, `onBoard` or eBL on-board date, `kwDay(undefined)` throws `RangeError:
   Invalid time value` (seen in probe `zz-audit-CR1-weekend.test.ts`, first version, with the date deleted by hand).
   The entry form requires a date on transport documents (`doc-fields.ts:27`, `DATED`). Settle: find a path that stores
   a bill, air waybill or CMR without a date (an eBL issued or attached, `eblIssuedByCarrier`, `attachEbl`, a document
   added for a party, a server route that skips `entryProblem`); if one exists, it is a crash on every screen showing
   the credit's rows.
2. **`renewPaper` skips the rule `addPaper` applies.** `actions.ts:5547` checks only that the company has the paper;
   `addPaper` (`:5572`) first checks `canKeepPapers` (a current person of a trading company, broker, carrier or bank).
   Settle: call `renewPaper` as a person marked `left`, or from a customs or agency seat whose company somehow holds a
   paper, through the server route.
3. **A credit drawn on another file in another currency counts as nothing drawn.** `engine.ts:1346`
   (`drawnElsewhere`): an invoice not in the credit's currency is taken as 0, so `againstTerms`' "left" overstates what
   remains. It also counts invoices on other files that were never presented or were returned. Settle: two files on
   one credit, the second invoiced in EUR on a USD credit; read the amount row on the first.
4. **A currency the rate table drops keeps its old rate under the new date.** `tariff.ts:970-973` (`setRates` merges
   into the previous table). Settle: does the server's FX job ever publish a table without a currency it published
   before (`server/src/reference/fx.ts`)?
5. **The seller's new amounts in an unpaid collection are rounded to the cent.** `actions.ts:4822`, `:4830`
   (`instructCollection`): a KWD amount loses its fils. Same class as CR1-004, not probed (needs a collection driven
   to "unpaid").
6. **The circulars' file, once failed, is never loaded again.** `kb.ts:35` caches `null` from a failed fetch (as
   CR1-006). Settle: what reads `circulars` and what it shows when `null`.
7. **The items' CIF on the sheet may not add up to the customs value.** `filing.ts:118` rounds each item's CIF to the
   fils and sums them; `value.ts:225` rounds the whole. Where the invoice's total differs from its lines (the math check
   fails, a flag since 5 December), the items' CIF follows the lines and the customs value the total. Settle: a sheet
   with three lines and an invoice total 1 unit off; compare box 28's sum with the customs value row.
8. **No insurance is added to the customs value when the buyer didn't insure.** `value.ts:219-220`: under CFR, CPT,
   FOB, FCA, EXW with no insurance paper, insurance is "none". Whether Kuwait customs adds a notional insurance
   (GCC Common Customs Law's implementing rules on value) is M2's question; the code is consistent with its comment.
9. **Who reads the banks' dealings.** `view.ts:445-447` (`banking`): every bank on a file reads the money stages, and an
   applicant-only step is matched to a bank by its short name (`e.actor.en === short.en`) where `by` is missing. Settle
   (M10): a file with a seller's bank and an importer's bank; read the seller's bank's view for the importer's
   financing and credit-cancellation steps; two banks with the same short name.
10. **The five banking days to examine are worked out and never used.** `bank.ts:79-85` (`examineBy`) has no caller
    (only a comment at `actions.ts:4569`). Settle: is the UCP 600 Art. 14(b) limit shown to anyone (the bank's desk,
    the seller) or meant to be; if meant, it is a gap.
11. **Refusals written as literal bilingual strings.** 27 `blocker("code", "en", "ar")` and 6 `flag(...)` in
    `procedure.ts` (lines 50, 122-147, 183-185, 208-214, 234-236, 274-280, 390, 405, 416, 425-427, 458, 493-512) and 2
    in `actions.ts`. `CONSOLIDATION-ROADMAP.md` row 27 counts 19 refusals "composed by hand" left; whether whole
    sentences written in both languages count as outside the catalogue is the roadmap's rule to read. Settle: run
    `check-wording.mjs` and compare its count.
12. **A draft's maturity reminder fires only on day 7 and day 1 exactly.** `actions.ts:6886-6888` (`remindDue`): a day's
    round missed (server down at the round hour) skips the reminder; nothing catches up. Settle: whether the round
    is guaranteed daily (server ops/round.ts).
13. **Commands with no call into `policy.ts`.** A script (scratchpad `audit/CR1/cmd-policy.txt`) lists 30 commands
    whose body names no `policy.ts` rule: 13 are system-only in `server/src/core/registry.ts`; 7 delegate to a command
    that checks (`endorseEbl`, `releaseDocuments`, `recordBankAct`, `honourCollection`, `refuseCollection`,
    `recordIndustry`, `appointBrokerByEmail`); Sila's staff commands check `needPerm` in `actions.ts` (`decideAlert`,
    `suspendOrg`, `editOrg`, `addRule`, `toggleRule`, `reviewFinding`) rather than in `policy.ts`; `setDigest` and
    `markRead` act on the caller's own person only; `renewPaper` is item 2; `openedLink` and `joined` are link acts.
    CLAUDE.md asks every action's rule in `policy.ts`: whether `needPerm` there counts is the owner's reading. Settle:
    F2 method 4 calls each of these routes as a party not entitled.
14. **The core's defaults are the demo's.** `env.ts:43` `DEFAULTS.fabricate: true` (round FX rates, demo benchmarks,
    demo documents) and `eblOn()` true unless set false (PLATFORM-REVIEW §2 item 2). Settle: the server sets
    `fabricate: false` before any command runs, on every entry point (jobs, scripts under `server/scripts`).
15. **`approveBlockers` matches a missing transport document by its English label inside a rendered sentence.**
    `procedure.ts:350` (`x.reason.en.includes(lower(tr.label.en))`): where the label is rendered capitalised at the
    start of the sentence, the "no arrival" refusal is added a second time. Settle: a file whose transport document is
    the first missing row; count the refusals that name it.
