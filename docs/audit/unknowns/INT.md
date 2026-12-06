# Unknowns INT: owner decisions, questions for brokers and banks, to verify, wave-3 runs

Agent INT, completion audit, 6 December 2026. Findings in `findings/INT.md`; rows in `matrices/M1-international.csv`,
`M5-incoterms.csv`, `M6-payment.csv`.

## 1. Owner decisions: where a rulebook and a decision disagree

The decisions stand. Each goes to `OWNER-DECISIONS.md` with its evidence; nothing here is to be fixed without the
owner's word.

1. **O-INT-1 · Sea rules at opening.** `RUN-PACKS-2026-10-30.md` #6 keeps FAS, FOB, CFR and CIF on the wizard by air
   and road, each saying it is a sea rule. FINDINGS #88 and F22 made Sila refuse them off the sea, F22 stating the
   opening already did. Incoterms 2020 keeps the four for sea and inland waterway. On `release0` the opening takes them
   and the correction refuses them (INT-001, probe P1). Choose one: refuse at opening, or let the correction take them.
2. **O-INT-2 · Public holidays (D307).** UCP 600 Art. 29(a) extends an expiry or last day for presentation falling on
   any day the bank is closed, a public holiday included; Sila moves only the Friday and Saturday weekend ("at worst a
   day early around a holiday", D307). Evidence: National Day 25 February 2027 and the Eid holidays. The decision
   stands; noted against Art. 29(a). INT-002 is apart from it (the weekend, inside D307).
3. **O-INT-3 · Usance credits.** UCP 600 Art. 2, 6(b), 7, 12(b) and MT700 41a, 42C, 42P provide credits by deferred
   payment, acceptance and negotiation; Sila holds a sight credit only, while TRADE-COVERAGE §4 records them as Guided
   (INT-003). Are usance credits in the first product?
4. **O-INT-4 · EXW with payment through the banks.** Incoterms 2020's EXW guidance points to FCA where the seller must
   present a transport document; Sila opens EXW with a credit or a collection silently and its credit summary asks the
   seller to present the buyer's transport document (INT-004). Warn, steer to FCA, or change what the credit calls for?
5. **O-INT-5 · The insurance's clauses.** BANKS-AUDIT keeps the risks covered as the bank examiner's reading (UCP 600
   Art. 28(g)–(i)). Incoterms 2020 CIF A5 and CIP A5 set Institute Cargo Clauses (C) and (A) as the minimum: a letter
   on the certificate, which a fixed rule could compare. Keep it the examiner's (and the buyer's) reading, or add the
   field (INT-005)?
6. **O-INT-6 · Interest and case-of-need as free text (owner, 5 November).** URC 522 Art. 20(c): interest stated as not
   to be waived makes the presenting bank hold the documents until it is paid; Art. 21(b) the same for charges. Sila's
   charges follow the rule (a choice in the instruction); interest written in "other" is never read, so Sila lets the
   bank release on payment of the principal alone. Art. 25: a case-of-need's powers must be stated, and the bank acts
   on them. The decision stands; the gap is recorded (M6-CAD-20, M6-CAD-25).
7. **O-INT-7 · The bank's five banking days (D307).** UCP 600 Art. 14(b) and 16(d) bind the bank; Sila shows no day to
   examine by and no late mark. The decision stands and keeps principle 7 (the bank answers for its own time).
8. **O-INT-8 · The seller's bank as text (16 October).** URC 522 Arts. 3 and 4: the remitting bank sends the collection
   instruction to the collecting bank; UCP 600 Art. 12: a nominated bank examines and may honour or negotiate. In Sila
   the seller instructs the collecting bank directly and a nominated bank never acts. The decision stands; INT-008 is
   one consequence (no remitting bank's schedule stating URC 522).
9. **O-INT-9 · A straight eBL under Kuwaiti law.** EBL-AUDIT §4.7 (agreed 18 October): a straight eBL passes to its
   consignee "transferred", not endorsed, and passes no further. Kuwait's Maritime Commercial Law Art. 178(2):
   «ويتداول سند الشحن بالتظهير اذا كان اسميا او للأمر، وبالتسليم اذا كان للحامل», a named bill negotiates by
   endorsement unless it says, prominently, that it may not be (Art. 178(4)); Art. 178(1) also allows a bill to
   bearer, which Sila doesn't offer (EBL-AUDIT §4.4, later). Sila's Rulebook puts the eBL under English law, where a
   straight bill isn't negotiable. For counsel and the owner: which law's notion of a named bill governs a Kuwaiti
   consignee's straight eBL, and whether the form needs "non-negotiable" stated per Art. 178(4).
10. **O-INT-10 · The Rulebook's governing law.** English law and the Electronic Trade Documents Act 2023 (Rulebook,
    "Governing law and jurisdiction"; research/13 §3). Decree-Law 148/2025 may have lifted Law 20/2014's exclusion of
    documents of title (research/16 §4, "to confirm with Kuwaiti counsel"); the corpus doesn't hold it (`law.ts`: "not
    yet in the corpus"). Stands until counsel answers.

## 2. Questions for brokers

1. **B-INT-1 · DDP into Kuwait.** Under DDP the seller clears for import (A7) and bears the duty. Customs takes a
   declaration only from the holder of the import licence named as consignee. Who is the importer of record on a DDP
   file in practice: the buyer's licence, used for the seller, with the duty recharged; or a Kuwaiti entity of the
   seller's? Does it change the declaration's value (the duty in the price)? (M5 DDP rows; `run-fixes.test.ts:767`.)
2. **B-INT-2 · DPU.** Is the seller's unloading at the named place in Kuwait part of the customs value, or taken off
   like the after-import delivery (run 21's open question, M5 DPU A9)?
3. **B-INT-3 · Sea rules by air.** How often do Kuwaiti importers' invoices say FOB or CIF on air shipments, and does
   customs or the broker treat such an invoice any differently (sizing INT-001)?

## 3. Questions for banks

1. **K-INT-1 · Usance credits** (INT-003): the share of import credits by acceptance or deferred payment; how the
   issuing bank tells the applicant the maturity; whether the applicant settles at maturity or on receipt under a
   trust receipt.
2. **K-INT-2 · Holidays** (O-INT-2): the published calendar Kuwaiti banks close on, so a deployment could load it.
3. **K-INT-3 · Collections** (INT-008, O-INT-8): whether a Kuwaiti collecting bank takes a collection whose instruction
   reaches it through Sila from the seller, with no remitting bank's schedule; what its acknowledgment states.
4. **K-INT-4 · Tolerance** (INT-010): whether 39A is read plus and minus apart, as the field gives it.
5. **K-INT-5 · Insurance under a credit** (INT-005): which clauses Kuwaiti banks call for under CIF and CIP credits
   (field 46A), and the cover percentage most used.
6. **K-INT-6 · EXW and collections** (INT-004): whether Kuwaiti banks take a collection or a credit on EXW terms, and
   what transport document they call for.

## 4. To verify (suspicions not proved, and texts not held)

1. **V-INT-1 · Maritime Law Art. 176(2).** «ويكتب سند الشحن باللغة العربية بصورة واضحة، ويجوز ان تضاف اليها احدى
   اللغات الدولية»: whether the bill drafted and issued in Sila carries Arabic, and whether Art. 176(2) reaches a bill
   issued abroad for goods bound to Kuwait (Art. 175 and the conflict rules). Read the bill's PDF in both languages.
2. **V-INT-2 · Visby.** Whether Kuwait acceded to the 1968 Visby Protocol and the 1979 SDR Protocol (depositary:
   Belgium). `law.ts:323` records the Hague Rules 1924, accession 25 July 1969, as a reference, without the text.
3. **V-INT-3 · Law 20/2014 Arts. 2 and 3 as replaced by Decree-Law 148/2025.** The Rulebook's "Agreement" clause
   relies on Arts. 4 and 5; the exclusions for negotiable instruments and documents of title are what counsel must
   read.
4. **V-INT-4 · URC 522 Art. 26(c)(iii).** Sila offers the bank the return from the 60th day after its advice
   (`bank.ts:732` `returnFreeFrom`, `kwDay(at) >= kwDay(free)` at `bank.ts:840`). "Within 60 days after its advice"
   may close only at the end of the 60th day. A reading question for a bank.
5. **V-INT-5 · MLETR Art. 12 (reliability).** The Rulebook says Sila "exercises reasonable endeavours" to meet MLETR's
   criteria; no independent assessment exists (research/13 §3: audit, P&I, ISO 27001). Unknown until one is made.
6. **V-INT-6 · The named place as typed** (`entry.tsx`, kept with its spaces): no test of its own (PROMPT §2).
7. **V-INT-7 · Kuwait's banks and eUCP.** No Kuwaiti bank publicly takes an electronic presentation (research/16 §3);
   Sila's eUCP path has only been walked with Sila's test bank.
8. **V-INT-8 · ISBP 821 paragraph references in the code** (E5, E6, E25, E26): the paragraph numbers can't be checked
   against the ICC text from here (not held); their content matches practice.

## 5. Wave-3 runs

1. **R-INT-1 · The deals sweep** of the release run (`journeys.test.ts`, `on("deals")`: every payment with every
   Incoterms rule, carriage and way of booking, pairwise). It proves the M5 rows marked "works, unproven" for B1, A4,
   A6, B7 across payments. Not run here (no walks on this machine).
2. **R-INT-2 · INT-001 by hand:** open FOB by air in the wizard, then try to correct it to CFR; screenshots of both.
3. **R-INT-3 · INT-004 by hand:** EXW by sea under a credit: who sends the bill, whether the seller can present it,
   what the bank's set page shows.
4. **R-INT-4 · INT-002 by hand:** a credit expiring on a Friday, the documents presented on the Sunday: the seller's
   card, the flag it goes past, the bank's set page.
5. **R-INT-5 · A10/B10 notices:** for FOB, CFR, CIP and DAP, the notices of shipment and of the dates each party gets
   (M5 rows "notices").
6. **R-INT-6 · Credits under eUCP** by hand with paper beside the presentation (D178, D179): the bank's receipt of the
   paper, the eBL endorsed on honour.
7. **R-INT-7 · D/A with an eBL:** acceptance, maturity, dishonour, protest, the eBL returned.
8. **R-INT-8 · Murabaha** under a D/P collection and by road (RUN-PLAN M10, M11): what each party reads.
9. **R-INT-9 · Advance and open account** on EXW by road and DDP by air: who is asked what, before and after payment.
