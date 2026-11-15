# Audit by hand, night of 14–15 November 2026

The consolidated code (work branch, from 789b0efe) on a local copy of the platform: Postgres, Keycloak with the Sila
realm, the server and the live web build, as CI's live job has them. Every party signs in and acts on its own screens;
every screen it reaches is kept and read in English on a laptop, and again in Arabic on a phone. Plan:
CONSOLIDATION-PLAN.md. Nothing is released.

Minor findings are fixed on the work branch (with their RUN-PLAN row); major ones (workflow, functionality, anything
another body decides) wait for the owner.

## Coverage

| Run | Configuration | Checks | Screens read | Arabic on a phone | E-mails |
|---|---|---|---|---|---|
| everyone | Sea, letter of credit, paper bill to the bank's order, KUCAS goods, customs and a brokerage joining | 56 passed | 195 | 39 | 105 |
| everyone-air | Air, documentary collection (D/P), house air waybill, CITRA and Ministry of Information approvals | 63 passed | 205 | 37 | 103 |
| everyone-ebl-credit | Sea, credit under eUCP, eBL to order, nominated bank, refusal, waiver, honour, surrender | 63 passed | 238 | 51 | 103 |
| everyone-meat | Road through Nuwaiseeb, advance payment, food with health and halal certificates, two planted defects | 42 passed | 144 | 28 | 71 |
| everyone-exceptions | Corrections sent back by the broker, a customs question, a closed file, an ended mandate | 48 passed | 187 | 37 | 82 |
| sharing | Supplier hands documents to its forwarder, a second supplier, Murabaha on a credit | 34 passed | 127 | 31 | 48 |
| transport | Bulk on a charter party bill, and sea to Dammam then road on one multimodal bill | 23 passed | 100 | 29 | 33 |
| crawl | Every page of every workspace, and the supplier's, forwarder's and bank's links | 24 passed | 114 pages | 54 pages | |
| public site | 23 pages, English, Arabic and Russian, laptop and phone | clean | 138 views | | |

Every run passed every check, with no page error and no layout fault (nothing wider than a phone, no text cut). The
walks passed all 18 shares (every generated configuration, every party's screen at every step) on 844175a0, and the
server's core lane (2,420 tests) and database lane (616 tests, on Postgres and Keycloak) on the final code. The credit
with eBL run was run again on the last build: N15 and N16 are gone from the screens, and N10 reads right on the steps
and the bank's set.

Not run by hand tonight (the walks cover them): road from a GCC supplier without food, clearance by a broker the
importer named for one file, drawings under a credit, advance payment on a paper bill, a broker who quits, an exempt
import.

## Public site

23 pages (home, platform, solutions, company, legal, sign-in and sign-up) in English, Arabic and Russian, on a laptop
and a phone: no page wider than the screen, no text cut, no page errors; the home page, header and footer name no
country in any language; no market-strategy wording anywhere. Russian covers the public pages only; sign-in, sign-up and
the legal texts are in English and Arabic, as decided (the legal pages say so in Russian).

- N1 (minor, fixed): the eBL Rulebook's definitions showed their links as raw Markdown, "[General terms and
  conditions](/terms/)", in every language: the definitions table printed its text without the link renderer the rest
  of the page uses (components/site/legal.tsx).

## Run: every party (everyone.cjs): customs, a brokerage and an importer join, then a sea file under a credit

- N2 (minor, fixed): the team page said who works what three times over: the page's line, the team card's line
  ("Everyone works all of the company's files") and the list under it ("Everyone: Works every client file…"). The
  card's line now says only what the list doesn't: for an admin, that each person gets an e-mail to set their sign-in;
  for anyone else, to ask an admin to add or remove people (account-ui.ts).
- N3 (minor, fixed): the importer's "Send them on automatically" line read "Customs get them from the supplier's invoice
  on" beside "Customs at Shuwaikh Port sees it": customs is one body (agreed 12 November, F4); "Customs and the
  agencies" stays plural (file-words.ts sentOnToWords).
- N4 (minor, fixed): the importer's row for its bank read "1 sent · Waiting for Letter of credit": the documents owed
  were listed by their names as titles. Now "Waiting for the letter of credit" (bank-words.ts importerBankRow).
- N5 (minor, fixed): the importer's delivery order row under "Later" read "When the goods arrive, around 29 Nov 2026"
  and under it "The delivery order is issued once the goods arrive, on 29 Nov 2026": the row's date line and the reason
  it can't be added yet said the same thing, once with "around" and once with "on". A row under "Later" no longer
  repeats a reason that only gives the arrival date (checklist.tsx; plan.ts onlyArrivalDate).
- N6 (minor, fixed): the declaration sheet gave "Invoice" as the source of the terms of delivery (FOB) when the
  invoice doesn't state them and the file's terms apply, as the check beside it says. The value is unchanged; the row
  no longer names a source it didn't come from (filing.ts).
- N7 (minor, fixed): the e-mail asking the licensed broker to approve the declaration a colleague prepared said
  "Prepare the declaration from the file's declaration sheet, then file it in the customs system": the ask of the
  "ready to declare" e-mail. It now asks to review the values and documents as filed, then approve and sign (mail.ts,
  kind "approve").
- N8 (minor, fixed): after its bank honoured a complying presentation under a credit, the importer's e-mail said "Open
  the documents, then answer your bank in Sila. It acts on your answer": there is nothing to answer; it settles on the
  bank's request for payment, as the line above says. That e-mail (and the one after a waiver) is now a decision
  notice, "Open the file to see the decision and what follows from it"; the refusal e-mail, which does ask whether the
  importer waives, keeps its ask (actions.ts; MESSAGES.md).
- N9 (minor, fixed): the "New dates" e-mail after arrival read "Arrived 15 Nov" and, in the file box under it,
  "Arrived: Shuwaikh Port · 15 Nov 2026". The box leaves out its arrival row when the e-mail's own line gives the
  arrival date (server mail/templates.ts; gmail.test.ts).
- N10 (minor, fixed): in Arabic, a Latin name or reference followed by " · " and a date ran its day on with the Latin:
  "Khalid Al-Mutairi · 15 نوفمبر 2026" read "15 · Khalid Al-Mutairi نوفمبر 2026" on every finished step, the bank's
  acts, the history and the documents' lines (about 30 places in this run alone). A right-to-left mark now goes before
  the separator in Arabic text, and a step's who · when · reference parts are each set apart (i18n.ts rtlBeforeNumbers,
  steps.tsx MetaLine; arabic-for.test.ts).
- Read and left as they are: the bank's list of documents under the credit names who sends a document when that isn't
  the supplier named over the list ("From Ningbo Ocean Link Logistics" for the bill of lading), as agreed on 12
  November; the signature card shows "The name you type below" in the name's own place until the bank's person types it.

## Run: every party by air (everyone-air.cjs): a documentary collection (D/P) through Burgan Bank, a house air waybill

- N11 (minor, fixed): the document set the bank opens showed the air waybill's packages and gross weight as "0" and
  "0 kg" where the waybill doesn't state them (paper.tsx): now "—", as every other box that isn't stated.
- N12 (minor, fixed): under the collection the importer's e-mail read "Shenzhen Linkwave Networks Co., Ltd. presented
  the documents to Burgan Bank", where the seller's own e-mail and the bank's said "sent for collection": under URC 522
  the seller sends the documents for collection and the collecting bank presents them to the importer. The importer's
  notice and the history now say "sent the documents for collection to"; under a credit they still say "presented"
  (actions.ts; MESSAGES.md).
- Read and left: the importer's file names its broker against the delivery order in "Later" until the agent at the
  port is named (the broker collects it); the bank's link page offers its team's address (see D2).

## Crawl: every page of every workspace (crawl.cjs), English on a laptop and Arabic on a phone

Sila's reviewer (10 pages), the head of post (7), the officer (4), the pre-arrival desk (5), the licensed broker (13),
the clerk (7), the importer (11) and its colleague (4), and the supplier's, forwarder's and bank's links: every page
opens with no error, nothing wider than the screen, no text cut.

- N13 (minor, fixed): Sila's overview counted 9 organisations, the organisations page 7: the overview counted the
  agencies, which aren't on Sila yet. Both now count the same list (admin-words.ts listedOrgs).
- N14 (minor, fixed): with no files, the customs brief's summary read "Files were sent on the day of arrival on
  average." It now says "No files were sent in." (brief-words.ts; brief-words.test.ts).

## Run: a credit under eUCP with an eBL (everyone-ebl-credit.cjs)

- N15 (minor, fixed): the importer's row for the credit under "Later" read "After Foshan Hongda Furniture Co., Ltd.'s
  proforma invoice" and beside its button "The letter of credit is made from the proforma invoice, which isn't in yet":
  the same wait said twice, as N5. A row under "Later" no longer repeats what it is made from (checklist.tsx).
- N16 (minor, fixed): the issuing bank's desk said three lines twice: under the file ("The goods are consigned to you",
  the credit, "Presented to you: … Honoured on the applicant's waiver") and again on the card of the eBL it holds for that
  file. The eBL's card now gives only the bill's own facts (its number, issuer, who passed it on) and what to do with it
  (titles.tsx).
- Read and left: the run's eBL steps (draft to the supplier, issue to order of the issuing bank, the supplier's hand-over
  to its nominated bank, the nominated bank's to the issuing bank, the refusal with its disposal, the applicant's
  waiver, the honour, the endorsement to the importer, the surrender for delivery) each say who acts and what follows,
  in UCP 600 and eUCP terms.

## Run: food by road with two planted defects (everyone-meat.cjs)

The packing list asks each item's batch and expiry; the health certificate naming the wrong batch goes back to the
supplier at once, and so does the one dated before the goods were made; the corrected one clears; the originals travel
with the truck. Nothing to fix beyond what D3 asks.

## Run: the turns a file takes when something is wrong (everyone-exceptions.cjs)

The broker sends the invoice back and the supplier corrects it (to the importer first); the broker sends the bill of
lading back and the forwarder corrects it; customs asks and the broker answers; an untouched file is closed and so
deleted; the mandate ends. Each party reads who asked, what for and what follows.

- N17 (minor, fixed): the issuing bank, holding a paper bill to its order whose originals hadn't reached it, read "If
  the goods arrive first, Bayan Foods Trading takes delivery against your shipping guarantee": the guarantee said as
  given. A shipping guarantee is the bank's to give. Now "may ask you for a shipping guarantee to take delivery
  against" (bank-words.ts).

## For the owner to decide

- D1 (naming): the Arabic goods name is the tariff's own Arabic wording, whole, by the rule that the government's
  words are never reworded (tariff.ts officialAr). For lamps (9405.42) the English file title reads "Luminaires and
  lighting fittings" and the Arabic one the heading and subheading in full: nine lines on a phone, and the same in
  every Arabic e-mail's "Goods" line. Proposal: the Arabic title and lists take the heading's first clause ("وحدات
  إنارة ولوازم إنارة"), as the English does; the declaration sheet, the items table and the filing package keep the
  official wording whole.
  The owner, 15 November: the first clause alone isn't accurate. It leaves out what sets the line apart (LED light
  sources only). The English title has the same gap today, and for beef (0201.20) the two languages name different
  things: the English the heading ("Meat of bovine animals, fresh or chilled", not which cut), the Arabic the line's own
  words ("قطع أخر بعظمها", not which animal). Open: the heading's first clause with the line's own words in both
  languages, or the full wording as now.
- D2 (contact): the address Sila gives for its team is a Gmail address, on the public site (footer, contact page,
  legal pages) and in about ten messages in the app. The owner, 15 November: it stays; it is the team's registered
  address. The ten messages that wrote it out by hand now read it from one setting (home.ts CONTACT), as the site does.
- D3 (a document sent back by a check): the importer's file says why twice, on the document's row ("Health certificate
  MEWA-HC-26-33012 is dated 9 Nov 2026, before the goods were made (13 Nov 2026)") and on the failed check in the Checks
  card. The rule is a status once per screen. Proposal: the row keeps who corrects it and by when; the reason stays on
  the check, which opens from the row.
  The owner, 15 November: it stays as it is.
