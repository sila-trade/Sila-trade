# Findings ACT: parties, acts and states (M8), and the commands no screen sends (G9)

Agent ACT, 6 December 2026, on `release0` (4b6ee59e), local code only.

## How the evidence was made

1. `server/test/zz-audit-ACT-matrix.test.ts` (kept in `scratchpad/audit/ACT/`, removed from the repository) wraps every
   command, as `outsiders-sweep.ts` does, and loads `journeys.test.ts`. Before each command a walk gives on a file, it
   takes the file's state and tries every act of the act table (`workflow/acts.ts`, 77 acts) through its rule
   (`workflow/act-rules.ts`) for every kind of party: the file's importer, supplier, forwarder, line, agent, bank and
   seller's bank (on an account, or on a link), its broker by a licensed person and by a clerk, the broker awaited,
   every customs post (head, officer, the officer with no post), each agency, each Sila staff seat, a company asked for a
   document, and one outsider of each kind. It records each party's lead (`leadAct`), its screen's button (`planFor` on
   its own view), the acts each command completes, and the notices and e-mails it sent.
2. Runs (SILA_WALKS=quick): the picked walks, the four turns shares, pairs share 1. 2,261 distinct file states,
   about 3.7 million rule calls. Output: `scratchpad/audit/ACT/<run>/{may,leads,told,doneBy}.tsv`.
3. `zz-audit-ACT-proof.test.ts` (principle 7 cases on the seed) and `zz-audit-ACT-leads.test.ts` (the states where a lead
   and its rule disagree, read and tried again). Output `proof.json`, `leads-read.json`, `leads-try.json`.
4. G9: `scratchpad/audit/ACT/g9.mjs`, every command against the screens that import its store wrapper and the server
   files that send it.

Existing findings not raised again: W1-001 (SF-26-0418's importer lead), LKW-008 and PST-011 (customs' release recorded
without customs' reference), LKW-011 (after filing), W1-017 (switches), INT-003, INT-006, INT-008, DOC-010, WRD-037.

## Critical

### ACT-001 The broker, and the importer, can put the letter of credit on the file in the issuing bank's place; it then counts, and the seller is asked to ship under it

1. Party: the file's broker (licensed or clerk) and the importer; the issuing bank is bypassed.
2. Where: `web/src/lib/sila/procedure.ts:97-99` (`addsFor`: the importer or its broker adds any document "for" a
   company in the chain, banks included); `procedure.ts:123` (`submitBlockers` lets `addsFor` pass); `bank.ts:112`
   (`creditConfirmed` is any credit on the row, whoever sent it); `workflow/act-rules.ts:39` (`credit.issue` = the row's
   sending rule).
3. Rule: UCP 600 Art. 2 ("Issuing bank means the bank that issues a credit at the request of an applicant") and Art.
   7(b) (bound from the time it issues); principle 7 (Sila never shows anyone granting what a bank decides). The broker
   has no part in the credit at all (Sila's own `prepareBlockers` says the broker "has no use for" it). Grade: Text.
4. Evidence: `proof.json`. A new credit file (`createShipment`, payment lc), the importer asks Qibla Bank for the
   credit (`shareWithBank`), the bank on an account (`member: true`, `bankJoined: true`). Then the broker's clerk
   (p-mona, no licence) sends the LC row: allowed. After: row `checked`, `creditOf` ref LC-BROKER-2, act
   `credit.issue` done, history "Letter of credit from Qibla Bank, received outside Sila, added and signed by
   Al-Mirqab Brokerage", then "Letter of credit LC-BROKER-2 in: Ningbo Everbright Lighting asked for 6 documents". No
   notice or e-mail to the bank. The importer does the same (LC-IMP-2). With the bank on its link only, the same.
   Matrix: `credit.issue` permitted to `broker:clerk` in 32 party-steps and `broker:licensed` in 43 (every lc walk, act
   open, the bank the doer); to the importer in 205.
5. Severity: critical for the broker (a party with no part in the credit completes the issuing bank's act, and the
   seller ships against it). High for the importer while the bank works on Sila (the applicant holds a copy, and the
   record names it, but the bank asked is bypassed and never told); right for the importer with a bank not on Sila,
   under the credit's number, as `creditConfirmed`'s comment intends.
6. Fix: `addsFor` never covers a bank's row for the broker; for the importer, only while the bank hasn't joined the
   file, with the credit's number required, and the bank told that its row was filled.
7. Guarding test: a core test: the broker sending the LC row is refused (`not_yours`); the importer is refused on a
   joined bank's LC row and allowed on a link bank's, the bank then told.

### ACT-002 The importer records its bank's decline of the financing with no reference and no letter; the record says "from its letter"

1. Party: importer; the financing bank.
2. Where: `web/src/lib/sila/actions.ts:4173` (`need(!granted || theirs, "no_ref")`) and `:4178` (the letter only for a
   grant); `policy.ts` `canAnswerFinancing` (the bank, or the importer).
3. Rule: the financing is the bank's credit decision; principle 7 (recorded only with that body's reference). Grade:
   Practice.
4. Evidence: `proof.json`. SF-26-0415, financing by trust receipt, Qibla Bank on an account: `answerFinancing(kap,
   false, "", "", "No")` allowed. Stored `{ granted: false, ref: "", recordedBy: "kap" }`; history "Qibla Bank declined
   an import loan against a trust receipt: The bank did not agree, as recorded by Kuwait Auto Parts from its letter";
   no letter on the file; no notice or e-mail to anyone. A grant without the letter is refused (`no_letter`).
5. Severity: critical by principle 7 (the importer takes the bank's decision, and the record attributes it to the bank
   and to a letter that doesn't exist). Practical harm is limited: the financing ends, and the importer could have
   withdrawn its own request. The lead may grade it high.
6. Fix: a decline recorded by the importer takes the bank's reference and its letter, as a grant does, or is recorded
   as the importer's withdrawal of its request; the bank is told either way.
7. Guarding test: `financing.test.ts`: the importer's decline without a reference is refused (`no_ref`); with it, the
   bank is told and the history names the reference.

## Medium

### ACT-004 Leads that name an act the party can't take now (beyond W1-001)

1. Party: supplier, broker, seller's bank.
2. Where: `workflow/acts.ts:683-745` (`leadAct`: the act is open in the engine, `on: []`), `acts.ts:223`
   (`set.present`), `:416` (`declaration.approve`), `:397` (`ebl.give`); `act-plan.ts` placeOf.
3. Rule: CLAUDE.md, Design ("a screen leads with where things stand and the one thing to do now"). Grade: Practice.
4. Evidence: `leads-read.json`, `leads-try.json` (the state saved, the command tried as that party):
   - turns share 3, credit, sea, paper bill: the supplier reads "Present the documents to Qibla Bank. Under credit LC-3,
     present the documents by 22 Oct 2026", button "Present them", while the carrier's bill of lading is sent back
     (consignee check); `presentAsTheyAre` refuses `not_due`;
   - turns share 4, credit, sea: the broker reads "Approve the customs declaration", button "Open the declaration
     sheet", while the delivery order is sent back for correction; `approveDeclaration` refuses;
   - turns share 4, open account, eBL: the supplier reads "Hand over the eBL to Gulf Horizon Trading", button "Open the
     eBL", while the importer already holds it (state `transferring`); `transferEbl` refuses `not_holder`;
   - pairs share 1, collection, eBL: the seller's bank reads "Open your account on Sila", no button; the act's rule is
     false for everyone (`act-rules.ts:84`, Sila's team opens it).
   No wait-lead with a button for another act was found in any walk state (the W1-001 pattern exists in the seed only).
5. Severity: medium (a wrong next step; the refusal stops any wrong act).
6. Fix: the engine keeps `set.present` and `declaration.approve` waiting while a row they need is sent back; `ebl.give`
   exits once the eBL left its holder; `bank.account` waits on Sila's team, said as a wait.
7. Guarding test: ACT-003's assertion over the walks (every open act's doer passes its rule) catches all four.

### ACT-005 The owner can't declare its own goods

1. Party: importer (owner) and its own authorised representative.
2. Where: `procedure.ts:234`, `:274`, `:416` (prepare, approve and file refuse anyone but `s.broker`).
3. Rule: GCC Common Customs Law Art. 110(1): declarations are accepted from "the owners of the goods or their authorized
   representatives satisfying the requirements prescribed by the director general", beside licensed brokers (110(2)).
   Grade: Text.
4. Evidence: matrix rows `declaration.prepare/approve/file × importer`: never permitted in 2,261 states; no command
   lets an owner prepare or record a declaration.
5. Severity: medium (most Kuwaiti imports go through brokers; large importers clear with their own representatives).
   Stage: MVP (the declaration sheet exists; only who may use it differs).
6. Fix: an owner's representative registered with customs, recorded like a broker's licence, may prepare, sign and
   record its own declaration; or the owner's decision that Sila serves brokers only, in `OWNER-DECISIONS.md`.
7. Guarding test: a core test where the importer with a representative record prepares and files; without it, refused.
8. Waits on: owner.

## Low

### ACT-003 The act table and its rules are not held to each other

1. Party: none directly (the guard meant to catch principle 7 breaches).
2. Where: `workflow/act-rules.ts:38` (`credit.apply` is `canShare`, the rule for sharing with customs), `:51-52`
   (`set.originals`, `set.receive` pass the originals owed, whose `to` is the importer, where the set is meant), `:60`
   (`set.again` any time on a live file), `:81` (`bl.draft` lets the bill row's owner start a draft that `startBl`
   refuses), `:84` (`bank.account` false for all); 11 acts with no rule (`broker.join`, `bank.link`, `bank.settle`,
   `consignee.change`, `guarantee.handIn`, `guarantee.toBank`, `guarantee.cancel`, `carriage.book`, `ebl.amendAsk`,
   `holder.verify`, `do.collect`). `ACT_RULES` is read only by `journeys.test.ts:1364-1376` under `ACTS_OUT`, which
   logs and asserts nothing; no CI run sets it.
3. Rule: `docs/build/PROCESS-MODEL.md`, "The rules stay the guard": every open act's performer passes its rule. Grade:
   Practice (Sila's own design).
4. Evidence: `proof.json` (`ACT_RULES["credit.apply"]` true for the broker; `shareWithBank` and `nameBank` refuse it
   `not_importer`); `leads-read.json` (the bank's `canReceiveOriginals` true while `ACT_RULES["set.receive"]` false; 16
   state classes across the runs: credits by sea, air and road, collections against payment and acceptance by sea and
   road, paper, waybill and eBL); `summary.json` (11 unmapped).
5. Severity: low (no screen reads `ACT_RULES`), but ACT-001, ACT-004 and the broker's `credit.apply` went unseen for
   want of it.
6. Fix: correct the five rules, give the eleven theirs, and fail the walks where an open act's doer fails its rule or
   a rule admits a role the act table doesn't name.
7. Guarding test: the assertion in `journeys.test.ts` screens, on every walk.

### ACT-006 Three commands no screen sends (G9)

1. Party: Sila's staff, eBL holders, importers.
2. Where: `actions.ts:2528` `endorseEbl` (the screens send `transferEbl` for the same endorsement), `:5913`
   `recordIndustry` (a one-line alias; `industry.tsx` sends `recordDutyExempt`), `:6206` `renamePersonAt` (admin; a
   store wrapper at `store.ts:414` and no page).
3. Rule: PROMPT F1: a command no screen sends is a row; a command no function needs is dead code or a missing function.
   Grade: Practice.
4. Evidence: `g9.mjs` over `web/src/app`, `components`, `lib`, and `server/src`: no sender for these three; every other
   non-system command has a screen (13 of them switched off: the agencies', after filing, the eBL exchange with other
   platforms, the admin reset); each of the 23 system commands has a server sender (`eblAnswered`, `receiveEbl` only in
   `dcsa/pint.ts`, never registered).
5. Severity: low.
6. Fix: drop `endorseEbl` and `recordIndustry` from the API (two signed entries for acts that have one), or give them
   their screens; give `renamePersonAt` a place on the admin's people page, or drop it.
7. Guarding test: a static check in `check-facts.mjs` that every non-system command in `REGISTRY` is sent from a page.

### ACT-007 Acts the trade needs that Sila has no place for

1. Party: importer, broker, KPA and the terminal, the carrier's agent, couriers.
2. Where: none (no act, command or document): the terminal's and the carrier's local charges and storage paid; the
   gate pass and gate appointment (`library.ts:321`, GATE "Coming with port release and gate appointments"); the
   manifest, berthing and discharge; container status and free time (only `freeUntil` read from the delivery order,
   `types.ts:924`); the delivery order endorsed to the broker (GCC CCL Art. 111); the owner's inspection and samples
   before declaring (CCL Art. 50); express and courier consignments.
3. Rule: GCC CCL Arts. 50, 111 (Text); KPA and terminal practice (Practice); north star stage 3 (flow).
4. Evidence: `M8-practice-acts.csv` rows marked missing; `grep` finds no act or command for each.
5. Severity: low for the MVP (stage: flow, the port community system); CCL Art. 50 and 111 are MVP-adjacent.
6. Fix: the roadmap's flow stage; Art. 111's endorsement as a field of the delivery order now.
7. Guarding test: none until built.

## Checked and right (no finding)

1. No Sila staff seat, agency, customs officer or outsider may take any act of the act table in any of the 2,261
   states (customs only `customs.review`, on files shared with it).
2. The clerk at a brokerage never approves a declaration; the licensed broker does (`declaration.approve × broker:clerk`
   refused in every state).
3. The importer records the bank's release, its shipping guarantee and the Murabaha sale only under the bank's
   reference (`recordBankRelease`, `recordGuarantee`, `recordMurabahaSale` refuse an empty one with `no_ref`:
   `actions.ts:4866`, `:4889`, and the sale's `need(theirs)`; code read, the walks always give a reference).
4. An eBL's title acts are taken by whoever holds it (bank, importer or supplier), as DCSA has the holder act.
