# Making Sila follow the real workflow: the fix list

Written 13 October 2026, from `TRADE-FLOWS.md` (the real practice), two audits of Sila against it (money and title; goods and government, each proved by running Sila's core) and a critical review. Each item is one change, in the order it is made. Status is kept in this file.

**Status, 13 October 2026: all 38 items are implemented.** Where the build went past the item: the credit's other checks keep it from the broker and the government too (the credit is among the check's documents); a party's history leaves out the steps it doesn't see, and the next step it sees carries the hidden step's fingerprint so the history still checks; a file opened before the proforma came first, whose supplier was already asked for everything, isn't asked again. Files opened under the old order (SF-26-01029 among them) keep the requests they already have.

**Second review, 13 October 2026.** A second critical review of the finished build found 21 more defects (1 blocker, 14 major, 6 minor); all are fixed:
1. A credit check that failed went into the broker's declaration flags and on into customs' history. Credit checks are now never declaration flags, and the broker is flagged only on documents it sees.
2. A credit sent to the broker before still showed. The banks' papers (credit, draft, payment records) are now seen only by the parties to the sale and the banks, whatever was sent before.
3. The importer's bank, the seller's bank, the collection terms and the bank's link were in the broker's, customs' and the agencies' state. They are now stripped. The carrier's side keeps the importer's bank, since the transport document may be made out to it.
4. Before the credit counted, reminders asked the supplier for documents it couldn't yet owe, and the "credit is in" request then never went out. Reminders and the importer's requests now skip what waits for the credit, and only files from before the proforma came first count as already asked.
5. A bank that declined stayed the file's bank. Its space now closes and the importer names the next one.
6. An amendment request turned the issued credit into a "correction". It is now a flag on the credit, which stands as issued, and an issued credit can't be declined.
7. Amendments could stack. Now one waits for the beneficiary's answer before the next, and each starts from the credit in force.
8. The issuing bank's link closed after a month. It now runs while the credit does.
9. The bank's decline was unsigned. It is now signed like its other acts.
10. Sea waybills, air waybills and road notes were treated as order bills. Only a bill of lading to order passes by endorsement. Goods consigned to a bank on a waybill wait for the bank's release.
11. A plain "to order" bill was sent back. The form and the reader now take "to order" as the shipper's order.
12. The supplier read the importer's exchanges with its bank: the application, a decline, an amendment request and the waiver answer. These are now the applicant's and its bank's alone.
13. The proforma never closed. Once the credit counts it is no longer asked for, and the supplier's step waits for a credit Sila has confirmed.
14. The delivery-order wording said "endorsed original" for air, telex and waybill files. Each now says what the carrier delivers against.
15. The importer was asked to name its bank before the proforma came (fixed in the working tree, now shipped).
16. Collections against acceptance were worded as payment.
17. The "Filed in MicroClear" card told every party the duty request comes to them. It now tells only the importer, and PAI's line names the application on its portal.
18. Banks "released the goods". A bank endorses the bill or gives its release; the carrier delivers and customs releases.
19. The forwarder's first request asked for the freight invoice. It is now asked after loading.
20. The supplier's documents were refused until the credit counted. Sending them is the seller's call: it gets a flag, kept with the banks' steps.
21. The bill of lading note named the licence holder as consignee on bank-paid files. It now follows the credit or the collection.

## Corrections to the practice page

- P4.4 and the §7 LC row say the credit never goes to the beneficiary direct. That is overstated. UCP 600 Art. 9(a) says a credit 'may be advised' through an advising bank, so an issuing bank may send it direct (rare), and applicants often send the beneficiary a copy for information. The correct rule is that the operative credit reaches the beneficiary from the issuing bank, normally advised through the advising bank, and an applicant's or Sila's copy is information only. What must never happen is the applicant passing the credit to the seller's bank, or Sila presenting itself as advising it.
- S6, S11 and §8 say customs and the agencies get documents only after arrival. Sila sends them before arrival, with the importer's consent, from the supplier's invoice (FIXES #4, owner-approved). That is a product feature of the north-star data stage, not practice. The spec should say so explicitly, so the build neither strips it as a violation nor cites it as practice.
- S12 (arrival notice) is real practice, but ADR 0024 dropped it from Sila. The delivery-order step covers it. The spec should mark S12 as outside Sila's file so nobody re-adds an arrival-notice item.
- S13 says the importer endorses the delivery order to its broker. In practice the broker usually collects the DO itself from the agent, against the endorsed B/L and the importer's authorisation (CCL Art. 111). Sila giving the appointed broker the DO as issued matches practice. The importer's endorsement is one path, not a step to add.
- P4.2 (LC application): the application is made on the bank's own form or portal and signed there. Sila carries the request and the proforma. It does not carry or replace the bank's form. The spec should say this so the build does not invent an 'LC application' document.
- P4.10 to P4.11: unless the credit is subject to eUCP, the presentation is paper originals that travel from the nominated bank to the issuing bank outside Sila. Sila's 'set' is the copies, and its presentation date is the beneficiary's own record of presenting. The spec should state this mapping so no screen says the supplier presents 'here'.
- P4.2 lists the presentation period, but Sila's credit form has no such field and presentBy assumes 21 days. The spec should say 21 days applies only where the credit sets no other period (Art. 14(c)).
- §6, last paragraph ('other agencies decide on the declaration'): this is only half the picture. Sila's own corpus (requirements.ts paaf-plant and paaf-animal, citing the GCC quarantine laws) requires PAAF's import permit before the consignment enters, and PAAF's release follows on the declaration. CITRA's type approval is a model-level certificate obtained before import (CITRA's page; TÜV SÜD gives a 3-year validity). Which other agencies' approvals are per-shipment releases and which are pre-import permits is unconfirmed (MOH, EPA).
- §7 says the insurance certificate does not go to KGAC by default, but Sila sends the importer's certificate under E and F terms for the CIF value, the same way as the freight invoice (task #170). The two contradict each other. Leave it as unconfirmed (§10 item 2) and record the contradiction instead of silently changing one side.
- P3.3 cites URC 522 Art. 7(b): 'no D/P or D/A statement means D/P'. That article governs collections with a usance bill. At sight, release is against payment anyway. Correct the citation's context.
- P3.3: the collection instruction travels between the banks with the original documents, outside Sila. Sila does not need to capture it.
- §10's conflict note is confirmed in code: policy.ts canMakeBankSet lets the broker (and the importer) make a bank set, and actions.ts:2772 says so in its refusal text.

## Fix list

1. **The importer never sends the letter of credit on. In usersOf, return no users for type LC, and skip type LC in toRelease, which also covers files that already have LC releases. In releaseTargets, drop s.sellerBank. In askUnderCredit, drop the release record from the issuing bank to the exporter (lines 102-104) and reword the event to 'Letter of credit <ref> in: <supplier> asked for N documents under it'. Keep the beneficiary's read-only seesDoc rule (view.ts:61-62).**
   - Why: This is the owner's symptom: 'Send the letter of credit on: X uses it'. The issuing bank sends the credit to the advising bank, never the applicant (P4.4). Pressing Send also opened an empty supplier request, which lifted the credit gate. The beneficiary keeps its reference copy, which its set-making needs (new:R5).
   - Where: web/src/lib/sila/view.ts usersOf (line ~123) and toRelease; web/src/lib/sila/policy.ts releaseTargets (~line 123); web/src/lib/sila/actions.ts askUnderCredit (97-107)
2. **Key everything that waits for the credit on the credit counting, not on a supplier request existing. The submitDocument gate (actions.ts:561) becomes creditConfirmed(st, s), with PROFORMA exempt. applyCredit (actions.ts:86) calls askUnderCredit the first time the credit counts, marked on the file (for example s.creditAskedAt). The importer's and broker's wait card (next-step.tsx ~486) uses the same test.**
   - Why: Today any request lifts the gate, including the empty one a Send creates. Opening the proforma request (order 4) would also stop askUnderCredit from ever firing.
   - Where: web/src/lib/sila/actions.ts submitDocument gate and applyCredit; web/src/components/sila/next-step.tsx LC wait card
3. **Before the credit counts, the supplier waits. In planFor, an exporter on an LC file with no confirmed credit gets a wait plan, 'Waiting for the letter of credit', unless the proforma is its open item. In stepsOf, the supplier's step stays 'upcoming' until creditConfirmed.**
   - Why: The supplier is shown 'Your turn: submit the commercial invoice', and then the same Submit is refused. It ships only under a credit it holds (P4.9).
   - Where: web/src/components/sila/next-step.tsx planFor (before the mineNow branch, ~393); web/src/lib/sila/process.ts stepsOf
4. **The proforma comes first under a letter of credit. Add rule P-PROFORMA { type PROFORMA, owner exporter, due before_shipping, when payments ['lc'] }. Under an LC, createShipment asks the supplier for the proforma only, and the importer may add it 'received outside Sila' as it can today. Add LC: 'PROFORMA' to MADE_FROM, so the credit item is flagged until the proforma is in. NameBank sends the proforma (and a contract if one is on file) with the ask by default. shareWithBank flags, but does not refuse, an LC ask without a proforma. The bank's e-mail body names the proforma's number.**
   - Why: The bank is asked for a credit with nothing to issue it on (P4.1 to P4.2). A supplier on an LC file has no way to send the proforma.
   - Where: web/src/lib/sila/catalog.ts RULES; web/src/lib/sila/actions.ts createShipment (~445-447) and shareWithBank; web/src/lib/sila/engine.ts MADE_FROM (line 252); web/src/components/sila/bank-space.tsx NameBank
5. **Documents that only the credit calls for stay between the sale's parties. In usersOf, the gov list excludes a type whose checklist item has addedBy 'credit'. In releasedTo, government viewers (and the broker, see order 7) do not see items with addedBy 'credit'.**
   - Why: This is the direct cause of 'agencies get the letter of credit': PAI was sent, e-mailed and listed the inspection certificate the credit called for (new:R1). The credit's documents are a bank matter, never an agency's (§8).
   - Where: web/src/lib/sila/view.ts usersOf (gov line) and releasedTo (checklist filter)
6. **Agencies get no transport documents. AGENCY_BASE becomes ['INV', 'PL']. PAFN adds DO to its own list. PAI's list is AGENCY_BASE plus its own (no DO). CARRIAGE comes off every agency.**
   - Why: PAFN and PAI never get the B/L, waybill, eBL, AWB or CMR (§7). PAI has no use for the DO. PAI keeps the invoice and packing list for KUCAS §4 and for its heads-up.
   - Where: web/src/lib/sila/gov.ts AGENCY_BASE and AGENCY_USES
7. **Take the broker out of the banking. In banking(), drop s.broker. In releasedTo, the broker's checklist drops items it neither owns nor uses (the same test prepareBlockers uses), which removes LC, BOE and the credit-only rows. In creditCheck, add the LC id to the check's docs. bankReleased notifies only the importer and the agent. canMakeBankSet becomes exporter only, and its refusal text changes to match. The 'Waiting on <bank> for the letter of credit' card is for the importer only.**
   - Why: The broker never receives the credit, refusals or the bank's release, and never makes a set for a bank (§7, §8, §10 conflict note).
   - Where: web/src/lib/sila/view.ts banking() (~245) and releasedTo; web/src/lib/sila/engine.ts creditCheck (~620); web/src/lib/sila/actions.ts bankReleased (131-133) and makeBankSet refusal (2772); web/src/lib/sila/policy.ts canMakeBankSet (141-142); web/src/components/sila/next-step.tsx (~486-492)
8. **Anyone outside banking() sees no bank steps at all: releasedTo filters them out instead of masking them as 'Recorded between the parties to the sale and their banks'. Government viewers also lose 'submitted' events for document types they don't see.**
   - Why: PAFN's and customs' history showed fourteen masked bank lines and 'Bill of exchange submitted and signed', which tells them the deal runs through banks and a draft.
   - Where: web/src/lib/sila/view.ts releasedTo (events mapping, WITHHELD)
9. **The transport document reaches its shipper as issued. In seesDoc, the exporter sees a CARRIAGE document on its file without a release. Drop the 'presents' clause from usersOf.**
   - Why: The carrier issues the bill to the shipper (S9). Under E or F terms the beneficiary otherwise cannot present until the importer presses Send.
   - Where: web/src/lib/sila/view.ts seesDoc and usersOf
10. **A paper bill to the shipper's order (or plain 'to order') passes the consignee check under every payment term, with the detail 'endorsed to <importer>, original by courier'. It is no longer failed and sent back to the supplier.**
   - Why: Under advance payment and open account an order bill endorsed to the buyer is a valid bill of title (Maritime Law Art. 178). Today it is returned 'for correction'.
   - Where: web/src/lib/sila/engine.ts consignee check (432-435)
11. **A bank refusal stays with the sale. recordBankAct still marks the refused documents for the supplier's correction, but releasedTo shows them as checked, with no reason, to anyone outside banking(). prepareBlockers and stage() skip bank returns. When the bank records 'released', any bank-returned item without a new version goes back to checked.**
   - Why: A refusal held the broker's declaration, turned the file into 'Problems to fix' for customs, and stayed after the bank released the documents.
   - Where: web/src/lib/sila/actions.ts recordBankAct (1907-1911); web/src/lib/sila/view.ts releasedTo; web/src/lib/sila/procedure.ts prepareBlockers (~89); web/src/lib/sila/engine.ts stage (~285)
12. **Add set.via (the seller's bank, when it is on Sila) to recordBankAct's notices.**
   - Why: The issuing bank's refusal notice goes to the presenter (P4.13b). Today the bank the documents went through hears nothing.
   - Where: web/src/lib/sila/actions.ts recordBankAct (notify loop)
13. **On lc or cad files, submitDocument adds a goneAhead flag when originals.how is 'telex': 'The bank holds no title once the originals are surrendered at origin.' The importer and the bank see it.**
   - Why: A telex release cannot be used while a bank needs the originals (§5).
   - Where: web/src/lib/sila/actions.ts submitDocument (~643)
14. **On land files, prepareBlockers adds bankHolds(st, s). Which release form a Kuwaiti bank uses is unconfirmed (§10 item 11).**
   - Why: A CMR consigned to the issuing bank is declared today with no flag.
   - Where: web/src/lib/sila/procedure.ts prepareBlockers
15. **Agency approvals in their real order. G-PAAF becomes 'PAAF import permit', owned by the importer, due before_shipping, for agencies 24 and 26 (agency 1 unconfirmed). G-MOH and G-AGENCY go inactive, as FOOD and COC did under ADR 0024, because they are released on the declaration in the agencies' own systems. G-TYPE and G-CHEM stay as they are until confirmed. Reword the process.ts 'approvals' step to match.**
   - Why: The broker was told to obtain a release before the declaration that can only follow it. The real pre-import item is PAAF's permit (GCC quarantine laws in requirements.ts).
   - Where: web/src/lib/sila/catalog.ts RULES (G-PAAF, G-MOH, G-AGENCY); web/src/lib/sila/process.ts (139-142)
16. **The shipping agent is told of its request when it is created. setAgent and askAgent send one 'documents_asked' e-mail: 'Issue the delivery order into this file when the goods arrive'. remindDue skips DO items until kwDay(now) >= kwDay(eta). No arrival-notice item is added.**
   - Why: Today the agent's first e-mail is a 'reminder' sent the day before Sila would accept its DO.
   - Where: web/src/lib/sila/actions.ts askAgent and setAgent (527-547) and remindDue (2873)
17. **The freight invoice waits for the transport document: isActionable returns false for FREIGHT while a transport-document item is open, as it already does for DO.**
   - Why: The forwarder was asked for the freight invoice on the day the file opened, before booking.
   - Where: web/src/lib/sila/engine.ts isActionable (~261)
18. **Credit amendments. A bank re-upload of the LC states either 'amendment <no.>' or 'correction of the upload'. An amendment stays pending until the supplier accepts or rejects it on its link (one act). creditOf, applyCredit and creditCheck read the last version the supplier accepted. For an LC from a bank, the importer's returnItem is worded 'Ask for an amendment' and never 'correction'.**
   - Why: An amendment binds the beneficiary only once it accepts (UCP 600 Art. 10(c)). Today it rewrites the supplier's list at once and the supplier is never told.
   - Where: web/src/lib/sila/actions.ts submitDocument (LC versions) and returnItem; web/src/lib/sila/bank.ts creditOf; web/src/app/request/page.tsx
19. **Waiver. After a discrepant act, the importer records a signed answer on the set, 'waive' or 'do not waive'. The bank sees it on its set. nextActs is not gated on it. This replaces the 'Message <bank>' primary in bankPlan.**
   - Why: The applicant's waiver is a binding instruction (Art. 16(b)), not a chat message. Whether to accept it remains the bank's decision.
   - Where: web/src/lib/sila/actions.ts (new answerWaiver) with its rule in policy.ts; web/src/components/sila/next-step.tsx bankPlan (236-237); web/src/components/sila/bank-acts.tsx
20. **Bank decline. On its link, the bank may decline the request for the credit, with its reference and a reason. The LC item goes back to the importer as open, the same way closeBankSpace returns owed items, and the importer is told.**
   - Why: The bank decides whether to issue (P4.3). Today a declined application leaves the file waiting forever.
   - Where: web/src/lib/sila/actions.ts (new bank act next to closeBankSpace) with its rule in policy.ts; web/src/app/request/page.tsx
21. **D/A collections. A cad file carries collection: 'dp' | 'da', chosen at opening. Add bank act 'accepted' for D/A: documents released on acceptance, with the maturity date. The importer's plan under D/A says 'Accept the draft' instead of 'Pay'.**
   - Why: URC 522 collections are D/P or D/A. Today a D/A importer is told to pay against the documents.
   - Where: web/src/lib/sila/types.ts (Payment, BankActKind); web/src/lib/sila/bank.ts nextActs and BANK_ACT; web/src/components/sila/new-shipment.tsx; web/src/components/sila/next-step.tsx (~243)
22. **remindedToday counts only r.reminded, not r.at.**
   - Why: A request made after opening read as 'Reminded today', which also hid the Remind button.
   - Where: web/src/lib/sila/engine.ts remindedToday (962-967)
23. **nameBank sends no notify to a link bank (byLink). Correct the FIXES.md #5 'Done' note.**
   - Why: Naming the bank and asking it for the credit sends two e-mails for one act.
   - Where: web/src/lib/sila/actions.ts nameBank (~1838)
24. **Add LOI, INTENT, CHARTER and BANKREF to BROKER_SKIPS. usersOf gives LOI to s.agent.**
   - Why: Indemnities go to the carrier's agent, and deal papers are not the broker's (§7, P4.x).
   - Where: web/src/lib/sila/view.ts BROKER_SKIPS and usersOf
25. **outcomeBlockers adds flag('not_declared') while !isDeclared(s).**
   - Why: An agency decides on a filed declaration (S15).
   - Where: web/src/lib/sila/procedure.ts outcomeBlockers (154-161)
26. **AutoSend: drop auto:true from the Send card (next-step.tsx:274). Append 'Customs and the agencies…' only when autoRoute, computed as if the file were shared, sends some type to CUSTOMS or an agency.**
   - Why: Under 'Send the letter of credit on', the line 'To <broker>, <supplier>. Customs and the agencies from the supplier's invoice' read as if they get the credit.
   - Where: web/src/components/sila/next-step.tsx (274, 576-602)
27. **The importer's notice when a bank issues the credit uses its own mail kind: 'Letter of credit <no.> issued by <bank>. Check it against your application and tell <bank> of any difference.' The 'Review and send' text is no longer used for it.**
   - Why: The applicant checks its copy (P4.5). It never passes the credit on.
   - Where: web/src/lib/sila/actions.ts submitDocument (tellImporterOf for LC); web/src/lib/sila/mail.ts
28. **Bank-issued documents get no 'Checked' badge. ItemBadge shows 'In <date> · <number>' for BANK_DOCS. STEP.credit.detail becomes: 'The credit your bank issued, with its number. The supplier ships and presents under it.'**
   - Why: Nobody checks a bank's credit for it, and Sila does not examine one.
   - Where: web/src/components/sila/bits.tsx ItemBadge (~178); web/src/lib/sila/process.ts (131-133)
29. **Reword the three 'counts' lines: 'Sila is confirming this upload comes from <bank>; the supplier is asked once it has.'**
   - Why: A credit binds its issuer from issue (Art. 7(b)). Sila confirms who uploaded it, not whether the credit counts.
   - Where: web/src/app/trade/page.tsx (~101); web/src/lib/sila/engine.ts (~585); web/src/components/sila/next-step.tsx (490-491)
30. **The supplier's next step reads 'present by <presentBy> (21 days after shipment unless the credit sets another period, and within its expiry)'.**
   - Why: It gave the credit's expiry, 11 days later than the rule (Art. 14(c), 6(d)).
   - Where: web/src/components/sila/next-step.tsx (~456)
31. **Sila's terms table is shown only to the set's maker and is left off the PDF and the bank's view. The bank home todo says 'Present the documents to <importer>' under a collection.**
   - Why: The bank examines (Art. 14), and a collecting bank does not examine at all (URC Art. 12). Sila's 'Agrees' or 'Differs' must not reach the decider.
   - Where: web/src/components/sila/bank-set.tsx (248-258); web/src/components/sila/titles.tsx (64)
32. **After a complying presentation: 'Pay <bank> (or, under a usance credit, sign its terms for the documents); the bank then releases them…'**
   - Why: The applicant never accepts a draft under a credit (Art. 6(c)).
   - Where: web/src/components/sila/next-step.tsx (~239)
33. **Word the bank's release by bill form: 'endorsed the bill of lading to <importer> (<ref>)' by sea, 'gave its release to <agent> (<ref>)' by air and road.**
   - Why: A bank does not release goods. The carrier delivers them and customs releases them.
   - Where: web/src/lib/sila/actions.ts bankReleased (131-133)
34. **Reuse the paper-bill test from next-step.tsx:327 in the 'Next: the delivery order' text and on the agent's link page. Otherwise say 'to the consignee the waybill names' or 'on the origin office's surrender'.**
   - Why: Sea waybill, telex release and air files were told an original bill of lading is handed in.
   - Where: web/src/components/sila/next-step.tsx (~552); web/src/app/request/page.tsx (175)
35. **On the declaration sheet, the 'Terms of payment' row shows the term's name only, without the credit number or the bank. Insurance and freight papers come out of 'Certificates and permits'.**
   - Why: The credit never reaches the broker, and whether MicroClear has a payment-terms field is unconfirmed (§10 item 14). Insurance is not a certificate of the goods.
   - Where: web/src/lib/sila/filing.ts (63-66, 110-112)
36. **The 'declared' and 'filed' texts add one line per agency the tariff names, for example: 'PAFN decides on the declaration in its own system; its Imported Food Department takes the original health and halal certificates.' Who opens the PAFN transaction stays unconfirmed, so the wording stays neutral.**
   - Why: The importer is told 'Nothing more is needed from you' while it still has agency steps (F1, I3).
   - Where: web/src/components/sila/next-step.tsx (292, 297); web/src/lib/sila/actions.ts (2683, 2709)
37. **The customs switch reads: 'Off: customs sees the goods from the carrier's manifest and your broker's declaration in MicroClear, not from this file.'**
   - Why: Customs sees every consignment from the manifest (S12).
   - Where: web/src/components/sila/file-view.tsx (176)
38. **Make the supplier's credit row and the bank dialogs honest. The supplier's credit row reads 'Copy from <issuer> for reference; the credit your bank advised is the operative one.' NameBank and nameBankPlan read: 'The supplier presents the documents through its bank; your bank records its decision here with its reference.'**
   - Why: The operative credit comes through the advising bank (Art. 9). Original documents are presented through the banks outside Sila unless the credit is under eUCP.
   - Where: web/src/app/request/page.tsx (credit row); web/src/components/sila/bank-space.tsx NameBank; web/src/components/sila/next-step.tsx nameBankPlan

## Proposed and rejected by the review

- money:G1 is changed. The proforma rule applies only under a letter of credit, not advance payment. Under advance payment nothing in Sila uses it (the transfer is outside Sila), and §10 item 13 is unconfirmed. The LC item waits for the proforma as a flag through MADE_FROM. It is not a new gate.
- money:G2 is changed. No 'LC application' document is signed in Sila, because the bank's own form or portal is the application, and duplicating it is a screen that practice doesn't have. Asking for the credit without a proforma is flagged, not refused (task #108, flag don't force). The proforma goes with the ask by default.
- money:G4 is rejected in its main part. An 'advised' act by the advising bank, gating the supplier's request, is an extra step that needs a foreign bank on Sila, which contradicts 'registration forced only for eBL parties'. The other part is also rejected: counting only a bank's upload in creditConfirmed would leave every file whose bank is not on Sila stuck. The importer's signed copy is the record then. What changes instead: the supplier's copy is labelled information only.
- goods:G1 is changed. Keep the beneficiary's read-only view (view.ts:61-62, see new:R5). Remove only the importer's sending of the credit, the seller's bank as a release target, and the release record in askUnderCredit.
- money:G6 is changed. No new 'Check the credit' next step. The importer's notice text says to check the credit against its application and tell its bank of any difference. That is a copy change only.
- money:G7 is changed. No 'Decide on <importer>'s application' todo. The bank gets one act, decline with its reference, which returns the credit item to the importer.
- money:G8 is reduced. No separate supplier-asks-importer command (messages already carry that). Only three things change: a bank re-upload marked as an amendment stays pending, the supplier accepts or rejects it in one act, and the credit-driven effects read the last accepted version.
- money:G11 is rejected in part. Gating the issuing bank's presentation on a 'forwarded' act by the nominated bank is an extra step that needs a foreign bank on Sila. The presentation date is the beneficiary's record, which is what matters for Art. 6(d) and 14(c). Kept: set.via hears the issuing bank's acts, because the refusal notice goes to the presenter.
- money:G12 is changed. The waiver is recorded as the importer's signed answer, but nextActs is not gated on it. The bank decides and may receive the waiver outside Sila.
- money:G13 is changed. The checklist route stays, since the supplier needs it to send a corrected version (otherwise submitBlockers gives 'already_in'). Its effects are scoped to the sale's parties and cleared on 'released'.
- money:G14 is changed. The agent is notified on a bank release whenever bankHold is set, because bankReleased only runs when the goods are consigned to the bank. Narrowing it by document form is unnecessary.
- money:G15 and goods:G4 agree, but the importer also comes off canMakeBankSet. Neither the applicant nor the drawee makes the seller's presentation.
- money:G18 is reduced. The D/P or D/A choice and an 'accepted' act are kept. Capturing the collection instruction is rejected: it travels between the banks outside Sila.
- goods:G2 is reduced. The per-party list stays collapsed under 'What each gets', as CLAUDE.md says detail opens on demand. The fixes are to drop the toggle from the single-document Send card and to add the customs and agencies suffix only when they really get something.
- goods:G3 is changed. PAI keeps INV and PL (KUCAS §4, and its heads-up, see new:R6). The transport documents come off every agency's list, and the DO comes off PAI's.
- goods:G5 is changed. TYPE and CHEM stay before the declaration until confirmed, since CITRA type approval is a model certificate obtained before import. G-PAAF becomes PAAF's import permit, owned by the importer, due before shipping. G-MOH and G-AGENCY go inactive, as FOOD and COC did under ADR 0024. Unconfirmed: whether MOH and the agency-99 list have pre-import permits.
- goods:G6 is changed. A paper bill to the shipper's order (or plain 'to order') passes with a detail line ('endorsed to <importer>, original by courier'). It does not warn, because a warn flag on every advance-payment file would be noise for customs.
- goods:G7 is rejected in part. Adding an ARRIVAL checklist item contradicts ADR 0024, which dropped the arrival notice. Kept: the agent is e-mailed its request when it is named, and no DO reminder goes out before arrival.
- goods:G10 is rejected in part. INSCERT and INSPOL stay in CUSTOMS_USES under E and F terms, consistent with the freight invoice (task #170) and §10 item 2 (unconfirmed). Only the sheet's grouping changes: insurance is not a 'certificate or permit'.
- goods:G13 is rejected. 'From the supplier's invoice' is the owner-approved rule in FIXES #4. Its main argument, a bank refusal returning the invoice, goes away with money:G13's fix.
- goods:G16 is rejected. The export declaration goes to customs only when someone adds one, and it feeds the consented screening comparison (task #56). It is not part of the declaration.
- goods:G17 is rejected. Making the DO wait for the importer's Send adds a click that practice doesn't have, because the broker collects the DO from the agent under its appointment (CCL Art. 111).
- money:G21: FIXES.md #5 is marked Done, but nameBank still calls notify(), which e-mails every link party regardless of the mail kind. The fix stands, and the FIXES entry is wrong.
