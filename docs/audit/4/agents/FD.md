# FD: documents, reading, the file's flow, roles and money (fourth audit)

Auditor FD, on the audited commit `4ec21b59` (worktree `/home/user/audit4`), tests' database `sila_test_fd`, own stand
http://localhost:8106 (database `sila_stand_fd`, realm `sila-fd`, demo scenario, SANDBOX=on, PAYMENTS=sim). Hosted Test
and Production were not touched. No other agent or workflow was started.

## 1. Covered and not covered

**Covered**
1. The re-check: all 34 FD rows of `RECHECK.csv`, in `recheck-FD.csv`. 30 hold, 4 do not hold (SCN-003, OO-05, OO-07,
   OO-08), 0 not checked. Each row that does not hold is a card that reopens it (FD-01 to FD-03). Five rows that hold
   have a smaller defect in the rule beneath them, carded on its own (FD-04 under NN-04, FD-05 under OO-13, FD-06 under
   OO-14, FD-07 under NN-02, FD-09 under OO-01, FD-10 under OO-11).
2. Server tests run in the core lane, one batch at a time: 13 files (68 tests) on counting, billing, the library,
   advance payment, bulk, multimodal, the TIR carnet and the delivery order; 11 files (156 tests) on banks, credits,
   collections, choices, form needs, guarantees and the demo runs; the reader (reader-measured, reader-proof,
   reader-fields: 14 tests); title-bill-forms, demo-numbers, close-uncleared (6 tests). All passed.
3. Proof walk on the stand (`proof-FD.csv`, 15 rows): Sila's fee (3 free, KD 10, refusal with the draft kept, sim KNET
   top-up, charged once, the same key replayed, three racing opens on KD 10); the file record PDF for importer,
   broker, customs and Sila, refused to a forwarder not on the file and to customs on an unshared file; the broker's
   admin assigning a client; the carrier's agent at its desk and on a file; the opening's new carriage choices
   (multimodal into the airport and the port, bulk on a sea waybill). English and Arabic, laptop and 390 px phone;
   no sideways scroll, no cut text, no page error.
4. What's new since the third audit (`fbaa3707..4ec21b59`, 57 commits) in FD's area: the delivery order hold, the bank
   reference, the transhipment term, bulk on any sea bill, the shared container under C and D terms, the multimodal
   bill, the broker's team, the free-time warning, the file record, the fee. Cards FD-01 to FD-11.
5. Reproductions: `repro/FD/` (`FD-do-multimodal.test.ts`, `FD-close-before-filing.test.ts`, `FD-bank-no-ref.test.ts`,
   `FD-free-time.test.ts`, run from `server/test/zz-audit4/FD/`; the stand walks `walk-fee.cjs`, `fee-race.cjs`,
   `walk-record.cjs`, `walk-proof.cjs`, `walk-carriage.cjs`; the record PDFs in `repro/FD/out/`). Screens in `shots/FD/`.

**Not covered**
1. The packs (prompt 6.11) were not run start to end on the stand. Each is a manual run of five files across five
   parties uploading by hand, on the owner's own companies; that is more than this audit's time allowed. The reader is
   measured by `reader-measured` on its own 81 documents, not on the packs. The real brokers' packs were not opened.
2. Not walked on screen, proved at their rule instead: the delivery order held by the bank (the demo has no file by
   air at a bank), a bank answering by its link (the demo's Qibla Bank is not on Sila and has no open link), closing an
   uncleared file, the free-time notice, SCN-007, the library's Other document, the reader's unsure values. A bank at
   phone width (roadmap 1.4 P3) remains unwalked by FD.
3. The opening's refusal for a short balance was walked in English at laptop width only; the multimodal bill on a
   paper bill in English only.
4. Screenshots were taken at device scale 1, not 2.

## 2. Cards

Most severe first.

### FD-01 A multimodal bill by air through the banks: the delivery order is not held while the bank holds the bill

| Field | |
|---|---|
| **ID** | FD-01 |
| **Reopens** | OO-07, OO-08 |
| **Severity** | High |
| **Section** | Credits and collections; carriage |
| **Title** | On a file into the airport under one multimodal bill of lading, paid by documentary collection or credit, the forwarder's agent can issue the delivery order while the bank still holds the original bill |
| **Where** | Importer opens a file: Air, CPT, Documentary collection (D/P), Multimodal bill of lading. Then the agent's delivery order item on the file. |
| **What it's about** | The owner's decision of 11 December (roadmap F3): the delivery order waits while the bank holds the bill of title, so the agent cannot release the goods before the importer pays or accepts at the bank. Sila treats the multimodal bill as a bill of title in originals (`catalog.ts billOfTitle`), and the opening itself says "The forwarder's agent where the goods arrive releases them against it. Its originals come by courier or through the banks." |
| **What's wrong** | `web/src/lib/sila/procedure.ts:76` `billAtBank` returns no blocker unless `s.mode === "sea"` and the bill is paper. A multimodal bill into the airport has `mode: "air"`, so the delivery order's submit blockers (`procedure.ts:201`) never include `bill_at_bank`. Repro on seeded files opened under cad: by sea (SF-26-0417) blockers `do_before_arrival, no_transport_doc, bill_at_bank`; by air (SF-26-0759) `billOfTitle` true and `docsWithBank` set, yet blockers only `do_before_arrival, no_transport_doc`. |
| **The rule beneath it** | `web/src/lib/sila/procedure.ts` `billAtBank` (gate on mode, not on the bill) |
| **What it threatens** | Under D/P the goods are released against a delivery order before the importer pays: the seller loses the security the collection gives it, and the collecting bank its control of the documents. Money: High. |
| **How it should be** | The delivery order waits for the bill whenever the file's transport document is a bill of title in originals through the banks, whatever the mode the goods arrive by (sea under a paper bill, or a multimodal bill into the port or the airport). |
| **The fix** | In `billAtBank`, replace `s.mode !== "sea" or (s.billKind ?? "paper") !== "paper"` with `!paperBills(s)` (`engine.ts:3453`: by sea or under a multimodal bill, on paper, not telexed; the test the originals already use), keeping the telex, bank-hold and guarantee exits. |
| **The guard** | For every mode, payment (cad dp, cad da, lc) and transport document the opening allows, with the bill a bill of title through the banks and not yet released: the delivery order's `submitBlockers` include `bill_at_bank`; without a bill of title they never do. One loop over `MODES` and the opening's carriage choices in the core lane, beside `delivery-order.test.ts`. |
| **Basis** | The owner's decision of 11 December (`docs/build/PRODUCT-ROADMAP.md` F3, built). Kuwait Maritime Commercial Law (Decree-Law 28 of 1980) Art. 185(1) for sea, as the code cites it: text not reached by FD, uncertain. For the air leg there is no statutory bill of title (Montreal Convention 1999 Art. 13 gives delivery to the consignee); the hold rests on Sila's own rule that the multimodal bill is a bill of title in originals. URC 522 Art. 7 (ICC Publication 522, 1995 revision, in force): text not reached, uncertain. |
| **How checked** | `cd server && npx vitest run test/zz-audit4/FD/FD-do-multimodal.test.ts` (fails as shown). The opening's text walked on the stand (`repro/FD/walk-carriage.cjs`). |
| **Confidence** | Checked (code and test). |
| **For the developer** | `web/src/lib/sila/procedure.ts:76-80`, `:201`; `catalog.ts billOfTitle`; `bank.ts docsWithBank`; `components/sila/new-shipment.tsx:398-400` (the air choice). |
| **Screenshot** | `shots/FD/FD-01-air-multimodal-means.png` (the opening's promise that the agent releases against the bill, circled). |

### FD-02 The broker closes a file whose declaration is approved and not yet filed

| Field | |
|---|---|
| **ID** | FD-02 |
| **Reopens** | SCN-003 |
| **Severity** | Medium |
| **Section** | The file's flow: closing under ruling 2 |
| **Title** | Before filing, only the importer closes a file (ruling 2), yet the broker can close one whose declaration it approved and has not filed in the customs system |
| **Where** | Broker: file with the declaration approved, no temporary declaration number yet, then Close the file. |
| **What it's about** | Ruling 2 (OWNER-ANSWERS.md, 9 December): before filing the importer closes the file; after filing the broker or the importer closes it, and it reads "Closed, not cleared by customs". |
| **What's wrong** | `web/src/lib/sila/policy.ts:660` `closesUncleared` tests `isDeclared(s)` (approved, filed, audited or released), not `filedInCustoms(s)`. `actions.ts:3173` `cancelShipment` takes the `isDeclared` branch and lets the broker through. Repro on SF-26-0361 set to approved without `tempNo` or `filedAt`: the broker's cancel is not refused, the file is cancelled. |
| **The rule beneath it** | `web/src/lib/sila/policy.ts` `closesUncleared` and the `isDeclared` branch of `actions.ts cancelShipment` |
| **What it threatens** | The importer's file is closed by its broker at a stage the owner kept for the importer; the importer loses the decision on its own goods before anything was filed. |
| **How it should be** | Approved and not filed counts as before filing: only the importer closes it, and it reads Cancelled. From filing on, the broker or the importer, and it reads "Closed, not cleared by customs" (catalog.ts already reads it by `filedInCustoms`). |
| **The fix** | `closesUncleared = (s, a) => filedInCustoms(s) && !isReleased(s) && !isCancelled(s) && !!a.person && (a.org === s.importer or a.org === s.broker)`, and in `cancelShipment` branch on `filedInCustoms(s)` instead of `isDeclared(s)`, so an approved, unfiled file falls to the importer's path (`needAmend`). |
| **The guard** | Over every declaration state (draft, approved, filed, audited, released) and every party: who may close and how it reads follow `filedInCustoms` alone. Extend `close-uncleared.test.ts` to loop the states. |
| **Basis** | Ruling 2 (prompt section 2; OWNER-ANSWERS.md 9 December). |
| **How checked** | `cd server && npx vitest run test/zz-audit4/FD/FD-close-before-filing.test.ts` (fails: refused "no", cancelled true). |
| **Confidence** | Checked (code and test). |
| **For the developer** | `policy.ts:660-661`; `actions.ts:3161-3177`; `catalog.ts:209`, `:216`; `engine.ts filedInCustoms`. |
| **Screenshot** | None: a server rule, shown by the repro. |

### FD-03 A collecting bank answers a collection, and a bank declines financing, with no reference of its own

| Field | |
|---|---|
| **ID** | FD-03 |
| **Reopens** | OO-05 |
| **Severity** | Medium |
| **Section** | Credits and collections: a bank's reference on every bank act |
| **Title** | "A bank reference required on every bank act" holds for six acts but not for the collection's answer (taken on or declined) nor a financing decline |
| **Where** | Collecting bank on its link: the collection card, "Handle the collection" or "Decline the collection" with the reference box left empty. Bank: the financing decision, declined. |
| **What it's about** | The owner, 11 December: a bank's own act on Sila carries the bank's own reference, as its own letters do; what Sila records, the bank answers for under that reference (`actions.ts bankRef`). |
| **What's wrong** | `actions.ts:5283` `answerCollection` has `ref = ""` and never calls `bankRef`; `components/sila/bank-acts.tsx:955` sends `ref.trim()` with no check, and `:959` likewise on decline. `actions.ts:4390` `answerFinancing` requires the reference only when granted (`need(!granted or theirs)`), so a bank's decline is recorded without one. Repro: both answers to the collection go through with `ref: ""`. |
| **The rule beneath it** | `web/src/lib/sila/actions.ts` `answerCollection` and `answerFinancing` (bankRef not applied) |
| **What it threatens** | The importer and the seller quote the bank's reference to it; a collection taken on without one leaves them with nothing to quote, and the file's record of the bank's act has no reference the bank answers for. Extra work and confusion. |
| **How it should be** | Every act a bank does in Sila, on its seat or by its link, carries its own reference: taking on or declining a collection, declining financing, as releasing goods and declining a credit already do. |
| **The fix** | In `answerCollection` set `const r = bankRef(ref)` before recording; in `answerFinancing`, when `a.org === s.bank`, `bankRef(ref)` whatever the answer (the importer recording from the bank's letter keeps its own `no_ref` rule). In `bank-acts.tsx` AnswerCollection disable both buttons until the reference is given. |
| **The guard** | A table in `workflow/acts.ts` or `policy.ts` of the commands a bank sends (`onBanksSide` acts), and one core test that calls each with an empty reference and expects `no_bank_ref`: every bank act, present and future, falls under it. |
| **Basis** | The owner, 11 December (comment on `actions.ts bankRef`; definition of the consolidated product 7.5.9). URC 522 Art. 4(c)(ii) and Art. 1(c) on the bank's own reference (ICC Publication 522): text not reached, uncertain. |
| **How checked** | `cd server && npx vitest run test/zz-audit4/FD/FD-bank-no-ref.test.ts` (2 fail: not refused). `answerFinancing` by reading. |
| **Confidence** | Checked (collection, by test); financing by code. |
| **For the developer** | `actions.ts:785-789` (`bankRef`), `:4390-4396`, `:5283-5290`; `bank-acts.tsx:938-964`; `financing.tsx:85-90`. |
| **Screenshot** | None: not on the demo stand (no open bank link); shown by the repro. |

### FD-04 Under a credit, the invoice's statements are inferred from the documents the credit leaves out, not from its terms

| Field | |
|---|---|
| **ID** | FD-04 |
| **Reopens** | none (NN-04 holds for its claim; this is the rule beneath it) |
| **Severity** | Medium |
| **Section** | Documents: forms under ruling 4; credits |
| **Title** | Under any credit that calls for no packing list (or no certificate of origin), the supplier's invoice form requires each line's packages, net and gross weights and marks (or origin), "because the credit calls for an invoice stating them", whatever the issued credit says |
| **Where** | Supplier: commercial invoice form on a file under a letter of credit whose calls have no PL or WEIGHT (or no COO). |
| **What it's about** | Ruling 4: forms require only what the document must state, and each required box names its reason. |
| **What's wrong** | `web/src/lib/sila/bank.ts:67` `invoiceStatesUnderCredit` derives `packing` from `!calls.some(PL or WEIGHT)` and `origin` from `!calls.includes("COO")`; `agency.ts:653-658` `formRequires` then requires the boxes. That is true of the credit Sila drafts (`credit.ts creditDetails` words its 46A so), but a credit the bank issued is kept only as `calls: DocType[]`, with no record of what its 46A asks the invoice to state. The required box's reason may be untrue. |
| **The rule beneath it** | `web/src/lib/sila/bank.ts` `invoiceStatesUnderCredit` |
| **What it threatens** | Suppliers fill and sign fields no document rule asks for, and are told the credit asks for them when it may not. Extra work and a false reason. |
| **How it should be** | Required only when the credit's own terms ask the invoice to state them: Sila's own draft (as now), or the issued credit's 46A as read. Otherwise asked, not required. |
| **The fix** | Keep on the credit what its 46A asks the invoice to state (`invoiceStates: { origin, packing }`), set by `creditDetails` for Sila's draft and by a fixed rule on the read 46A text for an issued credit (the reader's `callsIn` already reads 46A); `invoiceStatesUnderCredit` returns that, and falls back to "asked" when it is unknown. |
| **The guard** | `form-needs.test.ts`: for every credit source (drafted, issued and read) and every combination of calls, a required invoice box under the credit exists only where the credit's kept terms state it. |
| **Basis** | Ruling 4. UCP 600 Art. 14(h) (a condition with no document stipulated is disregarded) and Art. 18 (the commercial invoice), ICC Publication 600 (2007 revision, in force): text not reached, uncertain. |
| **How checked** | Code reading; `form-needs`, `bank-terms` and `audit3-fd-functions-credit` tests pass and do not reach an issued credit. |
| **Confidence** | Likely (code). |
| **For the developer** | `bank.ts:59-70`; `agency.ts:650-680`; `credit.ts:100-110`; `server/src/reader/fields.ts callsIn`. |
| **Screenshot** | None. |

### FD-05 The file's record PDF holds no check

| Field | |
|---|---|
| **ID** | FD-05 |
| **Reopens** | none (OO-13 holds for its claim) |
| **Severity** | Medium |
| **Section** | A file's record as one PDF |
| **Title** | The roadmap's "one download of a file's full record (documents, history, checks)" is marked built, but the record has the file, its parties, its documents and its steps, and none of the file's checks |
| **Where** | Any party: file header, Record (PDF). |
| **What it's about** | The owner, 11 December: "one download of a file's full record" (roadmap 1.3, "documents, history, checks", built). |
| **What's wrong** | `server/src/pdf/record.ts:19` `recordPdf` writes facts, parties, documents and "Every step, in order", then the footer. Walked on four files for four parties: 9 to 13 checks on each file's screen, 0 named in any record. A document's own state (checked, sent back for correction) is not printed either. |
| **The rule beneath it** | `server/src/pdf/record.ts` `recordPdf` |
| **What it threatens** | A party keeping the record as its proof of what Sila checked (for customs, the bank or an audit) has no checks in it. Confusion over what was verified. |
| **How it should be** | A "Checks" section from the viewer's own projection: each check's name and result, as the file's screen shows them to that viewer, and each document's state beside it. |
| **The fix** | In `recordPdf`, after Documents, write the checks from the same projection the file screen uses (`s.checks` as projected for the viewer), one row each with its name and result; add the document's review state to its row. |
| **The guard** | `walk-record.cjs`'s comparison as a server test: for every party and file of the demo, every check and every current document the viewer's projection holds is in its record. |
| **Basis** | `docs/build/PRODUCT-ROADMAP.md` 1.3, the owner's request of 11 December. |
| **How checked** | `repro/FD/walk-record.cjs` on the stand; PDFs in `repro/FD/out/`, page 3 of SF-26-0377 rendered. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/pdf/record.ts:19-78`; `server/src/routes/api.ts` `/api/files/:id/record`. |
| **Screenshot** | `shots/FD/FD-05-record-ends-after-steps.png` (the record ends after the steps, circled). |

### FD-06 The free-time warning is missed when the round finds 2 days left, and never given with 0

| Field | |
|---|---|
| **ID** | FD-06 |
| **Reopens** | none (OO-14 holds for its claim) |
| **Severity** | Low |
| **Section** | Carriage: the free-time warning |
| **Title** | The importer and broker are warned only when exactly 3 or 1 days of the carrier's free time are left: a delivery order arriving with 2 days left skips the first warning, and one ending today gets none |
| **Where** | The daily round; the importer's and broker's notices. |
| **What it's about** | The owner, 11 December ("Yes"): warn three days ahead and the day before, since every day after costs demurrage and storage. |
| **What's wrong** | `actions.ts:7340-7341` `remindDue`: `if ((left !== 3 && left !== 1) or s.freeWarned === key) continue`. Repro: warned at 3 and 1 days left; not at 2 or 0. No server or live test covers the warning. |
| **The rule beneath it** | `web/src/lib/sila/actions.ts` `remindDue` (free-time block) |
| **What it threatens** | Demurrage and storage charges the importer was not told of in time. Low: the day-before warning still fires in most cases. |
| **How it should be** | Warned once when 3 days or fewer are left, and once more on the last day, whatever day the delivery order or the round comes on. |
| **The fix** | Band the key: `const band = left <= 1 ? "last" : left <= 3 ? "soon" : ""`; warn when `band` and `s.freeWarned !== `${kwDay(s.freeUntil)}:${band}``. |
| **The guard** | Core test over `left` from 5 down to 0: exactly one warning in the "soon" band and one in the "last" band, none above 3. |
| **Basis** | The owner, 11 December (comment at `actions.ts:7333`). |
| **How checked** | `cd server && npx vitest run test/zz-audit4/FD/FD-free-time.test.ts` (2 fail: 2 and 0 days). |
| **Confidence** | Checked. |
| **For the developer** | `actions.ts:7333-7343`; `workflow/events.ts:117`. |
| **Screenshot** | None. |

### FD-07 The required goods-line boxes name no reason, and the guard does not reach them

| Field | |
|---|---|
| **ID** | FD-07 |
| **Reopens** | none (NN-02 holds for the form rows) |
| **Severity** | Low |
| **Section** | Documents: forms under ruling 4 |
| **Title** | Each required box names its reason on the form rows, but the goods-line boxes required by entry-rules (description, quantity, value, origin, packages, gross weight, weight) carry none |
| **Where** | Supplier or importer: the invoice or packing list form, the goods lines. |
| **What it's about** | Ruling 4: each required box names its reason. |
| **What's wrong** | `web/src/lib/sila/entry-rules.ts:169` `entryProblem` and `:226` `entryMissing` require the line boxes with a refusal text and no reason; `server/test/form-needs.test.ts` checks only `doc-fields.ts` rows (`docFields(type).filter(r.need && !r.why)`). `agency.ts lawRequires` and `formRequires` do carry a why. |
| **The rule beneath it** | `web/src/lib/sila/entry-rules.ts` `entryProblem`, `entryMissing` |
| **What it threatens** | A sender asked for a line box is not told why; the guard reports all boxes covered while the line boxes are outside it. |
| **How it should be** | Every required line box names the rule that requires it, as the form rows do. |
| **The fix** | Give the line requirements a table `LINE_NEEDS: Record<DocType, { key, why }[]>` that `entryProblem` and `entryMissing` read, each with its reason, and show the reason under the box. |
| **The guard** | Extend `form-needs.test.ts` to every entry in `LINE_NEEDS`: a required line box without a reason fails. |
| **Basis** | Ruling 4. |
| **How checked** | Code reading; `form-needs.test.ts` passes. |
| **Confidence** | Checked (code). |
| **For the developer** | `entry-rules.ts:169-260`; `server/test/form-needs.test.ts:8-12`. |
| **Screenshot** | None. |

### FD-08 A failed record download says nothing

| Field | |
|---|---|
| **ID** | FD-08 |
| **Reopens** | none |
| **Severity** | Low |
| **Section** | A file's record as one PDF |
| **Title** | The Record (PDF) button swallows a failed download, where every other download on the file says it failed |
| **Where** | Any party: file header, Record (PDF), when the server refuses or is unreachable. |
| **What it's about** | Failures are said (prompt 6, screens). |
| **What's wrong** | `web/src/components/sila/file-view.tsx:961`: `download(...).catch(() => undefined)`; other downloads on the file use `fileFailed` or `setFailed`. |
| **The rule beneath it** | `web/src/components/sila/file-view.tsx` (the header's record button) |
| **What it threatens** | The person waits for a file that never comes. |
| **How it should be** | The failure shown as the other downloads show it. |
| **The fix** | `.catch(() => fileFailed(...))` as the documents' downloads do. |
| **The guard** | None beyond the existing rule that downloads go through the same failure handler; a lint rule refusing `.catch(() => undefined)` on `download(` would cover every case. |
| **Basis** | Product rule (failures said). |
| **How checked** | Code reading. |
| **Confidence** | Checked (code). |
| **For the developer** | `file-view.tsx:961`. |
| **Screenshot** | None. |

### FD-09 The bill's port of transhipment is never read, so the credit's transhipment term is checked only when typed

| Field | |
|---|---|
| **ID** | FD-09 |
| **Reopens** | none (OO-01 holds) |
| **Severity** | Low |
| **Section** | Credits: the transhipment term |
| **Title** | The credit's 43T is read and checked against the transport document's port of transhipment, but the reader never reads that port from the bill |
| **Where** | Supplier or line: bill of lading form, Port of transhipment. |
| **What it's about** | OO-01: a credit transhipment term read and checked against the transport document. |
| **What's wrong** | `web/src/lib/sila/doc-fields.ts:209` adds `transhipAt` with `read: undefined`, and the reader's scalars for transport documents do not include it; `bank.ts:467` checks it only when the sender types it. |
| **The rule beneath it** | `web/src/lib/sila/doc-fields.ts` transport rows (`transhipAt`), `server/src/reader/fields.ts` |
| **What it threatens** | A bill showing transhipment under a credit that prohibits it passes unless the sender types the port. |
| **How it should be** | Read by a fixed rule on the bill's "port of transhipment" label, left empty and flagged when unsure (ruling 5). |
| **The fix** | Add `transhipAt` to the reader's transport scalars with a label rule, and set `read` on the row. |
| **The guard** | None new: `reader-fields` and `reader-measured` take the new field like the others. |
| **Basis** | UCP 600 Arts. 19(c), 20(c), 21(c) (ICC Publication 600, 2007 revision, in force): text not reached, uncertain. |
| **How checked** | Code reading. |
| **Confidence** | Likely. |
| **For the developer** | `doc-fields.ts:209`; `bank.ts:460-470`; `server/src/reader/fields.ts`. |
| **Screenshot** | None. |

### FD-10 A client's team keeps a person who left, and the assignment reaches no one

| Field | |
|---|---|
| **ID** | FD-10 |
| **Reopens** | none (OO-11 holds) |
| **Severity** | Low |
| **Section** | The broker's admin assigning clients |
| **Title** | A person removed from the brokerage stays on the clients assigned to them ("Handled by" still names them), and the person assigned is not told |
| **Where** | Broker admin: client page, Appointment and papers, Handled by; the assigned person's notices. |
| **What it's about** | The owner, 11 December: "assign clients to their team from admin rights accounts". |
| **What's wrong** | `m.team` is written only by `actions.ts:6581` `assignClient`; removing a person does not take them off any `m.team`, and `app/broker/clients/page.tsx:114` lists them. The picker shows only people who have not left, so saving again drops them silently. Walked: Mona assigned, no notice to her; the only effect is her desk's order (`app/broker/page.tsx:172`). |
| **The rule beneath it** | `web/src/lib/sila/actions.ts` `assignClient` and the person-removal command |
| **What it threatens** | A client shown as handled by someone who has gone; the new handler learns of the assignment only by chance. |
| **How it should be** | Removing a person takes them off every client's team (back to the whole team when none is left); the person assigned is told. |
| **The fix** | In the person-removal command, filter `m.team` of the company's appointments and delete it when empty; add a `client.assigned` row to the act table telling the people ticked. |
| **The guard** | A core check over every appointment after any person removal: every `m.team` member is on the team and has not left. |
| **Basis** | The owner, 11 December. |
| **How checked** | `repro/FD/walk-proof.cjs` on the stand; code reading. |
| **Confidence** | Checked (code and walk). |
| **For the developer** | `actions.ts:6571-6585`; `app/broker/clients/page.tsx:112-128`; `app/broker/page.tsx:172`. |
| **Screenshot** | `shots/FD/assign-1-saved-en.png`. |

### FD-11 The Arabic lines of the record PDF carry an English date

| Field | |
|---|---|
| **ID** | FD-11 |
| **Reopens** | none |
| **Severity** | Low |
| **Section** | A file's record as one PDF |
| **Title** | The record's Arabic footer reads "في 12 Dec 2026": the date is English in the Arabic sentence, as are the dates beside the Arabic labels |
| **Where** | Any party: Record (PDF), footer and the Opened row. The customs monthly brief has the same (`brief.ts:86`). |
| **What it's about** | Arabic-first; every value typed, a day in the reader's language. |
| **What's wrong** | `server/src/pdf/kit.ts:69` `day` formats with `en-GB` only; `record.ts` puts it inside the Arabic sentence. |
| **The rule beneath it** | `server/src/pdf/kit.ts` `day` |
| **What it threatens** | A mixed-language line in an official record. Small. |
| **How it should be** | The Arabic half carries the date in Arabic, as the screens do. |
| **The fix** | `day(iso, lang = "en")` with an Arabic format, and the Arabic halves in `record.ts`, `brief.ts`, `bank-set.ts`, `filing.ts` pass `"ar"`. |
| **The guard** | The PDF text audit (check-values) over every `w2`/`both` call: an Arabic half takes no English-formatted date. |
| **Basis** | CLAUDE.md (Arabic-first); `docs/build/WORDING-ARCHITECTURE.md` (a day is a typed value). |
| **How checked** | Page 3 of SF-26-0377's record rendered. |
| **Confidence** | Checked. |
| **For the developer** | `kit.ts:69`; `record.ts:75-76`; `brief.ts:85-86`. |
| **Screenshot** | `shots/FD/FD-11-record-arabic-english-date.png`. |

## 3. Good things checked

- Sila's fee: 3 free files, then KD 10.000 charged once at opening under `FEE-<file>`; a short balance refuses with the draft kept; the same key replays without a second charge; three racing opens on KD 10 give one file and the balance never goes below 0.
- The sim top-up is recorded as KNET with its SIM_ reference; sim is refused on Production (`config.ts`).
- The record PDF holds every current document each party's screen shows, and only for the file's parties (404 otherwise); its Arabic is shaped correctly.
- The opening offers the multimodal bill into the airport and (on paper) into the port, bulk on a sea waybill, and no multimodal bill on a waybill; clean in English, Arabic and on a phone.
- The broker's admin assigns and un-assigns a client in both languages and on a phone; the client never sees the team.
- The reader: no value read sure and wrong over its 81 measured documents; unsure values left empty and flagged.
- Seeded documents all carry a number (86 of 86).
- The TIR carnet is a transit document, not a road transport document.
- A further supplier paid in advance has its own proforma, payment and confirmation (SCN-007).
- The delivery order is held by sea under a paper bill or a multimodal bill into the port while the bank holds it.
- The credit's transhipment term is checked as UCP 600 Arts. 19 to 21 allow; the BIMCO charter-party form rightly asks no transhipment port.
- The importer may still pay after refusing while the seller has the bank hold the documents.

## 4. Decisions made

1. DOC-012 marked "holds": the wrongly sure reads are gone and the floors were raised. Arabic scans (60 of 84) and the invoice's Incoterm stay under four in five, but they are left empty and flagged (ruling 5), and REMAINING.md item 4 says no fixed-rule fix exists. Not a card.
2. NN-04, NN-02, OO-01, OO-11, OO-13 and OO-14 hold for what they claim; the smaller defects found in the rule beneath each are new cards with Reopens "none", not reopenings.
3. The missing payment receipt document is not carded: roadmap 1.5 lists it as an open gap already.
4. The packs were not run end to end (section 1); the real brokers' packs were not opened or quoted.
5. B-13 holds for the six suites it names; the five other live suites outside the release run are PS's area and not carded here.
