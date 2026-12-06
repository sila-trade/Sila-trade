# Findings SCN: scenarios run (M9), 6 December 2026

Agent SCN, on `release0` (a19b447e plus the audit branch's files), local stack one (server :8080, Keycloak :8180,
database `sila_manual`), demo scenario reset with the audit password before each by-hand run. Screenshots are in the
session scratchpad, `audit/SCN/shots/` (deviceScaleFactor 1); run logs in `audit/SCN/runs/`; walk journals in
`audit/SCN/walks/`; probe tests `server/test/zz-audit-SCN-*.test.ts` (left for the lead to remove or keep).

A finding counts only once reproduced twice on a clean reset: each below names its two runs. Earlier findings a run
showed again are cited in `matrices/M9-exceptions.csv`, not raised here (W1-001, CR1-003, CR2-003, DOC-001, DOC-006,
DOC-015, LKW-008, LKW-010, LKW-011, PST-011, W1-017).

Legal grades as in the research: Text (the instrument's own words), Body (the issuing body's guidance), Practice,
Not found. A rule marked "to verify" is in `unknowns/SCN.md`.

## High

None proved.

## Medium

### SCN-001 A file is closed with its goods at sea, and under a collection once the seller has instructed its bank

1. **Party:** the importer acts; the seller, the shipping agent, the broker, customs and the collecting bank are told.
2. **Steps (by hand):** reset demo; sign in as Fatima Al-Mutawa (Gulf Horizon Trading); open SF-26-0418 (open account,
   CFR Shuwaikh, shipped 4 Dec on bill PGLU2694411, arriving 10 Dec); Close this file; reason "The order fell through";
   Close the file.
3. **Steps (walk):** `SILA_FOCUS='[{"pay":"dp","pace":"cancel-shared","carriage":"sea-paper"}]'` on
   `journeys-turns-1.test.ts`: the bill of lading is in (goods shipped), the seller gives its collection instruction to
   Qibla Bank, then the importer cancels.
4. **What happened:** the dialog says only "Others have already worked on this file, so it stays in everyone's records
   as cancelled". The file is cancelled for everyone at once; the seller, the agent and the broker read "Cancelled on
   6 Dec 2026"; the seller is not asked to agree. Under the collection, Qibla Bank's step reads "Cancelled" and the
   seller's instruction ends with it. The goods still arrive on 10 Dec with no live file.
5. **What should have happened:** once the goods are loaded the carriage runs on whatever the sale does: the carrier
   delivers to whoever holds the bill (Hague Rules 1924 Art. 3(3)-(4), Text) and the goods reach Kuwait's customs, to
   be cleared, sent back or given up. The sale itself is changed or undone only by both parties' agreement (Kuwait
   Civil Code, Law 67/1980, Art. 196, to verify). Under a collection the drawee has no power over the collection: the
   banks act only on the principal's instructions (URC 522 Arts. 3(a), 4(a)); a drawee that won't pay is recorded as
   unpaid and the bank advises it (Art. 26(c)(iii)). Sila already applies this reasoning where it sees title: an eBL
   issued (D171: "Close this file" refused, `ebl_live`), a credit issued (UCP 600 Art. 10(a): the bank asks the
   beneficiary), goods arrived (owner, 6 November: `arrived`). A paper bill, a sea waybill, an air waybill or a CMR after
   loading, and a collection instructed but not yet with the bank, have no such guard (`actions.ts` cancelShipment,
   3005-3035).
6. **Rule:** Hague Rules Art. 3; URC 522 Arts. 3, 4, 26; Civil Code Art. 196 (to verify); Sila's own D171. Because it
   touches an owner's decision (R21's "cancelled after sharing"), it goes to `OWNER-DECISIONS.md` with this evidence
   before any fix.
7. **Evidence:** by hand twice (runs E8 and REPRO1/REPRO2): `E8-03-SF-26-0418-at-sea-close-dialog.png`,
   `E8-04-SF-26-0418-at-sea-after.png`, `E8-07-SF-26-0418-supplier.png`, `E8-08-SF-26-0418-agent.png`,
   `REPRO1-03-SCN-001-closed-at-sea.png`, `REPRO2-03-SCN-001-closed-at-sea.png`; walk journal
   `walks/E8/dp-CIF-sea-paper-…-cancel-shared.md` (run twice, same journal).
8. **Severity:** Medium (title, carriage and a bank's instruction ended by one party's click; nothing lost in Sila's
   records, but the goods arrive with no file).

### SCN-002 The Incoterms rule is changed under an issued credit with no amendment, and the seller is told to match it

1. **Party:** the importer (applicant) acts; the seller (beneficiary) and the issuing bank are affected.
2. **Steps (by hand):** reset demo; sign in as Talal Al-Ajmi (Kuwait Auto Parts); open SF-26-0415 (credit
   LC-26-QB-01188 issued by Qibla Bank, CFR Shuwaikh, shipped 25 Nov); Correct the details; Delivery terms CFR to CIF;
   Save the corrections.
3. **Steps (probe):** `server/test/zz-audit-SCN-changes.test.ts`, case "credit issued and presented: CFR to CIF".
4. **What happened:** saved at once. The file reads CIF; Sila adds an insurance certificate the seller must send
   ("Added for the CIF terms: Insurance certificate"), and the seller's invoice is sent back for correction (state
   `needs_correction`: it says CFR). The file shows "Problems to fix". Qibla Bank's window is unchanged ("Waiting for
   Siam Tyre Industry to present the documents"): it is not asked to amend and not told. The same file refuses a change
   of payment (`bank_at_work`, citing UCP 600 Arts. 7(b), 10(a)) and of the bill (`bill_in`), so the guard exists but
   doesn't cover the delivery terms.
5. **What should have happened:** the credit, not the file, governs what the seller presents: an issued credit is
   amended only with the issuing bank's and the beneficiary's agreement (UCP 600 Art. 10(a), Text), and the invoice must
   not conflict with the credit (Art. 14(d), 18; ISBP 821 C3, Body). A change of the delivery terms under a credit in
   force is a request for an amendment (Sila has `askAmendment`), or is refused while the bank is at work, as the
   payment is. Asking the seller for a CIF invoice and an insurance certificate under a CFR credit asks it to create a
   discrepancy.
6. **Rule:** UCP 600 Arts. 10(a), 14(d), 18(a); ISBP 821 C3; Incoterms 2020 CIF A5.
7. **Evidence:** by hand twice: `E9-07-SF-26-0415-correct-dialog.png`, `E9-08-SF-26-0415-terms-to-CIF-under-credit-after.png`,
   `E9-10-SF-26-0415-bank-after-change.png`, `REPRO1-04-SCN-002-cif-under-credit.png`, `REPRO2-04-SCN-002-cif-under-credit.png`,
   `REPRO1-05-SCN-002-bank.png`; logs `runs/E9.log`, `runs/REPRO1.log`, `runs/REPRO2.log`; probe `runs/probe-changes.json`.
8. **Severity:** Medium (money: a discrepancy the importer's own correction invites; the bank isn't told).
9. **Seen beside it:** on SF-26-0418 (open account, at sea, seeded with no order record) CFR to FOB is applied the same
   way: the importer is asked for a freight invoice and the seller's invoice is sent back, with nothing put to the
   seller first (`E9-04-SF-26-0418-terms-to-FOB-after.png`). Where the file has an accepted order, the change is put to
   the seller (probe C01), so this part concerns files without one.

### SCN-003 Goods that have arrived and can't be cleared have no way out: only clearing has a path

1. **Party:** the importer and its broker.
2. **Steps (by hand, twice: runs E4 and E4b):** reset demo; as Sila's reviewer (Mariam Al-Ali) open Document rules,
   Sources, Check a circular, paste PAFN's circular 77/2026 suspending turmeric from India, Record a measure from it,
   Record it; as Saud Al-Otaibi (Al-Dhow) open SF-26-0398 (turmeric from Mumbai by air, arrived 6 Dec, declaration
   prepared). **Steps (probe, twice on a clean seed):** `zz-audit-SCN-partc.test.ts` case C06: on SF-26-0361 (arrived 26 Nov,
   declaration approved), Sila's reviewer records a customs circular suspending the goods' origin; then the broker
   tries to record the filing, the importer to close the file, the broker to record a re-export.
3. **Walks:** every `cancel-arrived` and `cancel-drafted` walk by sea (E8): "can't close the file once its goods are
   here", then the walk clears the goods anyway.
4. **What happened:** by hand, the file reads Held and its lead "Imports of these goods are suspended … Only the body
   that imposed it can lift it. You can also close the file.", while Close this file is not offered (the goods have
   arrived): the lead offers an act the file refuses, and nothing else. In the probe, the filing is refused (the ban), closing is refused (`closed`: the declaration is approved),
   recording a re-export is refused (`not_yours`: after filing only, and switched off). Sila's own refusal text for an
   arrived file says the goods "are cleared, sent back or given up to customs under its rules, and the file stays open
   for that", but the file offers only clearing. Nothing asks for, or records, the re-export, the destruction or the
   abandonment, with the body's reference.
5. **What should have happened:** goods that can't be released (a ban, a refused permit, a sale fallen through) are
   re-exported, destroyed under supervision or abandoned to customs, each on the decision and reference of the body
   that decides (GCC Common Customs Law, its re-export and abandonment provisions, LKW owns the article numbers; the
   ban's own instrument for banned goods). Under principle 7 Sila records each with that body's reference.
6. **Related:** LKW-010 (regimes other than home use), LKW-011 (steps after filing switched off). This finding is the
   stage before filing, which neither covers.
7. **Evidence:** `E4-04-SF-26-0398-importer-ban.png`, `E4-05-SF-26-0398-broker-ban.png`, the same in run E4b
   (`runs/E4.log`, `runs/E4b.log`: "Close offered: false"); `runs/probe-partc.json` C06 (run twice), walk journals `walks/E8/*cancel-arrived*.md`; refusal text
   `actions.ts:3010`.
8. **Severity:** Medium (stage: flow; in the MVP, at least the importer's record of what customs decided).

### SCN-004 Split payment terms (a deposit, then the balance) have no path

1. **Party:** the importer and the supplier.
2. **Steps (probe, twice):** C34b: a new file paid in advance; the supplier accepts and sends its proforma (USD
   10,000); the importer says it has paid (a deposit) and the supplier confirms; the importer then says it has paid the
   balance: refused (`not_now`: "Only the buyer says it has paid, once, while the seller still waits for it"). The
   payment list on the file (Correct the details) offers advance, open account, collection, credit, no commercial
   value: no mix.
3. **What happened:** one payment per file; a deposit with the balance against a copy of the bill, or the balance
   through a collection, can't be stated, asked or recorded.
4. **What should have happened:** split terms are common in the trade with Kuwait's main origins (a deposit on order,
   the balance against documents); the proforma states them and each part is paid and confirmed on its own. Practice
   grade: Practice (no rulebook governs it; the parties' contract does).
5. **Evidence:** `runs/probe-partc.json` C34b-1 and C34b-2, `E9-01-SF-26-0418-correct-dialog.png` (the payment list).
6. **Severity:** Medium (stage: documents; it decides when documents and goods move).

### SCN-005 The carriage's exceptions have no path: a diversion, short or excess landing, damage, general average, a broken seal, demurrage

1. **Party:** the carrier's side, the importer, the broker.
2. **Steps:** by hand, E9: on SF-26-0418 the port of arrival and the mode are fixed once the bill is in ("The transport
   document is in, so the goods travel as it says"). Probe C21: changing the port is refused (`transport_in`). Probe
   C22: no command or act in Sila names general average, a short or excess landing, damage or a survey, a seal, a
   diversion or transshipment, demurrage or storage (a container or truck changed travels as a corrected transport document, R21). The library has document types for some (DMG,
   SURVEY, CLAIM, LOI), askable only through "Request a document", with no step, check or notice behind them.
3. **What should have happened:** a vessel diverted to another Kuwaiti port changes the customs office the declaration
   goes to and the agent who issues the delivery order; short or excess landing is reported on the outturn and changes
   what is declared; damage is surveyed for the insurance claim; general average holds the goods until security is
   given (York-Antwerp Rules 2016, Rule A; the bill's GA clause). Each is a step whose record a party or customs needs.
4. **Evidence:** `E9-05-SF-26-0418-mode-fixed.png`, `REPRO1-01-SCN-011-…` (the port fixed), `runs/probe-partc.json` C21,
   C22 (run twice).
5. **Severity:** Medium for the diversion (the declaration's office), Low for the rest in the MVP (stage: flow, the port
   community system).

## Low

### SCN-006 The suspended supplier's lead offers "Name another supplier", which Sila then refuses

1. **Party:** the importer.
2. **Steps (by hand, twice):** reset demo; as Sila's reviewer suspend Jebel Ali Distribution; as Fatima open SF-26-0418
   (Jebel Ali's documents and bill are in, goods at sea).
3. **What happened:** the lead reads "Jebel Ali Distribution is suspended on Sila … Name another supplier for this file
   or cancel it", with "Name another supplier" as its button. The button opens Correct the details, where the supplier
   field is fixed: "It has already sent documents, so it stays." The probe confirms the command refuses it
   (`supplier_sent`). The only other way the lead offers is to cancel, which is SCN-001.
4. **What should have happened:** the lead names only what can be done now (the design rule; D270, O13). With the
   supplier's documents and bill in and the goods at sea, another supplier can't be named; the lead says the file runs
   on with the documents it has, or waits for Sila's decision.
5. **Evidence:** `E11-03-SF-26-0418-supplier-suspended.png`, `REPRO1-01-SCN-011-name-another-supplier.png`,
   `runs/REPRO2.log` ("supplier field: disabled true; It has already sent documents, so it stays"),
   `runs/probe-suspend.json` (two runs).
6. **Severity:** Low (bug: a dead lead).

### SCN-007 A second supplier on a file paid in advance gets no order, proforma or payment of its own

1. **Party:** the importer and the second supplier.
2. **Steps (by hand):** reset demo; Fatima on SF-26-0412 (advance payment, Ningbo's order not yet accepted); Documents;
   Another supplier's invoice; a new supplier (Yiwu Sunrise Trading, China), its goods from the tariff; Add its invoice.
   Walk: `{"pay":"advance","pace":"two-suppliers"}`.
3. **What happened:** the second supplier's link asks at once "Send your commercial invoice · Due 9 Dec 2026", while the
   first supplier's order still waits; in the walk it sends its invoice at step 4, before the first supplier accepts.
   Nothing asks it for a proforma, asks the importer to pay it, or records that it was paid. The payment step, the
   transfer confirmation and the seller's confirmation are the first supplier's alone.
4. **What should have happened:** on a file paid in advance every seller's deal comes first (Sila's own order, TRADE-FLOWS
   S3: order, proforma, payment, then documents); each supplier paid before it ships is asked for its proforma, and the
   importer's transfer to it is confirmed, as for the first.
5. **Evidence:** `E10-03-SF-26-0412-after-second-invoice.png`, `E10-04-second-supplier-link.png`,
   `walks/E10/advance-…-two-suppliers.md` (twice).
6. **Severity:** Low (the documents still flow; the payment record is missing for one seller).

### SCN-008 A file paid in advance is cancelled with the payment confirmed, and no refund is asked or recorded

1. **Party:** the importer and the supplier.
2. **Steps (probe, twice):** C35: a new file paid in advance; the supplier sends its proforma; the importer says it has
   paid; the supplier confirms the money arrived; the importer closes the file ("The supplier can't ship").
3. **What happened:** allowed; the file is cancelled; the last event before it is "The payment arrived". No step asks
   the supplier to return the money, and nothing records whether it did.
4. **What should have happened:** money paid for goods that won't ship is owed back under the sale (restitution on
   cancellation, Civil Code, to verify); the file keeps that open until the refund is confirmed, as it keeps a
   shipping guarantee open until the bank cancels it.
5. **Evidence:** `runs/probe-partc.json` C35.
6. **Severity:** Low (stage: documents; the money moves outside Sila either way).

### SCN-009 The same company registers twice with the same commercial registration

1. **Party:** Sila's reviewer.
2. **Steps (probe, twice):** C41: `registerCompany` twice with CR 412086 (Gulf Horizon Trading's) and two e-mails.
3. **What happened:** both accepted; three companies now carry CR 412086, two pending verification. Nothing refuses or
   warns; the reviewer's checks don't say the registration is already on Sila. `research/22` §4 records this as
   partial.
4. **What should have happened:** one account per company (the admin page's own words: "One account per
   organisation"); a second registration with a known CR is refused or routed to the existing company's admin.
5. **Evidence:** `runs/probe-partc.json` C41.
6. **Severity:** Low (the reviewer is the backstop).
