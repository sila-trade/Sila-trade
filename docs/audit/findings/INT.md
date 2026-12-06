# Findings INT: international rules, Incoterms by mode and payment, payment rulebooks

Agent INT, completion audit, 6 December 2026, on `audit/completion-2026-12-06` (d14ee94d, `release0` plus the audit's
prompt). Matrices: `matrices/M1-international.csv`, `M5-incoterms.csv`, `M6-payment.csv`. Open questions and runs left
for wave 3: `unknowns/INT.md`.

Grades: Text (the instrument's text, held), Body (the issuing body's own guidance), Practice (the rule's content as the
trade states it; the ICC texts are copyrighted and not held), Not found.

## How the evidence was made

The probes ran as one vitest file in the server core (`server/test/zz-audit-INT-probe.test.ts`, run alone, deleted
after). What each printed, as far as the findings rest on it:

- **P1** (opening a file): `createShipment` by the importer Gulf Horizon (seed), goods 9405.42, open account.
  - FAS, FOB, CFR, CIF by air (post: Kuwait airport) and by road (post: Nuwaiseeb, seller Najd): all eight opened, no
    refusal (`{"FAS air":null,"FAS land":null,"FOB air":null,"FOB land":null,"CFR air":null,"CFR land":null,"CIF air":null,"CIF land":null}`).
  - The same rule asked by a correction on a file by air: refused, `terms_by_sea`.
  - The FOB file by air: `FOB Shanghai air`, checklist INV (seller), AWB (seller), FREIGHT (importer), DO, PROFORMA.
- **P2** (UCP 600 Art. 29(a)): seed file SF-26-0415 (credit LC-26-QB-01188, Qibla Bank, no bank named under
  "available with").
  - a) Bill dated 1 Dec 2026, expiry Fri 11 Dec 2026: `presentBy` gives Sun 13 Dec. `againstTerms` on a set made on
    13 Dec: "Presented before expiry: false, Set made 13 Dec 2026; the credit expires 11 Dec 2026".
  - b) Bill dated 20 Nov 2026 (day 21 is Fri 11 Dec), expiry 31 Mar 2027: `presentBy` gives Sun 13 Dec. On a set made
    on 13 Dec: "Within 21 days of shipment: false, ... presented 23 days later".
- **P3**: the credit as Sila holds it (`creditOf`) has the keys doc, ref, amount, currency, latestShipment, expiry,
  calls, bank, availableWith, rules, presentationDays, tolerance, partials. No availability, tenor or confirmation.
- **P4** (who is asked what): every rule × sea, air, road × open, advance, credit, D/P, D/A (165 files). The checklist
  of each, with its owner's part, and under a credit the credit summary Sila gives the importer for its bank's form
  (`creditDetails`). Excerpts:
  - `sea EXW lc`: BL from the importer; credit summary: "Ningbo Everbright Lighting presents them after shipment:
    Commercial invoice ...; bill of lading".
  - `sea EXW dp`: BL from the importer, under a collection against payment.
  - `sea CIF open`: INSCERT from the seller, before shipping; no check of it outside a credit (engine `creditCheck`
    returns at once when the payment isn't a credit).
  - Under C and D rules no FREIGHT; under E and F rules FREIGHT from the importer; under D rules the credit summary
    reads "None in the credit: the beneficiary carries the risk to the destination".

## INT-001 · Opening a file takes FAS, FOB, CFR and CIF by air and by road

- **Party:** importer (and its broker, every party on the file after).
- **Where:** `web/src/lib/sila/actions.ts:1024` (`createShipment`: no check of the rule against the mode); the
  correction refuses it at `actions.ts:3244` (`termsNamed`) and `actions.ts:3640` (`setCarriage`);
  `incoterm-words.ts:47` offers every rule for every mode.
- **Rule:** Incoterms 2020, the introduction and the guidance notes of FAS, FOB, CFR and CIF: rules for sea and inland
  waterway transport only; by air or road FCA, CPT and CIP take their place. Grade: Practice.
- **Evidence:** probe P1 (all eight combinations open; the correction refuses `terms_by_sea`).
  `server/test/core-spec.test.ts` opens `{ ...BASE, mode: "air" }` with CIF as one of its shapes and passes. The walks
  never reach it: `journeys.test.ts:321` keeps the sea rules to sea carriage. `docs/build/FIXES-2026-10-31.md` F22 says
  "the file's opening already refused them", which is not so on `release0`.
- **Decisions:** `RUN-PACKS-2026-10-30.md` #6 made the wizard describe a sea rule by air on purpose ("A sea rule: CPT
  fits air transport"); FINDINGS #88 and F22 made Sila refuse the sea rules off the sea. The two disagree at opening:
  for the owner (unknowns/INT.md, O-INT-1).
- **Severity:** medium. A file opened FOB by air runs on a rule the trade's own rulebook doesn't provide for it, and
  then can't be corrected to any other sea rule, only to FCA, CPT or CIP.
- **Fix:** refuse a sea rule off the sea at opening as the correction does (`terms_by_sea`), and offer FCA, CPT and CIP
  by air and road in the wizard; or, if the owner keeps the wizard's choice, let the correction take what the opening
  takes. Either way the two agree.
- **Guarding test:** `choices.test.ts`, a `createShipment` case beside the correction's ("for (const rule of [FAS, FOB,
  CFR, CIF]) ... by air and by road: terms_by_sea"); `core-spec.test.ts` SHAPES moved to CIP by air.
- **Waits on:** the owner (O-INT-1).

## INT-002 · The pre-check marks a presentation on the extended last day as late (UCP 600 Art. 29(a))

- **Party:** seller (beneficiary), and the bank, which receives the set with its pre-check rows.
- **Where:** `web/src/lib/sila/bank.ts:414` (row "Presented before expiry": `kwDay(presented) <= kwDay(k.expiry)`) and
  `bank.ts:432` (row "Within N days of shipment": `days <= n`); the seller's last day `presentBy` at `bank.ts:234`
  moves to the next banking day (`bankOpenFrom`).
- **Rule:** UCP 600 Art. 29(a): where the expiry date or the last day for presentation falls on a day the bank is
  closed for reasons other than Art. 36, it is extended to the first following banking day. Art. 29(c): the latest
  shipment date is not extended. Grade: Practice. Kuwait's banks close Friday and Saturday (Sila's `HOME.weekend`).
- **Evidence:** probe P2. Expiry on Friday 11 December: Sila tells the seller to present by Sunday 13 December, and a
  set made that Sunday carries "Presented before expiry: false". Day 21 after shipment on Friday 11 December: the same,
  "Within 21 days of shipment: false ... 23 days later". `presentation()` holds the set on these rows; presenting means
  going ahead past the flag (`actions.ts:4344`), and the rows are stored on the set the bank reads (`set.terms`,
  `actions.ts:4265`, `4322`).
- **Decision:** D307 (owner, 6 November) keeps the seller's last day and its weekend move; it doesn't cover the
  pre-check. Public holidays stay out (D307).
- **Severity:** medium. A timely presentation reaches the bank marked late by Sila, beside Sila's own last day.
- **Fix:** the expiry row and the period row compare the presentation with the same extended day `presentBy` uses
  (the expiry, or the shipment date plus the period, moved by `bankOpenFrom` where no bank abroad is named); the
  "Shipped in time" row stays unextended (Art. 29(c)).
- **Guarding test:** `bank-terms.test.ts`, "is checked as of the day it is presented": an expiry and a day 21 on a
  Friday, presented the Sunday after, both rows pass; presented the Monday, both fail.
- **Waits on:** nothing.

## INT-003 · Credits available by deferred payment, acceptance or negotiation have no tenor and no maturity

- **Party:** seller, importer, issuing bank.
- **Where:** `web/src/lib/sila/bank.ts:28` (the `Credit` type), `doc-fields.ts:260` (the credit's form), `types.ts:1570`
  (`BANK_ACTS`), `bank.ts:801` (`nextActs` under a credit: complying, then released).
- **Rule:** UCP 600 Art. 2 ("honour": pay at sight; incur a deferred payment undertaking and pay at maturity; accept a
  draft and pay it at maturity), Art. 6(b) (a credit states whether it is available by sight payment, deferred payment,
  acceptance or negotiation), Art. 7(a), 12(b); MT700 fields 41a, 42C, 42P; ISBP 821 B (drafts and the maturity date).
  A confirmation (Art. 8, field 49) isn't recorded either. Grade: Practice.
- **Evidence:** probe P3: the credit holds no availability, no tenor, no confirmation. No server test names a usance,
  deferred-payment or acceptance credit (the only hit is the reader reading the words "by negotiation" off an invoice,
  `reader-rules.test.ts:824`). Under a credit the bank's acts are "complying" then "released"; the seller's step after
  honour says payment comes through its bank, with no day. `docs/build/TRADE-COVERAGE.md` §4 marks "sight payment,
  deferred payment, acceptance, negotiation" and "confirmation" as Guided.
- **Severity:** medium. Usance credits (90 to 180 days) are common on Kuwaiti imports; the importer's settlement and
  the seller's payment fall on a maturity Sila neither records nor shows, and the trust receipt or Murabaha price
  payable day is the only date carried.
- **Fix:** the credit's form takes "Available with ... by" (41a) and the draft or deferred tenor (42C, 42P); honouring
  a deferred or acceptance credit records the maturity (as `acceptedMaturity` does under D/A); the seller's and the
  importer's steps say the day. TRADE-COVERAGE §4 corrected to what is built.
- **Guarding test:** `bank-flow.test.ts`: a credit by acceptance at 90 days after the bill's date, honoured, gives the
  maturity on the seller's and the importer's pages.
- **Waits on:** the owner (whether usance credits are in the first product: O-INT-3).

## INT-004 · EXW with payment through the banks: the transport document is the buyer's, yet the credit summary says the seller presents it

- **Party:** importer, seller, the bank.
- **Where:** `web/src/lib/sila/engine.ts:170` (`ownerOf`: under EXW the transport document is the importer's);
  `credit.ts:107` (the documents the credit calls for, "presents them after shipment", transport document included);
  `actions.ts:1024` (no word at opening on EXW with a credit or a collection).
- **Rule:** Incoterms 2020 EXW A6/B6 and its guidance note (the buyer's carrier takes the goods at the seller's
  premises; the seller holds no transport document; EXW suits payment through the banks badly, FCA being the rule
  the ICC points to); UCP 600 Art. 14 and 19–24 (the beneficiary presents the transport document called for); URC 522
  Art. 7 (a collection's hold on the goods is the transport document of title). Grade: Practice.
- **Evidence:** probe P4: `sea EXW lc`, `air EXW lc`, `land EXW lc` ask the BL, AWB or CMR of the importer, and the
  credit summary for the importer's bank lists the same document among what the seller "presents after shipment".
  `sea EXW dp` and `da` ask the BL of the importer under a collection, where the bank's release of the documents gives
  the importer nothing it doesn't already hold.
- **Severity:** low. The walks open EXW with a credit (the deals sweep); whether the presentation completes and how
  is a wave-3 run (unknowns/INT.md R-INT-3). What is proved is what Sila tells the bank to call for.
- **Fix:** under EXW with a credit or a collection, the opening says the transport document is the buyer's carrier's
  and that FCA lets the seller hold it; the credit summary calls for what the seller can present (the forwarder's
  cargo receipt, or no transport document), as the importer picks.
- **Guarding test:** `credit-request.test.ts`: under EXW the summary doesn't ask the seller for a transport document
  it doesn't hold.
- **Waits on:** the owner (O-INT-4).

## INT-005 · CIF and CIP: the seller's insurance is asked but never compared with Incoterms A5, and no one records its clauses

- **Party:** importer, seller; the broker (the value rests on it).
- **Where:** `web/src/lib/sila/catalog.ts:567` (T-INSCERT); `engine.ts:2501` (`creditCheck`: the insurance compared
  only under a credit, `insuranceAgainst`); the insurance form carries no clauses field.
- **Rule:** Incoterms 2020 CIF A5 (minimum cover, Institute Cargo Clauses (C) or similar) and CIP A5 (Institute Cargo
  Clauses (A) or similar), each for at least 110 % of the price, in the contract's currency, from the delivery point to
  at least the named place. Grade: Practice.
- **Evidence:** probe P4 `sea CIF open`, `air CIP open`: INSCERT asked of the seller; `runChecks` holds no row on it
  outside a credit (`creditCheck` returns `undefined` when `s.payment !== "lc"`). `grep` finds no "Institute Cargo
  Clauses" or "ICC (A)" anywhere in `web/src/lib` or `components`.
- **Decision:** BANKS-AUDIT keeps the risks an insurance covers (UCP 600 Art. 28(g)–(i)) as the bank examiner's
  reading. It speaks of credits; whether the clause letter (A, B, C) is a field Sila may check is for the owner
  (O-INT-5).
- **Severity:** low.
- **Fix:** run `insuranceAgainst`'s amount, currency and date parts against the invoice whatever the payment, as a
  flag for the importer; and, on the owner's word, an "Institute Cargo Clauses" choice (A, B, C, other) on the
  certificate, flagged where CIP's is less than (A).
- **Guarding test:** `deal-terms.test.ts`, "under CFR the freight is in the price; under CIF the insurance too":
  a CIF certificate for 100 % of the invoice flags.
- **Waits on:** the owner for the clauses (O-INT-5); the amount and currency part on nothing.

## INT-006 · Credit and collection instruments the rules provide, not modelled (decided later)

- **Party:** importer, seller, banks.
- **Where:** absent from `bank.ts`, `types.ts` (`Credit`, `collectionTerms`), `actions.ts`.
- **Rule and what is absent** (grade Practice):
  - UCP 600 Art. 32 (instalment drawings or shipments, one missed instalment ending the credit);
  - Art. 38 (transferable credits) and Art. 39 (assignment of proceeds); back-to-back credits;
  - revolving and red-clause credits;
  - URC 522 Art. 19 (partial payments under a collection; the documents released only once paid in full under D/P);
  - URC 522 Art. 25 (case-of-need) and Art. 20 (interest): carried only as the seller's own words, never read (owner,
    5 November: kept);
  - Incoterms 2020 FCA A6/B6 (the buyer instructs its carrier to issue an on-board bill to the seller);
  - the eBL for bulk under a charter party;
  - the bank's financing outside a credit or a collection (open account, advance: TRADE-COVERAGE §2, "later").
- **Evidence:** `docs/build/TRADE-COVERAGE.md` §4, 5, 6, 7, 10 list them Missing, "later, by decision"; `grep` on
  `web/src/lib` finds no instalment, revolving, transferable or assignment model.
- **Severity:** low (rare to occasional on Kuwaiti imports; traders' transferable credits the most common of them).
- **Fix:** none now; each enters the roadmap with its decision.
- **Guarding test:** none until built.
- **Waits on:** the owner's "later" (TRADE-COVERAGE §10).

## INT-007 · Standby credits (ISP98) and demand guarantees (URDG 758) are not on a file

- **Party:** importer, seller, banks.
- **Where:** `library.ts:225` (`GUARANTEE`, "Bank guarantee", stage 3); no act, no rule.
- **Rule:** ISP98 Rules 1–10 and URDG 758 Arts. 1–35 (independent undertakings paid on a complying demand: the demand,
  examination within five business days, payment or rejection with one notice, expiry). Grade: Practice.
- **Evidence:** `grep -E "standby|URDG|ISP98"` on `web/src/lib` finds nothing; TRADE-COVERAGE §4 "Revolving, red
  clause, standby (ISP98): Missing".
- **Severity:** low for the import file (a standby backs open-account trade and performance; a performance or advance
  payment guarantee backs a supply contract).
- **Fix:** later, by decision: a guarantee on the file as the bank's document, its demand and the bank's answer
  recorded under its reference, never decided by Sila.
- **Waits on:** the owner (TRADE-COVERAGE §10).

## INT-008 · The collection instruction Sila carries doesn't say it is subject to URC 522

- **Party:** seller (principal), the collecting bank.
- **Where:** `web/src/lib/sila/msg-catalogue.ts:3092` (`bank.collectionTerms`, the instruction as the bank reads it);
  `actions.ts:4779` (`setCollectionTerms`).
- **Rule:** URC 522 Art. 1(a) (the rules apply where their text is incorporated into the collection instruction) and
  Art. 4(a)(i) (every document sent for collection goes with an instruction saying it is subject to URC 522).
  Grade: Practice.
- **Evidence:** the instruction's whole text: proceeds account, remitting bank, charges, tenor, what is done if unpaid
  or unaccepted, protest. No line names URC 522. The seller's own bank is text only (owner, 16 October), so the
  instruction in Sila is what the collecting bank acts on.
- **Severity:** low (remitting banks' own covering schedules usually say it; Sila's doesn't).
- **Fix:** the instruction's first line "Subject to the ICC Uniform Rules for Collections, URC 522" (in Arabic, "تخضع
  للقواعد الموحدة للتحصيل، نشرة غرفة التجارة الدولية رقم 522"), on the screen and on the set's PDF.
- **Guarding test:** `pdf-collection.test.ts`: the instruction states URC 522.
- **Waits on:** nothing.

## INT-009 · The act table cites "Hague-Visby" where Kuwait applies the Hague Rules 1924 and its Maritime Commercial Law

- **Party:** none acts on it; it is what the act table tells every reader of the rule behind an act.
- **Where:** `web/src/lib/sila/workflow/acts.ts:312`, `313`, `339`, `368`, `376` ("Hague-Visby Art. III(3)", "(7)").
- **Rule:** Sila's own registry records the Hague Rules 1924, "Kuwait acceded on 25 Jul 1969" (`law.ts:323`), and holds
  no entry for the 1968 Visby Protocol. Kuwait's Maritime Commercial Law (Decree-Law 28/1980), held in full, gives the
  same content: Art. 176(3) (the bill states the goods as the shipper gave them, the ports, the number of originals),
  Art. 179 (the shipper's particulars in writing before loading), Art. 182 (a received bill replaced by a shipped bill
  on the shipper's request: «ويستبدل بهذا الايصال بناء على طلب الشاحن سند شحن بعد وضع البضائع في السفينة»). Grade:
  Text (Maritime Law), Body (the accession, as Sila's registry states it).
- **Severity:** low.
- **Fix:** cite "Maritime Commercial Law Arts. 176(3), 182; Hague Rules Art. III(3), (7)".
- **Guarding test:** the act table's source check (each `source` names an instrument `law.ts` registers).
- **Waits on:** whether Kuwait is party to the Visby Protocol (unknowns/INT.md V-INT-2).

## INT-010 · A credit's tolerance is one figure "either way"; field 39A states plus and minus apart

- **Party:** importer (it enters the credit), seller.
- **Where:** `web/src/lib/sila/doc-fields.ts:270` ("Tolerance on the amount, either way"); `bank.ts:60`
  (`creditCeiling`).
- **Rule:** MT700 field 39A (percentage credit amount tolerance, plus/minus, e.g. 10/05); UCP 600 Art. 30(a) ("about"
  allows 10 % more or less). Grade: Practice.
- **Evidence:** the form keeps one number; a credit stating 05/10 entered as 10 lets an invoice 10 % over the amount
  pass Sila's "Amount" row where the credit allows 5 %.
- **Severity:** low.
- **Fix:** two figures, more and less, read from 39A; the ceiling from the "more".
- **Guarding test:** `bank-terms.test.ts`, "set the days to present within and the tolerance on its amount": 05/10, an
  invoice 7 % over is held.
- **Waits on:** nothing.

## INT-011 · The help on FOB and CFR says the buyer insures; Incoterms 2020 B5 puts no obligation on it

- **Party:** importer (it reads the help as it picks the rule).
- **Where:** `web/src/lib/sila/terms.ts:20` (FOB: "The buyer pays the sea freight and insurance"), `terms.ts:21`
  (CFR: "The buyer insures."), and the Arabic beside each.
- **Rule:** Incoterms 2020 FOB and CFR B5: no obligation to the seller to insure; the risk is the buyer's from loading,
  so insuring is its choice. Sila's own rule T-INSBUYER says the same ("no obligation either way", `catalog.ts:570`).
  Grade: Practice.
- **Severity:** low (wording).
- **Fix:** "The risk passes once the goods are on board; insuring them from there is the buyer's choice."
- **Guarding test:** a words test on `INCOTERM_HELP` beside the T-INSBUYER note.
- **Waits on:** nothing.

## Checked and right (no finding)

1. Who books, who names the forwarder, the freight invoice and the insurance document by rule (probe P4; `deal-terms`,
   `named-place`, `choices.test.ts:255` for EXW's transport document).
2. The customs value per rule: freight and insurance added under E and F, insurance under CFR and CPT, nothing under
   CIF and CIP, a D-term price's after-import part taken off where shown (`deal-terms.test.ts:135`–`178`,
   `run-fixes.test.ts:777`, `figures-by-hand.test.ts`).
3. Under a credit: Art. 14(c) from the on-board date (`bank-flow`), Art. 14(d) another credit's number, Art. 18(a)(ii)
   the invoice to the applicant, Art. 28(e), (f)(i)–(iii) (`bank-terms`), Art. 30(a) (`bank-terms`), Art. 31(a)
   (`credit-draws`), Art. 10 amendments (`credit-order`), Art. 16 refusal, waiver, return (`journeys` paths,
   `title-rules.test.ts`), Art. 6(d)(ii) place for presentation (`bank-terms` M154), Art. 22 charter party
   (`credit-request`).
4. Under a collection: no examination, documents checked only as listed (URC 522 Art. 12(a)); release against payment
   or acceptance (Art. 7); protest (Art. 24); advices and the 60 days (Art. 26); charges (Art. 21); goods consigned to
   the bank only with its agreement (Art. 10, D298) (`order-and-collection`, `collection-dishonour`, `journeys`).
5. Principle 7: no act lets Sila or a party other than the bank record a bank's decision (`recordBankAct`:
   `not_the_bank`; the importer records a release only "from the bank's notice", `bank-release-outside`).
