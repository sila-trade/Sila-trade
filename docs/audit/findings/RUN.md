# Findings from agent RUN (wave 3 by-hand runs, 6 December 2026)

Local stack three (server 8082, Keycloak 8182, database sila_manual3) on `release0`, the demo scenario unless said.
Scripts and screenshots: `scratchpad/audit/RUN/` (`shots/`). A finding is listed only once reproduced twice on a clean
reset. Severity: High (wrong legal effect or data exposure), Medium (a party misled or a step stuck), Low (cosmetic or
validation).

## RUN-001 The customs code is changed to anything of two characters; registration refuses the same value
1. Party: importer (admin), Company and team.
2. Steps: reset demo; sign in as saud@aldhow.com.kw; `/trade/settings/`; Customs code, Change; type `ABC`; Save.
3. What happened: `ABC` is saved and shown; it would go to box 43 of the declaration sheet. `setCustomsCode`
   (`actions.ts:5837`) only asks two characters, while registration refuses a code without a digit
   (`routes/auth.ts:102`, `registrationNumberOk`, error `customs_code_invalid`, "Give the customs code as Kuwait Customs
   issued it").
4. What should have happened: the same rule as at registration; the value refused with that message.
5. Rule: Sila's own validation (one rule per identifier); the code is keyed in MicroClear from box 43 (Instruction
   19/2024, `research/24`).
6. Screenshot: `imp01-code-bad.png`.
7. Severity: Low.

## RUN-002 A company closes its account while its declarations wait to be filed, and its broker is not told
1. Party: importer (admin), then broker.
2. Steps: reset demo; sign in as fatima@gulfhorizon.com.kw; close SF-26-0412 and SF-26-0418 ("Close this file");
   `/trade/settings/` now offers "Close the account"; sign it. Sign in as khalid@almirqab.com.kw.
3. What happened: the account closes although SF-26-0377 and SF-26-0361 have approved declarations not yet filed, the
   goods at Shuwaikh (`closeCompany`, `actions.ts:6401`, counts `isDeclared`, which includes "approved"). The broker's
   desk still asks it to "File the declaration in the customs system" for both, for a company that is gone. The
   appointment with Al-Mirqab is ended (`m.state = "ended"`) and the people's seats end, but no notice or e-mail tells
   the broker, the suppliers or the shipping agent that the company closed or that the appointment ended.
4. What should have happened: a file whose declaration is not filed is still live (with after-filing off, the file's
   part ends at the filing, `env.ts` afterFiling); closing is refused until it is filed or the file closed. Once
   closed, everyone it worked with is told, the broker first (its authority to act ended).
5. Rule: the run's expected outcome (W3-IMP-01, "its counterparts are told"); the broker acts under the importer's
   appointment, which Sila ends here without a word (the legal text on the end of an agency was not read here: Not
   found); Sila's principle that everyone a change concerns is told.
6. Screenshots: `imp01c-gulf-settings-after-cancel.png`, `imp01c-broker-0377-after.png`.
7. Severity: Medium.

## RUN-003 Asks made before the proforma reach no one, yet the supplier is told when one is withdrawn
1. Party: importer, then supplier on its link.
2. Steps: reset demo; Gulf Horizon opens a sea file on open account with a new supplier (FOB, 9405.42); the supplier
   accepts the order; before its proforma, the importer asks it for a sales contract and a certificate of analysis
   ("Request a document"), then withdraws the second.
3. What happened: the importer's file says "Waiting for ... to send the sales contract, asked today"; the supplier's
   link shows only the proforma, and no e-mail tells it of either ask. The withdrawal, though, is e-mailed: "A document
   is no longer asked: Gulf Horizon Trading withdrew its ask for the certificate of analysis". Once the proforma is in,
   the contract appears as "Sales contract, Before arrival" with nothing on what it is for (the dialog asks no purpose).
4. What should have happened: either the ask is refused before the proforma with the reason (HLD-002's rule), or it
   reaches the link and the e-mail at once; the importer's lead says which; a withdrawal is told only to whoever was
   told of the ask.
5. Rule: the run's expected outcome (W3-IMP-04); Sila's own "the deal first" order (TRADE-FLOWS S3); HLD-002.
6. Screenshots: `imp04-supplier-two-asks.png`, `imp04-importer-contract-in.png`.
7. Severity: Low.

## RUN-004 The importer can't add a document of the library's types; a weight certificate can only go in unnamed
1. Party: importer.
2. Steps: on a sea file, Documents tab, "Add"; then `/trade/library/`.
3. What happened: the dialog offers four types (purchase order, insurance certificate, inspection certificate, letter
   of intent) and "Something else" (cover letter, note, verified copy, other document); "Other document" takes a file
   and no name. The trade library lists tariff chapters and regulations, with no document to add. Sila's library holds a
   weight certificate type (the bulk path asks one, `choices.cjs`).
4. What should have happened: `research/22` section 4 (F1-IMP-066): any document from the library added to the file,
   under its name.
5. Rule: Sila's specification (`22` section 4); names from practice (CLAUDE.md, Design).
6. Screenshots: `imp04-add-from-library.png`, `imp04-library.png`.
7. Severity: Low.

## RUN-005 A beneficiary working in a seat can't answer the credit's cancellation; once the bank records it standing, both still wait for that answer
1. Party: supplier (beneficiary, a seat), issuing bank (on its link).
2. Steps: reset demo; Kuwait Auto Parts (talal@kap.com.kw) closes SF-26-0415, which asks Qibla Bank to cancel letter
   of credit LC-26-QB-01188; the bank, on its link `t-0415-bank`, sends the cancellation to the beneficiary (signed);
   Siam Tyre (somchai@siamtyre.co.th) opens the file; then the bank records the credit standing (signed).
3. What happened: the beneficiary's file leads with "Agree to cancel the letter of credit, or keep it: Answer it", a
   link to `#credit-cancel`; nothing on the seat's page carries that anchor or any agree/keep control (the
   `CreditCancel` card is drawn only in `party-screen.tsx:208`). After the bank records the credit standing, the
   beneficiary is still asked to answer, and the bank's own link still says "Waiting for Siam Tyre Industry to answer
   the request to cancel the letter of credit".
4. What should have happened: the beneficiary agrees or refuses where it works (UCP 600 Art. 10(a): a credit can be
   cancelled only with the beneficiary's agreement), signed; once the bank records the outcome, the ask ends for both.
5. Rule: UCP 600 Art. 10(a) (Text); Sila's principle that a party is asked only what it can do.
6. Screenshots: `imp05b-answer-supplier-answer.png`, `imp05b-answer-supplier-final.png`, `imp05b-answer-bank-final.png`,
   `imp05-supplier-final.png`.
7. Severity: Medium (the credit stands by default, so no wrong legal effect; the beneficiary can't consent through Sila).

## RUN-006 A party in a seat gets two e-mails on the same due documents each morning
1. Party: supplier (seat), any party with a seat and documents due.
2. Steps: reset demo; restart the server so the daily round runs (it runs at start after 07:00 Kuwait); read
   `GET /api/test/mail?to=elena@ceramicalevante.es&all=1` and `a.qahtani@najdfood.sa`.
3. What happened: each gets the reminder ("2 overdue on SF-26-0416: Commercial invoice, packing list") and, in the same
   round, the day's e-mail ("For you today on Sila: 3 due - Overdue since 19 Nov 2026: Commercial invoice ... Packing
   list ..."). A party on a link (Izmir) gets only the reminder.
4. What should have happened: one e-mail a day on the same items: the reminder folded into the day's e-mail for a seat,
   or the day's e-mail leaving out what the reminder just said (`22` section 4, "One open request per party, added to").
5. Rule: F2 method 11 ("sent to the right people only, once"); `research/22` section 4.
6. Evidence: the test mailbox after two clean resets and restarts.
7. Severity: Low.

## RUN-007 With what follows the filing switched off, a filed file's later steps are refused for a reason that is already met
1. Party: importer, broker.
2. Steps: reset demo; Al-Mirqab records the filing of SF-26-0377 (`recordFiled`, TD-26-0884731, with its PDF); then
   the importer sends `recordStep` (duty, gate pass, collected, container returned) and the broker `recordAfterFiling`
   (examination).
3. What happened: each is refused with "The file's importer or its broker records what follows the declaration, once
   it is filed" or "Customs or the file's broker records what the customs system shows, once the declaration is filed",
   on a file whose declaration is filed.
4. What should have happened: the refusal says why: these steps aren't on Sila yet (afterFiling off, `env.ts`); or no
   reason is needed since no screen offers them, but an API caller is told the truth.
5. Rule: refusals give the real reason (ADR 0018, "refused with a clear reason", F2 method 2).
6. Evidence: `imp09.out`, `imp09r2.out` (two clean resets).
7. Severity: Low.

## RUN-008 The WCO declaration data leaves out the certificates and permits the sheet lists
1. Party: broker.
2. Steps: reset demo; khalid@almirqab.com.kw opens `/broker/declaration/?id=SF-26-0377`; "Declaration data (WCO)".
3. What happened: every `GovernmentAgencyGoodsItem.AdditionalDocument` is empty, while the sheet shows "Certificates
   and permits: Inspection report KTIR-26-397C1B" and the file holds the G-mark certificate and EPA's approval. They
   appear only in Sila's own `sila.documents` block, which a customs system reading the WCO model does not read.
4. What should have happened: the certificates, licences and permits the declaration rests on go in the WCO model's
   additional documents (with their type codes), as on the sheet (box 44 of the GCC form, where Sila's sheet lists them).
5. Rule: WCO Data Model, goods declaration (AdditionalDocument class); Instruction 19/2024's form as Sila's sheet maps
   it. Grade: Practice (the WCO model's text was not read here).
6. Evidence: `wco-0377.json`, `wco-0377-2.json` (two clean resets); screenshot `brk01-declaration-0377.png`.
7. Severity: Low.

## RUN-009 Customs' look-up misses a container or air waybill number written in its usual plain form
1. Party: customs (post officer and pre-arrival desk).
2. Steps: reset demo; sign in as a.alenezi@customs.gov.kw; `/customs/lookup/`; look up `PGLU4503319` (also
   `GET /api/lookup?q=PGLU4503319`); then `PGLU 450331-9`; then `22941877301` and `229-41877301`.
3. What happened: the forms as the file holds them ("PGLU 450331-9", "229-41877301") find SF-26-0418 and SF-26-0398;
   the plain forms "PGLU4503319", "PGLU 4503319", "22941877301" and "229 41877301" find nothing, and the page says "No
   file sent to customs carries this number".
4. What should have happened: a container number is matched on its eleven characters (owner code, serial, check digit,
   ISO 6346) and an air waybill on its eleven digits (IATA prefix and serial), whatever spaces or hyphens are typed or
   printed; a miss never claims that no file carries the number when the number was only written differently.
5. Rule: ISO 6346 (container identification); IATA air waybill numbering (Practice); the run's expected outcome.
6. Screenshot: `cus01-container-iso-form.png`; two clean resets (`cus01.out` and the second run).
7. Severity: Medium (an officer told "no file" while one exists).

## RUN-010 A file whose goods are no longer the agency's stays on its desk
1. Party: agency (PAFN), importer.
2. Steps: reset demo; saud@aldhow.com.kw corrects SF-26-0389's two lines from dates and date molasses to 9405.42
   (`correctDetails` codes, accepted); sign in as a.alrifai@pafn.gov.kw; `/agency/`; open SF-26-0389.
3. What happened: PAFN gets one notice, "No longer for you, SF-26-0389: The supplier's invoice no longer lists goods
   you approve" (the importer changed the codes, not the invoice), but the file is still on its desk and opens with
   its documents, "Dried dates and date molasses" and the default sampling plan.
4. What should have happened: the file leaves the agency's desk with that one notice; an agency reads only files whose
   goods are its own (`07` section 4, the projection's rule for desks).
5. Rule: the run's expected outcome (W3-AGY-01); principle 4 (government-grade: least access).
6. Screenshots: `agy01-desk-after-goods-change.png`, `agy01-file-after-goods-change.png` (two clean resets).
7. Severity: Medium (an agency keeps reading a trader's file it has no part in).

## RUN-011 A new rule asking a weight certificate takes the packing list off open files
1. Party: Sila's team (rules), importer.
2. Steps: reset demo; as mariam@sila.kw send `addRule` {layer goods, type WEIGHT, owner exporter, due before_arrival,
   when {modes [sea], hs [9405, 7216]}}; read SF-26-0412 and SF-26-0405 before and after; open SF-26-0412's
   Documents tab as fatima@gulfhorizon.com.kw.
3. What happened: before, both files list INV, PL, MANDATE, BL, DO, KTIR (packing list not in yet); after, INV,
   MANDATE, BL, DO, KTIR, WEIGHT: the packing list is gone, and the importer's screen no longer names one. On
   SF-26-0418, whose packing list is in, it stays.
4. What should have happened: the weight certificate is added; the packing list, a baseline document for goods in
   containers, stays (only a bulk cargo replaces it with a weight certificate, as the file's own "In bulk" choice says).
5. Rule: Sila's baseline layer (packing list on every import but where Instruction 43/2024's detailed invoice stands
   in); `22` section 4 ("a new item asked of its owner").
6. Screenshot: `sil02-0412-after-rule.png`; two clean resets (`sil02.out`, `sil02b.out`).
7. Severity: Medium (a rule change silently drops a required document from open files).
