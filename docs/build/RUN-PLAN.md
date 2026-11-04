# By-hand runs on Test: plan and tracker

The owner, 3 November: every configuration run by hand on Test, critically and analytically, to surface any defect
left; Murabaha above all, as one of the things most overlooked. This page is the plan and the record: each run, what it
must show, where it stands, and every defect it found. It names configurations, never the test companies a run uses.

The walks in CI already take some 8,600 combinations through every party's screen at every step on each release. A run
by hand checks what they can't judge: whether each screen makes sense to the person in that seat, leads with the one
thing to do, matches practice (UCP 600, URC 522, ISBP 821, Incoterms 2020, AAOIFI, Kuwait customs) and reads right in
Arabic.

## How a run is done

1. Open the file as the importer (or its broker) on Test, with the configuration's payment, transport and terms.
2. Act as each party in its own seat or link, in the order the file leads; nobody acts on another's behalf.
3. After every act, read every party's screen: the step it leads with, what is shown and what is hidden, the wording,
   the e-mail sent. English throughout; Arabic on every new screen.
4. Question each step against practice and the rules named on it. Anything wrong, missing, out of order, wrongly worded
   or shown to the wrong party is a defect.
5. A defect: a screenshot, the rule it breaks, the fix proposed. Plain bugs are fixed on the work branch; a change of
   design or workflow goes to the owner first.
6. One release to Test per wave, then a report with the screenshots.

Status: `planned`, `running`, `done` (with the file's reference on Test), `blocked` (why).

## Wave 1: banks and title

| Run | Configuration | Turns it carries | Status |
|---|---|---|---|
| R1 | Credit, sea, paper bill to the bank's order | Murabaha (M1–M12 below); goods arrive before the originals: shipping guarantee, delivery order against it, the original handed to the agent, the guarantee returned | Murabaha done (SF-26-01112 probe, SF-26-01113, SF-26-01089); the guarantee within Murabaha waits for the owner's answer on M5 |
| R2 | Credit, sea, eBL | the credit amended (one amendment accepted, one refused); documents refused, not waived, returned; corrected and presented again with the eBL in one signed act | done. Amendments on SF-26-01115 (issued from an MT700 print, amendment 1 asked and accepted, amendment 2 rejected; D81–D84). Refusal on SF-26-01117 with Burgan Bank on its link: presented with the eBL; refused (invoice amount over the credit), no waiver, documents and eBL returned to the supplier; invoice corrected, presented again with the eBL in one signed act; honoured; the importer asked to pay and settled; the eBL endorsed to the importer (BB-TF-REL-22041); arrived, surrendered to the agent, accepted, delivery order ASCL-KWI-DO-26-04431 issued; the broker's file ready to declare (D86, D87, D88) |
| R3 | Credit with its own terms (120 % insurance, further documents), under eUCP | presented after 21 days; insurance dated after shipment; trust receipt | done to the release, on SF-26-01118 (Gulf Bank in its seat): credit GB-ILC-26-031101 from an MT700 print; six documents presented 26 days after shipment with the insurance dated after it; Sila held them, presented as they were; refused (GB-DC-26-0311-RF), the importer waived, honoured on the waiver; the import loan's trust receipt sent, signed, the bill endorsed and the documents released (GB-REL-26-0311); CITRA's approval caught on its model, corrected. Arrival, the delivery order and the declaration wait on the agent, the owner's own seat (R17). D91–D107 |
| R4 | Credit, road (consignment note, Nuwaiseeb) | a further shipment drawn under the same credit (partial shipments); Murabaha by road (M10) | done, Gulf Bank in its seat. SF-26-01119: Murabaha asked with the file and granted (GB-MRB-26-0411); credit GB-ILC-26-041101 for USD 120,000 from an MT700 print, partial shipments allowed; the CMR presented consigned to the importer, refused, corrected to the bank, presented again and honoured; the Murabaha contract, the sale, the bank's release and the documents released; the broker's declaration approved. SF-26-01120 under the same credit: no proforma, the credit's copy in, its invoice within the USD 66,000 left; honoured. D108–D122; question 7 |
| R5 | Collection D/P, sea, eBL | not paid: held, protested, documents and eBL returned to the seller; Murabaha under a collection (M11) | done: A not paid, returned with the eBL to the seller (SF-26-01121). B Murabaha: contract, agreed, sold, released by the eBL, remitted (SF-26-01122) |
| R6 | Collection D/A, air | draft accepted, dishonoured at maturity; goods released free of payment on the seller's instruction | A done: accepted, dishonoured, protested and returned (SF-26-01123). B: not paid, the seller released the goods free of payment (SF-26-01124), to run again after the release (D145) |
| R7 | Collection with its own terms (charges, interest, protest) | the collecting bank declines it; the importer refuses the documents (URC 522 Art. 26) | done (SF-26-01125): CBK declined with its reason, Gulf Bank took it on, the seller's charges its own and the documents returned if unpaid; paper bill to the shipper's order, originals by courier; the importer refused, Gulf Bank recorded it unpaid and returned the documents. Not run: interest (URC 522 Art. 20, not carried: Q8) and protest (no draft is asked against payment: Q9) |
| R8 | eBL on its own | amendment declined by the issuer, then one withdrawn by the holder; straight eBL under advance payment; eBL under open account; file cancelled with its eBL issued | planned |

## Wave 2: carriage and terms

| Run | Configuration | Turns it carries | Status |
|---|---|---|---|
| R9 | Open account, air, FCA, the importer's forwarder | the forwarder declines, another named | planned |
| R10 | Advance payment, air, DDP | the seller's obligations to Kuwait under DDP | planned |
| R11 | Part paid in advance, sea, paper bill | the seller holds the originals for the balance; then released by telex | planned |
| R12 | No commercial value (samples), air | | planned |
| R13 | Bulk under a charter party bill; multimodal sea and road under one bill | | planned |
| R14 | Road from Iraq through Abdali, a supplier new to Sila | it registers from its link and is verified | planned |

## Wave 3: parties and people

| Run | Configuration | Turns it carries | Status |
|---|---|---|---|
| R15 | Brokers | invited by e-mail and registering; named by the forwarder; declines; quits mid-file; removed | planned |
| R16 | Supplier | declines an order; order changed after acceptance; a second account added and named for the file; suspended by Sila mid-file | planned |
| R17 | The owner's own line and agent seats | the line declines a booking; the agent declines the delivery order and the importer asks another | planned |
| R18 | Team | colleagues invited; admin handed over; a person leaves mid-file; a licence lapses and is renewed | planned |

## Wave 4: customs and documents

| Run | Configuration | Turns it carries | Status |
|---|---|---|---|
| R19 | Documents | customs asks a question and asks for documents; the broker returns documents; invoice returned for correction; planted defects; two suppliers' invoices; certificate of origin under 43/2024 | planned |
| R20 | Measures and tariff | a test required; a ban that cancels the file, then lifted; tariff change mid-file; exemption; duty-exempt goods | planned |
| R21 | Early ends and corrections | cancelled at opening, after sharing, after drafting, after arrival, with an eBL; untouched file deleted; arrival moved; goods, payment, terms, bill and broker corrected | planned |

Not runnable on Test now: an eBL to or from another platform (none connected; CI tests it against a stand-in).

## Murabaha: what practice requires, what Sila does, what the runs check

Sources: AAOIFI Shari'ah Standard No. 8 (Murabahah, revised), clauses as numbered there; Kuwaiti Islamic banks' credit
forms (KFH's credit under Wakala: the customer the applicant and the bank's agent, the bill of lading and air waybill
made out to the order of the bank, the truck consignment note to the applicant, insurance or Takaful arranged locally).

How it works in practice, in order:
1. The customer asks the bank to buy the goods and promises to buy them from it (2/1/3); the bank may take guarantees
   then (2/5), but sells nothing yet.
2. The bank buys from the supplier itself, or through the customer as its agent under Wakala (3/1/3–3/1/7). There must
   be no sale already concluded between the customer and the supplier (2/2/1, 2/2/2): a customer that has accepted the
   supplier's offer for itself has bought the goods, and the bank can't sell them to it again.
3. The bank takes title and possession: actual, or constructive by receiving the bill of lading (3/1/1, 3/2/4). The
   goods are at its risk and its insurance (3/2/2, 3/2/6).
4. The Murabaha sale is concluded by offer and acceptance after possession, never by possession alone (4/1); the
   customer may refuse it (4/1, 4/2).
5. The bank then releases the documents (endorses the bill, gives its release) to the customer, who pays the deferred
   price on its terms; late payment never raises the price (5/x).

| # | What must hold | Sila today | Check |
|---|---|---|---|
| M1 | Murabaha is arranged before the customer's purchase from the supplier, or the customer buys as the bank's agent (2/2/1–2/2/2, 3/1/3) | The importer may ask for it at any time until the documents are released, even after the supplier accepted the order, the credit is issued for the importer's account and the goods have shipped (`canAskFinancing`) | R1: ask after shipment and read what the bank and the importer are told. **Question for the owner**: offer Murabaha only until the credit is issued (or, under a collection, until the goods ship), the importer buying as the bank's agent |
| M2 | The bank sells only once it holds the goods or the bill of lading (3/1/1, 3/2/4) | The sale may be recorded once any transport document is on the file (`canRecordSale`), before the bank holds the documents | R1: try to record the sale before the documents reach the bank. Proposed fix: once the bank holds them (presented and received, or the eBL held by it) |
| M3 | The transport document gives the bank possession: to its order, or to order and endorsed to it; never straight to the importer (KFH form; 3/2/4) | Under a credit, the presentation check accepts the importer, its bank or the shipper's order as consignee, with or without Murabaha | R1: plant a bill consigned straight to the importer under Murabaha and see whether anyone is told. Proposed: under Murabaha, a check that the bill is to the bank's order (or to order, endorsed to it) |
| M4 | The documents go to the importer only after the sale (4/1, 3/1/3) | Held until the sale: the bank's release and acceptance acts, the importer's record of a release, the eBL passing from the bank to the importer | R1 and R2: each of the four refused before the sale, with the reason shown |
| M5 | The goods aren't delivered to the importer before the sale; an agent taking delivery doesn't use or sell them until sold (3/1/3, clarification) | A shipping guarantee may be recorded, and the delivery order issued against it, before the bank's sale | R1: record the guarantee before the sale. **Question for the owner**: under Murabaha, the guarantee only after the sale |
| M6 | The sale is the bank's and the importer's agreement, recorded with its contract's reference; the importer may refuse it (4/1) | Recorded by the bank, or by the importer from the contract; the importer's step reads "Agree X's Murabaha sale" | R1: the bank records it on its link; the importer's card; and the importer refusing: what then |
| M7 | The financing is between the importer and its bank | `financing` is in the file's data for every party: the supplier, the forwarder, the line, the agent and the broker receive it, though only the importer and the bank see its card | R1: read each party's data and screen. Proposed fix: kept to the importer and its bank, as the bank's other records are |
| M8 | Words from practice: a Murabaha price payable on a day, not a loan repaid | The file's history, the financing card and the bank's form ("Repaid by (optional)") say the Murabaha is "repaid by" a day | R1: read the history, card and form in both languages. Proposed: "payable by" for Murabaha; "repaid by" stays for the trust receipt's loan |
| M9 | Customs value is the price paid to the supplier, the importer the importer of record; the bank's resale price is not declared | The declaration is made from the supplier's invoice | R1: read the broker's declaration sheet under Murabaha |
| M10 | By road the consignment note can't give the bank possession by its delivery; banks consign it to the applicant | Murabaha offered on any credit, road included | R4: read what each party is told |
| M11 | Under a collection the bank buys on the documents, then sells (bank practice); the collecting bank is made consignee only with its agreement (URC 522 Art. 10) | Murabaha offered under D/P collections | R5: run it, and read the collecting bank's steps |
| M12 | The bank declines: the importer pays as it would have; withdrawn or changed before it is granted | Withdraw and change before the grant; a declined financing leaves the importer to settle | R1 (decline on a second file), R3 |
| M13 | An eBL under Murabaha: to the bank's order, passing to the importer only after the sale | Held until the sale (see M4) | R2 |
| M14 | Trust receipt: the documents released against the importer's trust receipt, repaid on its day | The importer signs the bank's trust receipt, then the bank releases | R3 |
| M15 | Acts that bind in law are signed (Sila's own rule, `SIGNED` in actions.ts): the bank's decision to finance, and above all the Murabaha sale, a contract of sale | Both are plain acts, unsigned; the shipping guarantee and the bank's release beside them are signed | R1: record both and read what the history keeps. Proposed: `answerFinancing` (granted) and `recordMurabahaSale` signed, by whoever records them |

## Areas no run had checked by hand (U)

The owner, 3 November: find what hasn't been checked, and check it by hand. Each area read on Test in English, Arabic
and at phone width.

| # | Area | What is checked | State |
|---|---|---|---|
| U1 | Public verification (`/verify/`) | by a document's number (any case, spaces), a bill of lading's, a bank set's reference, a file's (nothing), an unknown one, a fingerprint, a PDF chosen (a bank's request, a request for acceptance) | done: D76; minor: times shown without their zone (Kuwait time) to readers abroad |
| U2 | E-mails | every template a run sent, English and Arabic, as the mailbox shows it: subject, greeting, the link, the button | done: every distinct subject Test sent in two days read, and the bodies of a grouped update, a request for acceptance (D/A) and a credit's request for payment, both languages; D75, D80 |
| U3 | PDFs Sila makes | the bank set, the bank's request, the declaration sheet, the filing package, the integrity brief | done: the bank set and the filing package (D77–D79); October's integrity brief for Shuwaikh, its page and PDF (D89) |
| U4 | Sila for Customs | look-up by number, the check report inside the declaration, heads-up notices, the monthly brief, the join link | done (an audit officer seat on Test, Shuwaikh): pre-arrival, look-up by bill and by file, a file's pack, questions, library, integrity brief, officers and access; nothing wrong found but the notes below |
| U5 | Sila's admin | organisations, verification, reviews, mail, the outbox | done: overview, verification, screening, health, document rules, autofill, desks, audit log, suggestions |
| U6 | Team | inviting colleagues, roles, handing over the admin, a person leaving | read: the importer's and the broker's company and team pages; closing an account listed 40-odd files in one line (now five and "and N more"); inviting and handing over the admin by hand still to do in R18 |
| U7 | Broker's workspace | its desk, requests, the declaration sheet, the clerk | done: desk, files, requests, questions, team, papers, the declaration sheet |
| U8 | Notices and reminders | the bell, what is read, daily digest, overdue reminders | done: the importer's latest notices in both languages (D80, D85); the daily e-mails Test sent this morning to customs and Sila's admin, both languages (D90) |
| U9 | Phone width | each party's file screen at 390 px, both directions | done: the importer's, the bank's, the supplier's file and home, the broker's desk and sheet, customs' home and pack, in English and Arabic: no page wider than the screen, no failed request |

Notes from the audit, not defects (for the owner where marked):
- Lists show as many rows as fit the screen, from 4 to 20: on a laptop 900 px high that is 4 rows a page (customs'
  pre-arrival, the admin's 145 organisations over 37 pages). By design; the owner may want more rows (design).
- On Test the reader runs Sila's rules only (the model is off): the autofill page shows 25 % of a bill of lading's fields
  and 43 % of an air waybill's read as their senders then confirmed them. A quality figure to watch, not a fault.
- The floating "Suggestions" button covers the end of the last line of a side card on customs' file page (design).
- A new person at an organisation sees its desk's past notices as unread (customs: 57 on a first sign-in): notices are
  the desk's, by design.
- Banks hear about a file by e-mail, not in Sila's bell, by design; Gulf Bank had the e-mail for each amendment step.
- The importer's file overview doesn't say it waits on its bank for an amendment it asked (design, minor).
- A bank may send an amendment nobody asked of it in Sila (the bank's call; in practice it acts on the applicant's
  instruction, which may come outside Sila).
- `/api/dcsa/jwks` answers 404 while eBL exchange with other platforms is off (Test): the page takes it as off.
- Times on the public verification page are Kuwait time, without saying so, to readers abroad (design, minor).
- The shipping agent's screen, an eBL surrendered to it: the lead step and the card under it say the same sentence ("surrendered the eBL to you for delivery. Accept it once your charges are settled…"). The card could keep only its two buttons while the lead says it (design, minor).
- After the bank honoured and released the documents on R2b, the importer's "Your bank" space with Burgan Bank stays open to 3 Dec with "Send more": nothing more goes to the bank on this file (design, minor).

## Defects found

Numbered on from D66. Each: the run, what happened, the rule, the fix, its state.

| # | Run | What happened | Fix | State |
|---|---|---|---|---|
| D67 | Setting up the owner's line (3 Nov) | Sila's admin added a line to the directory, then at once its first person: refused with "Only Sila's staff add a person at a company with an account". The screen applies a command to its own copy first, and a new company there has an id the screen made up; the server never had that id. A few seconds later, with the server's copy loaded, the same add worked | A company (or anything) a command creates takes the server's id before anything else can be done to it: the store waits for the server's answer on commands that create, instead of making its own id; and an unknown company refused as such, not as "only Sila's staff" | fixed on the work branch (e1352946) |
| D68 | R1, SF-26-01112, the importer's Documents tab after asking for Murabaha (3 Nov) | The financing card says "Murabaha · Asked of your bank on 3 Nov 2026" while no bank is named on the file yet: nobody has been asked; the ask goes to the bank once it is named | Until a bank is named: "Asked as the file opened: it goes to your bank once you name it" | fixed on the work branch (e1352946) |
| D69 | R1, SF-26-01112/01113, the credit summary (M3) | First read wrongly: once a bank is named the summary calls for the "bill of lading to the order of" the bank (SF-26-01113: "to the order of Boubyan Bank"); the screen read before had no bank named yet. What remains is minor: under Murabaha the insurance line still reads "By Hawally, outside the credit", where the goods are the bank's while it owns them (AAOIFI SS 8 3/2/6–3/2/7: the customer may arrange it as the bank's agent, the bank bearing its cost) | Under Murabaha: "By Hawally for Boubyan Bank, while the bank owns the goods (Takaful where possible)". For the owner to decide: minor | revised: minor |
| D70 | R1 probe, SF-26-01112, Gulf Bank's seat (M4) | With the Murabaha granted and not sold, no credit issued and no document presented to it, the bank was offered "Endorse the bill to Hawally" on its file and did it, signed: "Released to Hawally · GB-REL-26-01112". After it, the sale can never be recorded (the documents count as released) and the bank's next step is still "Issue the letter of credit". The bank's "release of goods consigned to it" (`releaseGoods`) is the one release Sila doesn't hold for the Murabaha sale (`saleBeforeRelease`, as the bank's acts, the importer's record of a release and the eBL do); nor does it ask that the bank hold the original bills, which it endorses | Under Murabaha, `releaseGoods` waits for the sale, as the other releases do; and a paper bill is endorsed only once the originals reached the bank (received, or presented to it under the credit); its step says the sale comes first | fixed on the work branch (e1352946): held for the sale; the originals condition is the owner's call |
| D71 | R1 probe, SF-26-01112, importer's overview | "The goods are in, and the original bills of lading are still with your bank. Record a shipping guarantee": the bank had received nothing (no credit, no presentation). Under a credit `docsWithBank` counts the documents with the bank from the moment it is named until it settles | Say the originals are with the bank only once presented or received there; before that, that they are on their way from the seller | fixed on the work branch (e1352946) |
| D72 | R1 probe, SF-26-01112, each party's data (M7) | The importer's financing reaches every party's browser: the supplier's and the forwarder's links and the broker's seat all receive `financing` with the bank's reference (GB-MRB-26-01112), the day the price is payable and whether the bank has sold; the supplier's and forwarder's links also receive the bank's shipping guarantee. None shows them a card, but the data is theirs to read. The financing is the importer's and its bank's (as the bank's other records are kept from them in view.ts) | `financing` kept to the importer, its bank and Sila; the guarantee to the importer, its bank, the agent that delivers against it and the broker (as now, without the bank's name) | fixed on the work branch (e1352946) |
| D73 | R1, SF-26-01113 (M2) | The Murabaha sale is offered before the bank holds the original bill of lading: to the importer ("Has Boubyan Bank sold you the goods… Record it from the contract") as soon as the carrier's bill is on the file, nothing presented; to the bank ("Record your sale of the goods to the importer") once the scans are presented, the originals not yet sent. AAOIFI SS 8 3/1/1 and 3/2/4: the bank sells only after it holds the goods or the bill (constructive possession by receiving the bill of lading); a sale before it is void | The sale only once the bank holds the bill: a paper bill's originals received by the bank (or an eBL held by it); for the importer, the same (it records the bank's sale, which can't come sooner) | fixed on the work branch (e1352946) |
| D74 | R1, SF-26-01113, Boubyan Bank's link after honouring (M4, M6) | Under Murabaha, once the bank honours, its step is "Send Hawally your request for payment… Hawally settles on it through you", as for an unfinanced credit: under Murabaha the importer doesn't settle the credit, the bank sells it the goods on deferred terms. And the presentation offers "Documents released to the importer" before the sale: chosen and signed, it is then refused ("Record your Murabaha sale… first"). The importer never has a step to agree the sale (its "Agree Boubyan Bank's Murabaha sale" card comes only after a request for payment, which under Murabaha doesn't come) | Under Murabaha, once honoured the bank's step is "Sell the goods to Hawally under Murabaha" (its sale, then its release); the release act is offered only once sold, saying why until then; the importer's step: the bank's sale to it, under the contract's reference, to agree with the bank | fixed on the work branch (e1352946) |
| D75 | R2a, SF-26-01114, the supplier's account set-up (3 Nov, 03:32) | The supplier asked for its account from its link; the e-mail with the set-up link never came. Test sends through Gmail, which refused with "User-rate limit exceeded. Retry after 03:47" (Test queued some 1,560 e-mails in 24 hours, mostly the runs'). The outbox retried on its own schedule regardless (30 s, 1, 2, 4… min) and counted each refusal as one of a mail's eight tries: 49 e-mails on Test were given up for good that way overnight | A provider's sending limit (Gmail 429, or 403 for a rate or daily limit; Brevo 429) holds that e-mail and every one waiting until the time the provider names (its Retry-After, or Gmail's "Retry after" time; five minutes when it doesn't say, an hour at most), and the wait spends none of their tries. Test's volume itself, and whether Production sends from the same Gmail account, are for the owner (below) | fixed on the work branch |
| D76 | Audit, the public verification page (3 Nov) | A bank's request for acceptance under a collection D/A, checked from its PDF, shows as "Bank's request for payment" (CBK-IC-26-04471). The page names a document by its type alone, without its file's terms; and in the app itself the bank's document under a granted Murabaha or trust receipt shows in the documents list as "Bank's request for payment", where its steps call it the Murabaha contract or the trust receipt | Named by its file everywhere: `docOn` names the bank's document under a granted Murabaha "Murabaha contract" (عقد المرابحة) and under a trust receipt "Trust receipt" (إيصال الأمانة), as `requestName` does; the verification answer carries each document's name on its file (a request for acceptance, a Murabaha contract, a proforma invoice for goods of no commercial value) | fixed on the work branch |
| D77 | Audit, the PDF of R1's set to the bank (BDS-26-01113-…) | The cover names the beneficiary "Anadolu Trafo Elektrik Sanayi A.?. r1303": the standard PDF fonts lack the Turkish Ş, and every letter they lack prints as "?" (Ş, Ğ, ı, Ł, Č…: any Turkish, Polish or Czech supplier's name) | A Latin letter the fonts lack is written as its plain letter ("A.S."), as bank messages carry such names in SWIFT's character set; only what has no Latin letter (Arabic) stays "?" | fixed on the work branch |
| D78 | Audit, the same PDF | "Presented to: -" although the set went to Boubyan Bank: the row read a field only an older form of the set filled | The bank on the file the set was presented to, and the seller's own bank it went through ("Boubyan Bank, through Ziraat Bank") | fixed on the work branch |
| D79 | Audit, the same PDF (minor) | A document's number too long for its column breaks mid-number: "TRANSFORMERS-INV-130" over "31" | A number breaks after a hyphen or slash where one fits ("TRANSFORMERS-INV-" over "13031") | fixed on the work branch |
| D80 | Audit, e-mail subjects Test sent (U2) | Arabic verbs not agreeing with a feminine document's name: "قُدّم شهادة المنشأ", "قُدّم الفاتورة التجارية" (and "عاد … للتصحيح", "أُضيف … ووُقّع", "استُبدل …" for the same); and the overdue reminder "3 متأخر في SF-26-01048", with no noun | The verb agrees with the name's first word (a name ending in ة, or a plural of things, is feminine): "قُدّمت شهادة المنشأ", "قُدّم إذن التسليم"; the reminder "3 مستندات متأخرة في …", "مستند متأخر في …" | fixed on the work branch |
| D81 | R2a, SF-26-01115, Gulf Bank issuing the credit | The credit uploaded as a SWIFT MT700 print (tags ":20:", ":31C:", ":32B:"…, as banks' systems print the raw message) was read for 3 of its 12 fields: the issuing bank, the currency and the rules (40E). The number, date, amount, latest shipment, expiry, tolerance, partial shipments, presentation period, available with and the documents called for were left for the bank to type. Sila's own reading rules know the credit's fields by their names ("Documentary credit no.", "Date of expiry"), not by their SWIFT tags alone, nor SWIFT's six-figure dates (261103) | Read an MT700 and an MT707 by their tags as well: :20: number, :31C: date, :31D: expiry, :32B: currency and amount, :39A: tolerance, :41a: available with, :43P: partial shipments, :44C: latest shipment, :46A: documents, :48: presentation period, :26E: amendment number; SWIFT's YYMMDD dates read as dates where a tag says they are; a cover in "110 PCT" read as 110 %. R2a's own credit PDF now reads 10 of its fields (number, date, expiry, latest shipment, currency, amount, available with, rules, documents, cover) | fixed on the work branch |
| D82 | R2a, the amendment steps | Three wording slips: the bank's "Send an amendment" opens a form titled "Send a corrected version"; the importer's ask says the bank sees it "on its link" (Gulf Bank works in its seat); and the file's history logs each amendment first as "Letter of credit v2 resubmitted and signed", then as the amendment it is | The form titled "Send an amendment" for a credit's bank; "Your bank sees what you ask"; the amendment logged once, as the amendment | fixed on the work branch |
| D83 | R2a, the history and the supplier's notice | "Ege Beyaz … asked for 1 documents", and the same "1 documents" in four more places (the credit's notice to the seller, the signature check, the importer's step to send documents on, the bank's originals step) | A count of one reads "1 document" | fixed on the work branch |
| D84 | R2a, the supplier's screen in Arabic | "أضافه Hawally … كما استلمه خارج صلة" under the commercial invoice (feminine: أضافها … كما استلمها); and in the eBL step "انقلوه منها … فتصل إلى هذا الملف" (the eBL is masculine: فيصل) | Agreement with the document's name, as in D80 | fixed on the work branch |
| D85 | Audit, the importer's notices (U8) | "سند الشحن: يصدرها Arabian Sea Container Line في صلة": the bill of lading still takes the feminine pronoun of the word it replaced (بوليصة), here and in four more places (the importer's bill step "يصدرها … وتصل مسودتها", the approved draft "ويصدرها", the multimodal bill's note "يصدرها … وتغطي", the eBL switched to paper "بدلاً منها … يبقيها إلكترونية") | Masculine, as سند is: يصدره، مسودته، ويغطي، بدلاً منه، يبقيه إلكترونياً | fixed on the work branch |
| D86 | R2b, SF-26-01117, a credit with an eBL and a bank on its link | Sila presented the set to Burgan Bank as the eBL was issued; the eBL can pass only to a verified company, and the bank had no account. The supplier's step: "Waiting for Burgan Bank's account on Sila". The bank's link led with "Waiting for the eBL from Ege Beyaz…": each waits on the other, and what unblocks the file (the bank getting its account opened by Sila's team) was a card at the bottom of the bank's page | The bank's step, while the eBL can't reach it: "Open your account on Sila to receive the eBL", saying why and whom to write to; the card below stays as the how-to | fixed on the work branch |
| D87 | R2b, SF-26-01117, after the importer settled with Burgan Bank and the bank endorsed the eBL to Hawally (BB-TF-REL-22041) | The bank's goods card still read "Released to Ege Beyaz Eşya Sanayi A.Ş. r2204 · BB-TF-RET-22041": returning the refused documents with the eBL had recorded the goods as given up to the supplier, and that record is kept once, so the real release to the importer never showed. And after honouring, the bank's eBL card still offered "Return to Ege … the bank refused the documents" | The eBL back with the bank after a return re-opens its hold on the goods, so the release to the importer is what is recorded; a bank that has honoured the documents presented to it is no longer offered the return (UCP 600 Art. 15, 16) | fixed on the work branch |
| D88 | R2b, the shipping agent's screen after arrival | The agent's dates card read "Arrives 3 Nov 2026." on the day the goods arrived, where the file's header reads "Arrived 3 Nov 2026" | A day passed reads "Arrived" (and "Shipped"), as the header says it | fixed on the work branch |
| D89 | Audit, customs' integrity brief for October (BRF-SHUWAIKH-2026-10, its PDF) (U3) | "Shared before arrival, on average: -1 days": the files were shared, on average, a day after the goods arrived; the brief's page would say "Files were sent -1 days before arrival on average" | "1 day after arrival" (and "On the day of arrival" at nought), on the PDF and the page, in English and Arabic | fixed on the work branch |
| D90 | Audit, the daily e-mail Test sent Sila's admin at 07:06 (U8) | "What's new for you on Sila (13)" over 12 lines and "and 38 more": the count was of the lines shown, not of the 50 things new; and "Possible sanctions match: Shenzhen Huaxin … and 3 more" listed twice, the same finding from the same check run twice | The count is of what is new (50); the same news said once | fixed on the work branch |
| D91 | R3, SF-26-01118, the importer's step before the supplier answered the order | "Meanwhile Anadolu … is sending its documents" while the order was still unanswered, and the same line shown to parties other than the importer and its broker | Said only once the order is accepted, and only to the importer and its broker | fixed on the work branch |
| D92 | R3, the importer's screen after asking Gulf Bank for the credit | Nothing said the importer was waiting for the bank to issue the credit it had asked for (O13) | "Waiting for Gulf Bank to issue the letter of credit" among the asks it waits on | fixed on the work branch |
| D93 | R3, Sila's check against the credit after shipment | The dates rows read as fragments ("shipped 8 Oct 2026, by 15 Dec 2026") | "The bill of lading shows shipment on 8 Oct 2026, and the latest shipment date is 15 Dec 2026"; the late presentation "… and the documents are presented 26 days later"; no semicolons | fixed on the work branch |
| D94 | R3, the supplier's step with the presentation held by Sila's check | A title with a count of "problems" and a body of joined fragments, legal references in brackets | "Sila found 2 problems before presenting to Gulf Bank", each problem a sentence, then what to do: correct, have the credit amended, or present as they are and the bank decides | fixed on the work branch |
| D95 | R3, the supplier's originals step after the last day to present | "Send them by courier to reach it by 29 Oct 2026", a day already gone | "Send them by courier now, as they were due by 29 Oct 2026" | fixed on the work branch |
| D96 | R3, the supplier waiting with the originals on their way | The wait's title didn't say what it waited for | "Waiting for Gulf Bank to receive the originals" | fixed on the work branch |
| D97 | R3, the set's line on the bank's and the importer's pages | Fragments joined with semicolons | "Presented to Gulf Bank on 3 Nov 2026. Originals sent by DHL Express on 3 Nov 2026" | fixed on the work branch |
| D98 | R3, the importer's waiver step | The refusal's reference in brackets in a sentence | "Its reference is GB-DC-26-0311-RF." | fixed on the work branch |
| D99 | R3, the credit read from its MT700 print | Fields 48 (days to present), 43P (partial shipments) and 39A (tolerance) left for the bank to type, though the form asks them and the print states them | Read from their tags, sure as every tag is; the reader's version moves so credits are read afresh | fixed on the work branch |
| D100 | R3, the importer's header after the waiver and the honour | "Problems to fix" stayed, from Sila's check against the credit: a sale's matter the bank had already decided on | The check against the credit stays on the documents tab and never sets the declaration's stage | fixed on the work branch |
| D101 | R3, Gulf Bank sending the import loan's trust receipt | Its panel said "Upload the request … Hawally settles on it through you"; the form named it "Bank's request for payment" with "Amount it asks" and "To pay or accept by"; after it, "Open the request" and "Send a new request" | Named as the trust receipt throughout: "Upload the trust receipt", what it is in one line, "Amount of the trust receipt", "Loan repaid by", "Open the trust receipt"; the Murabaha contract likewise | fixed on the work branch |
| D102 | R3, the importer's e-mails from Gulf Bank under the import loan | "It sends you its request for payment, and releases the documents once you have settled", then "settle USD 184,000 … mark it settled" | "It sends you its trust receipt, and releases the documents to you once you have signed it"; the next: "sign its trust receipt for USD 184,000 … mark it signed … You repay the loan by 15 Mar 2027" (Murabaha likewise) | fixed on the work branch |
| D103 | R3, the importer's step with the trust receipt in | "Then sign Gulf Bank's trust receipt for USD 184,000 by 15 Mar 2027": the loan's repayment day read as a day to sign by | The trust receipt is signed now; 15 Mar 2027 is said as the day the loan is repaid | fixed on the work branch |
| D104 | R3, Gulf Bank after Hawally signed | "Hawally marked the request as settled"; the step "marked your request as paid … Once the funds are with you, record the release"; the goods card "usually once it has settled under the credit": no funds come under a loan | "marked the trust receipt signed"; "Release the documents to it against the trust receipt"; "usually once it has signed your trust receipt" | fixed on the work branch |
| D105 | R3, the supplier after the bank honoured on the waiver and released | "Nothing needed from you right now. Everything asked of you is in": not a word of the bank's decision or of its payment (O13) | The supplier reads the bank's last act with its reference and day, and that payment comes through its bank | fixed on the work branch |
| D106 | R3, the importer waiting for the delivery order | "Message Doha Port Test Clearance": the broker, not the agent it waits for | The message goes to whoever the step waits for, where it can be reached | fixed on the work branch |
| D107 | R3, Gulf Bank endorsing the bill from its goods card | The endorsement recorded only the goods' release; the bank's step still asked it to record the documents' release, one hand-over in two acts | Endorsing the bill once the bank took the documents up records their release with it (releasing the documents already released the goods) | fixed on the work branch |
| D108 | R4, the new-shipment wizard with Murabaha chosen | "What this means for the file" said nothing of the financing chosen | One line on it: with Murabaha, the supplier accepts subject to the bank's financing, the bank decides it, buys the goods and sells them on deferred payment (the import loan likewise) | fixed on the work branch |
| D109 | R4, the importer's key facts | The financing chosen with the file showed nowhere in them | A "Financing" row (Murabaha, or the import loan), for the importer and its bank only | fixed on the work branch |
| D110 | R4, SF-26-01119 just opened | The importer's lead was "Waiting for Doha Port … to accept shipment SF-26-01119"; the supplier's unanswered order, the file's first wait, wasn't said anywhere (O13) | The order is among the importer's open asks until the supplier answers it or sends a document: "Waiting for Al Watania … to accept your order", oldest first. A body's ban on the goods still leads, the asks in lines under it | fixed on the work branch |
| D111 | R4, naming the bank with Murabaha chosen | The step and the dialog spoke only of the credit; the dialog's Arabic said "فاحصل" (singular) | Both say the bank is asked for the financing at the same time and decides it under its own reference; "فاحصلوا" | fixed on the work branch |
| D112 | Audit, a document's "What it needs" in Arabic | "احصل عليها"، "عبّئه"، "أمّن البضاعة"، "تقدّم إلى الهيئة": singular imperatives among plural ones | The plural of respect throughout | fixed on the work branch |
| D113 | R4, the proforma's autofill | Its number, printed under "Proforma no.", wasn't read | The reader takes "Proforma no.", "Pro forma no." and "PI No." as the invoice's number label | fixed on the work branch |
| D114 | R4, Gulf Bank deciding the Murabaha and recording the sale | "You buy the goods, with the transport document made out to your order": by road the consignment note isn't made out to order | By sea, "the bill of lading made out to your order"; by air and road, "consigned to you on the air waybill (road consignment note)" | fixed on the work branch |
| D115 | R4, the supplier's documents list | A returned document's button read "Fix" where its step reads "Send a correction" | "Send a correction" everywhere | fixed on the work branch |
| D116 | R4, presenting again after a refusal the bank held the documents under | The supplier was asked to courier all three originals again; the bank still held the invoice's and the certificate's (UCP 600 Art. 16(c)(iii)(a)) | The new set records what the bank already holds; the supplier is asked only for the corrected document's original ("Send Gulf Bank the corrected original") | fixed on the work branch |
| D117 | R4, Gulf Bank after the Murabaha sale | "Hawally marked your request as paid. Once the funds are with you…", and the goods card "usually once it has settled under the credit": the price is deferred | "You sold the goods to Hawally under Murabaha, contract …, on …. Release the documents to it"; "usually once it has agreed your Murabaha sale" | fixed on the work branch |
| D118 | R4, the wizard for a further shipment under the credit | The summary asked the supplier for its proforma and the importer to ask its bank for the credit; the side list showed a proforma | The supplier is asked for what it ships and presents under the credit; the importer's copy of the credit goes on the file from the first | fixed on the work branch |
| D119 | R4, SF-26-01120, a further shipment with Murabaha | Gulf Bank was told "Decide Hawally's financing" but had no space on the file to decide it, and the "Decide" link led nowhere | The file gives the bank its own space, as on the first, and asks it for this shipment's financing | fixed on the work branch |
| D120 | R4, the supplier on SF-26-01120 | It led with "Waiting for … bank to agree the financing … and the letter of credit follows", with the credit in and the originals due | No wait on the financing once the credit is on the file | fixed on the work branch |
| D121 | R4, the importer's declaration step on GCC goods | "Exempt from duty? Record the exemption" offered on goods with no duty to pay | Offered only where duty is due | fixed on the work branch |
| D122 | R4, the broker's declaration sheet | "Sila's duty estimate: none: GCC origin, certificate …" | "None, as the goods are of GCC origin under certificate …" | fixed on the work branch |
| D123 | R5, SF-26-01121, the collecting bank takes the collection on | Its step says "Agree to handle it with your reference", but the button records the acceptance with no reference | A field for its own reference for the collection, recorded with the acceptance and told to both parties | fixed on the work branch |
| D124 | R5, the new file, the supplier's collection instruction, the G-mark | Semicolons in the Incoterm choices ("…to Kuwait; you insure the goods"), the instruction's summary ("…; charges for the importer; no protest; …") and the G-mark's description | Short sentences or a comma. The instruction mentions protest only where there is a draft to protest | fixed on the work branch |
| D125 | R5, SF-26-01121, the line issues the eBL | Once the shipper approved the draft, its on-board day (8 Nov, as planned) was locked, and the eBL could not be issued until that day, though the goods were loaded earlier | The line states the day the goods actually went on board as it issues (never a day to come), and the file's dates follow (UCP 600 Art. 20(a)(ii)) | fixed on the work branch. The release run found the server's command list hadn't the new day on board, so the eBL wasn't issued: added, with a test |
| D126 | R5, SF-26-01122, Gulf Bank named for a collection with Murabaha | Its step led with "Handle the collection" while the Murabaha it was asked for sat undecided below | It leads with deciding the financing, as under a credit: whether it buys the goods decides what it collects | fixed on the work branch |
| D127 | R5, SF-26-01122, Murabaha granted under a collection against payment | Everything read as a plain collection: "Upload the request for payment", "Hawally's payment, and the documents released", "pay"; the financing worked only under a credit | Financing under a collection against payment reads as under a credit: the bank's Murabaha contract (or trust receipt), its sale, the release after it, the importer's notice ("Gulf Bank buys the goods on … documents: agree its Murabaha sale"), the proceeds from the financing | fixed on the work branch |
| D128 | R5, SF-26-01122, the supplier passing the eBL | It was offered to endorse the eBL to the importer directly, ahead of the banks, though Gulf Bank was financing the goods (under Murabaha it is the buyer) | While the bank finances the goods, the shipper's next holder is the bank, never the importer ahead of it | fixed on the work branch |
| D129 | R6, SF-26-01123, the supplier's documents all in, the collecting bank yet to take the collection on | The supplier read "Nothing needed from you right now. Your documents are in. Hawally and Doha Port take it from here", though its payment rests on the collection that hasn't started | "Your documents are in. They go to Commercial Bank of Kuwait for collection once it agrees to handle it, and it presents them to Hawally for acceptance of your draft" | fixed on the work branch |
| D130 | R6, SF-26-01123, the collecting bank sends its request under documents against acceptance | The form titled "Request for acceptance" named the document "Bank's request for payment" | The form names the bank's document as what it is: request for payment or for acceptance, trust receipt, Murabaha contract | fixed on the work branch |
| D131 | R6, the importer won't pay the accepted draft at maturity | "Hawally won't pay the draft when it falls due" on its due day, and "While Commercial Bank of Kuwait holds the documents you can still pay", though under acceptance the documents went to the importer with its acceptance | "Hawally won't pay the accepted draft", and "While Commercial Bank of Kuwait holds the accepted draft you can still pay it" | fixed on the work branch |
| D132 | R6, the accepted draft protested and returned to the seller | The importer read that the bank "told Foshan, which decides what happens next", with the draft already back. (The seller's "nothing needed" on Test is fixed in the pending release: the work branch gives "Commercial Bank of Kuwait returned the accepted draft unpaid … protested") | "The accepted draft went back to Foshan unpaid. Commercial Bank of Kuwait returned it on 4 Nov 2026, protested … You took the documents on your acceptance, so Foshan pursues the draft with you outside Sila" | fixed on the work branch |
| D133 | R5, SF-26-01121, the line issues the eBL with the day the goods went on board | Changing the day in the issue box left the preview "As it will be issued" and the read-only form at the draft's day, and the signature didn't show the day being signed. The Arabic note's verb didn't agree with سند | The preview and the form show the day being issued, the signature lists it, and the Arabic agrees | fixed on the work branch |
| D134 | R5, the supplier holding the eBL under a collection | The step said "Transfer it to Commercial Bank of Kuwait" while the eBL card said "Endorse to" | The step takes the card's verb by the bill's form: endorse, hand over, or transfer | fixed on the work branch |
| D135 | R5, Commercial Bank of Kuwait after recording the documents unpaid | The bank's page crashed ("This page couldn't load") until the seller gave its instruction: on an eBL file there was nothing left to record, and the empty choice was still drawn | Nothing is drawn when there is nothing to record. The page loads | fixed on the work branch (Test until the release: the seller's instruction makes it load) |
| D136 | R5, the bank returning the eBL unpaid | Returning the eBL from its card moved the title back but left the documents waiting to be returned, so the bank acted twice | Returning the eBL records the documents returned with it, under the one reference, as recording the return returns the eBL. Test added | fixed on the work branch |
| D137 | R5, the importer refusing the documents | After the refusal the panel still led with "Pay USD 54,000 by 11 Nov". The reason's label carried a bracket | The refusal leads ("You refused on 4 Nov. While Commercial Bank of Kuwait holds the documents you can still pay"), then how to pay. The label is "Why you refuse them" with the readers on a line below | fixed on the work branch |
| D138 | R5, the seller after the bank returned the eBL | The eBL card still said "Pass it to the bank with the documents" | "Commercial Bank of Kuwait returned it to you with the documents on 4 Nov. Pass it on once you agree with Hawally how the goods are paid for." | fixed on the work branch |
| D139 | R5, every bank and importer screen read | Twelve sentences still joined by a semicolon ("…came in; Ege Beyaz signed each", "Found; 2 documents have a newer version", "Register your brokerage here; …") and the eBL Rulebook note's bracket | Each split into two sentences | fixed on the work branch |
| D140 | R5, SF-26-01122, Gulf Bank sends its Murabaha contract | The signature listed "With it: The documents, presented for payment" | "The documents, for your Murabaha sale", or "released against the trust receipt" | fixed on the work branch |
| D141 | R5, the importer under Murabaha on a collection against payment | Its step ended "Then pay Gulf Bank USD 37,080 for the documents": the collection's step had no financed case | "Agree Gulf Bank's Murabaha sale", the financing said once, "Then mark it agreed on the contract". Once marked: "Gulf Bank releases the documents to you". Test added | fixed on the work branch |
| D142 | R5, the importer's panel for the Murabaha contract | The button read "Mark it paid" under "Then mark it agreed", and the history read "Presented to you for payment" | "Mark it agreed" ("Mark it signed" for a trust receipt), and "Presented to you with the bank's Murabaha contract" | fixed on the work branch |
| D143 | R5, Gulf Bank recording its sale | "You hold the goods under the bill of lading made out to your order", though the eBL was to the shipper's order and endorsed to the bank | "You hold the goods with the eBL, endorsed to you" | fixed on the work branch |
| D144 | R5, Gulf Bank remitting to the seller | "Hawally paid (GB-REL-26-01122). Remit the proceeds", though under Murabaha the importer paid nothing | "You bought the goods on Ege Beyaz's documents and sold them to Hawally under Murabaha. Remit the proceeds…" (a trust receipt: "Hawally signed your trust receipt, and your import loan pays for the documents"). Test added | fixed on the work branch |
| D145 | R6, SF-26-01124, the seller instructs the collecting bank to release the documents free of payment | The only release offered was "to another party". Naming the importer there told the importer "Commercial Bank of Kuwait released the documents to another party… The collection with you has ended… close the file", and its declaration was blocked, though the plan agreed for R6 releases the goods to the importer free of payment | "Release to a party you name" offers the importer itself or another party. Released to the importer, it has the documents and the goods as on payment: its import carries on, the broker is told, and it hears "released the documents to you, free of payment". The act reads "Released on the seller's instruction". Test added | fixed on the work branch. On Test this file went the old way: R6's last step is run again on a new file after the release |
| D146 | R6, the seller's instruction form | Labels with brackets: "Release to (name, and where)", "Against payment of (USD), optional", "New amount (USD)" | "Its name and address", "Against payment, USD, optional", "New amount, USD" | fixed on the work branch |
| D147 | R6, the reader on the supplier's papers | The proforma's number under "Proforma no.", the invoice's marks on their own line, and the air waybill's flight, packages and weight written in a sentence were left empty for the supplier to type | Noted: the supplier filled them, as the reader leaves to the sender what it can't read with confidence. (The air waybill's number was missed because the run's own print labelled it "Certificate no.": the run's tool, not Sila) | observed, nothing to change |
| D148 | R7, SF-26-01125, the bank's page once it declined the collection | A blank page: the file was no longer the bank's to see, and the page waited for it for ever | The page asks for the file once its state is in, then says the shipment isn't found | fixed on the work branch |
| D149 | R7, the importer's step on a collection just opened | "Meanwhile Ege Beyaz is sending its documents" while Ege Beyaz hadn't accepted the order: the document step built its own sentence | The step shares the worked-out one: "Meanwhile Ege Beyaz reads your order". Test added | fixed on the work branch |
| D150 | R7, the importer after naming its bank | What it waited on listed the supplier and the broker but not the bank's answer to the collection | "Waiting for Gulf Bank to agree to handle the collection" until it answers. Test added | fixed on the work branch |
| D151 | R7, CBK declining, and the decline and refusal reasons elsewhere | Labels with brackets: "Why you decline it (Hawally reads this)" on four forms | "Why you decline it", with "Hawally reads it." beside it | fixed on the work branch |
| D152 | R7, the seller's collection instruction step against payment | "…who bears the charges, whether the draft is protested and what the bank does…" with no draft on the file | Protest named only against acceptance, where there is a draft | fixed on the work branch |
| D153 | R7, Gulf Bank returning the documents on the seller's standing instruction | "Ege Beyaz's collection instruction says so" | "Ege Beyaz's collection instruction says to return the documents if they aren't paid" (or to have the draft protested and the documents returned) | fixed on the work branch |
| D154 | R8, the importer paying in advance (SF-26-01126) | The step's "I have paid" led to a card the importer's file never showed (since 1 November): only the upload of the MT103 worked | The card under the next step takes the day; once said, the step alone says what waits | fixed on the work branch |
| D155 | R8, the importer's MT103 | The reader took only its number and date: the currency, the amount and the account paid into, which its form asks and the check against the proforma uses, were never asked of it | The reader reads them (32A, 59); the sender confirms as for any field | fixed on the work branch |
| D156 | R8, the line's eBL draft (SF-26-01126) | A volume the line hadn't stated showed as 0 in the form and printed as 0 m³ on the bill | Left blank until stated, as the DCSA record already leaves it out | fixed on the work branch |
| D157 | R8, the line issuing a straight eBL | The signing window and the issued bill called it an "eBL to order", and the window said it went to the consignee, though Sila issues every eBL to its shipper | Named a straight eBL (its line in the choice says it passes by hand-over); the window names the shipper it is issued to | fixed on the work branch |
| D158 | R8, the seller holding a straight eBL, paid in advance | "You were paid in advance, so endorse the eBL to Hawally": D134 chose the verb by the eBL's form only under a credit or a collection | The same verb as the eBL card under advance payment and open account too: transfer a straight eBL, hand over one to a named party's order, endorse the rest | fixed on the work branch |
| D159 | R8, the seller holding a straight eBL made out to Hawally | It was offered "Surrender for delivery", and the action checked only that it held the eBL | Only the holder entitled to the goods surrenders for delivery: a straight eBL's consignee, one to a named party's order once it reached that party (Maritime Law, Art. 178); the shipper passes it on first | fixed on the work branch |

## Questions for the owner, answered from practice (3 Nov, night)

Sources: AAOIFI Shari'ah Standard No. 8 (revised), clauses as numbered; Kuwaiti banks' own credit forms (KFH's credit
under Wakala; Gulf Bank's credit application; Al Ahli Bank of Kuwait's 2026 credit terms); SAB's Islamic trade terms; studies of
Islamic credits in Malaysia and Pakistan (MDPI JRFM 15/9/373; Al-Qantara journal); carriers' and P&I guidance on bills of
lading (ITIC, Omnitrans, Loc HM).

1. **When may Murabaha be asked? (M1)** Practice: the bank must buy the goods itself, or through the importer as its
   agent appointed beforehand (Wakala); once the importer has bought them for itself, the bank can't own them and no
   Murabaha is possible on those goods (AAOIFI 2/2/1, 2/2/2, 3/1/3; the Malaysian study: "if the importer has already
   purchased the goods from the exporter before approaching the bank, the bank cannot be the owner"). Banks then offer
   other financing (a trust receipt; or cash by commodity Murabaha, which isn't a sale of these goods). In Sila the sale
   between importer and supplier is concluded when the supplier accepts the importer's order. **Recommendation**: Murabaha
   asked at opening or until the supplier accepts the order (the importer then orders as the bank's agent); after that the
   card offers the trust receipt only and says why. (Lenient alternative: until the credit is issued, reading the credit's
   issue as the agent's acceptance; weaker under 2/2/1.)
2. **A shipping guarantee before the sale? (M5)** Practice allows it: the goods may reach the importer before the
   documents, the importer taking delivery as the bank's agent (Wakala), and the bank then sells them by Murabaha on that
   actual possession (SAB: "once we have constructive possession (arrival of documents) or actual possession (arrival of
   goods), we sell"; the Pakistani banks: "the customer gets the goods released on behalf of the bank, then the Murabaha
   contract"). The agent may not use or sell the goods until the bank has sold them (AAOIFI 3/1/3, clarification).
   **Recommendation**: keep the guarantee under Murabaha; the guarantee's record says the importer takes delivery as the
   bank's agent; delivered against it, the bank holds the goods (`bankHoldsGoods`) and its sale is due at once, before the
   importer uses or sells them; the documents' release follows the sale.
3. **Sign the grant and the sale? (M15)** Practice: the Murabaha sale is a contract by offer and acceptance in writing,
   signed by both (AAOIFI 4/1 and its appendices: the customer's offer to purchase, the bank's acceptance); the bank's
   financing is its signed facility letter. Sila's own rule signs every act that binds in law, as it does the guarantee and
   the release recorded beside them. **Recommendation**: the Murabaha sale signed by whoever records it (the bank, or the
   importer from the contract); the bank's grant signed too.
4. **Endorse a paper bill only once the bank holds it? (D70, second part)** Practice: a bill made out to the order of a
   bank is released only on the original endorsed by that bank; a carrier takes no unendorsed or missing original (it
   asks for a bank indemnity instead) (ITIC's cargo-release guidance; Omnitrans; Loc HM). A bank can't endorse a bill it
   doesn't hold. By air, road or sea waybill (not documents of title) the bank gives its release letter to the carrier
   without any original. **Recommendation**: "Endorse the bill to the importer" only once the bank holds the originals
   (received on what was presented to it); until then its card says so and points to the shipping guarantee. The release
   letter for non-negotiable documents stays as it is.
5. **The insurance line under Murabaha (D69)** Practice in Kuwait: on FOB, FAS or CFR the applicant insures locally with
   a named Kuwaiti insurer and lodges the policy with its bank within 7 days of the credit (Gulf Bank's form) or 15 days
   (Al Ahli Bank of Kuwait's terms), assignable or in the bank's favour; otherwise the bank insures and debits the premium.
   Under Murabaha the insurance is the bank's as owner, Takaful wherever possible, arranged by the importer as its agent at
   the bank's cost (AAOIFI 3/2/6, 3/2/7). **Recommendation**: the credit summary's insurance line says "By Hawally in Kuwait,
   the policy to Gulf Bank within 7 days, in its favour" (and under Murabaha "for Boubyan Bank while it owns the goods,
   Takaful where possible"); and the bank may ask the importer for the policy on the file, as it asks for any document.

6. **Originals under eUCP (R3)** Practice: under eUCP 2.1 a credit may be presented in electronic records, paper
   documents or both; an electronic record is presented by sending it, and only documents on paper are sent on paper
   (eUCP 2.1 Art. e6, e8). Sila asked Anadolu for the paper originals of all six documents by courier, though five were
   signed and presented in Sila. **Recommendation**: under eUCP, the courier step asks only for the documents that exist
   on paper (here the bill of lading, issued on paper); the rest stand as presented.

7. **The consignee a credit calls for (R4)** Sila's own summary of the credit tells the bank to call for the transport
   document consigned to it, and the check that holds a presentation passes one consigned to the importer: on
   SF-26-01119 the CMR named Hawally, went to Gulf Bank unheld, and the bank refused it. Practice varies: most credits
   call for the bill to the issuing bank's order or the waybill consigned to it; some, by road, consign to the applicant
   (KFH's practice, M10). **Recommendation**: the credit form takes "Consignee the credit calls for" (the issuing bank,
   to its order, or the applicant), read from field 46A; Sila's check holds a presentation whose transport document
   names another, as it holds any other term the credit sets.

8. **Interest on a collection (R7)** URC 522 Art. 20 and 4(b)(ix): interest is collected only where the collection
   instruction asks for it, with its rate, its period and its basis (360 or 365 days), and says whether it may be waived.
   By default it may be: the drawee refusing it, the presenting bank releases the documents without it; only an express
   "not to be waived" makes the bank hold them (Art. 20(c)). Charges work the same way (Art. 21, 4(b)(viii)). Islamic
   banks don't collect interest. **Recommendation**: an optional interest line in the seller's collection instruction
   (rate, from and to, basis, waivable or not, waivable by default), and "may not be waived" beside the charges; not
   offered when the bank finances the goods.
9. **A draft against payment (R7)** URC 522 Art. 2 and 24: a collection is commercial documents with or without a
   financial document; protest only where instructed, at the seller's cost. Against payment the sight draft is often left
   out (stamp duty in some countries, and it adds little: a drawee isn't bound by a draft it hasn't accepted); a remitting
   bank that buys the bill wants one, with protest, to keep recourse. **Recommendation**: "A sight draft goes with the
   documents" in the instruction, off by default; on, the draft is asked and protest is offered, off by default.

Owner, 4 November, on the brackets: no rule bans them; they are used where they are needed. The labels and the
Rulebook note changed only to drop a bracket (D137's label, D139's note, D146's amounts, D151) are back as they were.

## The owner's decisions of 3 November (morning), to build

Practice questions are investigated and brought to the owner as proposals; nothing is built until the owner approves.

| # | Decision | State |
|---|---|---|
| O1 | Financing is chosen once, with the file's set-up (payment screen), and stays fixed: no financing card on an open file | built on the work branch |
| O2 | Murabaha file: the supplier accepts the order "subject to the bank's financing; the purchase is made through the bank once it agrees", then sends its proforma; the importer asks its bank; the bank records its yes (or the importer, uploading the bank's approval letter, seen by the importer and the bank only); the acceptance then stands firm and the credit follows. The supplier's screen: "Waiting for Hawally's bank to agree the financing", then "Your acceptance is now firm" | built on the work branch |
| O3 | The bank declines the Murabaha: the importer names another bank (the acceptance and proforma carry over) or starts a new file (this one closes; the supplier is told) | built on the work branch |
| O4 | Shipping guarantee under Murabaha: the importer collects the goods as the bank's agent; the bank's sale is due as soon as they are collected; the importer is told not to use or sell them before the sale | built on the work branch |
| O5 | A paper bill to the bank's order: the bank endorses it only once it holds the originals; until then its card says so, and the importer is pointed to the shipping guarantee if the goods arrive first | built on the work branch |
| O6 | The credit summary's insurance line: "By Hawally; the policy to Gulf Bank, in its favour"; under Murabaha "By Hawally for Boubyan Bank, while the bank owns the goods" | built on the work branch |
| O7 | Lists: at least 10 rows a page, the page scrolling | built on the work branch |
| O8 | The bank's list of sets: "Waiting for the eBL" / "Waiting for the originals" until they are in (the decision itself already waits) | built on the work branch |
| O9 | Times in each person's own time zone (browser, changeable in their settings), the zone named; e-mails in the recipient's; PDFs say Kuwait time; deadlines stay Kuwait days | built on the work branch |
| O10 | A document returned for correction: "Returned by Burgan Bank · present again by [the credit's last day to present]" | built on the work branch |
| O11 | The agent's surrender card: the sentence once, in the lead step | built on the work branch |
| O12 | The importer's space with its bank: "Finished" once the bank's part is done, no "Send more" | built on the work branch |
| O13 | Every screen shows the exact current status: what the party asked others for and still waits on (a document asked or sent back, the credit's amendment, the bank's financing decision, the broker named, a change to the order, a payment to confirm), dated. With nothing of its own to do the oldest leads; with a step of its own, a line each under it | built on the work branch |
| O14 | No extra signing of the Murabaha grant or sale in Sila (M15); the Suggestions button stays | settled |
| O15 | Brokers invite only: a broker opens no shipment for a client. Its desk leads with "Invite a client"; the client opens its own files and names its broker on them. Files a broker opened before carry on | built on the work branch |

## Log

- 3 Nov: plan written; wave 1 starts with R1 once batch G is on Test.
- 3 Nov, R1 probe on SF-26-01112 (Gulf Bank in its seat; no credit issued, the bill to the bank's order, the goods in):
  - M8 confirmed: the bank's grant form reads "Repaid by (optional)"; the card after it, "Granted by Gulf Bank, reference GB-MRB-26-01112, repaid by 3 Mar 2027".
  - M15 confirmed: the grant is a plain "Record it", unsigned.
  - M2: the bank isn't offered the sale until it sees the transport document (it sees none not presented to it); the importer is (to verify on SF-26-01113 once presented).
  - M5 confirmed: the importer recorded Gulf Bank's shipping guarantee GB-SG-26-01112, signed, with the Murabaha granted and not sold; the delivery order is now "against Gulf Bank's shipping guarantee".
  - M7 confirmed: D72 (the supplier, the forwarder and the broker receive the financing, its reference and its day).
  - M4 fails on one path: D70 (the bank's endorsement of the bill to the importer, before the sale, and before it held the bills).
  - D71: "the original bills of lading are still with your bank" with nothing presented.
  - The bank's step leads with "Decide Hawally's financing" before the credit, in practice's order, and says what Murabaha is in one line: right.
- 3 Nov, R1 on SF-26-01113 (Boubyan Bank on its link, an Islamic bank new to Sila):
  - In practice's order: the importer asks for Murabaha as the file opens; the bank's link leads with deciding it (granted, TRANSFORMERS-MRB-13031) before it issues the credit (GB-ILC-26-013031); the supplier's documents presented as scans; the originals sent by courier and received (examined by the fifth banking day, Kuwait's Sunday to Thursday: right); honoured, signed; the sale (BBK-MRB-CTR-13031); the documents released, signed, the bill endorsed by the same act.
  - D73 (the sale offered before the bank holds the bill: to the importer from the bill's issue, to the bank from the scans), D74 (after honouring: a request for payment, not the sale; release offered before it), D71 again ("still with your bank" with the originals at DHL).
  - Right: the bank's release before the sale refused with a clear reason; one release covers the documents and the bill.
  - M9 by construction: Sila keeps no Murabaha price; the declaration is made from the supplier's invoice.
  - The agent's delivery-order step doesn't say the bank endorsed the bill to the importer (its notice does): minor.
- 3 Nov, M1 and M12 on SF-26-01089 (credit already issued by Gulf Bank for the importer's own account): Sila took the Murabaha asked then (M1 confirmed); Gulf Bank declined it in its seat with its reason, shown to both (M12 right), and the importer may ask again.
- 4 Nov, R3 on SF-26-01118 (credit with its own terms under eUCP, Gulf Bank in its seat, an import loan against a trust receipt):
  - Right: Sila's check held the late, discrepant presentation and said why; the supplier presented as they were; Gulf Bank refused with its reasons and held for the waiver; the importer waived; the bank honoured on it; the trust receipt was sent, signed and the documents released; CITRA's approval for another model was caught and corrected.
  - D91–D107 above, all plain bugs, fixed on the work branch.
  - For the owner: under eUCP Sila asks the supplier for paper originals of all six documents by courier (question 6 below).
  - Stopped at the arrival: the agent named on the file is the owner's own, in the owner's seat; its delivery order and the declaration go with R17.
- 4 Nov, R4 on SF-26-01119 and SF-26-01120 (credit by road through Nuwaiseeb, Murabaha, two shipments under one credit):
  - Right: Murabaha asked with the file and decided by Gulf Bank before the credit; the supplier accepts subject to it; the credit read from its MT700; the bank's refusal named the CMR and sent it back for correction; the corrected one presented again; the sale recorded before the release; the second file opened under the same credit with no proforma and its invoice within the USD 66,000 left; GCC origin duty-free on the sheet.
  - D108–D122 above, all plain bugs, fixed on the work branch; question 7 for the owner.
