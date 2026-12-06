# M7 documents: findings (agent DOC, 6 December 2026)

Branch `audit/completion-2026-12-06` (d14ee94d, on `release0`). Matrix: `docs/audit/matrices/M7-documents.csv`.
Probes ran as temporary vitest files (`server/test/zz-audit-DOC-*.test.ts`, deleted) on the seed (`seed(AT)`); their
outputs are in the session scratchpad (`audit/DOC/corr.json`, `measure.json`, `synth.json`, `fields.json`). Severity:
Critical, High, Medium, Low.

## DOC-001 A corrected document after approval or filing silently changes the declaration sheet

1. Party: licensed broker (approves and files), customs (reads the sheet), importer.
2. Where: `web/src/lib/sila/actions.ts:1416` lets an open checklist row be sent on a declared file; `actions.ts:1623`
   tells the broker only while the declaration is a draft; `web/src/lib/sila/filing.ts:554` `sheetRows` reads the live
   documents, so nothing holds what was approved or filed.
3. Rule: GCC Common Customs Law Art. 49 ("Contents of the customs declarations may not be modified after registration;
   however, the applicant may apply in writing to the customs office for correction before the customs declaration is
   referred to inspection"), Art. 47. Grade: Text (the English reference text in `web/public/law/gcc-ccl.json`).
   Principle 3 (every flow leaves verified data behind).
4. Evidence (probe G and H, SF-26-0398):
   1. Broker p-khalid approves with the air waybill still out for correction (a flag only). The forwarder sends a
      corrected air waybill (number 176-12345675, 999 packages, 9,999 kg). Accepted; the declaration stays
      "approved", approvedBy p-khalid; the only notice goes to the importer.
   2. Approved, then recorded filed as TD-26-0001234. The same corrected air waybill is accepted. `sheetRows` now
      carries 176-12345675 and 9,999 kg; the number that was filed is gone from the sheet. The broker is not told.
5. Severity: High. The sheet Sila shows the broker and customs as the filed declaration is no longer what was filed,
   and nobody who acts on it is told.
6. Fix: a new version of a document the sheet reads (`usersOf(...).includes(s.broker)`):
   1. while approved, takes the declaration back to draft, approval lapsed, and tells the licensed broker (as
      `correctDetails` does for a draft);
   2. once filed, keeps the sheet as filed (snapshot the rows at `recordFiled`) and flags the difference to the broker
      and importer: the correction is the broker's to request in writing (Art. 49).
7. Guarding test: `server/test/correction-after-approval.test.ts`: approve, send a corrected air waybill, expect
   draft and the broker told; file, send again, expect the filed rows unchanged and a flag naming Art. 49.
8. Waits on: owner decision on whether a correction after filing is shown beside the filed sheet or only flagged.

## DOC-002 Customs' "reviewed" mark survives a corrected document

1. Party: customs pre-arrival desk (and, suspected, an agency's "checked" mark).
2. Where: `web/src/lib/sila/actions.ts:7089` `markReviewed` sets `s.customs.reviewed`; nothing clears it but
   `undoReview` by the same officer the same day. `actions.ts:7380` sets an agency's `checked` the same way.
3. Rule: principle 9 (everyone a misaligned document concerns is told at once); Sila for Customs' pre-arrival review
   (`research/06`). Grade: Practice (Sila's own principle).
4. Evidence (probe B, SF-26-0398): customs marks the file reviewed; the supplier sends a corrected invoice with line 1's
   quantity doubled. `customs.reviewed` stays set; notices go to the importer and the broker only. The desk groups
   (`desk-groups.ts:56`) and the monthly brief (`brief.ts:84`) count it as reviewed.
5. Severity: Medium.
6. Fix: a new version of a document customs sees clears the mark (or marks "changed since reviewed" with what changed)
   and tells the post's desk; the same for an agency's `checked`.
7. Guarding test: `server/test/review-after-correction.test.ts` on SF-26-0398 as above.
8. Waits on: nothing. The agency half waits on agencies acting (wave-3 run with `agenciesAct`).

## DOC-003 Six check citations don't match what the check compares

1. Party: every party reading a check's rule; customs reading the check report.
2. Where: `web/src/lib/sila/check-law.ts` against `engine.ts`:
   1. `account` (`check-law.ts:64`): a rule and a citation for a check that no longer runs (`engine.ts:1888`, removed
      by the owner on 6 November). Known.
   2. `added` (`engine.ts:2770`): runs with no entry in `CHECK_LAW`; the guard `server/test/core-spec.test.ts:129`
      scans only literal `key: "..."`, so the six keys written as `CHECK.*` escape it. Known.
   3. `transfer` (`check-law.ts:60`): the rule says the amount is matched; `engine.ts:1876-1880` compares the currency
      and the account only. Known.
   4. `invoice-maker` (`check-law.ts:74`): cites MOH 211/2022 Art. 3 and PAFN 6/2023 Art. 15. The check asks each
      medical line's batch, production and expiry dates, which MOH 340/2025 Art. 3(1) requires; 211/2022 Art. 3 asks
      the maker and origin only, and PAFN Art. 15 governs the packing list. New.
   5. `certificate-goods` (`check-law.ts:68`): cites PAFN Arts. 18, 19, 20. It applies Art. 19 and Art. 54(4)-(5)
      (issued before production, after shipment); Art. 20 (erasures) is not applied and 54(5) is not cited. New.
   6. `credit` (`check-law.ts:58`): "The documents comply with the credit's terms" under UCP 600 Art. 14, while
      `creditCheck` (`engine.ts:2501`) compares currency, amount and tolerance, the credit's number, the buyer, the
      insurance and the latest shipment date: no ports (44E/44F), goods description (45A), transhipment (43T). New.
3. Rule: principle 8 ("each rule ... cites its source"). Grade: Text for 4 and 5 (`web/public/law/moh-211-2022.json`,
   `moh-340-2025.json`, `pafn-res-6-2023.json`); Practice for 6 (UCP 600, ICC text).
4. Evidence: the code lines above; the law texts quoted in the matrix rows M7-CK-16, 19, 20, 33, 35, 36.
5. Severity: Medium.
6. Fix: drop `account`; add `added` (Instruction 43/2024); `transfer` rule to "currency and account"; `invoice-maker`
   to MOH 340/2025 Art. 3(1); `certificate-goods` to PAFN Arts. 19, 54(4), 54(5); `credit` rule to what it compares
   ("Sila's comparison of ... ; the bank examines the rest"). Make the guard read `CHECK.*` keys too.
7. Guarding test: extend `core-spec.test.ts` "every check Sila runs" to the `CHECK` constant and to `check(...)` calls.
8. Waits on: nothing.

## DOC-004 Insurance documents: the risks covered are neither read nor asked

1. Party: seller (CIF, CIP), buyer (other terms), banks.
2. Where: `web/src/lib/sila/doc-fields.ts:243-253` (INSCERT, INSPOL rows: insurer, currency, sum insured, premium,
   voyage, effective date); `engine.ts:2476` `insuranceAgainst`.
3. Rule: Incoterms 2020 CIP A5 (Institute Cargo Clauses (A)) and CIF A5 (clauses (C)); UCP 600 Art. 28(g)-(h) (the
   risks the credit calls for), 28(b) (all originals), ISBP K. Grade: Practice (ICC texts).
4. Evidence: no row for the clauses (`fields.json`); a certificate printing "Conditions: Institute Cargo Clauses (A)"
   reads no such field (`synth.json` INSCERT).
5. Severity: Medium. A CIP file insured on clauses (C) passes; a credit asking "all risks" can't be compared.
6. Fix: a choice row "Clauses: A, B, C, other" on INSCERT and INSPOL (read where printed); flag CIP below (A), CIF
   below (C), and a credit's cover clause where it names one.
7. Guarding test: `server/test/insurance-cover.test.ts`, CIP with clauses (C) flagged.
8. Waits on: nothing.

## DOC-005 The date of shipment as UCP 600 defines it is read for no transport document

1. Party: seller, banks, the credit's latest shipment date and presentation period.
2. Where: `doc-fields.ts:163-166` (`boarding` optional and unread, `onBoard` unread, asked only after "received" is
   picked); `engine.ts:3159` `shippedOn` falls back to the document's own date; no row for an air waybill's actual flight
   date, a road or rail note's pick-up date, or a multimodal bill's place of taking in charge.
3. Rule: UCP 600 Art. 19(a)(ii)-(iii), 20(a)(ii), 23(a)(iii), 24(a)(ii). Grade: Practice.
4. Evidence: matrix rows M7-T-BL-boarding, M7-T-BL-onBoard, M7-G-11 to 13; the reader's table has no such field
   (`server/src/reader/fields.ts` F).
5. Severity: Medium. A received-for-shipment bill left "Not stated", or an air waybill whose flight notation is later
   than its issue, is dated by its issue date in the credit check and the presentation period.
6. Fix: read the on-board notation and the flight date; require "shipped" or "received" on a bill under a credit or a
   collection; ask the dispatch or pick-up date on AWB, CMR and FBL where it differs from issue.
7. Guarding test: credit check on a received bill with a later on-board date.
8. Waits on: nothing.

## DOC-006 Halal certificate dates are checked only on the agency desk

1. Party: supplier, importer, broker (not told), PAFN.
2. Where: `web/src/lib/sila/agency.ts:420-440` (`halal`, `halal-dates`, agency desk only); `engine.ts` has no HALAL
   date check for the file (`engine.ts:1805` covers the health certificate only).
3. Rule: PAFN Resolution 6/2023 Art. 54(5)-(6) (seizure where the halal slaughter certificate is dated after shipment, or
   production predates it), Arts. 23, 26. Grade: Text (`pafn-res-6-2023.json`).
4. Evidence: grep of `engine.ts` (HALAL only in `issuedOnce`); agency checks run only for an agency org
   (`agency-page.ts:43`, `desk-groups.ts:73`), and agencies don't act on any platform today.
5. Severity: Medium (a seizure ground the parties learn of at the border; principle 9).
6. Fix: run the halal date rule in the file's checks as the health certificate's is (`certificate-goods`).
7. Guarding test: a meat file with a halal certificate dated after the bill: the supplier's row back for correction.
8. Waits on: nothing.

## DOC-007 Health certificate: net weight asked where PAFN asks the total weight, and read from the first weight printed

1. Party: supplier, importer, PAFN.
2. Where: `doc-fields.ts:281` (`covers.netKg`); `engine.ts:1123`, `1844` (`certificate-cover` compares net);
   reader `server/src/reader/rules.ts` (certificate covers).
3. Rule: PAFN Resolution 6/2023 Art. 19 ("عدد العبوات والوزن الإجمالي ودفعات الإنتاج"; the container number "ان أمكن").
   Grade: Text.
4. Evidence: `synth.json`: a certificate printing "Gross weight 18,450 kg" before "Net weight 18,000 kg" is read as net
   18450 (confidence 0.85, marked for the sender). No row for the container number.
5. Severity: Low (the read is marked; the comparison basis differs from the text).
6. Fix: ask and read the weight the certificate states with its kind (gross or net), compare like with like; read the
   container number where printed.
7. Guarding test: `health-cover.test.ts` case with gross and net both printed.
8. Waits on: PAFN's practice on which weight it compares (research brief).

## DOC-008 Food packing list: per-container contents and package size are not carried

1. Party: supplier (food), PAFN.
2. Where: `server/src/reader/fields.ts:100` `LINE_FIELDS.packing`; `Line` has no container or package size.
3. Rule: PAFN Resolution 6/2023 Art. 18(6) (contents of each container where there is more than one), Art. 15 (حجم
   العبوات). Grade: Text.
4. Evidence: fields.json PL rows; matrix M7-G-06, 07.
5. Severity: Low.
6. Fix: a container column on packing list lines for food files of more than one container, and a package size.
7. Guarding test: a two-container food file whose packing list gives no container per line is flagged.
8. Waits on: nothing.

## DOC-009 MOH 340/2025: the invoice's local agent is not asked

1. Party: importer (local agent), MOH.
2. Where: `doc-fields.ts:149` (only `producerName`), `engine.ts:1891` (`invoice-maker`).
3. Rule: MOH Resolution 340/2025 Art. 3(1) ("بيانات الوكيل أو الموزع المحلي أو فرع الشركة المرخص"). Grade: Text.
4. Evidence: matrix M7-G-03.
5. Severity: Low.
6. Fix: an "agent or distributor named" row on medical invoices, in the `invoice-maker` check.
7. Guarding test: packs-17-19 #19 extended.
8. Waits on: nothing.

## DOC-010 A TIR carnet is treated as a road transport document

1. Party: forwarder, importer, the checks.
2. Where: `web/src/lib/sila/catalog.ts:629` (`road: ["CMR", "TIR"]`), so `doc-fields.ts` asks it consignee, plate,
   packages and weight, and `engine.ts:1566` takes it as the file's transport document when no CMR is on a land file;
   `catalog.ts:638` `CARRIAGE_TYPES` rightly excludes it.
3. Rule: TIR Convention 1975 (a customs transit document under guarantee, the haulier its holder). Grade: Practice.
4. Evidence: fields.json TIR rows (11, as CMR).
5. Severity: Low.
6. Fix: a customs group for TIR with its own fields (carnet number, holder, offices of departure and destination,
   seals); keep it out of `TRANSPORT`.
7. Guarding test: a land file with a TIR carnet and no CMR: `consignee` stays pending.
8. Waits on: nothing.

## DOC-011 Low-confidence reads after signing: no live path, and the demo's corrects a signed document unsigned

1. Party: sender.
2. Where: reviews are created only in `web/src/lib/sila/seed.ts:596`; `actions.ts:8177-8197` `resolveReview` applies a
   correction only to "country of origin", changes the document's lines with no new version or fingerprint, and is not
   in `SIGNED` (`actions.ts:8498`).
3. Rule: `research/21_AI_SCOPE.md` §1 ("after signing, it goes to the sender to confirm or correct"); principle 8; Law
   20/2014 (signed records). Grade: Practice (Sila's own scope document).
4. Evidence (probe F): a "total" review corrected to 999999 keeps the value on the review, the invoice unchanged; the
   seeded origin review is applied with version 1 and the same fingerprint.
5. Severity: Low (only seeded reviews reach it today).
6. Fix: either drop the post-signing review (the form's marks are the confirmation) and say so in research/21, or create
   reviews from the reading's marks on signing and make a correction a signed new version.
7. Guarding test: resolveReview on a non-origin field.
8. Waits on: owner (which of the two).

## DOC-012 Reader fields below four in five on the recorded measurements, and two sure-wrong reads

1. Party: senders (Autofill).
2. Where: `server/src/reader/rules.ts`.
3. Rule: `research/21_AI_SCOPE.md` §4 ("Sila measures every type ... and improves the reader where it falls short").
   Grade: Practice.
4. Evidence (`measure.json`, per type and field on `server/test/fixtures/ocr/measured.json.gz`, 81 documents, scans and
   photos): LC documents called 0 of 4 (all marked); HEALTH verification reference 4 of 8; INV Incoterm 22 of 34 (11
   marked); BL packages 15 of 22 (7 blank), gross weight 17 of 22; PROFORMA line descriptions 8 of 12. Sure-wrong: a
   certificate of origin's "806 lm" read as "806 Im" (0.95); an insurance certificate's "Voyage from: Ningbo, China to
   Shuwaikh, Kuwait" read whole as the place of loading at 0.95 (`synth.json`). No check trusts either unconfirmed (the
   declared check compares codes; insurance places are picked from the list).
5. Severity: Low.
6. Fix: the rules for those labels; split "from X to Y".
7. Guarding test: raise the floors in `reader-measured.test.ts` per field.
8. Waits on: nothing.

## DOC-013 Documents of the trade Sila has no type for

1. Party: importer, forwarder, banks.
2. Where: `types.ts:249`.
3. Rule: UCP 600 Art. 25 (courier receipt); URC 522 Art. 4 (collection instruction); practice (forwarder's certificate
   of receipt, shipping guarantee carried on a file). Grade: Practice.
4. Evidence: matrix M7-OI-20, 21, 38, 39.
5. Severity: Low (stage: MVP for the courier receipt and shipping guarantee, later for the rest).
6. Fix: types with their fields, or a decision to keep them under OTHER.
7. Guarding test: library completeness test listing them.
8. Waits on: owner (which are MVP).

## DOC-014 Seeded documents carry no number

1. Party: demo users, the films and manual runs (F2 method 7).
2. Where: `web/src/lib/sila/seed.ts` (SF-26-0398's invoice, packing list and air waybill have empty numbers).
3. Rule: `actions.ts` `no_number` (the live product takes no document without its number). Grade: Practice.
4. Evidence (probe A): approving SF-26-0398 is refused "incomplete: the declaration doesn't state the invoice number and
   the transport document's number".
5. Severity: Low.
6. Fix: give every seeded document its number.
7. Guarding test: a seed test that every seeded document has a number.
8. Waits on: nothing.

## DOC-015 No path for a switch or split bill

1. Party: forwarder, carrier, holder.
2. Where: no command (`actions.ts` has amendment, paper-switch and surrender, not a switch set or a split).
3. Rule: practice (switch bills at transshipment; split bills). Grade: Practice.
4. Evidence: matrix M7-C-21.
5. Severity: Low (stage later; M9 exception "a bill switched or split").
6. Fix: a switch that surrenders one set and records the new one against it, with originals.
7. Guarding test: with the path.
8. Waits on: owner (stage).

## DOC-016 House and charter-party bills are bills of title in the library, not on their forms

1. Party: forwarder, banks.
2. Where: `library.ts` (HBL, BIMCO handling "title"); `catalog.ts:698` `TITLE_BILLS` and `:704` `ORIGINALS_BILLS`
   exclude them, so their forms ask no "to order or straight" and no originals.
3. Rule: UCP 600 Arts. 20, 22; ISBP E, G. Grade: Practice.
4. Evidence: fields.json (HBL 15 rows, BIMCO 15, none `madeOut` or `originals`).
5. Severity: Low (the sea row uses BL with a charter-party date; HBL and BIMCO are rarely the file's bill).
6. Fix: include them in the title and originals lists, or relabel them "checked" in the library.
7. Guarding test: reader-fields.test.ts row for each title bill.
8. Waits on: nothing.
