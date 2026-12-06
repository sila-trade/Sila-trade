# CR8: code review of the core's remaining ranges (F2 method 1, fourth part)

Agent CR8, 6 December 2026, on `release0` plus the audit commits (7c9fdcb8). Scope: the ranges of `actions.ts`,
`engine.ts`, `policy.ts` and `tariff.ts` that CR1 and CR5 left unread. The desks, bans, verification, Sila admin and
rules, appointments, sharing and originals were read first. Every finding below was proved by a probe (a vitest file
under `server/test/zz-audit-CR8-*.test.ts`, run alone from `server/` with `npx vitest run <file>`, each test on a fresh
`seed()` state, the output written to a log file), then copied to `scratchpad/audit/CR8/` with its log and removed from
the repository. Suspicions not proved are in `docs/audit/unknowns/CR8.md`.

Coverage: `docs/audit/matrices/F2-code-core-4.csv`, by line range, with what stays unread.

Findings: medium 3 (CR8-001, CR8-002, CR8-005), low 3 (CR8-003, CR8-004, CR8-006).

Probe folder: `/tmp/claude-0/-home-user-CargoX/a988bc70-5995-5730-88fe-3e0400997532/scratchpad/audit/CR8/`
(`zz-audit-CR8-a.test.ts` with `cr8-log.txt`, `-b` with `cr8-log-b.txt`, `-c` with `cr8-log-c.txt`).

## CR8-001 A file moved to another brokerage keeps the declaration the first one prepared, and the new one approves it

1. **Where:** `web/src/lib/sila/actions.ts:5416-5429` (`giveToBroker`, run by `acceptShipment` `:5349` and
   `acceptAppointment`), and `actions.ts:3565` (`correctDetails`: "broker" is not among the changes, `onSheet`, that send a
   prepared declaration back). Same class as CR5-001.
2. **What happens:** SF-26-0398 (Al-Dhow), declaration prepared (`draft`) by Mona of Al-Mirqab. The importer gives the
   file to Al-Bahar (`chooseBroker`), Al-Bahar accepts (`acceptShipment`). The declaration stays `draft`, `preparedBy:
   p-mona`. Once the importer releases the documents to Al-Bahar, its licensed broker approves: `approved`, prepared by
   Mona of Al-Mirqab, approved by Ali of Al-Bahar. Al-Mirqab is off the file; the record (and customs' "Prepared" row,
   `customs-card.ts:132`) names another brokerage's employee as the preparer of what Al-Bahar signed.
3. **What should happen:** the declaration is the appointed broker's (GCC Common Customs Law Arts. 110-111): a change of
   brokerage sends a prepared declaration back to be prepared, with the history line, as `correctDetails` does for a
   change to the sheet's sources.
4. **Probe:** `zz-audit-CR8-a.test.ts` (D) and `zz-audit-CR8-b.test.ts`. Output: `after: broker bahar | declaration
   draft preparedBy p-mona of mirqab`; `approve by bahar: ok | state approved | preparedBy p-mona of mirqab |
   approvedBy p-ali of bahar`.
5. **Severity:** medium (the declaration record, which customs reads, attributes the preparation to a brokerage no longer
   on the file; the new broker approves without preparing).
6. **Fix:** in `giveToBroker`, when `s.broker` changes and the declaration is `draft`, return it to `not_ready` (the
   `prepareAgain` helper CR5-001 asks for), and add "broker" to `onSheet`.
7. **Guarding test:** the probe's steps: after `acceptShipment` by the second brokerage the declaration is `not_ready`,
   `preparedBy` unset, and its history says it is to be prepared again.

## CR8-002 Customs' review mark survives a change to the file; the desk then lists it as reviewed

1. **Where:** `web/src/lib/sila/actions.ts:7089-7099` (`markReviewed`; `customs.reviewed` is cleared only by `undoReview`,
   `:7105`), against `correctDetails` (`actions.ts:3562-3570`), which treats a change of terms, goods, payment, supplier or
   transport document as one that undoes a preparation. `desk-groups.ts:50` puts a reviewed file after those to review
   and out of `toReview`; `brief.ts:84` counts it.
2. **What happens:** SF-26-0389 at customs, not arrived. Noura marks it reviewed; an hour later the importer changes the
   delivery terms from DAP Kuwait to CPT Riyadh (`correctDetails`). The mark stays (`reviewed: p-noura`), the desk's
   count to review is 0 and the file sits in the "Reviewed" tab. Customs reviewed one set of terms; the file now states
   another, with nothing on the desk to say so.
3. **What should happen:** a change to what the declaration is made from (the same list as `onSheet`) after the review
   clears the mark, or marks it "changed since review", so the file goes back among those to review, with its history
   saying why.
4. **Probe:** `zz-audit-CR8-a.test.ts` (B). Output: `markReviewed: ok`; `correctDetails: ok | terms: CPT Riyadh |
   reviewed: {"by":"p-noura",...} | desk toReview: 0 reviewed tab: ["SF-26-0389"]`.
5. **Severity:** medium (customs' pre-arrival desk, a government tool: a changed file drops out of the officers' queue).
6. **Fix:** one helper run where `reprepare` runs (and by `setCarriage`, CR5-001): `delete s.customs.reviewed` with an
   event to the government audience, or a `changedAt` the desk compares with `reviewed.at`.
7. **Guarding test:** review a shared file, change its terms: `customsDesk(...).toReview` counts it again.

## CR8-003 Customs can mark a file "reviewed before arrival" after the goods arrived, and the brief counts it

1. **Where:** `web/src/lib/sila/actions.ts:7089-7099` (`markReviewed` checks only that customs sees the file and it is not
   cancelled), against the screen's rule `customs-card.ts:138` (`canReview: !r && !arrived && !declared`) and
   `policy.ts:238-242` (`canUndoReview`: not after filing). `brief.ts:84` counts every mark as "reviewed before arrival".
2. **What happens:** SF-26-0398, arrived (ETA 1 October 03:00, now 09:00) with its declaration prepared: `markReviewed`
   through the command (the server route `markReviewed`, `registry.ts:334`) is accepted, and the brief's "reviewed"
   figure for the file goes from 0 to 1.
3. **What should happen:** the screen's rule in the command (in `policy.ts`, as CLAUDE.md asks): refused once the goods
   arrived or the declaration is approved, so the monthly integrity brief counts only reviews made before arrival.
4. **Probe:** `zz-audit-CR8-a.test.ts` (A). Output: `markReviewed after arrival: ok | reviewed: {...} | brief reviewed
   before/after: 0 1`.
5. **Severity:** low (permission on the screen, not on the server; inflates one figure of customs' brief).
6. **Fix:** `canReview(st, a, s)` in `policy.ts` (customsSees, not cancelled, not arrived, not declared), used by
   `markReviewed` and by `standsCard`.
7. **Guarding test:** `markReviewed` on an arrived file is refused with a code (for example `arrived`).

## CR8-004 A suspended brokerage is refused by `chooseBroker` but given the file by `appointBroker`, `correctDetails` and `createShipment`

1. **Where:** `web/src/lib/sila/actions.ts:5073` (`appointBroker`), `:3331` (`correctDetails`), `:1037-1038`
   (`createShipment`), against `:5143` (`chooseBroker`), `:5222` (`nameBroker`) and `:5767` (`inviteBroker`), which refuse
   `broker_suspended`.
2. **What happens:** with Al-Bahar suspended (`suspendOrg`), on SF-26-0409 (Sahara): `chooseBroker` refuses
   `broker_suspended`; `appointBroker(bahar, file)` and `correctDetails({ broker: "bahar" })` both succeed and leave the
   file `awaitingBroker: bahar`. With Al-Mirqab suspended, `createShipment` with `broker: "mirqab"` opens a file asked of
   Al-Mirqab. The server refuses every command of a suspended company (`server/src/core/execute.ts:86`), so the brokerage
   can never answer: the file waits for an answer that cannot come.
3. **What should happen:** the same refusal in every command that gives a file to a brokerage.
4. **Probe:** `zz-audit-CR8-a.test.ts` (C), `zz-audit-CR8-c.test.ts` (second case). Output: `chooseBroker:
   broker_suspended | appointBroker: ok | awaitingBroker: bahar`; `correctDetails broker=bahar: ok | awaitingBroker:
   bahar`; `createShipment broker=mirqab (suspended): ok ... awaiting: mirqab`.
5. **Severity:** low (sibling commands that check less than their twin; the importer is stuck until it notices).
6. **Fix:** `brokerUsable(st, id)` (not suspended, not removed) in `policy.ts`, called by all six commands.
7. **Guarding test:** each of the three commands, given a suspended brokerage, refuses `broker_suspended`.

## CR8-005 The seller changes the file's payment account after its collection instruction, from a link, on a cancelled file, and nobody is told

1. **Where:** `web/src/lib/sila/actions.ts:7693-7702` (`pickAccount`; `server/src/core/registry.ts:421`, `link: true`),
   against `setCollectionTerms` (`actions.ts:4786-4791`, which sets `s.sellerAccount` with the instruction's account) and
   `addAccount` (`actions.ts:7666-7672`: "never from a request link: whoever holds a link must not redirect a buyer's
   payments"). The buyer and its bank are shown the bank letter of `s.sellerAccount`
   (`server/src/core/projection.ts:300-306`, `:414-424`).
2. **What happens:** SF-26-0415 under collection; the seller (two verified accounts) gives its collection instruction to
   account TH11ACCOUNTONE, then calls `pickAccount(TH22ACCOUNTTWO)`: accepted; the file's account is TH22, the
   instruction's still TH11; no notice and no e-mail to the importer or the collecting bank. The same call is accepted on
   the file after the importer cancelled it. Its comment says "the invoices are checked against it": no check reads
   `sellerAccount` (the owner, 6 November, `engine.ts:1890`).
3. **What should happen:** one account per file: changing it after the collection instruction changes the instruction
   (or is refused once documents are presented), the buyer and its bank are told, as a verified supplier's change from a
   link is (`toldOfKybChange`), and a cancelled or closed file is refused. The comment says what the account is used for.
4. **Probe:** `zz-audit-CR8-a.test.ts` (E). Output: `pickAccount: ok | sellerAccount: TH22ACCOUNTTWO |
   collectionTerms.account: TH11ACCOUNTONE | importer notices + 0 | mails + 0`; `pickAccount on cancelled file: ok`.
5. **Severity:** medium (money: what the buyer's side is shown as the account it pays and the account the collecting
   bank remits to disagree; a change made from a link goes unseen).
6. **Fix:** in `pickAccount`, `stillOpen`-style refusal for cancelled and closed files; refuse after presentation; update
   `collectionTerms.account` with it; `tell` the importer and `s.bank`.
7. **Guarding test:** the probe's steps: after `pickAccount` the instruction's account equals the file's, the importer
   has one notice, and the call on a cancelled file is refused.

## CR8-006 A file opened at a customs post Sila doesn't have is accepted, and its broker's acceptance then crashes

1. **Where:** `web/src/lib/sila/actions.ts:1087-1088` (`createShipment`: `need(!post || post.mode === d.mode)` passes when
   `POSTS[d.post]` is undefined; the registry takes any `id`, `registry.ts:142`), against `setCarriage`
   (`actions.ts:3637`: `need(!!at && ...)`, refused `post_mode`). `shareOpened` (`actions.ts:5271-5276`) reads
   `POSTS[s.post].name`.
2. **What happens:** `createShipment` with `post: "nowhere"` opens SF-26-0417 at post `nowhere`; the same post on
   `setCarriage` is refused. Opened with `share: true` and a broker, the file waits for the broker; when Al-Mirqab accepts,
   `acceptShipment` throws `TypeError: Cannot read properties of undefined (reading 'name')`, so the broker can never take
   the file. A file at no post reaches no post's desk.
3. **What should happen:** `createShipment` refuses a post Sila doesn't have, as `setCarriage` does.
4. **Probe:** `zz-audit-CR8-c.test.ts` (first case). Output: `createShipment post=nowhere share=false: ok SF-26-0417 |
   post: nowhere`; `setCarriage to nowhere on a shuwaikh file: post_mode`; `broker accepts: TypeError: Cannot read
   properties of undefined (reading 'name')`.
5. **Severity:** low (reachable only by calling the route directly; the screen offers the posts list), but it leaves a
   file no broker can accept.
6. **Fix:** `need(!!post && post.mode === d.mode, "post_mode", ...)` in `createShipment`; or `z.enum(Object.keys(POSTS))`
   for `post` in the registry, for both commands.
7. **Guarding test:** `createShipment` with an unknown post is refused `post_mode`.
