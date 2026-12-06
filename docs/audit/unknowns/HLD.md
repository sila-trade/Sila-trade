# Unknowns HLD: where the rule and the law disagree, and what is still to verify

Agent HLD, 6 December 2026. Each item is for `OWNER-DECISIONS.md` (the owner's rule, "only a full prohibition blocks;
everything else flags and everyone concerned is told", against the law or an earlier decision) or `TO-VERIFY.md`. Rows
are in `docs/audit/matrices/M13-holds.csv`. Probe evidence is in the scratchpad's `audit/HLD/probe1.json`.

## For the owner

1. **U1 The delivery order before arrival is refused** (`procedure.ts:181-183`, `do_before_arrival`). The shipping
   agent can't send its delivery order before the arrival date. Law: Maritime Commercial Law Art. 185 and GCC Common
   Customs Law Art. 111 give the order's role, not its timing; no text found bars an agent issuing it early. Probe
   `kinds@0412:DO by agent`: `do_before_arrival:refusal no_transport_doc:refusal`. Options: keep as a refusal (a fact
   of practice), or a flag the agent goes past, recorded. Recommended: a flag; the agent's own call. Blocks nothing else.
2. **U2 Customs' release is recorded only once the goods have arrived** (`actions.ts:6599`, `not_arrived`; D302).
   Customs may release before arrival where it allows pre-clearance (Customs Instruction 24/2026 by land, held as OCR,
   M2-HU-LAND-02). D302 stands; to confirm it covers road files filed before the truck arrives. Recommended: by road,
   allow the record on the release day the importer gives.
3. **U3 One credit amendment at a time** (`actions.ts:1498-1502`, `amendment_open`). UCP 600 Art. 10 (cited) lets the
   beneficiary accept or reject each amendment; it does not bar the bank issuing a second while one waits. D438 settled
   the bank correcting its own pending amendment, not a new one. Options: keep; or take a second amendment, each
   answered on its own. Recommended: keep (Sila's screens answer one at a time), with the reason said as Sila's, not UCP's.
4. **U4 Documents at the bank hold the approval** (`procedure.ts:368-376`, `bank_documents`; and by road
   `ownedByBank`, `bank_release`). GCC Common Customs Law Art. 27(1) and 48 let customs take the declaration with the
   invoice to follow within 90 days, or other documents against a guarantee or undertaking; Sila turns this into a flag
   only where the importer recorded a bank's shipping guarantee (`originals_later`). Probe `kinds@SF-26-0415:approve`:
   `bank_documents:refusal`. Options: keep the hold; or a flag the licensed broker goes past, customs' to accept.
   Recommended: a flag naming Art. 27(1) and 48, told to the importer and its bank.
5. **U5 The approval waits on documents out for correction and on plain errors that are not bans**
   (`procedure.ts:285-316`: `correction_open`, `plain_error` for a sum, another consignee, a document used on another
   file, a code not in the tariff; `missing` and `not_released` for required documents). ADR 0018 lists all of these
   as flags (HLD-005). Customs refuses a declaration without the invoice and the documents its Director General
   requires (Art. 27(1), 48: Text), so `missing` for those agrees with the law; a document that is in but sent back, and
   an arithmetic or consignee error, are not prohibitions. Existing tests assert the holds
   (`correction-holds-approval.test.ts:36`). Options: keep all as holds; or holds for required documents not in and
   bans only, flags for the rest. Recommended: the second, with the broker's went-ahead recorded and the importer told.
6. **U6 `no_delivery_order`** (W1-009). Its law: Art. 111 makes the delivery order endorsed to the broker its
   authority to clear; research/24 §2 has the declaration filed after arrival by sea and air. Whether MicroClear takes a
   declaration before the order is keyed is the broker question W1 raised. If it does, the hold has no law (U5's rule).
7. **U7 A ban after the approval holds the filing and the release** (HLD-001; HRD-03, commit 226e0558). The owner's
   rule blocks a full prohibition; the filing and the release are customs' facts in MicroClear. Options: keep the
   refusals; or flags recorded and told to everyone on the file. Recommended: flags at filing and release, the approval's
   refusal kept.
8. **U8 The release waits on MicroClear's number, where D270 says nothing waits on it** (`policy.ts:304`
   `releaseDue` requires `declaration.state === "filed"`; commit 9e06bfee, Omar's audit PRC-01, 4 December). D270
   (owner, 6 November): "only the importer marks it, from the approval on; the customs system's number is optional on
   the broker's sheet and nothing waits on it". Probe `plain_error@recordRelease:control`: SF-26-0377, approved and
   arrived, refused `not_now` ("after its broker files the declaration in the customs system and records its number").
   The law agrees with the new rule (Art. 63: release after the procedures, so after filing), but it reverses an owner
   decision without one recorded. Options: confirm PRC-01 supersedes D270 on this point, or restore D270.
9. **U9 Asking documents before the credit, payment or proforma** (HLD-002). No law; recommended a flag.

## To verify

1. **`no_invoice`** (`actions.ts:385`): no opening probed (open account, advance, no commercial value) lacks its first
   invoice and packing list; read `catalog.ts` baseline rules to settle whether any file can, else the guard is dead.
2. **`client_names_supplier` and `importer_draws` in `correctDetails`** (`actions.ts:3324`, `3349`): reachable only on a
   file a broker opened under an active appointment (`policy.ts:582 amends`). The probe set `createdBy` to the broker on
   a new file and was still refused `not_importer` first; settle why (whether `s.broker` is set on a file opened with a
   broker named), and whether pre-O15 files on Test or Production still have a broker as `createdBy`.
3. **The 69 codes not provoked** (matrix, "not provoked"): most need a bank set, a collection past acceptance, an eBL in
   a bank's hands, KYB state, or a switched-off desk. The walks build these states; `walk-coverage.mjs` in CI's release
   run, extended to refusal codes, would settle which ever fire.
4. **`supplier_delivers`** (`actions.ts:5168`) lets the supplier arrange clearance under any D term. Incoterms 2020 B7
   puts import clearance on the buyer under DAP and DPU and on the seller only under DDP; the importer may still
   contract it out. Settle with INT (M5) whether the screens say who bears it under DAP and DPU.
5. **Entry-rule branches with no named test** (`entry-rules.ts:162, 172, 176, 181, 184, 191, 192, 193, 196-201`):
   provoke through `form-rule.test.ts` (it calls `entryProblem`) before calling them covered. The credit's insurance
   cover is capped at 200% (`:201`): UCP 600 Art. 28(f)(ii) sets a floor of 110%, no ceiling; the cap is Sila's.
