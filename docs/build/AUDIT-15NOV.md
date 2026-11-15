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

Not run by hand the first night: road from a GCC supplier without food, clearance by a broker the importer named for
one file, drawings under a credit, advance payment on a paper bill, a broker who quits, an exempt import; and, left
off this list then, the everyday import on open account, a collection refused and protested, D/A by air, a cancelled
credit and an eBL on its own. All read on 15 November: Part 2 below.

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

## Part 2, 15 November: the configurations the first night didn't read

The first night read 7 configurations, not all of them. These are the rest, each run on the local copy with every
party's screen kept as it changed (English on a laptop), the same address in Arabic on a phone as each state passed,
and every e-mail in both languages. The runs' own checks all passed; no layout fault in either language.

| Configuration | How | Screens read | E-mails |
|---|---|---|---|
| D/A by air, accepted, paid at maturity | by hand | 214 (36 Arabic) | 111 |
| D/P by sea on a paper bill, refused, protested, returned, file closed | by hand | 165 (33 Arabic) | 85 |
| D/P by sea with a shipping guarantee, paid, guarantee returned and cancelled (plant.cjs) | flow | 173 | its set |
| Road from a GCC supplier, no food (everyone-road.cjs) | flow | 158 | its set |
| eBL on its own (everyone-ebl.cjs) | flow | 225 | its set |
| Drawings under a credit (credit-draws.cjs) | flow | 129 | its set |
| Clearance left to a forwarder, who names the broker (clearance.cjs, choices.cjs) | flow | 92 + 144 (32 Arabic) | 77 |
| A broker who quits (broker-quits.cjs) | flow | 98 (28 Arabic) | 30 |
| An exempt import: goods returned after repair (exempt.cjs) | flow | 116 (29 Arabic) | 51 |
| The everyday import on open account, sea, paper bill, CFR (empty.cjs, each page kept) | flow | 110 (20 Arabic) | 44 |
| A credit cancelled: the importer asks, the bank sends the cancellation, the supplier agrees, the bank records it and the file closes | by hand | 149 (65 Arabic as it went, 31 at the end) | 66 |
| Advance payment on a paper bill, with a shipping guarantee given and returned (advance-paper.cjs) | flow | 143 (29 Arabic) | 75 |

Nothing found in how the platform works: who acts, when, in what order, what each party is asked, what Sila does on
its own. What was found is wording and one slip in the plumbing, below. Fixed on the work branch unless it says
otherwise.

- N18 (minor, fixed): a collection instruction's "if unpaid" read three ways. The bank's line said "If the draft isn't
  accepted, have the draft protested"; the seller's choice under D/P said "Protest the draft and return it" where the
  documents are what the bank returns; the e-mail to the seller wrote its own sentence. One sentence now
  (bank.ts instructionWhat, bank-words.ts), and the e-mail reads it.
- N19 (minor, fixed): the bank's page said "bill of exchange" once among "the draft"; its request for acceptance
  asked "To pay or accept by". Now "the draft", and "To accept by" under D/A, "To pay by" otherwise.
- N20 (minor, fixed): a party signing on a link read "Signed by The name you type below", and the receipt after its
  first signature still said so. The line shows the name as it is typed, and the receipt the name signed with.
- N21 (minor, fixed): an invoice that states no delivery terms printed "Terms: USD". Now "Not stated · USD".
- N22 (minor, fixed): "1 of the 9 checks are waiting for documents".
- N23 (minor, fixed): the importer's page of a set at its bank named the importer in the third person ("released to
  the importer", "Not paid by the importer") where its e-mails say "you"; the seller's likewise. In Arabic "you" was
  singular ("لم تسدّد") where every screen addresses the reader in the plural. One function says it for the page, the
  step and the e-mail (bank.ts actTo).
- N24 (minor, fixed): under a collection the importer's "Your bank" card said the seller "presents the documents to
  it". A collection's documents are sent to the bank for collection, and the bank presents them (URC 522); only a
  credit's are presented to the bank. Same class as N12.
- N25 (minor, fixed): the collecting bank, after the importer marked an accepted draft paid before it fell due, read
  "Waiting for the draft to fall due" over "marked it paid"; and the form under the waiting step said nothing of what
  it records. The page now leads with recording the payment, and the waiting step says a payment made earlier is
  recorded there.
- N26 (minor, fixed): a seller's link stays open past the declaration while its credit or collection runs, and closes
  when the bank settles; the closed page gave the declaration's approval as the reason there too. It now says the
  declaration is approved and the party's part is finished.
- N27 (minor, fixed): Arabic gender: "قُدّم" (masculine) under feminine documents on every checklist's done rows,
  and "يرسلها" (feminine) for a bill of lading on the supplier's link. Same class as D80.
- N28 (minor, fixed): a party named two or three times in one sentence: the e-mail telling the importer its bank
  agreed to handle the collection; the forwarder asked to name the broker.
- N29 (minor, fixed): "with your collection instruction, below" on a card that sits under the instruction's form.
- N30 (minor, fixed): the bank's page said its own reference twice in one block, in the sentence and on the row
  under it (unpaid; paid).
- N31 (minor, fixed): the forwarder's lead for a road consignment note was a fragment ("The road carrier, filled in
  with the exporter."). Now a sentence, as the other documents have.
- N32 (minor, fixed): "under certificate A, B" for two certificates; "One check notes: invoice X: the invoice
  doesn't…"; "1520 packages" beside "38,456 kg"; "Vessel · voyage: MAERSK KENSINGTON · voyage 641W".
- N33 (plumbing, fixed): the importer was told a supplier's request "hasn't been opened yet" while the supplier was
  at work on the link, and the same card said "Opened today". The core counts an opening again after each new ask
  (engine.ts openedSinceAsked); the link page sent only the first one. Both now follow the core's rule.
- N34 (minor, fixed): the broker's client page read "arrives not known yet" for a file with no date, and would read
  "arrives 2 days ago" once the day had passed.
- N35 (minor, fixed): on a paper bill sent by courier, the importer's key facts and the shipping agent's page said
  the originals were "on their way" as soon as the bill was in the file, while the supplier's own page still asked it
  to send them. Until sending is recorded they read "coming by courier" (bills.ts).
- N36 (minor, fixed): on an Arabic page an English message showed its full stop at the wrong end (".Telex release
  as agreed"). What a person typed now takes its own direction.
- N37 (minor, fixed): closing a file under an issued credit, the importer's dialog named the bank three times and
  the supplier twice in two sentences; the cancellation's card said "You sent it to Ningbo … . Ningbo … agreed". Now
  "the seller", "the bank" and "It agreed".
- N38 (minor, fixed): once the bank records the credit cancelled, the cancelled file's key facts still read "Expires
  15 Dec 2026" under the credit. Now "Cancelled 15 Nov 2026".
- A flow's own slip, not the product's (fixed in the flow): everyone-air.cjs filled the air waybill's packages and
  weight into fields the form doesn't have, so the waybill went in without them.

Seen and left as they are (small, and a change would touch more than the line):

- The due day reads twice on a link page, in the lead ("Due 15 Nov 2026, today") and in the list's header ("due 15
  Nov 2026 (today)"); the "Asked of you" list isn't in the order the lead names the documents.
- Under D/A the maturity day is on the acceptance's row and again under the step that waits for it.
- The seller's set page shows the importer's reason on two rows when the bank's note repeats it; the bank's step
  list keeps the step's name ("payment, and the documents released") over an outcome that went the other way
  ("Draft protested, documents returned").
- A new company's papers page says the reviewer "checks what you gave" before anything is given.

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
  words ("قطع أخر بعظمها", not which animal). The owner, 15 November: not done; the titles stay as they are.
- D2 (contact): the address Sila gives for its team is a Gmail address, on the public site (footer, contact page,
  legal pages) and in about ten messages in the app. The owner, 15 November: it stays; it is the team's registered
  address. The ten messages that wrote it out by hand now read it from one setting (home.ts CONTACT), as the site does.
- D3 (a document sent back by a check): the importer's file says why twice, on the document's row ("Health certificate
  MEWA-HC-26-33012 is dated 9 Nov 2026, before the goods were made (13 Nov 2026)") and on the failed check in the Checks
  card. The rule is a status once per screen. Proposal: the row keeps who corrects it and by when; the reason stays on
  the check, which opens from the row.
  The owner, 15 November: it stays as it is.
- D4 (a line on the importer's file): after the importer refuses the documents under a collection and its bank
  records them unpaid, the file's overview says nothing of where the collection stands; it leads with the next
  document to send on. Under D/A, once accepted, a line says "Draft accepted: USD 46,200, due 14 Jan 2027". Adding a
  line for the unpaid collection would be a new status on the screen, so it is left for the owner.
  The owner, 15 November: yes, if it follows practice. Done: the file says the bank holds the documents (or the
  accepted draft) for the seller and what it was told to do, from the seller's instruction or the collection
  instruction (URC 522 Art. 26), or that it waits for the seller's instruction (plan.ts, D607).
- D5 (a credit's dates, wording only): the supplier's link under a credit can read "ship by 25 Dec 2026 and present
  the documents by 8 Dec 2026". Both days are right: the first is the credit's latest shipment date, the second 21
  days after the day the file says the goods ship (17 Nov), as UCP 600 Art. 14(c) counts it. Side by side they read
  as a contradiction. Proposal: "ship by 25 Dec 2026. Shipping on 17 Nov 2026 as planned, present the documents by 8
  Dec 2026." Left as it is: a credit's deadlines are not reworded without the owner.
  The owner, 15 November: no worked-out dates, only "do x by y". Done: before shipping the link gives the credit's own
  dates ("ship by 25 Dec 2026. It expires on 15 Jan 2027."); once the transport document is in, "present the documents
  by 8 Dec 2026", counted from its date. Nothing is counted from the day the file plans to ship (bank.ts presentBy,
  D607).
