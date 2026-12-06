# Findings HLD: holds and flags (M13) and coverage gap G8

Agent HLD, 6 December 2026, on `audit/completion-2026-12-06` (release0 plus the audit's commits). Matrix:
`docs/audit/matrices/M13-holds.csv` (417 rows). Probes: `zz-audit-HLD-probe.test.ts` and `zz-audit-HLD-seed.test.ts`,
run once each from `server/` with `npx vitest run`, kept in the scratchpad (`audit/HLD/`) with their output
(`probe1.json`, `seed.json`) and the enumerator (`enum.cjs`, `sites.json`, `build.cjs`), and removed from the repository.

## How the codes were enumerated and provoked

1. Every call of `need`, `needSaid`, `needPerm`, `blocker`, `flag`, `flagSaid`, `holds`, `notes`, `new Refused` and every
   `{ code, reason }` literal was read from the TypeScript syntax tree of `actions.ts`, `procedure.ts` (785 call sites),
   plus the five codes `policy.ts` returns through `leavesBehind` and `askDocument`, and the 21 refusal branches of
   `entry-rules.ts entryProblem`, which all reach the sender as the one code `incomplete` (`actions.ts:2716 formStated`).
2. One row per code per file: 336 in `actions.ts` (the review's "315" counted fewer helpers; W1 counted 246 by regex),
   55 in `procedure.ts` (the review's "62" counted call sites), 5 in `policy.ts`, 21 entry-rule branches.
3. "Provoked by existing test" means a server test names the code as a string next to an assertion (case cited); for a
   code both files use, the site is not told apart. "Probe" means the HLD probe called the command, or the procedure's
   blocker list, on the seed and got the code (`probe1.json`, 118 of 148 cases as wanted; the rest are reported below).

Counts: 385 refusal rows, 26 flag rows, 3 mixed (a flag at one step, a refusal at the next), 6 record checks
(`outOfOrder`). Provoked: 256 by existing tests, 92 by the probe, 69 not provoked, of which 3 sites are dead.

## HLD-001 Sila refuses to record customs' filing and release while a ban stands

1. Party: broker (filing), importer (release); customs and the agencies read the file.
2. Where: `web/src/lib/sila/actions.ts:6595-6597` (`recordRelease`: `need(!ban, "plain_error", ban.detail)`),
   `web/src/lib/sila/procedure.ts:419-421` (`fileBlockers`: a ban is a refusal), `policy.ts:304-305` (`releaseDue`
   false while a ban holds). Commit 226e0558 (Omar's audit HRD-03, 5 December).
3. Rule and grade: principle 7 (Sila records the decision of the body that owns it, with its reference); ADR 0018
   "Customs' decisions are recorded as made: the broker records its release even where Sila's record still has
   something open"; GCC Common Customs Law Art. 63 (release is customs'). Grade: Text (ADR, principle), Practice (a ban
   circular commonly spares goods shipped before it; whether this one does is the body's and customs' to say).
4. Evidence: `server/test/ban-after-approval.test.ts:41` and `:46` assert both refusals. The approval hold for a ban
   (principle 9: a full prohibition blocks) is right; the filing and the release are facts in MicroClear, not steps
   Sila can stop. Refusing them leaves the file open and out of step with customs, and tells the importer only the ban's
   text, not what to do. The code reads `plain_error` for a ban.
5. Severity: medium.
6. Fix: at filing and release, make the ban a flag recorded by `goneAhead` (step, who, what was open), told to the
   importer, the broker, customs and the agencies; keep the approval's refusal; give the ban its own code (`banned`).
   The owner confirms (HLD unknowns U7), since HRD-03 chose the hold.
7. Guarding test: `ban-after-approval.test.ts` turned to assert the flag and the went-ahead record at filing and release.

## HLD-002 Asking the supplier for documents before the credit, payment or proforma is refused; sending them only flags

1. Party: importer, broker.
2. Where: `actions.ts:2794-2799` (`requestItems`: `wait_for_credit`, `wait_for_payment`, `wait_for_proforma`);
   `actions.ts:4782` (`wait_for_proforma` also refuses the seller's own collection terms); the twins in
   `procedure.ts:149-161` are flags (`before_credit`, `before_payment`, `before_proforma`).
3. Rule and grade: the owner's rule (only a full prohibition blocks); no instrument bars a buyer asking for documents
   before its credit issues or its payment lands (UCP 600 governs the credit once issued). Grade: Not found (no law).
4. Evidence: probe `wait_for_credit@requestItems`, `wait_for_payment@requestItems`, `wait_for_proforma@requestItems`
   refused, while `kinds@lc:submit INV`, `kinds@advance:submit INV` and `kinds@open:submit INV` list the same documents
   as flags, and the supplier's send went ahead with `before_proforma` recorded (`before_proforma@wentAhead`).
5. Severity: low.
6. Fix: make the request a flag the importer goes past (recorded), or drop the guard; the supplier is told what the
   credit or payment still waits on.
7. Guarding test: a `requestItems` case per payment asserting the request is sent and the went-ahead record kept.

## HLD-003 A party named by e-mail with no name is added; `no_line`, `not_a_carrier` and `not_a_bank` never refuse one

1. Party: supplier and importer naming a line, an agent or a bank; everyone who then sees a nameless company.
2. Where: `actions.ts:2295-2305` (`partyFor` adds a company for any `NewParty`, whatever its name);
   `actions.ts:2061-2062` (`askLine`), `2289` (`named`); `server/src/core/registry.ts:77` (`newParty.name` is
   `text(200)`, which admits "").
3. Rule and grade: what the record needs (ADR 0018); D591 (the server holds what the form holds). Grade: Practice.
4. Evidence: probe `no_line@nameless`: `askLine(SF-26-0412, { name: "", email: "line@example.com" })` succeeded; the
   seed's 23 companies became 24, the new carrier's name is empty, and it is the file's line. `no_line` itself is
   reached only by an id that is no carrier (probe `no_line`).
5. Severity: low.
6. Fix: `partyFor` refuses an empty name (`no_line` / `not_a_bank` with the e-mail kept); `newParty.name` gets `min(1)`
   after trimming.
7. Guarding test: a refusals case per command taking a `NewParty` (askLine, askForOrder, setCarriage, nameBank,
   askAnotherBank, shareWithBank, submitDocument's agent).

## HLD-004 Refusal sites left dead by the brokers-invite-only rule (O15)

1. Party: none (code).
2. Where: `actions.ts:1043` (`client_names_supplier` in `createShipment`), `1094` (`importer_arranges`), and the
   `importer !== a.org` branches at `1034` and `1044`: `client_opens` at `1030` already refuses any opener other than
   the importer itself.
3. Rule and grade: O15 (brokers invite only). Grade: owner decision.
4. Evidence: probe `client_names_supplier@createShipment` (a broker opening for its client) gets `client_opens`. The
   codes stay live elsewhere (`nameSupplier`, `arrangeClearance`: probe).
5. Severity: low.
6. Fix: remove the dead branches, or keep them with a note that O15 makes them unreachable.
7. Guarding test: the refusals test's O15 case (`client_opens`) already guards the behaviour.

## HLD-005 ADR 0018 says what refuses and what flags; the approval's holds have moved past it

1. Party: broker (approval), everyone reading the procedure.
2. Where: `docs/adr/0018-procedure-and-refusals.md` ("a flag is ... a document missing, out for correction, unconfirmed
   or not released to the broker, a check failing, the goods not here yet"); `procedure.ts:263-358`, where `missing`,
   `not_released`, `correction_open`, `plain_error`, `incomplete`, `no_arrival`, `bank_documents` and
   `no_delivery_order` refuse the approval.
3. Rule and grade: the ADR is the recorded decision; later owner decisions (D471, D583, D805) and fixes hold the
   approval on some of these. Grade: Text (ADR) against the code.
4. Evidence: probe `kinds@SF-26-0415:approve`: `incomplete:refusal flagged:flag flagged:flag not_arrived:flag
   no_delivery_order:refusal bank_documents:refusal`; `kinds@SF-26-0418:approve` and `kinds@SF-26-0416:approve` the
   same without the bank. The same documents are flags at preparing (`kinds@SF-26-0412:prepare`: `missing:flag` four
   times). W1-009 is one instance (`no_delivery_order`); this is the rule as a whole.
5. Severity: low (the record of the rule is wrong; whether each hold is right is in HLD unknowns U1 to U6).
6. Fix: the owner settles U1 to U6; ADR 0018 is rewritten to list what holds the approval and why, with its law.
7. Guarding test: a procedure test that lists every approval blocker's kind against the ADR's table.

## HLD-006 One code, many conditions

1. Party: anyone refused; whoever reads the refused-command log.
2. Where: `not_now` at 37 sites in 35 commands (`actions.ts:361` to `6632`), `not_yours` 28, `no_reason` 24, `not_importer`
   12, `no_set` 9, `not_holder` 9; `plain_error` for a ban (`actions.ts:6597`, `procedure.ts:421`); `incomplete` for the
   form rule and for a verification decision (`actions.ts:2716`, `8096`).
3. Rule and grade: ADR 0018 (a refusal has its code and its reason; the server logs the command as refused by code).
   Grade: Practice.
4. Evidence: the matrix's source column. The reasons differ by site and are actionable; the code alone does not tell
   the log, the screens' tests or an API client which condition refused (`recordRelease`'s `not_now` means "not filed
   yet", probe `plain_error@recordRelease:control` on SF-26-0377).
5. Severity: low.
6. Fix: a code per condition where the action differs (`not_filed`, `banned`), kept for the plain "not your turn" ones.
7. Guarding test: a catalogue test that no code is used by two conditions with different remedies.

## Coverage gap G8 today

1. W1-018 found 92 refusal and 7 hold codes no test names. This pass enumerated 417 rows and provoked 92 more with the
   probe; 69 remain not provoked (listed in the matrix with why): bank sets and collections (`before_maturity`,
   `documents_released`, `no_draft`, `bad_terms`, `no_tenor`, `already_taken_up`, `not_refused`), eBL title steps
   (`not_next`, `already_holding`, `not_honoured`, `no_carrier`, `ebl_not_with_it`), the bank's release of goods
   (`bill_not_held`, `not_ended`, `bad_kind`), paper identifiers (`no_bic`, `bad_bic`, `bad_lei`, `no_code`,
   `bad_code`, `no_signatories`, `bad_signatories`), KYB (`not_monitored`, `no_extract`, `no_registry`, `no_signatory`,
   `no_detail`, `already_given`), the agencies' desk and after-filing records (switched off), 14 entry-rule branches.
2. Dead: 3 sites (HLD-004, and the e-mail path of `not_a_carrier` and `not_a_bank`, HLD-003). `no_invoice` is likely
   dead (every file opened carries its invoice and packing list).
3. The probe's cases belong in `refusals-who.test.ts` or a sibling `refusals-what.test.ts`, so G8 closes in the suite.
