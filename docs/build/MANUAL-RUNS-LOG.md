# Manual runs log (MANUAL-RUNS.md)

Each run: what it is, what was done by hand (every action, as which party), what each screen said where it matters,
and its findings (M-numbers). Set-up before each run (not part of the run): the local copy reset to an empty database,
and the companies every run shares (customs at Shuwaikh with its head, an officer and the pre-arrival desk; the brokerage
Al-Waha with its broker and clerk; the importer Bayan Foods Trading with its manager and a colleague; the brokerage
appointed) registered, verified and appointed by the set-up script (web/tests/e2e-live/parties.cjs). Those screens are
read by hand once, in the pass over the screens outside a file. Everything from opening the shipment on is by hand.

## Run 1: open account, sea, paper bill to the shipper's order, CFR Shuwaikh, LED lamps and ceiling fittings (KUCAS), China

File SF-26-01001, 15 November. Done by hand, in this order: the importer (Reem) opened the file in the wizard (new
supplier by e-mail, goods found by search, value, sea, CFR, open account, paper bill, Shuwaikh, its appointed broker,
documents sent on by hand); the broker (Khalid) read the request and accepted; the supplier (Chen Hao, on its link)
accepted the order, sent the proforma (reader filled 13 fields, all right), gave the dates, named its line by e-mail,
sent the commercial invoice (reader filled 25 fields, all right, code e-mailed), recorded the originals sent by DHL;
the line (Omar Haddad, on its link) sent the bill of lading (reader filled 10 fields, all right) and, once the goods
were in, the delivery order; the importer sent the documents on, recorded the originals received, sent the delivery
order to customs, and marked the goods released with customs' reference; the customs pre-arrival desk (Noura) read the
file and marked it reviewed; the broker read the declaration sheet (signing held until the delivery order), approved
and signed it through the sign-in window, and recorded it filed. 274 screens kept in English, 101 in Arabic on a phone,
50 e-mails read. Run artefacts, not findings: the server's clock can't move, so the bill is dated the day it was
uploaded and the line moved the arrival to the same day; later runs use documents dated in the past.

Findings:
- M1 (minor, search): "LED panel light" and "panel light" find indicator panels and photovoltaic cells, not the LED
  lighting fittings (9405.11, 9405.42); "LED ceiling light" and "LED light fitting" find them.
- M2 (minor, wording): the importer's overview says three times that the broker hasn't accepted yet (the lead, the
  broker step's row, and Who's on this file).
- M3 (minor, wording): the broker's request preview says the importer sends the delivery order; the importer's own
  checklist says the shipping agent issues it.
- M4 (for the owner, deadline): the bill of lading is due 2 days before arrival (3 Dec); customs at Shuwaikh asks to see
  the file 3 days before (2 Dec).
- M5 (minor, order): finished steps of the same day show in a different order on each party's page, not in the order
  they happen (the importer's list puts the bill of lading before the supplier's invoice; the broker's starts with it).
- M6 (minor, naming): the line the supplier named shows as "Shipping agent" on Who's on this file and the parties list.
- M7 (minor, wording): the consignee check says the bill is "endorsed to Bayan Foods Trading" before anyone recorded an
  endorsement.
- M8 (observation): the broker appointment's reference is Sila's internal id (MDT-NSTRYNHABXNH55HE).
- M9 (for the owner, title): the supplier is asked to courier the originals of a bill made out to its own order without
  being told to endorse them first.
- M10 (minor): the originals row gives the tracking number without the courier ("· 4729105836").
- M11 (minor, wording): once the importer records the originals received, its lead still says when and how they were
  sent.
- M12 (minor, Arabic layout): a company name ending in "Ltd." before Arabic punctuation has its full stop moved to the
  other side (the wizard's summary and its payment question).
- O1 (for the owner): an invoice dated the day after it was signed in Sila passes every check.

Run 1's fixes traced again to their sources on 15 November, after the owner's word that every defect be fixed at its root
(RUN-PLAN D611, D613, D618): M3 through one rule for who issues a row; M5 through one order for every party's steps; M7
by the consignee check saying how title passes and never where the bill is; M10 and M11 through the one answer for where
the originals are. M6 is not a defect: the company the supplier named issues the bill and, here, the delivery order, and is
listed by the role it has at arrival.

## Run 2: open account, sea, telex release, FOB Jebel Ali, Egyptian biscuits and wafers from a Dubai free-zone trader

File SF-26-01001 on a fresh local database, 15 November; finished the same day. Done by hand: the importer (Reem) opened the
file in the wizard (a supplier in the Jebel Ali Free Zone, goods made in Egypt shipped from a free zone, biscuits and
wafers by search, FOB, open account, paper bill with telex release, its own forwarder Al-Sour, broker chosen later); the
GAFTA certificate and the health certificate came onto the checklist by themselves. The supplier (Al Rimal, on its link)
accepted the order, sent the proforma (reader right on all 14 fields), the commercial invoice, the packing list, the GAFTA
certificate of origin and the health certificate. The forwarder (Al-Sour, on its link) booked, wrote to the supplier with
the vessel and cut-off, gave the dates, sent the telex-release bill of lading (reader right on all 10 fields) and its
freight invoice. The importer gave the file to its broker Al-Waha with customs' pre-arrival review on; the broker
(Khalid) accepted. Arrival was recorded (moved to 15 November so the file could go on; a run's own step); the forwarder
sent the delivery order (DAB-DO-26-1104, issued by the line's agent Dar Al-Bahar); the declaration sheet was ready, the
broker signed it and filed TD-26-1188410; customs' pre-arrival officer (Noura) read the file, its signals and questions;
the release was recorded with customs' reference KWSWK-REL-26-552301. Every e-mail was read in English and Arabic; each
party's screen in Arabic at phone width at every new state.

Findings so far:
- M13 (minor, plumbing): the supplier's e-mail after its proforma said "Upload what is asked above" with no list above.
  Fixed for every e-mail of the kind (RUN-PLAN D612); two more were found the same way.
- M14 (minor, wording): the certificate of origin's help said the seller's country's chamber issues it, for goods made in
  Egypt and sold from Dubai (D614).
- M15 (minor, reader): the certificate of origin read one goods line of two and cut the first description at its wrap;
  corrected by hand as the sender would, before signing. The health certificate covered 900 cartons of 1,400 from the
  same cause (D616).
- M16 (minor, order): the same as M5 on this file (D611).
- M17 (minor, wording): the wizard said the forwarder would be asked for the bill of lading and its freight invoice once
  the proforma is in; the file asked it for the bill and the delivery order, and the freight invoice after loading (D615).
- M18 (for the owner, money): the wizard said goods from a free zone pay Kuwait's duty, for Egyptian goods whose GAFTA
  certificate the file asks for and whose duty the estimate puts at none. The sentence now states the law's fact only
  (D619). Open: whether Arab goods sold out of a free zone keep GAFTA's exemption; the origin check takes the free zone
  from the supplier's company record, not from the file's answer (this supplier's record says none); and the declaration
  sheet reads the origin claim for GCC goods only, so Arab goods read "None" whether or not their certificate bears the claim out.
- M19 (minor, naming): Who's on this file called the forwarder "Forwarder and forwarder's agent"; the parties card,
  "Forwarder and agent at the port" (D617).
- M20 (for the owner, who acts and the declaration): the bill is the line's own (Jebel Feeder Lines) and the delivery
  order came from the line's agent (Dar Al-Bahar), but Sila made the Kuwaiti forwarder the file's agent at opening, told
  it to issue the delivery order, and the declaration sheet names "Forwarder's agent: Al-Sour". The importer's Correct
  the details has no field for the agent, so nobody on the file can put it right. A forwarder that books with a line
  collects the line's delivery order for its client; it is the agent only when it issues the bill (a house bill). Asked:
  whether the agent should be taken from the bill (its carrier's agent at the port of discharge) once the bill is in,
  the forwarder staying the one asked to send the delivery order.
- M21 (minor, wording): customs' value review said "Compared once the freight invoice is in" with the freight invoice in;
  the price had no CIF figure because one of the file's currencies had no exchange rate. The reason now comes from the
  value itself (customsValue): the freight invoice when the value is incomplete, the exchange rate otherwise (D620).
- M22 (minor, layout): on an Arabic page every cut English name lost its start ("...per carton 190531" for "Sweet
  biscuits, butter flavour, ..."): customs' goods rows and their price comparison. Every cut line now takes its own
  direction (globals.css .truncate, so every page that cuts a line is covered) and aligns with the page (D621).
- M23 (minor, wording): the broker's desk said of its client "1 open file · nothing outstanding" beside "1 ready to
  declare". "Nothing outstanding" meant no document missing and read as nothing to do; the card now names only what is
  still needed (requests-words.ts clientCardWords, D622).
- M18 addition: customs' origin card says both "shipped from a free zone" (from the file) and "Not out of a free zone"
  (from the supplier's company record, which names no free zone), as met.
- Seen, not defects, noted for later: a delivery order with no date of its own takes the upload's time as its date; the
  duty table shows 0% for the GAFTA lines without naming the agreement on the row; the broker's desk says "nothing
  outstanding" beside "1 ready to declare"; the forwarder's link keeps the title "The delivery order" after it is sent;
  the duty reads "—" locally because no exchange rates are loaded (the local copy, not the product); on a phone a " · "
  between a text and a company's name can end a line, the name wrapping below (the broker's sheet's subtitle), as every
  " · " in the app wraps: a change would touch some 86 places.
- Seen, not a defect: the forwarder's link draws its secondary button (Upload) before its main one (message the
  supplier), the main one styled as such.

## Run 3: open account, sea waybill, CIF Doha Port, fresh tomatoes grown in Oman, a supplier and a brokerage new to Sila

File SF-26-01002, 15 November, on the same local database as run 2 (captures from 00234 in run 2's folder; the documents
from runs/docs.cjs, run 3). Omani tomatoes by sea to Doha Port, the dhow and feeder port on Kuwait Bay: a GCC origin by
sea, which no earlier run had. Done by hand, start to end: the importer (Reem) opened the file in the wizard with a
supplier new to Sila (Al Batinah Fresh Produce LLC, Sohar, by its e-mail), goods made in Oman, fresh tomatoes by search,
sea, CIF, open account, sea waybill, Doha Port, and a brokerage new to Sila invited by e-mail (its appointment signed as the
file opened, customs' pre-arrival look on). The checklist added the GCC certificate of origin, the health and
phytosanitary certificates, PAAF's import permit (the importer's) and the insurance certificate (CIF) by itself. The
supplier, on its link, accepted the order and sent the proforma (reader right on 15 fields), the commercial invoice (28 of
28, its bank fields marked for checking and right), the packing list (19 of 19), the GCC certificate of origin, the
insurance certificate (110% of CIF, right) and the health certificate; named its shipping line (Sohar Coastal Line, new
to Sila) to send the sea waybill; and, once the importer's PAAF permit was in (it reached the supplier by itself), the
phytosanitary certificate, which the file held back until then, as the GCC Agricultural Quarantine Law has it.

Then the brokerage invited by e-mail (Al-Nakheel Customs Brokerage Co. W.L.L.) registered from the invitation, confirmed
its e-mail, and gave its four papers (commercial registration, customs broker licence, signature authentication from the
Public Authority for Manpower, chamber membership), each printed as its issuer would, read by the reader (every field
right) and signed with its password. Sila's reviewer saw the papers against the registration, checked each with its
issuer, saw the sanctions screening pass (the lists served locally as CI serves them) and verified it. The brokerage
accepted the appointment; the importer sent the six documents on to it and to customs. Sohar Coastal Line, on its link,
sent the sea waybill (every field read right: vessel, voyage, container, 2,600 packages, 15,500 kg, consignee, sailed 15
November, due 17 November), moved the arrival to the day (the server's clock can't move: a run's own step), and sent the
delivery order its Kuwait agent printed, issued against the consignee's identity with no original, as a sea waybill has
it. The importer sent both on. The licensed broker read the declaration sheet and the filing package, approved and signed
it, filed it (TD-26-2046128) and recorded the number; the importer marked the goods released with customs' reference.
Every party's screen read in English and, at each new state, in Arabic on a phone (the brokerage's waiting screen, the
importer's released file, the broker's file and sheet, the line's closed link); 60 e-mails read.

Findings:
- M24 (minor, wording): the Arabic goods name read "طماطم ، طازجة" (a space before the comma) in the supplier's e-mail
  and on every screen. Some 900 of the tariff's published Arabic texts carry the slip, and others a comma with no space
  after it. Read away as the tariff loads, once for every reader, with the doubled comma the goods names already dropped
  (tariff.ts arStops, D623). The law's words are untouched; a Latin comma between Arabic words is left as published.
- M25 (minor, e-mail): every e-mail about a file gave the file's reference twice: at the end of the heading line ("…
  sends you an order · SF-26-01002") and on the box's first row under it. The heading now leaves it to the box
  (templates.ts workflowMail, D624).
- M26 (minor, naming): Who's on this file called the supplier's Omani line "Shipping agent" at Doha Port. The line is
  asked for the delivery order on the same request until its agent at the port is named (by design, actions.ts askLine),
  but it is the file's line: the one role now says so (parties-card.ts roleOn, D625).
- M27 (minor, wording): with the brokerage not yet on Sila, the importer's lead said "Waiting for … to accept the file:
  your appointment is in its requests" (the step under it said, rightly, "to register on Sila"). One wording for both now
  (plan.ts brokerWait, D626).
- M28 (minor, reader): three Omani certificates lost the second line of their issuer's name, broken after a whole word
  ("…, Plant Protection" over "Department"); the rule joined a line only after "and", "of" or a hyphen. The line under the
  name, at its left edge and in its own type size, now runs it on; an address or a department set smaller stays out
  (reader rules.ts, D627).
- M29 (minor, reader): the phytosanitary certificate covered 2,200 cartons and 13,200 kg of 2,600 and 14,200: its
  "Botanical name" column, one the reader has no field for, wrapped under each line and ended the table after the first.
  A word under such a column, set under its word above, now runs on (rules.ts wraps, D628).
- M30 (minor, wording): the GCC certificate's check read "Duty-free as GCC national products of Oman: … Not met: names
  the producer, a plant in Oman". A claim not yet borne out now reads "Claimed duty-free as …", and the producer is "its
  producer in Oman" (a farm grows tomatoes) (engine.ts originLine and the producer proof, D629). The certificate itself
  named no producer: the check was right to say so.
- M31 (minor, wording): the certificate of origin's form asked the issuer as "the chamber" for a GCC certificate, which
  the producing State's government agency issues (UEA Art. 3(2)), as its own help says. The label follows the form now
  (entry-ui.ts originIssuerLabel, D629).
- M32 (minor, check): Sila's reviewer saw the commercial registration flagged "High: the paper says 498221; the company
  registered CR 498221". The ministry prints the number alone; the registration form shows "CR 000000", so a company
  types the label too. A number now compares without the register's label before it, which also finds a second company
  registering the same number either way (review.ts norm, D630).
- M33 (minor, e-mail timing): the brokerage was e-mailed "Bayan Foods Trading asks you to be its customs broker. Accept
  or decline in Sila" the moment it registered, while its screen said, rightly, that its clients' appointments reach it
  once Sila has verified it, and every command it sent was refused until then. The ask now goes out when Sila verifies
  the brokerage (to one already on Sila and still being verified too), and the importer reads "It answers your
  appointment once Sila has verified it" (actions.ts appointmentAsked and settled; the decision now loads the
  brokerage's appointments, slice.ts, D631).
- M34 (for the owner, the declaration): the declaration's "Shipping agent" row named Sohar Coastal Line, the line, while
  the delivery order the line sent was printed by its agent at the port, Al-Jazeera Marine Agency, which the filing
  package lists as the order's issuer. The agent was never named on the file (it isn't on Sila), so the row has only the
  line to give. It joins M20: who the declaration names as the ship's agent when the agent isn't on Sila.
- M35 (minor, layout): the sheet's list of documents to attach one by one showed the broker appointment with nothing to
  save: it is Sila's own signed record, with no uploaded file. It now says "Printed in the filing package", linking there
  (filing.ts attachOnItsOwn, D632).
- M36 (minor, wording): on an Arabic phone the items' "Quantity · net · gross" read "cartons · 13,200 · 14,300 kg 2,200":
  "kg" written into five screens by hand, and the invoice's "cartons" unknown to the unit words. One formatter says a
  weight in the reader's language, the common unit words were added, and the wording guard fails a screen that writes
  "kg" itself (i18n.ts kgIn and unitIn, check-wording.mjs, D633).
- Seen, not defects: the brokerage's papers cite the Electronic Transactions Law for why each is asked; the customs broker
  licence cites none. The broker's file and preview say "With the booking" for dates not yet known, the desk card "Not
  booked yet": two phrasings, each settled where it stands. The GCC claim reads "Not met" on lines whose general rate is
  0% too; customs' signal says "no duty at stake", which is right. Due diligence reads "Runs within minutes" because it
  is off on this local copy, as in CI's live run. The value and duty read "—" with no exchange rates loaded locally. The
  file's goods name kept the stray Arabic comma space it was stored with before D623; files opened since are clean.
- Seen, for later in the run: the wizard's preview listed the delivery order among what goes to an appointed broker but
  not to a brokerage invited by e-mail (who collects it until the agent is named differs between the two previews); the
  file's real sending is checked once the brokerage has registered and accepted. PAAF's English name reads "Public
  Authority for Agriculture Affairs …" in Sila and "of" on its own letterhead.

## Run 4: open account, straight eBL, CIP Shuwaikh, Wi-Fi routers and access points from Taiwan (KUCAS, CITRA)

File SF-26-01003, 15 November, same local database (the documents from runs/docs.cjs, run 4; the line's and the
supplier's company papers from runs/forpapers.cjs). In progress. Done by hand so far: the importer (Reem) opened the file
in the wizard with a supplier new to Sila (Hsinchu NetLink Technology Co., Ltd., by its e-mail), the goods by search,
sea, CIP Shuwaikh, open account, an electronic bill of lading, the broker left for the line's agent to name. The
supplier, on its link, accepted the order, sent the proforma and the commercial invoice (27 fields read, its three bank
fields marked for checking and right; the models moved to their own field), and named the line that issues the eBL
(Formosa Pacific Container Line, new to Sila). The line, from its link, registered, set its password, gave its three
papers (a Taiwanese company registration extract, a board resolution naming its signer, its bill of lading terms) and
Sila's reviewer checked each with its issuer and verified it. The line drafted the eBL (made straight to Bayan,
vessel Formosa Harmony 026W from Kaohsiung, one container) and sent it to the supplier, which approved it, sent its
insurance certificate (110% of the CIP value, right) and then gave its registry extract and signer on its link; Sila's
reviewer verified it. The line issued the straight eBL to the supplier, which registered and transferred it to Bayan.
Bayan sent the Ministry of Information's approval (read whole) and CITRA's type approval (its models typed: M51), and
Al-Bandar Shipping Agency, asked at opening to arrange the clearance, named Al-Nakheel from its link. Al-Nakheel accepted
from its requests (the brief lists only the documents it declares from: by design). The line moved the arrival to today
(M56); Bayan surrendered the eBL to Formosa (M58), which accepted it once its charges were settled and issued the
delivery order (a matching DO made for the run: the pack's names Al-Bandar and another bill and container). The
brokerage read the sheet (M54, M55), approved and signed it, recorded the temporary declaration SHW-26-118842; customs'
pre-arrival desk showed the file with its one minor signal (shared on the arrival day, after the arrival moved); Bayan
marked the goods released. Every party's file read on a phone in Arabic at the end: no layout problems (M59). The local
copy had no exchange rates until FX_RATES was switched on for it (not a defect: Test fetches them).

Findings so far:
- M37 (minor, goods search): "Wi-Fi router" and "wireless access point", the trade's names, didn't reach their tariff
  lines, and a word the tariff has only in its plural was taken as a slip for another word. The trade phrases were
  added, "Wi-Fi" read in its spellings, and a word whose plural the tariff has counts as a real word (tariff.ts, D634).
- M38 (minor, wording): the supplier's list read "2 of 4 still to upload" while one of the two was the eBL, which its own
  row said is issued by the line, not uploaded; the line read "2 of 2 still to upload" of an eBL it issues and a delivery
  order. The count now reads "not submitted yet", as "All submitted" says once they are in (link-words.ts askedWords,
  D635).
- M39 (minor, e-mail wording): the account e-mail a request link sends told the shipping line that "every shipment your
  buyers send you" comes to one place. The same e-mail goes to a supplier, a line, an agent or a forwarder; it now names
  no partner (templates.ts claim, D636).
- M40 (minor, reader): the line's terms of carriage, titled "Bill of lading terms and conditions" as carriers title them,
  were flagged "This file is titled Bill of lading, but this is for the terms of carriage". A title naming a document's
  terms, clauses, instructions or an application for it is not that document (rules.ts titleOf, D637).
- M41 (minor, audit log): "Hsinchu NetLink Technology Co., Ltd. (Hsinchu NetLink Technology Co., Ltd.)" for the order
  accepted from the link before anyone there gave a name. A contact no one has named is the company itself, named once
  (actions.ts audit, D638).
- M42 (minor, plumbing): the draft eBL took the goods, packages and weights from the supplier's signed invoice, its
  shipping instructions in Sila, but left the marks empty though the invoice prints them. The draft takes the marks from
  the invoice, else the packing list (engine.ts blDraft, D639).
- M43 (minor, form): a container number with a wrong check digit (FPCU4011048 for FPCU4011049) passed the draft eBL's
  form without a word, though the file's own check flags it once the document is in. The form now says beside the field
  that the check digit should be 9; the issuer decides (engine.ts containerSlip, bill.tsx, D640). Holding the draft was
  not chosen: several test suites type numbers that fail their digit.
- M44 (minor, e-mail timing): the line was e-mailed "Draft eBL approved. Ready to issue." while the eBL couldn't be
  issued (the shipper not yet verified), and nothing told it when the shipper was verified. The approval now says who it
  waits on, and a company's verification tells the issuer of each approved draft that waited on it to issue now
  (actions.ts answerBl, eblWaitsOn, eblIssuable, D641).
- M45 (minor, reader): the supplier's verification on its link took the registry extract without reading it, while the
  same paper in a company's own papers is read into its fields. The link's form now offers Autofill from the extract,
  as the papers dialog does (kyb.ts extractFields, verify-company.tsx, D642).
- M46 (for the owner, verification): the supplier's verification asks for the person who signs "as on the extract". Its
  documents were signed by its export manager, whom the extract doesn't name (it names the chairman); a line's or a
  brokerage's papers include an authority to sign, the supplier's link has no place for one. Whether a supplier gives
  an authority to sign (a board resolution or power of attorney) for a signer not on its extract is the owner's call.
- M47 (minor, e-mail): once the eBL was issued, its holder's e-mail said "you need no account" while its page asked it
  to register to pass the eBL on. The rule that tells an eBL file read the documents it wasn't given, and took the bill
  row's document (the eBL itself) for a bill uploaded instead; it now reads the file's own bill record (policy.ts
  eblFile, D643).
- M48 (for the owner, title): the line could issue the eBL to the supplier once Sila had verified it, though the
  supplier had not registered; the supplier then had to register to pass it on. Sila's rule reads "an eBL holds only
  between companies with their own accounts and people" (policy.ts mustRegister), the supplier's card said "Register
  before the eBL is issued to you", and the issue was allowed all the same. Whether the line's issue waits for the
  shipper's account too, or holding needs none and only passing on does, is the owner's call; the card's words follow.
- M49 (minor, wording): the issue page said a straight eBL "passes on by hand-over", its holder's button said "Transfer
  to". A straight bill passes by transfer under the Maritime Commercial Law; the issue page now names the same act
  (bl-page.ts blKinds, D644).
- M50 (minor, wording): "You apply to Communication and Information Technology Regulatory Authority (CITRA)": a body's
  name spelled out from its initials now takes "the" in running text, never in a label that starts with it or after "a"
  (spell.ts spellOut, D645).
- M51 (minor, reader): CITRA's type approval lists its models in a table headed "Equipment, Model, Bands"; the reader
  didn't take "Equipment" for the goods' heading, then read the second row (no quantities) as the first one's description
  running on, then preferred the one value under "Model" to the table's column: the models field stayed empty. All three
  fixed (rules.ts COLUMNS, goodsLines, covers, D646).
- M52 (minor, wording): the agent asked only to name the broker read "Nothing asked of you yet" under a lead asking it
  to, and again beside "Everything asked of you is in". The list holds documents: it now says "No documents asked of
  you" (link-words.ts askedWords, D647).
- M53 (minor, e-mail): the brokerage's e-mail for a single shipment listed "Shipment SF-26-01003: Routers… from
  Hsinchu…" under the File and Goods of its own box. A listed line opening on the box's file is left out
  (templates.ts workflowMail, D648).
- M54 (minor, wording): the broker's check list said "Documents signed by their senders: 7 documents" over 5 named, and
  the filing package customs gets carries 5. A file's checks are worked out once on the whole file; each viewer's list
  holds only the documents released to it (not the proforma or the insurance paper, here). The signatures check now
  names no count, and the certificates check lists each certificate with its date as the one-certificate case did
  (engine.ts runChecks, D649).
- M55 (minor, wording): the Ministry of Information's approval went by three names: "Approval from the Ministry of
  Information, Engineering Affairs Sector" on the checklist, "Agency approval" on the declaration sheet and the checks,
  "Save Approval from another agency" on its button. A document's name on a file is its type's, and an agency's approval
  is now its row's: the one agency the file asks wherever the type is named, each document by its own row where two
  agencies are asked (catalog.ts docOn, docNamed, D650).
- M56 (minor, e-mail): the line moved the arrival from 5 Dec to today; every party's e-mail said only "New dates ·
  Arrived 15 Nov", neither who moved it nor from what. The dates' one sentence (history and notice) now says what each
  moved date was, and the notice who moved them: "By Formosa Pacific Container Line: arrived 15 Nov, not 5 Dec"
  (actions.ts updateDates, D651).
- M57 (minor, plumbing): once the goods arrived the line's lead read "Waiting for the eBL's surrender to you · Bayan
  Foods Trading holds it now", with "Message Hsinchu NetLink" under it: the lead offered the line's usual counterpart,
  the shipper. It now offers the holder it waits on (plan.ts, D652).
- M58 (minor, wording): the importer's signing panel read "Surrender the eBL for SF-26-01003 for delivery"; the line's
  answer to it reads "Accept the surrender of eBL FPCL26KHH01104". The holder's act now names the eBL by its number the
  same way (acts-words.ts surrenderTitle, D653).
- M59 (minor, Arabic): the file's Arabic title read "راوترز(موجه مسارات) و هوبز ( موزع)": the published tariff sets a
  bracket against the word before it and a space inside another. The tariff's Arabic is tidied once as it loads, as its
  commas are (D623): a space before a bracket after a word, none inside one against a word. Its "و" stays apart as
  printed, as the owner decided on 10 November (tariff.ts arStops, D654).
- Seen, not defects: the supplier's insurance certificate states another voyage and container than the line's draft
  (the generated papers differ); the insurance form takes only what Sila checks (no vessel or container), so nothing
  flags it. The seller's verification became its step once its own documents were in, as designed (plan.ts
  verifyStep). The line couldn't issue to the unverified shipper ("isn't verified on Sila yet", Sign and issue held).
- Seen, not defects: the reader moved ", model NL-AX3000" out of the proforma's descriptions into the model field, as
  CITRA's type approval asks. A bill's form defaults to order for every bill but a waybill; the line sets it on the draft
  the shipper checks, so a straight eBL is made there. The line can draft before it is verified; issuing waits. The
  verified e-mail is the same for every company and points to settings, not to the eBL waiting; the line's home leads
  with the eBL.

## Run 5: open account, air, house air waybill, FCA Paris, lipsticks and liquid lip colour (Ministry of Health), France

File SF-26-01001, 16 November, same local database (the documents from runs/gen/run5.cjs). In progress. Done by hand so
far: the importer (Bayan Foods Trading) opened the file in the wizard with a supplier new to Sila (Maison Lumière
Cosmétiques SAS, Lyon, by its e-mail), the goods by search (330410000000), air, FCA Paris, open account, a forwarder
(Al-Sour Freight Services) to arrange the carriage and name the broker. The supplier, on its link, accepted the order,
sent the proforma and the commercial invoice, and the laboratory's certificate of analysis (both batches read once M63
was fixed).

Findings so far:
- M60 (minor, wording): the wizard's preview of who sends each document left the delivery order's sender as the
  forwarder's empty field, while the file asks it of the airline's cargo agent until one is named. The preview now says
  it as the file will ask it, from the same rule (engine.ts agentRoleOf; wizard-page.ts unnamedAgent, D659).
- M61 (minor, reader): the invoice's batch, production and expiry columns were not read: the rules reader kept its own
  copy of the field lists, without them. One list now serves both readers (reader/fields.ts SCALARS, LINE_FIELDS,
  D660).
- M62 (minor, rule): the Ministry of Health releases medical, health and cosmetic products on an invoice that gives
  each line's batch, production and expiry dates and names the maker (Resolution 340/2025, Art. 3); the supplier could
  sign an invoice without them. They are now the law's fields on such an invoice, required before signing, with the
  reason under them (agency.ts lawRequires, D661).
- M63 (minor, reader): the certificate of analysis read "RS35-2610-" for its batches: the cell wrapped after a hyphen
  ("RS35-2610-" over "A") and only the first product was taken. A product row with a batch of its own starts a line,
  and a batch the row above left broken runs on, so both read whole: "RS35-2610-A, LQ06-2610-B" (rules.ts goodsLines,
  D662).
- M64 (minor, form): the certificate's form said "Sila filled 3 fields" over four filled. What Autofill filled named
  the certificate's coverage as one field ("covers") where the form and the reader's marks name each ("covers.batches"),
  and the count guessed each field's element. Fields are now named one way everywhere: each field names its key with its
  marks, and Autofill counts and tints by it; the batch, dates and model of a goods line got the marks they lacked
  (entry-rules.ts changedFields, entry.tsx Check, autofill.tsx, D663).
- M65 (minor, reader): the corrected invoice prints its manufacturer in a box ("Maison Lumière" over "Cosmétiques SAS"),
  but its form's "Maker, as the invoice names it" stayed empty: the maker was listed as a field the sender types, a list
  meant for choices never printed on the document. Read now, it was cut at "Maison Lumière": the reader's own list of
  company legal forms lacked "SAS", one of four lists kept apart (the reader's, the parties', the reviewer's, the
  screening's), each missing forms the others had. One list now serves all four, with the Gulf's shareholding forms
  (KPSC, KSCP, BSC, QPSC) and Europe's (legal-forms.ts; fields.ts EXTRA, D664).
- M66 (minor, form): the corrected invoice marked its bank and SWIFT code "read with low confidence: check it" though
  the supplier had confirmed both on the first version and the new one states them the same. Autofill now marks to
  check only what it changed (entry-rules.ts autofillMarks, D665).
- M67 (minor, form): read whole, the maker still didn't reach the invoice's form: the form took a maker that is a company
  on the file (here the supplier itself) as that company, the way a certificate of origin's "producer" choice asks, and
  dropped the printed name the invoice's form asks for. The form now takes it as its type's form asks it, from the same
  list the form is held to (live/reader.ts withReading, entry-rules.ts FORM_ASKS, D666).
- M68 (minor, reader): the house air waybill's number, under "House air waybill no.", was not read (Required): the
  transport number headings named a house bill of lading and "HAWB no." but not the heading this waybill prints. Added;
  the master air waybill's number beside it is not taken for it (rules.ts LABEL.transport, D667).
- M69 (minor, form): the forwarder chose another file (the first was dated ahead of the local clock) and the new one's
  date read 15 Nov, but its flight date and arrival kept the first file's 18 and 19 Nov: choosing another file started
  the form's fields over but not the sailing, which no longer knew its date came from the first file. Both start over
  from the same place (submit.tsx sailingStart, D668).
- M70 (minor, wording): the forwarder's page title turned from "Documents for Bayan Foods Trading" to "The delivery
  order" once its waybill and freight invoice were in. The title meant for a shipping agent asked only for the delivery
  order counted what was still open, not what was asked; it was also decided on the screen. It is now the page head's,
  in the core, from everything asked of the party (link-words.ts linkHeadWords, D669).
- M71 (minor, reader): the delivery order's date was not read: it has no "Date" heading, only the place and day under
  its signature ("Kuwait, 16 Nov 2026"), below where the reader looked. That line is now the last place a document's
  date is read from, marked to check (rules.ts, D670).
- Seen, not defects: the generated house air waybill was dated 18 Nov, after the local clock's 16 Nov, and Sila held
  its signing ("dated after today"); the run's carriage documents were made again with the flight on 15 Nov and arrival
  on 16 Nov. A house air waybill prints no arrival, so the forwarder types it. The freight invoice row says "Once the air
  waybill is in" beside an upload it allows early. The lead "Book the carriage" sends the air waybill; the booking itself
  is a message to the supplier, offered beside it.
- Seen, not defects: the reader withheld an IBAN that fails its check digits (the generated test document's, since
  corrected). The supplier's first invoice gave no maker (the generated document's; a corrected one follows). After the
  certificate, the supplier's link says nothing is needed, with the invoice's Ministry of Health warning under it: a
  check flags, it never sends a document back (the owner, 8 November).
- The broker read the declaration sheet against the documents (values, both MOH lines, freight added for FCA, CIF KWD
  17,921.975, duty KWD 896.099 at 5%), approved and signed it, and recorded temporary declaration 118843/2026. The
  pre-arrival desk saw the file with no signals; the importer marked it released with customs' reference.
- M72 (for the owner: the declaration's content): the sheet carries the house air waybill's number only. A
  consolidated air shipment is on the airline's manifest under its master air waybill, and the house air waybill
  under it; Sila neither reads nor asks for the master's number. Whether the sheet should carry both is the owner's call.
- M73 (minor, wording): the history read "Sent 7 documents to Customs (Kuwait International Airport): Certificate of
  analysis, commercial invoice, …": a list made to stand alone, with its capital, put after a colon inside a sentence.
  The sentence is now a catalogue message with the documents as typed values, each in lower case where it stands; so
  is a company's "papers still to add" (D671).
- M74 (minor, names): the airport read "Charles-de-Gaulle Airport/Paris", UNECE's code-list form; documents write the
  town after a comma. Every place name is written out by one function (places.ts spelt), now "Charles-de-Gaulle
  Airport, Paris" (D672).
- M75 (minor, steps): the importer's step list put its own release request letter to the Ministry of Health under
  "The supplier's documents, by Maison Lumière Cosmétiques SAS and you". A step took its documents by a list of types;
  a goods rule that asks the importer for a paper now puts it in "Permits and approvals", whatever its type (D673).
- M76 (minor, Arabic): the Arabic sheet named a value's source "الفاتورة v2"; twelve places wrote a version as Latin
  "v2". One catalogue message says it: "الفاتورة (الإصدار 2)" (D674).
- M77 (minor, Arabic): the customs desk's goods read "36,000 pcs" on the Arabic page: a line's unit as typed. Said in
  the reader's language (unitIn), and the wording guard now stops a raw unit on any screen (D675).
- M78 (minor, Arabic): the history said of the supplier "تُطلب منه" in one line and "تُطلب منها" in the next. The
  glossary's rule names it "المورد" so the pronoun agrees; both lines now do (D676).
- Seen, not defects: the broker got "Ready to declare" and "sent you 5 documents" in the same second: the local server
  sends each e-mail at once (test routes on); hosted, e-mails about one file to one address wait 5 minutes and go as
  one. The file's history written before M74 keeps the place as it was written. The release request letter is listed
  under the sheet's certificates and permits, as customs reads it.

## Run 6: open account, road CMR, DAP Al-Rai through Nuwaiseeb, frozen boneless beef (PAFN, halal), Saudi maker new by link, the supplier names the broker

- The importer opened SF-26-01002: a new supplier (Qassim Valley Meat Processing Co., Saudi Arabia, made in Saudi
  Arabia), tariff line 0202.30.90.00.00, SAR 412,500, land, DAP, open account, Nuwaiseeb border, and the supplier to
  arrange the clearance and name the broker. The list asked: invoice, packing list, GCC certificate of origin, health
  and halal certificates, the CMR, and the proforma first; the temperature records left the list once road was chosen.
- M79 (minor, names): the form's transport step said "the CMR consignment note confirms them" beside its own list's
  "Road consignment note (CMR)": the form kept its own copy of each mode's transport document's name. It now takes the
  name from the document library, as the file will ask it (D677).
- M80 (minor, wording): the form's "send them on automatically" line read "Commercial invoice, Packing list, GCC
  certificate of origin, …", every name with its capital: four screens joined documents' names by hand with a comma
  from their own text catalogue, which the hand-list guard did not see. Each is built by the list builder, and the
  guard now counts such joins, and joins by "and" or "or" (18 more, rebuilt: a refusal read "The import permit and The
  type approval isn't in yet") (D678).
- M81 (minor, wording): the supplier's order read "Your documents: Proforma invoice, Commercial invoice, …": a
  documents' list built with the list builder but without its common-noun case. Six such lists now use it, and the
  guard counts a documents' list built without it (D678).
- The supplier, by its link: the proforma, then the commercial invoice (its first file had an IBAN whose check digits
  failed; the run's generator was put right and the invoice read again), the packing list, the GCC certificate of
  origin, the health and halal certificates and the CMR, each read by Autofill and signed; then the originals recorded as
  sent with the truck.
- M82 (minor, reader): the invoice's bank and SWIFT code, read exactly from a typed "Bank details" box, were marked
  "read with low confidence": a bank's name under that heading was capped below sure, and a code after "SWIFT" on its
  own line likewise. A line that names a bank (bank, banque, banco, بنك, مصرف…) is as sure as its text; a SWIFT code its
  letters prove (a real country in letters 5 and 6) is sure; a holder's line under the heading still goes to the sender
  (D679).
- M83 (minor, wording): the packing list's dialog on this food file read "Not needed where the invoice gives each line's
  packages and gross and net weight, but for food, …": the rule's general note, without its stop. On a file that keeps
  it, the note now says why: "Needed: for food it gives each item's batch and expiry date", from one catalogue message
  the invoice form uses too (D680).
- M84 (minor, order): the supplier's list put the CMR, due before arrival, between certificates due before shipping,
  while its step said "Then the health certificate, the halal certificate and the CMR". Both now follow one order
  (process.ts byDue) (D681).
- M85 (practice, checks): a GCC certificate of origin issued by "Qassim Chamber of Commerce" passed the origin check as
  duty-free, though the file's own sheet says a GCC State's government issues it (D458). Since January 2023 Saudi
  Arabia's Ministry of Industry and Mineral Resources issues certificates of origin for national products, the GCC form
  included. A GCC certificate a chamber issued now leaves the form open (a caution: customs decides whether it takes it).
  The demo's fabricated GCC certificates, the tests', run 6's corrected copy and the owner's and Fawaz's packs (14, 17
  to 42) now come from the ministry; pack 41's planted general certificate keeps its chamber. The packs already handed
  out print chamber-issued GCC certificates: run on Test after this change, their origin check shows that caution
  (D682).
- M86 (minor, wording): "Not shown: A GCC certificate of origin…": the article before an abbreviation kept its capital
  inside a sentence (i18n.ts lowerFirst) (D683).
- M87 (minor, reader): the health certificate's issuer read "…Veterinary Services, Al-ME": its letterhead broke the name
  at "Al-" over the issuer's two-letter mark beside "Qassim", and the run-on took the mark (D685).
- M88 (minor, reader): the health certificate prints "Verify MEWA-QSM-VHC-26-08812" and the reference Kuwait requires
  (PAFN Resolution 6/2023, Art. 19) was left empty: only "verification code/number" was read (D685).
- M89 (minor, reader): the halal certificate's batches read only the first, as the server reads it (OCR merged with the
  PDF's text): a quantity ending close to its batch ("12,000 kg QVM-FQ-2611-07") joined into one cell under two
  headings. A goods row's cell is split where a word starts under the next heading (D686).
- M90 (minor, reader): the halal certificate's issuer read as its producer: the letterhead's "Gulf Halal Certification
  Centre" was no ministry, chamber or council, so a "Producer" value lower down won. A certifying body's name is read
  from the letterhead as an authority's is (D686).
- M91 (minor, reader): the CMR's vehicle box, "Truck 4721 RSB, reefer trailer 2290 KDS (Saudi Arabia)", read as the
  trailer alone, then whole over the plate field's 40 characters; "Taken over" was not read as where it loaded. The plate
  is read as its plates ("Truck 4721 RSB, trailer 2290 KDS"; a province in brackets kept, "(Erbil)"), and "Taken over"
  is the place of taking over (D687).
- M92 (minor, page): once the originals were recorded, the supplier's page showed "The originals for Bayan Foods
  Trading" over nothing: the card's "Sent (NCF-CMR-26-07714) on 16 Nov 2026" read as said by the CMR's row above it.
  The card now says what went and how ("The original health certificate and the original halal certificate went with
  the truck (…) on …"), and a heading whose line the page had already said is no longer shown alone (D684).
- Also: reader.test.ts still expected the invoice's fields without the maker run 5 added (D664); in the database lane,
  so CI's release run would have failed on it. Expectation updated.
- M93 (minor, wording): the importer's customs card said "They see Commercial invoice, Packing list, …" under "Once the
  broker accepts, Customs at Nuwaiseeb border sees it when you send it the documents it uses": a present tense customs
  did not see, the names in capitals mid-sentence. The line says what turning the switch on sends, only while it is off
  ("Turning it on sends the broker appointment, commercial invoice, …") (D688).
- M94 (minor, wording and fact): the broker's request dialog listed "Commercial invoice, Packing list, …" and said "You
  get them once you accept", while Bayan sends its documents on itself: after accepting, the broker's file read "Waiting
  for Bayan Foods Trading to send 6 documents on". The list is in its common-noun case and the line says when they come:
  "You get them as Bayan Foods Trading sends them on to you" (D689). Three other lists of documents' names (a bank's
  notice, a refusal, the credit's history) were built the same way, unseen by the guard because the Arabic sat on the
  same line.
- M95 (minor, names): customs was "Customs (Nuwaiseeb border)" in the lead and "Customs at Nuwaiseeb border" in the
  switch below it: three namers. One, catalog.ts customsAt (D690).
- M96 (minor, wording): the file's key facts said "Duty: None, as the goods are duty-free" for goods whose 5% duty the
  GCC origin waives; the declaration sheet beside it said "None, as the goods are of GCC origin under certificate …".
  Two functions phrased it. The key facts take the sheet's reason whenever no duty is owed (D691).
- M97 (minor, wording): the sheet's save buttons read "Save Commercial invoice" (D692).
- M98 (minor, Arabic): the terms read "DAP Al-Rai, الكويت": the invoice's place half put into Arabic with a Latin comma.
  A place goes into Arabic whole or stays as the contract writes it (D693).
- M99 (minor, e-mail): sending the documents on gave the broker two e-mails at once, "Ready to declare" and "Bayan Foods
  Trading sent you 6 documents". One now, the ready one, naming who sent what (D694).
- M100 (owner question, law): the sheet tells the broker to send the invoice and certificate of origin for the Ministry
  of Foreign Affairs' electronic attestation (Customs Instruction 24/2024) on every declaration, this one included: GCC
  national products by road from Saudi Arabia. KUWAIT-SOURCES-REVIEW K1 left open which origins and declarations still
  need it. Not changed; for the owner.
- Also: the run's arrival was moved to the day the truck left (Buraydah to Nuwaiseeb is a same-day drive) through
  "Change dates", so the release could be marked; the broker, the customs desk and the e-mails read it as moved.

## Run 7: open account, sea, charter party bill of lading to order, FOB Kandla, 500 t of basmati rice in bags (PAAF permit, phytosanitary and health certificates), Indian supplier by link

File SF-26-01003 on the local copy. Bayan Foods Trading imports from Punjab Basmati Exports Pvt. Ltd., which ships
10,000 bags on MV SEA HARMONY, chartered from Coral Bay Shipping Ltd.; Al-Waha clears at Shuaiba. Done: order,
documents, the originals by DHL, sent on to the broker, reviewed before arrival at the customs desk, arrival moved to
16 Nov, the originals recorded, the delivery order from the owners' agent (Gulf Anchor Shipping Agencies, collected
and added by the broker), the declaration approved and filed (2026/SHU/IM/0048213), the release marked by the
importer. Read in English and in Arabic at phone width (importer, broker's sheet, customs desk, supplier's closed
link), and every e-mail to the importer and the broker. The phytosanitary original stays asked of no one (M110).

- M101 (minor, wording): with "None, or not yet" chosen for the forwarder, the new-file form said "your forwarder adds
  them" of the sailing dates. It says who does: "you add them", "your forwarder adds them", or the supplier's side
  (D695).
- M102 (minor, rule): the file offered "Exempt from duty? Record the exemption" for basmati rice, which the tariff makes
  free. Only a line customs charges duty on can be exempted; unclassified goods still may be (D696).
- M103 (minor, names): the charter party bill's row had "What is Bill of lading?" beside it. The help is titled as the
  file names the document (D697).
- M104 (minor, reader): the bill's "Vessel" box read "MV SEA HARMONY, voyage SH-2611" whole into the vessel and left the
  voyage empty, so the key facts showed "Vessel: MV SEA HARMONY, voyage SH-2611". A vessel's box that names its voyage
  in words ("voyage", "voy.", "V.") gives both (D698).
- M105 (minor, lead): the supplier couriered the original bills the day it signed the bill, and the importer's file led
  with "Record the original bills of lading received" while its PAAF import permit was overdue and held up the
  supplier's phytosanitary certificate. The importer's own overdue document leads; the bills follow (D699).
- M106 (minor, wording): the upload form's line under the bill's title, "… to the bank's order, or to order and
  endorsed", had no closing stop; so did the same note under "What it needs" and in the help. The notes are kept
  without one for the sentences built on them; shown alone they had none. ruleNote closes it, once (D700).
- M107 (minor, wording): the permit's sheet, opened two days after its deadline, said "Your step: get it from … and
  submit it by 14 Nov 2026". A passed deadline is said as passed: "It was due on 14 Nov 2026" (D701).
- M108 (minor, reader): Autofill read the permit's issuer as "Public Authority for Agriculture Affairs": its name goes
  on under it ("and Fish Resources"), with the authority's mark and Arabic name on a row between. A letterhead line
  going on with "and …" or "of …" is read whole. The measured set held the cut name as its truth for an unlabelled
  permit (the old reader's own reading); corrected to the name as printed (D702).
- M109 (minor, fact): the supplier recorded the courier with the bills and the health certificate, then signed the
  phytosanitary certificate; its card then said the phytosanitary original went in that courier too. The record of a
  sending keeps what it carried, and every line about it reads that (D703).
- M110 (owner question, who acts): the phytosanitary certificate's original, signed after the courier left, is asked of
  no one: the supplier's page reads "Nothing needed from you", and PAAF inspects against the original at Shuaiba. Either
  the supplier is asked to send the certificates signed since (a second sending), or the "send the originals" step
  waits until every original certificate due before shipping is in. Recommendation: the first, as practice does (the
  bills don't wait for a late certificate). Not changed.
- M111 (minor, reader): the freight invoice's "Total freight 21,500.00" was not read, and once its label was known the
  reader took the prose under it ("payable within 5 banking days") for 5. A charges document's "Total freight" row is
  its total, and a total's value is an amount, never the line of prose under its label (D704).
- M112 (minor, wording): the freight invoice's sheet said "Your step: get it and submit it", and the charter party
  bill's said "get it from the shipping line" where its help said the vessel's owners. The sheet says who each comes
  from: the vessel's owners on a chartered bulk vessel, else the shipping line, the airline, the road carrier or the
  forwarder (D705).
- M113 (minor, consistency): the broker's "How this import goes" put "Loading and the bill of lading" (14 Nov) above
  "Order acceptance" (16 Nov), where the importer's had the order first. The server sends each party the file's step
  order (D445), but the browser makes its party's view again of what it was sent (me.ts), and that second pass worked
  the order out from the broker's part of the file. A view made again of a view keeps the order it was given (D706).
  The same check over every party of the seeded files found one more field that changed on the second pass: a release
  of a document the reader doesn't hold counted as "sent away" (D707). Every party's view is now the same made twice.
- M114 (owner question, declaration content): 10,000 bags of rice on a chartered vessel. The new-file form offers
  containers or "In bulk, on a chartered vessel" (loose cargo in the hold); bagged cargo on a charter (break bulk) has no
  choice of its own, so the file was opened as bulk, and the declaration sheet says "Packages: In bulk" with 0 packages
  in its items while the bill and the weight certificate state 10,000 bags. Recommendation: the sheet declares the
  packages the transport document or the weight certificate states, "in bulk" only where they state none, and the
  form's choice reads "On a chartered vessel (in bulk or in bags)". Not changed.
- M115 (minor, wording): the customs desk's pack said "Al-Waha Customs Clearance prepares the declaration from the
  documents: 1 still open.", a count built by hand ("1 still open" in English, a bare digit in Arabic). The line is a
  catalogue message with its count's forms in both languages (D708).
- M116 (minor, wording): with the originals recorded and no shipping agent named, the importer's lead read "Waiting for
  Al-Waha Customs Clearance to send the delivery order" while its steps said the shipping agent issues it and the
  broker's own lead said to collect it from the agent. The wait named the row's holder as its sender; a document the
  agent issues, held by whoever collects it meanwhile, is "collected from the shipping agent" (D709).
- M117 (minor, declaration plumbing): the declaration sheet read "Marks and numbers: —" and the WCO data carried none,
  while the checked invoice states "BAYAN / KUWAIT / PBE-0412". A bulk file's invoice doesn't stand for its packing list
  (its packages are the weight certificate's), and that rule also dropped the marks it states; the WCO data read only a
  packing list's. The marks come from one place for both: the packing list, else the invoice (D710).
- Seen and right: the originals' e-mail named the bills and the health certificate only, as sent; the importer's
  "Record them received" dialog named the phytosanitary original too, because this file's sending was recorded before
  D703 stored what a sending carried (a file sent after it reads the record). The vessel row still reads "MV SEA
  HARMONY, voyage SH-2611": the bill was read before D698, and the reader now gives the vessel and the voyage apart.
  Foreign ports show by their UN/LOCODE name in Arabic too ("Kandla"), as on every run.
- Also: reader.test.ts ran again by mistake (a glob over reader*.test.ts) and deleted the local sign-in users; restored
  from the database's users. Only named test files are run now.

## Run 8: open account, multimodal (sea from Shekou to Dammam, then by truck through Saudi Arabia), CPT Salmi, office swivel chairs from China, supplier new by link

File SF-26-01004 on the local copy. Bayan Foods Trading imports from Foshan Everseat Furniture Co., Ltd. (new, by
link); Harbourline Multimodal Logistics issues one multimodal bill from origin; Al-Waha clears at Salmi. Done on 16
November: the planted Nuwaiseeb bill caught and corrected, the Dammam transit declaration in (duty at Salmi, 5%, KWD
450.854), declared and filed (SLM-2026-118420), arrived, the originals couriered and recorded in hand, released
(REL-SLM-2026-55120). Every party read in English, and in Arabic at phone width (390 px, no overflow); every e-mail
read. Arrival was moved to the day by hand (Change dates), as the run's day came before the bill's arrival date.

- Opened as land with the road consignment note: the form's "Which transport document?" (the truck's own, or one
  multimodal bill from origin) shows once the payment is chosen, and I went on past it. Corrected on the file under
  "Correct the details". Not a defect.
- M118 (minor, places): a CPT or DAP term to Salmi or Nuwaiseeb couldn't name the place: Kuwait's list is UN/LOCODE's,
  which lists Abdali (as Al 'Abdaliyah) but neither of the other two posts, and "Salmi" found only Salmiya, a town on
  the coast. Kuwait's customs posts UNECE lacks are places in its list, without a code (D711).
- M119 (minor, wording): the supplier's order read "Route: Land from China to Salmi border" for goods going by sea to
  Dammam and on by truck under one multimodal bill; the broker's brief, the credit application's shipment row and the
  file's header said "Land" too. A route says "Sea and land"; the mode at the border (the declaration's "Mode of
  transport") stays "Land" (D712).
- M120 (minor, lead): CPT, the supplier contracting the carriage, asked its forwarder (Harbourline, by link) for the
  multimodal bill; the transit declaration went with it. Its page then read "Nothing needed from you right now.
  Everything asked of you is in" over "Asked of you: All submitted", with both documents still out. What the forwarder
  the seller named sends for it stays the seller's to see through: its lead waits on that forwarder, its list counts
  them ("2 of 4 not submitted yet"), and its part isn't done. The test for those documents was written out in four
  places, one of them the screen; it is one now (D713).
- M121 (minor, reader): the multimodal bill's Autofill left "Place of delivery" blank. The reader took the port its sea
  leg discharges at ("Dammam (King Abdulaziz Port), Saudi Arabia"), which is no Kuwait post, so the planted mismatch
  (Nuwaiseeb on the bill, Salmi on the file) went unseen. A multimodal bill is delivered at its place of delivery, the
  place its form asks; the reader reads that before the port of discharge where both are printed (D714).
- M122 (minor, check): with the place read, the bill still showed "Checked": nothing compared a transport document's
  place of discharge, arrival or delivery with the file's port of entry, the post whose customs office sees the file
  and clears the goods. A check does now: a document naming another post goes back to its sender ("Multimodal bill of
  lading: Nuwaiseeb border, not Salmi border, the file's port of entry"); a file naming the wrong one is the
  importer's to correct; a place that is none of the posts makes no comparison (D715).
- M123 (minor, wording): with the bill sent back, the supplier's "Asked of you" row still read "Sent by Harbourline
  ... 16 Nov 2026 · HMLSZX2611038", while the same page said lower down it was returned for correction. The row says
  "Being corrected by Harbourline Multimodal Logistics Co., Ltd." while it is out (D716).
- M124 (minor, form): Autofill on the corrected bill set "Loaded at" to "Shekou, China" (as printed) with the first
  version's code CNSHK, where the first read had matched it to the list's "Shekou Port": the code stopped the list
  matching it again, and the place would have shown as changed. A place read anew drops the code the form held (D717).
- M125 (minor, wording): with the corrected bill and the Dammam transit declaration in, the supplier's "Asked of you"
  still read "Customs declaration at the first point of entry · Asked of your forwarder, Harbourline". The supplier
  may not open that declaration (it is the broker's and customs'), so its view holds the row's state without the
  document, and the row was worded from the document. It reads "Sent by Harbourline Multimodal Logistics Co., Ltd."
  with its tick, from the row's state (D718).
- The scenario walks' fixture wrote "Shuwaikh Port" on every transport document, air and land files included; the new
  check (D715) flagged four of them. The fixture names the file's own post now.
- Customs at Salmi saw the file filed with no signals; its "Mark reviewed before arrival" is offered only before the
  declaration, and I had the broker file first. My order, not a defect.
- M126 (minor, links): once the broker approved the declaration, the supplier's link closed ("your part in it is
  finished") with its step "Send the originals to Bayan Foods Trading" still undone, open account by courier: the link
  stayed open after the declaration only for a document still owed, the eBL or a bank's part. A party that still sends
  the originals keeps its link until it records them sent (D719).
- M127 (minor, lead): with the link open again, the supplier's lead read "Declaration approved" (its page "Nothing
  needed from you right now") over the card "Record sending them": the lead's step for the originals came after the
  declared branch, which returned first. One step, read in both places (D720).
- M128 (minor, originals): the supplier couriered the original multimodal bills ("as one is handed in to take delivery
  of the goods"), but the importer had no step to record them in hand, and its page never said they were on their way:
  the originals' journey to the importer was written for a sea bill only, and the importer's receipt stopped at the
  declaration, which on this file is approved before they come. A multimodal bill's originals travel the same way: the
  importer's lead offers "Record the originals received" (its step while the goods are on their way, beside the release
  once they are here), until the goods are released (D721).
- M129 (minor, e-mail): the importer's e-mail on the corrected bill read "Multimodal bill of lading corrected: By
  Harbourline ...: a new copy, the same details", the place of delivery having gone from Nuwaiseeb to Salmi. What a
  corrected version changed named the loading place, not where the goods come in; it does now, as the document's form
  names it ("place of delivery Nuwaiseeb border → Salmi border"), and the Arabic line names both places in Arabic (D722).
- M130 (minor, originals): with the originals recorded in hand, the importer's key facts still read "Originals: By
  courier": where the originals are (bills.ts originalsAt) had its own sea-only test, beside the one D721 widened. One
  rule says whether a file's bill travels as paper originals, read by both (D723).

## Run 9: advance payment, sea, paper bill to order, CFR Shuwaikh Port, stainless steel kitchenware from Türkiye, supplier new by link; the transfer to another account, then put right

File SF-26-01001 on the local copy (the copy was reset before this run: I called the hand driver's party set-up by
mistake, which resets the database and registers the base companies again; runs 1 to 8 are in this log and their fixes
are committed, but their files are gone from the local copy). Bayan Foods Trading imports from Kayseri Anadolu
Steelware A.S. (new, by link), USD 26,800, three lines under 7323.93; Levant Crescent Container Line carries from Mersin;
Al-Marsa Shipping Agency at Shuwaikh; Al-Waha clears under its standing appointment; documents sent on automatically;
customs sees the file before arrival. The pack's planted defect: the importer's first transfer copy (MT103) names
another IBAN than the proforma's, the one a forged e-mail gave it; the second copy, after the first transfer was
recalled, names the proforma's. Done on 16 November: the diverted transfer flagged to both sides and put right by a
second transfer's copy, the money confirmed in, the invoice (origin certified on it) and the paper bill signed by the
supplier, the originals couriered and recorded in hand, customs' review before arrival, Al-Marsa's delivery order,
declared and filed (SWK-2026-204417, duty about KWD 413.797 at 5%), released (REL-SWK-2026-77031). Every party read in
English, and in Arabic at phone width (390 px, no overflow); every e-mail read. Arrival was moved to the day by hand
(Change dates), as the run's day came before the carrier's schedule.

- M131 (minor, reader): the proforma's note "Our bank details are given only on this proforma and never change by
  e-mail. Please call us before paying to any other account" was read as the seller's bank: "Our bank" taken for a
  label and the rest of the sentence for its value (flagged low confidence, so the supplier saw it, but wrong all the
  same; such notes are common on proformas). A run of words that holds a sentence end is no label and value, and a
  seller's bank read from a run of words with no colon or box must name a bank (D724).
- The first transfer copy was read in full (reference, value date, USD 26,800, the diverted IBAN), and the check
  "Transfer went to the proforma's account" flagged it on both sides: "It went to account TR21 …, not the proforma's
  TR83 …".
- M132 (minor, lead): the importer's lead then read "Waiting for Kayseri … to confirm your payment arrived", with only
  "Message", though its money may have gone to someone else: nothing said what it could do, and the way to send a new
  transfer's copy was only under the MT103's row. The lead says it now: "If the money didn't go to Kayseri …, ask your
  bank to recall the transfer, pay as the proforma invoice asks, and send that transfer's confirmation here", with
  "Send the new transfer's confirmation" beside "Message". Still a wait: the seller confirms what reaches it (D725).
- M133 (minor, e-mail): the seller's e-mail read "Bayan Foods Trading paid against your proforma invoice … Confirm in
  Sila once the money reaches your account", silent on the account. It says now that the confirmation differs from
  the proforma and to see how in Sila, with no account number in the e-mail (the channel a forged e-mail uses) (D725).
- Put right: the importer sent the second copy from the lead's button ("Send a corrected version"); the check passed,
  the lead lost its line, the seller's page named the new reference (v2), and the seller confirmed the money in.
  The seller's e-mail for the second copy was stored; my mail reader skipped it (not a defect).
- M134 (minor, wording): the seller's lead after its bill read "Send the 3 original bills of lading by courier, as one
  is handed to Al-Marsa Shipping Agency for the delivery order": "as" read as "while", and no one hands it. Why they
  travel is said as who acts on one: "Send the 3 original bills of lading by courier: Al-Marsa Shipping Agency issues
  the delivery order against one of them"; a land bill's "the goods are delivered against one of them"; a certificate
  "customs accepts it only as an original" (D726).
- The importer recorded the originals in hand; its key facts read "Originals: With you · 3 issued" (D723 on screen).
- Customs at Shuwaikh marked the file reviewed before arrival with no signals; after I moved the arrival to the day by
  hand, it showed one minor signal ("sent to customs on or after arrival, and the post asks for 3 days' notice") and a
  notice of none. The data says so once the arrival date changes; my doing, not a defect.
- The broker's sheet: every value from its document, the filing package with the 11 checks passed, the broker's
  appointment printed in it as the fourth document; approved, filed, then the importer marked the release.

## Run 10: advance payment, sea, straight eBL, DAP Shuwaikh Port, refrigerator-freezers from Thailand, supplier and line new by link

File SF-26-01002 on the local copy. Bayan Foods Trading imports two models of refrigerator-freezer (SC-RF420I, SC-RF320)
from Siam Coolline Appliances (new, by link), USD 61,200 paid in advance; a G-mark certificate and the EPA's import
approval (refrigerant R600a); Andaman Gulf Express Lines (new, by link, named by the supplier) issues a straight eBL in
Sila and the delivery order; Al-Waha clears. Done on 16 November: the supplier verified (registry extract, signatory)
and the line verified (extract, authority to sign, terms of carriage) by Sila's admin; the eBL drafted, checked and
approved by the supplier, issued to it, transferred to Bayan Foods once the supplier set its password, surrendered to
the line, the delivery order issued; declared and filed (SWK-2026-204488, duty about KWD 944.940 at 5%), released.
Every party read in English and in Arabic at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November: the rules
reader matches label names and each issuer prints its own, so patching them never ends; the model reader in the code,
off since October, is the owner's to switch on):
- the proforma's goods line lost its model (the proforma's form has no model box, so "model SC-RF420I" was cut from the
  description); the G-mark's table of models was read as its first model only; the EPA approval's number under
  "Approval no." was not read; the line's Singapore extract's number under "UEN" was not read; a registry extract's
  signatory is never read (the verification form reads number, registry and date only).
- Four reader changes I made during the run were taken back the same day (one cost the measured photo set a field).

Defects:
- M138 (minor, wording): the line's eBL registration card read "Send your documents here now. Register before you
  issue the eBL": the line has nothing it can send before it registers (its document is the eBL itself). Its issuer
  reads only "Register before you issue the eBL" (D727).
- M140 (major data, fixed as a plain bug): the line was recorded as a Thai company, with no field to say where it is:
  the supplier's "Name the line" form gave a new company the goods' origin country unseen. Its extract is Singapore's.
  Every form that names a company by its name and e-mail now draws its fields from one place, the country among them
  with none chosen (only the arrival agent, at a Kuwaiti port by its role, starts in Kuwait) (D728).
- M141 (minor, contradiction): after registering from its link, the supplier's lead read "Set your password from Sila's
  e-mail", and the transfer block under it "Register your company on Sila from this link first". The block says the
  same as the lead now (D729).
- M142 (minor, e-mail): the importer's "eBL issued" e-mail read "eBL, held by Siam Coolline …" (Arabic "إلكترونية،
  لدى …", an adjective alone); it gives the eBL's number now: "AGXL-LCH-26-0388, held by …" (D730).
- Logged, not changed: the bill's port of loading prints as "Laem Chabang" where discharge reads "Shuwaikh Port,
  Kuwait"; the supplier's confirm question repeats its lead's "you are then asked for your shipping documents"; the
  line's draft page heads "Bill of lading" on an eBL file; once verified, the supplier's link signs only by the
  signatory its papers name (Law 20/2014, Art. 11) while its account signs by the person signed in (by design).
- Due diligence reads "Runs within minutes" on the local copy: it is off here, as in CI (not a defect).

## Run 11: advance payment, air, EXW Wertheim, the importer books the airline itself, laboratory glassware from Germany

File SF-26-01003 on the local copy. Bayan Foods Trading buys three lines of borosilicate laboratory glassware (7017.20,
5%) from Mainglas Laborbedarf (new, by link), EUR 11,640 paid in advance; no forwarder: the importer books Falcon Gulf
Airways Cargo itself (air waybill 779-44219033, Frankfurt to Kuwait), and names the airline's cargo agent at Kuwait
International Airport, Al-Sahra Air Cargo Handling (new, by e-mail), which issues the delivery order; Al-Waha clears.
Done on 16 November: the supplier accepted, sent and signed its proforma, the importer signed its bank's MT103, the
supplier confirmed the money and sent its invoice (it stands in for the certificate of origin and the packing list,
43/2024); the importer added its booking's dates, sent the air waybill (its date moved the departure to 12 November) and
the airline's freight invoice (EUR 3,166.40, pick-up in Wertheim included); the agent issued the delivery order from
its link; the importer sent the documents on; the broker accepted, read the sheet (CIF KWD 5,039.788 = EUR 14,806.40 at
0.340379, duty KWD 251.988 at 5%), approved, signed and filed it (118954/2026); the importer marked the goods released.
Every party read in English and in Arabic at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the air waybill names the airline's cargo agent only under "Handling information" ("Notify Al-Sahra Air Cargo
  Handling on arrival"): not read; nor its arrival, which an air waybill doesn't print (the flight's day is all it has).
- the proforma's currency and the waybill's and freight invoice's issuer were read right, each marked low confidence.

Defects:
- M143 (minor, wrong button): the importer booking its own carriage under EXW was told "Add the dates here once
  booked", and offered "Message Mainglas" and "Name your forwarder", which opened the whole corrections form, no dates in
  it. Its step's button is the booking's dates now ("Add the booking's dates", the dates form, titled "Add dates" while
  none are set), with "Name your forwarder" opening the forwarder alone; the step after it ("Tell Mainglas when your
  carrier collects the goods") still offers the message (D731).
- M144 (minor, wording): the importer's "Send documents" listed its own air waybill and freight invoice as
  "779-44219033 · Bayan Foods Trading", its own name in the third person; a list of documents leaves out the sender when
  it is the one reading (D732).
- M145 (minor, figures): the declaration sheet's freight read "EUR 3,166.4"; an amount shows its currency's decimals
  once it has a fraction ("EUR 3,166.40"), whole amounts stay whole ("EUR 11,640") (D733).
- Logged, not changed: the file's Arabic title and every Arabic goods line is the tariff's own text as published, in
  full ("… 5×106 للكلفن …"), where the English is the heading cut short: Arabic tariff text is kept as printed (by design).
  The airline's cargo agent reads "وكيل الشحن لشركة الطيران" in Arabic. The supplier's "Does another company send your
  documents for you" also shows to the airline's agent on its link. Finished steps list by their days, so the flight (12
  November) reads above the supplier's documents (16 November): the run's documents are dated before the file was
  opened.

## Run 12: advance payment, road from Iraq through Abdali, DAP Sulaibiya, washed silica sand, supplier new by link

File SF-26-01004 on the local copy. Bayan Foods Trading buys 24 tonnes of washed silica sand (2505.10, 5%) in bulk bags
from Basra Silica Minerals (new, by link, Iraq), USD 2,351 paid in advance; the supplier books Al-Faw Land Transport's
truck (CMR AFL-CMR-26-03317, Basra to Sulaibiya through Abdali); Arab (GAFTA) origin, claimed duty-free with the Basra
Chamber of Commerce's certificate; Al-Waha clears. Done on 16 November: the importer stated the goods' origin itself (an
Arab origin is a duty-free claim, so the wizard asks); the supplier, e-mailed in Arabic first, accepted, sent and signed
its proforma, confirmed the MT103's money, and sent its invoice (it stands in for the packing list), the certificate of
origin and the CMR. The certificate named no producer, so the claim was flagged "not met"; the supplier sent a corrected
certificate naming its quarry, and the claim stood. The broker read the sheet (USD 2,351 at 0.308804, KWD 725.998, duty
0% under GAFTA), approved, signed and filed it (ABD-26-077412); the importer moved the arrival to the day the truck
crossed and marked the goods released. Customs' pre-arrival desk saw it with no signals. Every party read in English
and in Arabic at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's bank was read to its first comma ("Shatt Al-Arab Commercial Bank," for "…, Basra").
- a CMR prints when the goods were taken over, not when they arrive: the supplier typed the arrival.

Defects:
- M146 (minor, wording): the certificate's line read "Claimed duty-free as Arab goods under GAFTA of Iraq", the country
  hanging off the agreement, and in Arabic "بوصفها سلع عربية" where the noun after بوصفها takes the accusative. It reads
  "Arab goods of Iraq under GAFTA" and "بوصفها سلعاً عربية منشؤها العراق ضمن منطقة التجارة الحرة العربية الكبرى" now (D734).
- Logged, not changed: the order showed the supplier "DAP Al-Rai", the importer's own city, though the wizard asks no
  named place (the invoice's "DAP Sulaibiya, Kuwait" replaced it). The CMR's row offers "Your forwarder" or "upload it
  yourselves", never the road carrier itself. The supplier's link closes once the declaration is approved, so a later
  arrival date is the importer's to change. Places from UN/LOCODE stay in Latin letters in Arabic ("Basra", as
  "Frankfurt am Main" in run 11). Times on the customs desk read in the browser's zone (UTC on the test machine).

## Run 13: letter of credit, sea, paper bill to the issuing bank's order, CIF Shuwaikh Port, hummus, shampoo and coffee makers from Türkiye, shipping guarantee before the bank's release

File SF-26-01005 on the local copy. Bayan Foods Trading buys hummus in jars (1,800 cartons, a food, health
certificate and analysis), herbal shampoo (1,200 cartons) and electric coffee makers (1,200 pieces) from Ege Ticaret
(new, by link, İzmir), USD 48,600 CIF Shuwaikh Port, paid under Burgan Bank's credit BB-LC-26-04417; Aegean Gulf Container Line
carries it, Gulf Anchor Shipping Agency is its agent in Kuwait; the supplier insures it (USD 53,460, 110%). The goods
arrive before the bank releases the originals, so the importer asks Burgan Bank for a shipping guarantee (BB-SG-26-0311)
and the agent issues the delivery order against it. Done on 16 November: the supplier accepted and signed its
proforma; the importer named Burgan Bank and asked for the credit; Burgan Bank issued it on its link (UCP latest
version, 21 days to present, bills to its order, seven documents). The supplier sent its seven documents (the
certificate of analysis corrected, M149) and the originals by DHL; the set was presented the day the last came in, the
last day to present reading 18 November (21 days from the bill). The goods had arrived on 14 November, so the importer
recorded Burgan Bank's shipping guarantee of 15 November (M150), sent the documents to its broker and customs, and its
Ministry of Health release request letter; Gulf Anchor Shipping Agency, on its link, issued the delivery order against
the guarantee. The broker approved, signed and filed (SWK-26-118450, duty about KWD 750.395); customs' desk showed the
late notice and PAI's port inspection and sample for the coffee makers (no KUCAS report on the file); the importer marked
the goods released. Burgan Bank recorded the originals received, honoured them and released the documents; the importer
handed an original bill to the agent and returned the guarantee to the bank. Every party read in English and in Arabic
at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's lines were typed by hand.
- the credit (MT700): "available with" read as "...", and the latest shipment date (44C), partial shipments (43P), the
  consignee the bills are made out to (46A), the presentation period (48) and every document it calls for were empty.
- the invoice's maker was read as its label's tail ("(herbal shampoo)"); the shampoo's batch and dates were not read.
- the packing list's batch and dates column was not read; the health certificate's verification code came with its
  note; the bill's delivery agent was left "Not known yet"; the certificate of analysis sent as photos lost a batch.

Pack corrections (the pack fell short of what Kuwait asks of these goods; the documents were put right, not the
fields typed past them): the invoice now names the shampoo's maker and its batch and dates (MOH Resolution 340/2025
Art. 3), the packing list gives each line's batch and dates (PAFN Resolution 6/2023 Art. 15), the health certificate
carries its verification code (Art. 19), and the shampoo has its own certificate of analysis.

Defects:
- M147 (minor, wording): the insurance certificate's first step read "insures the goods and sends the certificate and
  submits it here", sending said twice. It reads "insures the goods, gets the certificate and submits it here" in both
  languages (D735).
- M148 (minor, wording): Burgan Bank's credit application read "1,800 cartons at USD 9.6": money written by hand in
  some twenty places (the credit application, the bank's terms and amounts, the desks, the value card, a corrected
  version's changes), each with its own decimals. Amounts and unit prices are written by one set of formatters now
  ("USD 9.60", "USD 0.085", "KWD 1,250.500"), and the guard holds what is left (D736).
- M149 (question for the owner): a certificate of analysis is one per batch, but the file holds one per row and a
  correction replaces it. The check rightly found the shampoo's batch without one (MOH asks it of cosmetics); the only
  remedy offered was "Send a correction", and sending the shampoo's certificate that way put the hummus certificate
  out of count, so the hummus batch then read as uncovered. An upload takes several photos but not several PDFs. Done
  here as the product allows: one corrected upload with both certificates as page photos. The owner's call: a second
  batch's certificate joins the first (the bank then receives both), or one upload carries every batch's certificate
  (several PDFs taken as one).
- M150 (minor, rule): the shipping guarantee could not be dated before the file was opened in Sila, so Burgan Bank's
  guarantee of 15 November could only be recorded as of the 16th. It may bear any day from the bill of lading's,
  which it names; a bank's release likewise, and a body's duty exemption from the invoice it rests on (D737).
- M151 (minor, wording): with the guarantee recorded, the importer's lead still read "Settle with Burgan Bank ... then
  record the release here ... so that Al-Waha Customs Clearance can declare the goods", though the broker's sheet no
  longer waited on the bank. It asks for the release and says where the guarantee stands now (D738).
- M152 (minor, e-mail): Burgan Bank's one release sent the importer two e-mails at once, "documents released to you"
  and "endorsed the bill of lading to you", both under BB-REL-26-4417. The importer hears the documents' release
  (the endorsed bill goes with them); the agent still hears the endorsement (D739).
- Logged, not changed: the supplier's lead read "the credit's latest shipment date has passed, so ask for an amendment
  before you ship" though the goods had sailed on 28 October, as the bill (not yet in) would show: Sila knows only what
  is on the file. The agent's link closed once the declaration was approved, while it still held the guarantee; the
  importer records the bill handed in and the guarantee back, so nothing was lost. The pack's notes expected KUCAS for
  the coffee makers; the file asks no conformity proof of the supplier and customs' desk names PAI's port inspection and
  sample instead, as the scheme provides where no report is on the file. On the broker's screen the guarantee went back
  to "Bayan Foods Trading's bank", the broker not seeing the bank by name.

## Run 14: letter of credit on its own terms, sea, paper bill to order blank endorsed, FOB Tanjung Priok, copy paper from Indonesia, the broker through an API key

File SF-26-01006 on the local copy. Bayan Foods Trading buys about 20,000 reams of A4 and about 2,000 reams of A3 copy
paper (HS 4802.56) from PT Sinar Kertas Nusantara (new, by link, Bekasi), USD 76,800 FOB Tanjung Priok, under Burgan
Bank's credit BB-LC-26-04652 on its own terms: 10% either way on the amount and quantities ("about", UCP 600 Art. 30 a),
15 days to present, available with the seller's bank, Bank Nusantara Niaga in Jakarta, by negotiation against a sight
draft, an inspection certificate, and the applicant's own insurance (the credit asks for the beneficiary's certificate
that the shipment advice went to its insurer). The importer books the carriage; Java Gulf Container Line carries it,
freight collect, on a bill to order endorsed in blank; Shuwaikh Marine Agencies is the line's agent. Al-Waha Customs
Clearance works from its own system through an API key. Done on 16 November: the supplier accepted and signed its
proforma; the importer named Burgan Bank, which issued the credit on its link with its terms typed in (below) and seven
documents ticked; the importer's lead asked it to book the carriage, and it added the dates (shipped 30 October,
arriving 15 November). The supplier sent 19,000 and 2,100 reams (USD 74,240, within the 10%), the packing list, the
inspection and origin certificates, the bill (naming the agent by hand), the beneficiary's certificate and the draft;
Sila held the set as presented 17 days after shipment, and the supplier presented it as it was and recorded the
originals sent by DHL. Burgan Bank recorded them received, honoured (noting the presentation in Jakarta on 3 November,
within the period) and released the documents. The importer sent the freight invoice (USD 3,990); the agent issued the
delivery order on its link. Khalid at Al-Waha made a read-and-act key (Account, API keys, signing in again; shown once),
and through it accepted the file, confirmed the codes, prepared the declaration and, after approving and signing it in
Sila, recorded it filed (SWK-26-121377; customs value KWD 24,157.737, duty about KWD 1,207.887). The importer marked the
goods released. Every party read in English and in Arabic at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's account number was not read.
- the credit (MT700): "available with" read as "...", the latest shipment date (44C), the tolerance (39A "10/10"),
  partial shipments (43P), the consignee the bills are made out to (46A), the presentation period (48) and every
  document it calls for were empty; the insurance cover was read as 100 (from "100% of the invoice value" in 42C).
- the bill's delivery agent was left "Not known yet" (the bill names it).
- the freight invoice's issuer was read as "Agents for Java Gulf Container Line" and its total as 1,150 (one
  container's rate, not the 3,990 total).

Defects:
- M153 (minor, wording): after the dates were added, the supplier's invoice row read "Before shipping · 13 Nov 2026
  (3 days ago)" for goods shipped on 30 October. Under a credit the invoice is due by customs' day before arrival, and a
  milestone is now said only beside a day not after its own: "Before arrival · 13 Nov 2026" (D740).
- M154 (minor, wording): with the period run out, the supplier's lead read "the documents were due at Burgan Bank by
  14 Nov 2026", though the credit is available with Bank Nusantara Niaga, the place for presentation (UCP 600 Art.
  6(d)(ii)). It names the bank the credit is available with (D741).
- M155 (minor, history): Al-Waha's acceptance through its key read on the file's history as Khalid's alone; the company
  history named the key, the file's did not (ADR 0027 says both). The file's history now reads "Khalid Al-Mutairi (API
  key “Al-Waha office system”)" (D742).
- M156 (minor, wording): the certificate of origin's form asked "Issued by (the chamber)" of a certificate the Ministry
  of Trade of Indonesia issued. A general certificate is a chamber's or a government authority's: "Issued by (the
  chamber or authority)" (D743).
- Logged, not changed: the nominated bank's own acts (its examination, negotiation, forwarding) stay between the banks
  (owner, 16 October; BANKS-AUDIT): in Sila the supplier presents to Burgan Bank and sends it the originals, and Sila's
  check holds the set as late by the day it reached Sila; the bank decides, here honouring with its note. The credit
  form has no field for "by negotiation" or the draft's drawee, and the bill of exchange is asked only its number and
  date. The supplier's lead asked for an amendment for the latest shipment date before the bill was in (as in run 13).
  The Arabic goods name is the tariff's own wording for 4802.56, some 400 characters, on every title and e-mail (the
  government's words, never reworded: tariff.ts officialAr). Customs' value has no insurance: none is on the file under
  FOB, the importer's own cover being optional to add. The agent's link closed once the declaration was approved.

## Run 15: letter of credit under eUCP, sea, eBL to the issuing bank's order, CFR Shuwaikh Port, frozen halal chicken from Brazil in reefers, supplier, bank and line new by link

File SF-26-01007 on the local copy. Bayan Foods Trading buys 27,000 kg of frozen whole chicken (griller) and 26,000 kg
of frozen boneless breasts (HS 0207.12, 0207.14) from Avícola Campos Verdes S.A. (new, by link, Cascavel), USD 141,050
CFR Shuwaikh Port, under Gulf Bank's credit GB-ILC-26-11807 subject to eUCP (latest shipment 31 October, 25 days to present, expiry 30
November), in two reefer containers on Southern Cross Reefer Lines S.A.'s eBL to the order of Gulf Bank. Health, halal
and origin certificates; the line gives the temperature records at arrival. Done on 17 November: the supplier accepted
the order and opened an account (verified with its registry extract); Gulf Bank was asked by link, joined, was verified
by the admin, and issued the credit; the line was asked by link, opened an account, drafted the eBL, the supplier
approved the draft and the line issued it (shipped on board 27 October). The supplier sent its documents and presented
them to Gulf Bank electronically (no paper to the bank under eUCP), recording the health and halal originals sent to
the importer by DHL. Gulf Bank found them complying,
honoured at sight and sent its request for payment (GB-ILC-26-11807/P1, USD 141,462.50 with its charges); on the
importer's settlement it endorsed the eBL to Bayan Foods Trading (GB-ILC-26-11807/R1). Al-Waha accepted the file. The
line moved arrival to 17 November; the importer surrendered the eBL to the line, which accepted it, issued the delivery
order (its agent's, GRSA/SWK/DO/26-1193) and the temperature records. Khalid approved the declaration and recorded it
filed (TD-SWK-2026-0884512; customs value KWD 43,556.804, duty about KWD 2,177.841); the pre-arrival desk saw it with one
minor signal (sent on arrival, not 3 days before) and PAFN's sampling; the importer marked the goods released. Every
party read in English and in Arabic at phone width (390 px, no overflow); every e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's account number was not read.
- the credit (MT700): "available with" (41A), the latest shipment date (44C), partial shipments (43P), the consignee
  (46A), the presentation period (48) and the documents it calls for were empty.
- the registry extract's registry and registration number were not read.
- the packing list's production date was not read.
- Gulf Bank's request for payment was read as the total with its charges, not the drawing.
- the temperature records have no number of their own; the bill's number was typed as their reference.

Defects:
- M157 (minor, goods search): "whole chicken" listed turkeys, ducks and geese beside chicken. Chicken now names the fowls
  of Gallus domesticus only; "whole chicken" and "frozen whole chicken" their own lines (D766).
- M158 (minor, wording): Gulf Bank's eBL desk, holding the eBL under its credit, read "Surrender it to the carrier's
  agent for delivery". A bank holding it reads that it is passed on or returned once it decides on the documents (D768).
- M159 (minor, display): the eBL card in the bank's set and on the line's page had no shipped-on-board date, the date
  the credit is examined against (UCP 600 Art. 20(a)(ii), 14(c)). It shows beside the route (D769).
- M160 (minor, Arabic): the line's surrender e-mail read "سُلّمت إليكم سند الشحن" (a feminine verb on سند). Now
  "سُلّم إليكم سند الشحن الإلكتروني لاستلام البضاعة" (D770).
- Logged, not changed: the eBL is "Bill of lading" in the new-file list, the credit application, the bank's credit form,
  the supplier's list and the importer's documents list ("Bill of lading · eBL · title held by you"), and "Electronic
  bill of lading (eBL)" elsewhere. Before any dates were in, the bill's row read "Before arrival · 31 Oct (latest
  shipment) · Overdue". The admin's company list showed "Files 0" for Gulf Bank while it worked on this file. Gulf
  Bank's e-mails put the Arabic first (its language is Arabic). The port of loading shows without its country (known).
  The bank's credit form offers "Insurance cover" on a CFR credit. The line's page heads "Documents for Avícola Campos
  Verdes S.A." while it surrenders and issues the delivery order to the importer. The declaration sheet names the line
  as shipping agent where the delivery order is its agent's. The supplier's "Last day: 30 Nov" before the bill was in is
  the credit's expiry, as it should be (bank.ts presentBy).
- Question for the owner: the credit application's "Documents to call for" leaves out the health and halal
  certificates the file asks for, while the bank's credit form lists them. Should the application suggest every
  document the file needs from the supplier (health, halal, origin), or only the ones a credit usually calls for?

## Run 16: letter of credit under UCP 600, air, air waybill consigned to the issuing bank, CPT Kuwait International Airport, fresh salmon from Norway, supplier and cargo agent new by link

File SF-26-01008 on the local copy. Bayan Foods Trading buys 4,200 kg of fresh whole Atlantic salmon and 1,800 kg of
fresh fillets (HS 0302.14, 0304.41) from Nordvik Sjømat AS (new, by link, Ålesund), USD 66,120 CPT Kuwait International
Airport, under Gulf Bank's credit GB-ILC-26-11893 (UCP 600, five documents, the air waybill consigned to Gulf Bank), on
flight PC 341 from Oslo. PAAF's import permit, a health certificate, and the cargo agent's temperature records at
arrival. Done on 17 November: the supplier accepted the order by link and sent its proforma; Al-Waha accepted the file;
the importer sent PAAF's permit and applied for the credit; Gulf Bank issued it. The supplier recorded the flight
(shipped 16 November, arrived 17 November), sent its documents, chose Al-Sahra Air Cargo Handling as the airline's cargo
agent and presented to Gulf Bank with its last document, the originals by courier. Gulf Bank recorded the originals,
honoured, sent its request for payment (GB-ILC-26-11893/P1); on the importer's settlement it released the documents and
the goods consigned to it (GB-ILC-26-11893/R1). Al-Sahra, asked by link, issued the delivery order against that release
(ASC/KWI/DO/26-7912) and the temperature records. Khalid approved the declaration and recorded it filed
(IM-KWI-26-0114093; customs value KWD 20,418.120, duty about KWD 411.327, the whole fish at 0%, the fillets at 5%); the
pre-arrival desk at the airport saw it with no signals, one check noted and PAFN's sampling; the importer marked the
goods released. Importer, broker, cargo agent and bank read in Arabic at phone width (390 px, no overflow); the cargo
agent's e-mails read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's account number (IBAN) was not read, as in runs 14 and 15.
- the credit (MT700): 41A, 44C, 43P, 46A, 48 and the documents called for were empty, as in runs 14 and 15.
- the packing list's harvest date ("Produced") was not read; batch and best-before were.
- the air waybill's cargo agent, in its handling information, was not picked; chosen by hand.
- the temperature records have no number of their own; the logger's number was typed as their reference.

Defects:
- M161 (minor, goods search): 0304.41 (fresh or chilled salmon fillets) and 0304.81 (frozen fillets) listed with the
  same words, neither saying fresh, frozen or fillets; 0302.14 and 0303.13 (whole, fresh and frozen) likewise. Lines
  shown together are told apart by the first level whose words differ, the heading included (D771).
- M163 (minor, wording): the air waybill, already presented to Gulf Bank, read "its last digit should be 4. If it's a
  mistake, send a corrected version" with no way to send one. The finding alone where the sender can't correct now
  (UCP 600 Art. 16: only once the bank refuses or returns the set) (D772). The check digit was the pack's mistake, not
  Sila's: the warning was right.
- M164 (minor, signed act): Gulf Bank signed "Documents released to the importer", and the act also released the air
  cargo consigned to it. The signature now reads "…, with the goods consigned to you" (D773).
- M162 (logged, not changed): the file's goods read "Atlantic salmon and Danube salmon; pacific salmon": the fillets'
  line is named by the first species its tariff text lists, in lower case, and the fillets are lost. In Arabic the title
  is both lines' published words whole, about 280 characters with every species' Latin name, as the naming rule keeps
  them (each line's government words, never cut). The declaration sheet's rows carry the right words.
- Logged, not changed: before any dates were in, the air waybill's row read "Before arrival · 20 Nov". The cargo agent's
  page heads "Documents for Bayan Foods Trading". The temperature records ask "Due within the free time after arrival"
  where the delivery order states no free time. The customs desk shows the open air waybill finding twice ("Approved with
  these still open" and "One check notes"). The broker's sheet reads "390 صناديق" (the Arabic count takes the singular
  after 390). The broker's "Bayan Foods Trading sent you" (the importer's own documents passed on) and the supplier's
  "Last day 30 Nov" (the credit's expiry before the bill was in) are as designed.
- Question for the owner (as in run 15): the credit application's "Documents to call for" leaves out the health
  certificate the file asks for. Should the application suggest every document the file needs from the supplier?

## Run 17: letter of credit under UCP 600, road CMR consigned to the importer, DAP Al-Rai through Salmi, UHT milk and laban from a Saudi dairy new by link

File SF-26-01009 on the local copy. Bayan Foods Trading buys 14,400 litres of UHT full cream milk and 7,200 litres of
full fat laban (HS 0401.20.91, 0403.90.21) from Al-Kharj Valley Dairy Company (new, by link, Saudi Arabia, made in
Saudi Arabia), SAR 74,880 DAP Al-Rai, under Gulf Bank's credit GB-ILC-26-11921 (UCP 600, sight payment with Gulf Bank,
7 days to present, the CMR consigned to the applicant), in one reefer truck through Salmi border. GCC certificate of
origin, SFDA health certificate. The importer chose "send them on automatically". Done on 17 November: the supplier
accepted the order and sent its proforma; Al-Waha accepted the file; the importer named Gulf Bank and Gulf Bank issued
the credit. The supplier recorded the truck (left 15 November, at the border 17 November), sent the CMR, invoice, packing
list, GCC certificate and health certificate, and with the last presented to Gulf Bank; it recorded the originals sent
by SMSA Express. Gulf Bank recorded them received, honoured, sent its request for payment (GB-ILC-26-11921/P1); the
importer marked it settled and Gulf Bank released the documents (GB-ILC-26-11921/R1; no goods consigned to it, so its
signed act names the documents only). Khalid approved the declaration and recorded it filed (IM-SLM-26-0045217;
customs value KWD 6,166.158, no duty: GCC origin under the certificate, "0% GCC" on each line); the pre-arrival desk saw
it at Salmi with no signals and PAFN's sampling; the importer marked the goods released. Importer, broker, supplier and
bank read in Arabic at phone width (390 px, no overflow); the supplier's order e-mail read.

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the credit (MT700): the issuing bank (read from 46A's text), 41A, 44C, 43P, 46A, 48 and the documents called for, as
  in runs 14 to 16. The proforma's account (IBAN), missed in runs 14 to 16, was read here.

Defects:
- M165 (minor, goods search): "UHT milk" listed dairy cattle first and "full cream milk" only yoghurt, labneh and laban,
  never milk: the tariff says "long-life milk" and gives the fat content. UHT is long-life milk (0401); full cream, full
  fat and whole milk are 0401.20 (D774).
- Logged, not changed: the file's Arabic title is each line's published words whole, the first with its heading's
  ("ألبان وقشدة، غير مركزة ولا محتوية على سكر مضاف… - لبن (حليب) طويل الأجل…؛ مخيض اللبن كامل الدسم", about 230
  characters), as in run 16 (M162). The goods picker shows each line's 5% rate on goods made in Saudi Arabia; the file
  and the sheet then read no duty under the GCC certificate. Before the CMR was in, the supplier's last day read the
  credit's expiry (4 Dec); with the CMR it read 22 Nov (taken over 15 Nov plus 7 days), as designed. Gulf Bank's "Record
  what you did" has its one act ("Documents released to the importer") ticked before the importer settles.
- Question for the owner: the credit application's "Documents to call for" left out the health certificate again (runs
  15, 16), and suggested the CMR consigned to Gulf Bank, where this credit consigned it to the importer. Both are the
  bank's choice in its credit; the question of run 15 stands.
- Question for the owner: the declaration sheet asks for the Ministry of Foreign Affairs' electronic attestation of the
  invoice and the certificate of origin (Customs Instruction 24/2024) on goods of GCC origin under a GCC certificate.
  Does the instruction reach intra-GCC trade, or should the note leave GCC-origin files?

## Run 18: letter of credit under UCP 600 with 5% tolerance, bulk on a chartered vessel, charter party bill to the issuing bank's order, FOB Constanța, feed barley from Romania, supplier new by link

File SF-26-01010 on the local copy. Bayan Foods Trading buys 3,000 metric tons of feed barley in bulk, 5% more or less
(HS 1003.90), from Dobrogea Cereal Trading S.R.L. (new, by link, Romania), FOB Constanța, under Gulf Bank's credit
GB-ILC-26-11602 (USD 684,000, 5% either way, sight payment with Gulf Bank, 21 days, charter party bills acceptable),
on MV AEGEAN DAWN, chartered by Bayan, discharged at Shuaiba. PAAF's import permit, phytosanitary certificate, weight
by draft survey, certificate of origin (called for by the credit only). Done on 17 November: the supplier accepted the
order and sent its proforma; Al-Waha accepted the file; the importer sent PAAF's permit, named Gulf Bank, and Gulf Bank
issued the credit, adding the certificate of origin to its documents. The importer added the voyage's dates (sailed
28 October, arriving 17 November). The supplier sent the charter party bill (3,048.500 t, to the order of Gulf Bank),
the invoice (USD 695,058, within the tolerance), the weight certificate, the phytosanitary certificate and the
certificate of origin, presented them with the last, and recorded the originals sent by DHL. Gulf Bank recorded them
received, honoured, sent its request for payment (GB-ILC-26-11602/P1); the importer settled and Gulf Bank released the
documents (GB-ILC-26-11602/R1), the 3 originals then with the importer. The importer sent the documents on to the broker
and customs and added the owners' freight invoice (USD 103,649). Khalid collected the delivery order from the owners'
agent (GASA/SHU/DO/26-1244), approved the declaration (customs value about KWD 246,643.917, duty-free) and recorded it
filed (IM-SHU-26-0228714); the pre-arrival desk saw it with no signals; the importer marked the goods released.
Importer, broker, supplier, bank and the customs desk read in Arabic at phone width (390 px, no overflow).

Reader misses (typed by hand, as a sender would; not fixed one by one, on the owner's word of 16 November):
- the proforma's and the invoice's unit (read "metric" and "pcs" for "metric ton").
- the credit (MT700): 41A, 44C, 39A, 43P, 46A, 48 and the documents called for, as in runs 14 to 17 (the issuing bank
  was read this time).
- PAAF's permit: the quantity it covers.
- the charter party bill: the vessel cut at "voyage AD-" and the voyage left empty.
- the weight certificate: its line (in metric tons, not kg) not read.
- the phytosanitary certificate: its certifying text taken for the batches (Sila's length check caught it).

Defects:
- M166 (minor, names): every cereal's seed line (1001.11 to 1008.21) read "Seed" alone in the goods search, and a file
  of seed barley would be titled "Seed". A line that gives only a use takes its level's words: "Barley: seed" (D775).
- M167 (minor, the credit Sila drafts): for bulk barley under FOB it asked the invoice to state "each line's packages
  … and the shipping marks", left out the weight certificate the file asks in place of the packing list, and marked the
  charter party bill "freight collect". It now calls for the weight certificate, the invoice for its origin only, and
  the bill "marked freight payable as per charter party" (D776).
- Logged, not changed: "feed barley" lists barley flour, groats, straw and roasted barley before the grain (6th). The
  FOB step asks the importer for "the vessel, the cut-off" on a chartered vessel. The declaration sheet's item row reads
  "0" packages for bulk, and a "Containers —" row with nothing. The bank's other documents offer both "Charter party
  bill of lading" and "BIMCO bill of lading (CONGENBILL)", which is a charter party bill. The set shows the credit's
  face amount (USD 684,000) beside a USD 695,058 drawing; within the 5% tolerance, rightly no check flags it.
- My pack's IBAN had wrong check digits; Sila's IBAN check stopped the proforma until it was corrected.

## Run 19: letters of credit financed by the issuing bank, paper bills to the bank's order: Murabaha (Warba Bank) and an import loan against a trust receipt (Gulf Bank), refined sunflower oil from Türkiye, CFR Shuwaikh

Two files on the local copy, the same goods from Ege Ticaret Ihracat A.S. (by link), HS 1512.19, CFR Shuwaikh, health
certificate, paper bill of lading to the issuing bank's order, Gulf Anchor Shipping Agency (by link) as delivery agent.

File A, SF-26-01011, Murabaha under Warba Bank's credit WB-LC-26-0771 (USD 49,280, 3,200 cartons, two containers).
Warba (by link) granted the Murabaha (WB-MUR-26-0771, price payable by 17 May 2027) and issued the credit; the supplier
sent its documents and the originals by DHL; Warba recorded them received (D1), honoured (H1) and uploaded its Murabaha
contract (WB-MUR-26-0771: cost USD 49,280 plus 4.5%, sale price USD 51,497.60). The importer agreed the sale on the
set; Warba recorded the sale under the contract and endorsed the bill to the importer (R1). The importer sent the
documents on by hand; Gulf Anchor issued the delivery order (GASA/SWK/DO/26-6311) against an original; Khalid approved
the declaration (duty about KWD 760.893) and recorded it filed (I/SWK/26/118734); the desk saw it with one minor signal
(notice under 3 days); the importer marked the goods released.

File B, SF-26-01012, import loan against a trust receipt under Gulf Bank's credit GB-ILC-26-11706 (USD 46,800, 1,500
cartons, one container), opened with documents sent on automatically. Gulf Bank granted the loan (GB-TR-26-0412, repaid
by 15 February 2027) and issued the credit; the supplier sent the bill first, then the invoice, packing list and health
certificate, presented with the last, and sent the originals by DHL. Gulf Bank recorded them received, honoured and
sent its trust receipt (GB-ILC-26-11706/TR1); the importer marked it signed; Gulf Bank released the documents (R1),
which endorsed the bill. Gulf Anchor issued the delivery order (GASA/SWK/DO/26-6318); Khalid approved (duty about KWD
722.601, checked by hand: 46,800 × 0.308804 × 5%) and filed (I/SWK/26/118790); the importer marked the goods released.
Importer, broker, supplier, both banks, the agent and the desk read in Arabic at phone width (390 px, no overflow).

Reader misses (typed by hand, as a sender would; not fixed one by one):
- the credit (MT700): 41A read as "..." (the label's own dots), 44C, 43P, 46A, 48 and the documents called for, as in
  runs 14 to 18.
- the bill of lading: the delivery agent it prints (Gulf Anchor Shipping Agency) not picked, on both files; the
  expected arrival, which the bill doesn't state, left to type.
- the health certificate: the reference to verify it with, which this certificate gives only as its number.
- the Murabaha contract: its number left empty, the currency read "MUR" (from the contract's number), and the cost
  (USD 49,280) taken for the sale price (USD 51,497.60).
- the trust receipt: the repayment date it states (15 February 2027) not read.

Defects:
- M191 (the bank's link): after the importer agreed the Murabaha sale and the bank sold the goods and released the
  documents, the bank's link still offered "New version" on its Murabaha contract (headed "Bank's request for
  payment"), which the server refused; the same on file B's trust receipt. "New version" is now offered only to a party
  on the file, as the server rules; a bank replaces its request, trust receipt or Murabaha contract in its own step
  until the importer answers (D777).
- M192 (the bank's link): recording the Murabaha sale asked the bank to type the contract's reference again. The field
  now starts with the number of the contract it uploaded (D778).
- M193 (the importer's lead): under bank financing the lead told the acts out of order, "Agree the sale and it releases
  the documents. Then mark it agreed on the contract" (and the same for a trust receipt). It now reads: agree the sale
  (or sign the trust receipt) at the bank, mark it here, and the bank releases (D779).
- Logged, not changed: "sunflower oil" lists 1512.11 "Crude oil" second, without saying sunflower. The bank's grant of
  the financing (both banks) is recorded with "Record it" and no signature, where its other acts are signed. Warba's
  step tells it to send the importer the link itself (by design: Sila doesn't e-mail a bank's link). The file title is
  the line's full published text, cut on the bank's set. The bank's link repeats "record the sale, then release" in the
  lead, the goods block and the financing block. The agent who acted on the importer's last file by link isn't offered
  when the next bill names it. A bank's released set shows "Documents released to the importer" and a "Released" badge
  on one row.

For the owner:
- Customs sees "PAFN takes samples from this shipment and holds the food until the results"; the importer and its
  broker are never told. Show them the same line on their file?
- Still open from runs 15 to 17: the health certificate is left out of the credit Sila drafts for food.

## Run 20: documentary collection, documents against payment (URC 522), sea, paper bill to order endorsed in blank, FAS Kandla (the buyer books the ship, freight collect), basmati rice from India, supplier new by link

File SF-26-01013 on the local copy. Bayan Foods Trading buys 2,080 bags (52 t) of 1121 basmati sella rice (HS 1006.30,
duty-free) from Punjab Grain Exports Pvt. Ltd. (new, by link, India), FAS Kandla, USD 61,360, documents against payment
through Burgan Bank (by link) as collecting bank; Indus Gulf Shipping Line's paper bill "to order", endorsed in blank;
Bahar Line Agencies (by link) at Shuwaikh. The importer named Burgan Bank and sent it the link (Sila doesn't e-mail a
bank); Burgan took on the collection (BB-IC-26-5531). The supplier accepted, sent its proforma and gave its collection
instruction (proceeds to its account, charges for the importer, if unpaid keep holding). The importer sent PAAF's
permit (it reached the supplier, and the phytosanitary certificate stopped waiting on it) and, under FAS, added the
booking's dates. The supplier sent the invoice, packing list, health and phytosanitary certificates and the bill, sent
for collection with the last, added its sight draft, and recorded the originals sent by DHL. Burgan recorded them
received, presented them with its request for payment (USD 61,360 by 24 November); the importer marked it paid; Burgan
recorded the payment and the release (R1) and the proceeds remitted in full (RM1). The importer sent the documents on,
added the freight invoice (USD 2,900, freight collect), which Sila asked for under FAS; Bahar issued the delivery order;
Khalid approved (customs value KWD 19,843.745, checked by hand: (61,360 + 2,900) × 0.308804; duty-free) and filed
(I/SWK/26/118802); the importer marked the goods released. Importer, broker, supplier, bank, agent and desk read in
Arabic at phone width (390 px, no overflow).

Reader misses (typed by hand):
- PAAF's permit: the quantity it covers, as in run 18.
- the health certificate: the reference to verify it with (this one prints only its number), as in run 19.
- the bill of lading: the delivery agent it prints not picked, as in run 19.
- the phytosanitary certificate: the issuer taken from its address line ("Directorate of Plant Protection…"), not its
  name ("Plant Quarantine Station, Kandla").
- the bill of exchange: only its number and date are asked; its amount, tenor and drawee aren't read or shown.

Defects: none fixed in this run.

Logged, not changed:
- The order the supplier reads says "Terms: FAS" with no place: the importer names the FAS port only on the proforma.
- The supplier's sight draft, added after the set went for collection, reaches the bank beside the set, not in it.
- Burgan's release form starts on "Paid, documents released": by design (bank.ts presetAct starts empty only on an
  examination or after a refusal or an unpaid collection); here the importer had marked it paid and the bank records it.
- Burgan's signing code goes to the address Burgan was first reached at on an earlier file, whoever opens the link now.
- The importer's key facts don't name the collecting bank or the collection's reference.

## Run 21: documentary collection, documents against payment (URC 522), sea, eBL to the shipper's order, DPU Shuwaikh container terminal, frozen chicken leg quarters from Brazil, supplier on Sila

File SF-26-01014 on the local copy. Bayan Foods Trading buys 3,600 cartons (54 t net) of frozen halal chicken leg
quarters (HS 0207.14.00.0016, duty 5%) from Avícola Campos Verdes S.A. (on Sila), DPU Shuwaikh Port container terminal,
USD 87,480, documents against payment through Gulf Bank as collecting bank (GB-IC-26-3317); Southern Cross Reefer Lines
S.A.'s eBL to the shipper's order, endorsed through the banks. The supplier accepted, sent its proforma, invoice, packing
list, health and halal certificates and gave its collection instruction. The line drafted the eBL (SCRL-PNG-114E-05128,
SOUTHERN CROSS LYRA 114E, two reefers with seals), the supplier approved the draft and the line issued it; the supplier
endorsed it to Gulf Bank and recorded the original certificates sent by DHL. Gulf Bank recorded them received and
presented with its request for payment (USD 87,480 by 24 November); the importer marked it paid; Gulf Bank endorsed the
eBL to the importer (the release, GB-IC-26-3317/REL) and recorded the proceeds remitted (GB-OUT-26-55120). The importer
surrendered the eBL; the line accepted it and sent the delivery order (its agent's, GRSA/SWK/DO/26-1260) and the
temperature records. Khalid approved (customs value KWD 27,014.174, checked by hand: 87,480 × 0.308804; duty KWD
1,350.709 at 5%) and filed (TD-SWK-26-118842); the importer marked the goods released (REL-SWK-26-118842). Importer,
broker, supplier, bank, line and desk read in Arabic at phone width (390 px, no overflow).

Reader misses (typed by hand):
- the temperature records have no number of their own; the bill's number was typed as their reference, as in runs 15
  and 16.

Defects:
- M211 (D780): after the importer marked Gulf Bank's request paid, the bank's step "Confirm the payment and release the
  documents" showed its reference and note open with "Review and sign", and signing recorded "Not paid by the importer".
  With the eBL on the file the release is the eBL's endorsement, so the form's one act left is the refusal, chosen and
  hidden. Fixed: the form opens on the importer's answer only when it is the bank's to record there; paid with an eBL,
  the refusal stays behind its "Record … refusal" link (bank-card.ts answerOpen; collection-dishonour.test.ts).

Logged, not changed:
- The eBL draft's notify party starts on the broker (Al-Waha), not the buyer.
- Searching the goods by "leg quarters" ranks whole broilers first and thighs fourth.
- The mail telling the bank of the collection says "5 documents, as scans to check ahead", the eBL among them.
- The temperature records ask "Due within the free time after arrival", as in run 16.

For the owner:
- DPU: the invoice says its price includes unloading at Shuwaikh and shows it apart (USD 640, about KWD 197.6). The
  customs value keeps it in (KWD 27,014.174). Should unloading at the port of import the invoice shows apart come off,
  as D-term duty and delivery after import do (value.ts afterImport)?

## Run 22: documentary collection, documents against payment (URC 522), air, air waybill consigned to the collecting bank, DDP the buyer's warehouse in Al-Rai, steel wristwatches from Switzerland, supplier and cargo agent new by link, the supplier names the broker

File SF-26-01015 on the local copy. Bayan Foods Trading buys 600 quartz and 180 automatic steel wristwatches (HS
9102.11, 9102.21, duty 5%) from Valmont Horlogerie SA (new, by link, Biel), DDP its warehouse in Al-Rai, USD 126,960,
the invoice showing apart the Kuwait duty and the delivery after import it includes (USD 6,410); documents against
payment through Warba Bank (by link) as collecting bank; Alpine Gulf Air Cargo's air waybill 818-64022136 consigned to
Warba Bank, flight AG 571 Zurich to Kuwait; Dasman Air Cargo Services (new, by link) as the airline's cargo agent. At
opening the importer left the clearance to the supplier under DDP and had documents sent on automatically. The importer
named Warba Bank and sent it the link; Warba took on the collection (WB-IC-26-0912). The supplier accepted, named
Al-Waha as broker (already appointed by the importer; Al-Waha accepted from its requests), sent its proforma, gave its
collection instruction (proceeds to its account, charges for the seller, return if unpaid), sent the invoice and the
air waybill (the invoice stood in for the packing list and the certificate of origin), with the flight dates, and
recorded the originals sent by DHL. Warba recorded them received, presented with its request for payment (USD 126,960
by 24 November); the importer marked it paid; Warba recorded the payment and the release, which released the goods
consigned to it (WB-IC-26-0912/R), and the proceeds remitted (WB-OUT-26-7713). Dasman issued the delivery order on
that release (DAS/KWI/DO/26-4471). Khalid approved (customs value KWD 37,226.322, checked by hand: (126,960 - 6,410)
× 0.308804; duty KWD 1,861.316) and filed (TD-KWI-26-0118907); the desk saw no signals and PAI's inspection and
sample test; the importer marked the goods released. Importer, broker, supplier, bank, agent and desk read in Arabic at
phone width (390 px, no overflow).

Reader misses (typed by hand):
- the invoice: the duty and delivery after import a DDP price shows apart (USD 6,410) not read into its field.
- the air waybill: the cargo agent named in its handling information not picked, as in run 16.
- goods search: "quartz wristwatch stainless steel" finds stainless steel scrap and pipes, no watches; "wrist watch"
  lists the precious-metal lines of 9101 first. "wristwatch" and "watches" find 9102.

Defects: none fixed in this run.

Logged, not changed:
- "Name your bank" opens on Burgan Bank, the first in the list, rather than on no bank.
- The tariff's English reads "automatic display" for 9101.11 and "mechanical display" for 9102.11, both آلية.
- The supplier's and the cargo agent's links close once the declaration is approved; a remittance recorded after that
  reaches the supplier by e-mail only.

## Run 23: documentary collection, documents against payment (URC 522), road (CMR consigned to the importer), FCA Kemalpasa (the importer's forwarder books the truck), porcelain tiles from Türkiye, supplier known and not on Sila, entry at Abdali

File SF-26-01016 on the local copy. Bayan Foods Trading buys 1,008 m² (700 boxes, 23,646 kg) of polished porcelain
floor tiles (HS 6907.21, duty 5%, PAI) from Ege Ticaret Ihracat A.S. (known from run 19, by link), FCA Kemalpasa,
USD 11,491.20, documents against payment through Gulf Bank (GB-IC-26-3402). Gulf Transit Forwarding Co. W.L.L. (new, by
link), named at opening as the importer's forwarder, booked Anadolu Korfez Nakliyat's truck (CMR AKN-26-114387,
consigned to the importer, Izmir to Abdali via Habur and Safwan) and invoiced the freight. Gulf Bank took on the
collection; Al-Waha accepted the file. The supplier accepted, sent its proforma, gave its instruction (charges for the
importer, keep holding if unpaid) and its invoice (standing in for the packing list); the forwarder sent the dates, the
CMR and its freight invoice; with the CMR the set went for collection; the supplier recorded the originals sent by
Aramex. Gulf Bank recorded them received (its page says the CMR made out to the importer gives it no hold on the goods),
presented with its request (USD 11,491.20 by 24 November); the importer marked it paid; Gulf Bank recorded the payment
and release, and the proceeds remitted. The importer sent the 4 documents on. Khalid approved (customs value KWD
4,598.463, checked by hand: (11,491.20 + 3,400) × 0.308804; duty KWD 229.923) and filed (TD-ABD-26-0094417); the desk
at Abdali saw no signals and PAI's inspection and sample test; the importer marked the goods released. Importer,
broker, supplier, bank, forwarder and desk read in Arabic at phone width (390 px, no overflow).

Reader misses (typed or chosen by hand):
- the CMR: its place of delivery (the Al-Rai warehouse, customs entry Abdali) not matched to a border post; the truck
  plate read as printed, longer than the 40 characters the field takes.
- the freight invoice: its total read (USD 3,850), the transit inside Kuwait (USD 450) included; the forwarder typed
  the freight to the border, USD 3,400.

Defects:
- M231 (D781): with the charges the importer's, the bank's step list read "Remit the proceeds … Once paid, without
  delay, less your charges", though its step in hand says in full. Fixed: one rule (bank.ts remitsInFull) for both
  (collection-dishonour.test.ts).

Logged, not changed:
- The supplier reads that the forwarder "issues its road consignment note"; the CMR is the carrier's (Anadolu), sent by
  the forwarder.
- The freight invoice by road asks "Due within the free time after arrival".

## Run 24: documentary collection, documents against acceptance (URC 522), sea, paper bill to order endorsed in blank, CFR Shuwaikh, frozen whole chickens from Brazil, supplier on Sila, collecting bank by link
File SF-26-01017 on the local copy. Bayan Foods Trading buys 2,600 cartons (26,000 kg net) of frozen whole chickens (HS
0207.12, duty 5% as the tariff prints it) from Avícola Campos Verdes S.A. (on Sila), CFR Shuwaikh, USD 46,280, documents
against acceptance at 30 days after the bill of lading's date through Burgan Bank (by link, BB-IC-26-5577). The
supplier sent the proforma, its instruction (charges for the seller, return if not accepted, no protest), the invoice,
packing list, health and halal certificates, the bill of lading (ASLM-PNG-087E-22914, 3/3 originals, agent Gulf Reefer
Shipping Agency W.L.L. by link) and the bill of exchange. The invoice and packing list reused run 15's numbers: Sila
flagged them as also on SF-26-01007, and the supplier sent corrected versions (ACV-EXP-26/1306, ACV-PL-26/1306). It
recorded the originals sent by DHL; Burgan recorded them received, presented with its request for acceptance; the
importer marked the draft accepted; Burgan recorded the acceptance (maturity 17 Nov 2026) and the release; the importer
marked it paid at maturity; Burgan recorded the payment and the proceeds remitted. The importer added its insurance
certificate (premium USD 240); Gulf Reefer issued the delivery order and the reefer temperature record. Khalid approved
(customs value KWD 14,365.562, checked by hand: (46,280 + 240) × 0.308804; duty KWD 718.278) and filed (SWK-26-121377);
the importer marked the goods released. Importer, broker, supplier, bank and agent read in Arabic at phone width (390
px, no overflow).

Reader misses (typed or chosen by hand):
- the insurance certificate: the insurer read as the department line ("Marine Cargo Department, Kuwait City"), the
  premium as 110 (from "110% of the CFR value") instead of USD 240, the voyage's start as the vessel and port together.
- the temperature record: it has no number of its own, and the form requires one (as in runs 15, 16, 21); the agent
  typed the container number.

Defects:
- M241 (D782): the bank's step in hand on the draft marked paid said its two sentences twice, once from the lead and
  again under it. Fixed at the shared measure of what a lead says already (text-props.ts leftToSay), which kept short
  sentences and ones the lead says with more (text-props.test.ts).
- M242 (D783): the importer's delivery-order lead said Burgan Bank "releases" the bill to it after it had, on the
  draft's acceptance. Fixed: released once the originals are with the importer (bills.ts originalsAt; test
  collection-dishonour.test.ts).

Logged, not changed:
- Owner question: at a D/A draft's maturity, the bank's form opens with "Draft paid" ticked before the importer says
  it paid (bank.ts presetAct leaves one choice preset outside the credit decision of 7 November). Keep, or nothing
  ticked until the importer marks it paid or not?
- Arabic: the packages read "2,600 كراتين"; after a number above ten the noun is singular ("2,600 كرتونة").

## Run 25: documentary collection, documents against acceptance (URC 522) at 60 days after the bill of lading's date, sea, eBL to the shipper's order, CFR Shuwaikh, frozen boneless beef from Brazil, supplier new by link, collecting bank by link
File SF-26-01018 on the local copy. Bayan Foods Trading buys 1,250 cartons (25,000 kg) of frozen halal boneless beef
(HS 0202.30.90, duty 5%) from Frigorífico Serra Dourada S.A. (new, by link), CFR Shuwaikh, USD 121,250, documents
against acceptance through Warba Bank (WB-IC-26-0719). Warba agreed on its link; to hold the eBL it needs an account,
which its page says Sila's team opens: the admin added its head of trade finance, who set a password. The supplier
accepted, sent its proforma, invoice, packing list, health and halal certificates and the bill of exchange, gave its
instruction (charges ours, return if not accepted, no protest, 60 days after the transport document's date), named
Southern Cross as the line, registered for the eBL and gave its registry extract and signatory (the admin verified
both). The line drafted the eBL (SCRL-SSZ-118E-06044, SOUTHERN CROSS VEGA 118E, Santos), the supplier approved it and
the line issued it to the shipper's order; the supplier set its password, endorsed the eBL to Warba and sent the paper
draft and certificates by FedEx. Warba recorded them received and presented with its request for acceptance; the
importer marked the draft accepted; Warba endorsed the eBL to the importer with the maturity (24 Dec 2026). The importer
surrendered the eBL; the line accepted it and sent the delivery order and the temperature record. Khalid approved
(customs value KWD 37,442.485, checked by hand: 121,250 × 0.308804; duty KWD 1,872.124) and filed (SWK-26-121402);
the importer marked the goods released. The draft stays to pay at maturity, which leads the importer's page. Importer,
broker, supplier, bank and line read in Arabic at phone width (390 px, no overflow).

Reader misses (typed or chosen by hand):
- the registry extract: none of its fields read (number, registry, date, signatory); typed by hand.
- the health certificate: the reference to verify it with the issuer left empty, as in run 24; its number typed.
- the temperature record: no number of its own (as in runs 15, 16, 21, 24).
- goods search: "frozen boneless beef" lists minced sheep and goat meat before bovine.

Seen on the local build, already right in the current code (no change):
- the eBL issue form said the collecting bank endorses it to the buyer "on payment"; the code says "on acceptance of
  the draft" under D/A (parties.ts eblOrderHint).
- the bank's step on the accepted draft showed its form open with only the refusal to record; the code keeps it behind
  its link once the importer accepted with an eBL on the file (D780, checked for D/A with a test run).

Logged, not changed:
- Arabic: package counts above ten take the plural ("1,250 طرد" on the line's eBL card, "2,600 كراتين" in run 24);
  after a number above ten the noun is singular and accusative ("1,250 طرداً").


## Run 26: documentary collection, documents against acceptance (URC 522) at 90 days after the air waybill's date, air, air waybill consigned to the collecting bank, CPT Kuwait International Airport, mechanical seals and pump impellers from Germany, supplier new by link
File SF-26-01019 on the local copy. Bayan Foods Trading buys 120 mechanical seals (HS 8484.20, duty 5%, the Ministry
of Health's radiation protection approval) and 60 pump impellers (HS 8413.91, duty 5%) from Rheinberg Pumpentechnik
GmbH (new, by link, Duisburg), CPT Kuwait International Airport, EUR 90,000, documents against acceptance through Gulf
Bank (GB-IC-26-3455). The importer named Gulf Bank before the supplier answered the order; Gulf Bank agreed on its
account. The supplier accepted, sent its proforma, gave its instruction (charges ours, hold if not accepted, no protest,
90 days after the transport document's date), gave its registry extract and signatory (the admin verified both), sent
the invoice (which stood in for the packing list and the certificate of origin), Nordlicht Air Cargo's air waybill
487-53109276 consigned to Gulf Bank (flight NL 731 Frankfurt to Kuwait, 14 to 15 November), naming Dasman Air Cargo
Services as cargo agent, and the bill of exchange, and recorded the originals sent by DHL. Gulf Bank recorded them
received and presented with its request for acceptance; the importer marked the draft accepted; Gulf Bank recorded the
acceptance with the maturity (12 Feb 2027), which released the goods consigned to it (GB-IC-26-3455/A). Dasman issued
the delivery order on that release (DAS/KWI/DO/26-4502). The importer submitted the Ministry of Health's clearance
(RPD/IMP/26/7714) and sent the documents on; Khalid approved (customs value KWD 30,609.090, checked by hand: 90,000 ×
0.340101; duty KWD 1,530.454) and filed (TD-KWI-26-0119344); the desk saw no signals; the importer marked the goods
released. The draft stays to pay at maturity. Importer, broker, supplier, bank and agent read in Arabic at phone width
(390 px, no overflow).

Defects fixed (each with its test, proven failing without the fix):
- M261 / D784: Gulf Bank named before the supplier answered the order, the supplier's e-mail read "Send your proforma
  invoice first", though its link asks it to accept or decline the order first. It now reads that the proforma comes
  once it accepts the order.
- M262 / D785: on the supplier's link, before the order was answered, "Your documents for Gulf Bank" listed each
  document as "To send" under the order card's "Your documents are asked once you accept". A document of its own not
  asked yet (held for the order, the proforma, the credit or the payment) now reads "Not asked yet".
- M263 / D786: Dasman, named on an air waybill consigned to Gulf Bank after the goods had arrived, was e-mailed to issue
  the delivery order "once its charges are paid", with no word of the bank's release (run 22 sent the same to Dasman
  on Warba's file). It now hears the delivery order goes out on that bank's release, once its charges are paid.

Reader misses (typed by hand):
- the registry extract: the register number (HRB 28417) and the signatory not read; the registry and date were.
- the air waybill: the expected arrival not read from the flight line, and the cargo agent named in its handling
  information not picked (as in runs 16 and 22).
- the Ministry of Health's clearance: its number ("Clearance no. RPD/IMP/26/7714") not read.
- goods search: "impellers for pumps" finds fuel pumps and air conditioners, not 8413.91; "pump parts" does.

Logged, not changed:
- The bank's form for the importer's acceptance opens with "Draft accepted, documents released" ticked, the same preset
  as the owner question from run 24 on "Draft paid".

## Run 27: documentary collection, documents against acceptance (URC 522) at 60 days after sight, road (CMR consigned to the importer), DAP Al-Rai through Salmi, aluminium profiles and windows from Jordan (Arab certificate of origin, GAFTA), supplier new by link, collecting bank on its account
File SF-26-01020 on the local copy. Bayan Foods Trading buys 14,000 kg of aluminium alloy profiles (HS 7604.29) and 240
aluminium windows (HS 7610.10.90.00.02) made in Jordan from Petra Aluminium Extrusion Co. (new, by link, Sahab), DAP
Al-Rai, USD 104,300, documents against acceptance through Warba Bank on its account (WB-IC-26-1047). The supplier
accepted, sent its proforma and invoice (which stood in for the packing list), the Amman Chamber of Industry's Arab
certificate of origin, the Saudi transit declaration from Al-Haditha (first GCC point of entry, goods in transit, duty
not paid there), Wadi Rum Overland's CMR consigned to the importer and the bill of exchange, gave its instruction
(charges the importer's, return if not accepted, no protest, 60 days after sight) and recorded the originals sent by
Aramex. Its first certificate named no producer; Sila marked the GAFTA claim not met, and the corrected certificate
cleared it. Warba agreed, recorded the originals, presented with its request for acceptance; the importer marked the
draft accepted; Warba recorded the acceptance with the maturity (16 Jan 2027). Its page said rightly that the CMR
consigned to the importer gives it no hold on the goods. Khalid approved (customs value KWD 32,208.257, checked by
hand: 104,300 × 0.308804; no duty, Arab origin under GAFTA) and filed (SLM-26-208815); the desk saw no signals; the
importer marked the goods released. Importer, broker, supplier and bank read in Arabic at phone width (390 px, no
overflow).

Defects fixed (each with its test):
- M271 / D787: on a road file, the new-shipment page and the file's broker card offered the importer's forwarder as the
  one that "collects the delivery order"; a road import has none. By road it now has the goods cleared and delivered.
- M272 / D788: the road consignment note's form asked for the border post under "Place of delivery", which on a CMR
  (box 3) is the consignee's premises (here Al-Rai, which the reader read and found in no option). It now reads
  "Border post of entry".

Reader misses (typed or chosen by hand):
- the transit declaration: the customs office (Al-Haditha) and the regime (in transit, duty not paid) not read.
- the CMR: the tractor and trailer plates read whole (46 characters) where the form takes 40; shortened by hand.

Logged, not changed:
- The collecting bank sees the seller's documents as they come in, before it agrees to handle the collection, while
  the seller's page says they go to the bank once it agrees (the bank decides with them before it, URC 522 Art. 1(c);
  the set is presented to it only once it agrees).
- The tariff's Arabic for 7604.29 and 7610.10 reads "خاصة)من" and "للأبوابعدا" without spaces, as published.

## Run 28: no commercial value, air, the importer's own machine returned after repair abroad, duty on the value the repair added, CPT Kuwait International Airport, repairer new by link, the importer collects the delivery order itself
File SF-26-01021 on the local copy. Bayan Foods Trading's vacuum packing machine (HS 8422.40, duty 5%), exported for
repair to Officine Meccaniche Brianza S.r.l. (new, by link, Monza) on export declaration EX-KWI-26-0044817 of 20
August, comes back by air (Aerocargo Lombarda, AWB 377-44871131, Malpensa to Kuwait, 14 to 15 November) on a proforma
of no commercial value stating EUR 38,000 for customs; the repair, EUR 4,800, is invoiced apart. The repairer accepted,
sent the proforma (which stood in for the packing list) and the air waybill. Its waybill first read 377-44871136; Sila
flagged that the last digit should be 1 (the check digit), and the corrected waybill cleared it. The importer recorded
the exemption as goods returned after repair (the export declaration's number and day, value added EUR 4,800): the
duty fell from KWD 646.192 to KWD 81.624 (4,800 × 0.340101 × 5%, checked by hand), with the customs value KWD
12,923.838 (38,000 × 0.340101). The importer added Dasman's delivery order itself (DAS/KWI/DO/26-4519) and sent the
documents on; Khalid approved and filed (TD-KWI-26-0119501); the importer marked the goods released. Importer, broker
and repairer read in Arabic at phone width (390 px, no overflow).

Defects: none in this run.

Reader misses (typed by hand):
- the proforma: the shipping marks (printed in its closing note, not in a labelled box), the unit price and the model
  (in the description) not read.
- the delivery order: its number under "DO no." not read (run 26's, from the same agent, was).

Owner question:
- Goods returned after repair: Sila takes the export declaration's number and the value the repair added as the
  importer types them, and the filing package carries neither the export declaration nor the repairer's invoice that
  shows the value added. Ask the repairer for its repair invoice and the importer for the export declaration on such a
  file, so the broker attaches them?

Logged, not changed:
- The exemption form's "Exported on" opens on today's date, for an export that was necessarily earlier.

## Run 29: no commercial value, air, food samples (chocolate) from Belgium, CPT Kuwait International Airport, supplier new by link, the airline's cargo agent named by the importer and issuing the delivery order by link
File SF-26-01022 on the local copy. Chocolaterie Van Daele NV (new, by link, Gent) sends Bayan Foods Trading two cartons
of chocolate samples (120 bars, HS 1806.32; 40 boxes of pralines, HS 1806.31) on a proforma of no commercial value
stating EUR 640 (VD-SMP-26-0144), with its packing list (batches and best-before dates), the FASFC health certificate
(BE-AFSCA-26-0874412, with its verification code) and the air waybill (Flandria Air Freight, 318-66029176, Brussels to
Kuwait, 14 to 15 November). The supplier accepted the order and sent all four. Its first proforma went in without unit
prices (the reader left them empty and I signed): Sila caught each line's quantity times price against its amount, and
the corrected proforma cleared it. The packing list then flagged 1 package against the proforma's and the waybill's 2
(D789), which the supplier could not correct until the fix; on the rebuilt local copy its correction cleared. The
supplier recorded the original health certificate sent by courier (DHL). The importer named Dasman Air Cargo Services as
the airline's cargo agent; Dasman issued its delivery order (DAS-DO-26-11873, free storage to 20 November) from its link.
The importer sent the documents on; Khalid approved and filed (TD-KWI-26-0119688). The sheet: customs value KWD 217.665
(640 × 0.340101), duty none if customs grants the commercial samples exemption, KWD 10.883 otherwise (5%, checked by
hand); customs' desk showed the file filed, no signals, PAFN sampling noted. The importer marked the goods released.
Importer, broker, supplier and agent read in Arabic at phone width (390 px, no overflow).

Defects:
- D789: a packing list's total read apart from its lines ("1 of 2" read as 1 package) stood unseen over the lines the
  supplier confirmed, with no field to correct it; the invoice's stated total was likewise read and never shown.
- D790: the weight mismatch said "1 packages", in Arabic "1 طرداً".
- D791: the declaration sheet and filing package gave each line's packages as "1 cartons", in Arabic "1 كراتين".

Reader misses (typed by hand):
- the proforma: both lines' unit prices (twice, on the first upload and the correction).
- the packing list: line 2's description cut before "boxes"; line 2's packages read as 2 from "2 of 2"; line 2's dates on
  the first read.

Pack gaps (mine, fixed in the generator): no packing list for food, a health certificate without its verification
code, no delivery order for the agent.

Owner questions:
- The broker's filing step asks it to send the invoice for the Ministry of Foreign Affairs' electronic attestation
  (Customs Instruction 24/2024). On a proforma of no commercial value for samples, does that apply, or should Sila leave
  it out on such a file?
- The original health certificate travels by courier to the importer (the supplier recorded DHL and its tracking
  number). Neither the importer's file nor the broker's sheet shows where it is, and the broker signed and filed without
  it recorded as arrived. Show the courier and tracking number on the broker's sheet and ask the importer to record its
  arrival?

# Round 2 (22 November on): every run again by hand on the local copy

The latest code (wip head), an empty database and the shared companies (parties.cjs) for each run; everything from
opening the shipment on done by hand as each party, every screen read in English, each party's screen read in Arabic at
phone width (390 px) at each new state, and every e-mail read.

## Run 1: open account, sea, paper bill to the shipper's order, CFR Shuwaikh, LED lamps (KUCAS) from China, supplier new by link, line named by the supplier

SF-26-01001. Reem (Bayan Foods Trading) opened the file: Ningbo Everbright Lighting Co., Ltd. new by e-mail; goods found
by search ("LED bulb" 8539.52.00.00.01, "LED ceiling light" 9405.11; "LED panel light" now finds 9405.11 and 9405.42),
USD 35,440, sea, CFR, open account, paper bill, Shuwaikh, Al-Waha on its standing appointment, documents sent on by
hand; the KUCAS technical inspection report offered as optional. Khalid (Al-Waha) accepted. Chen Hao accepted the order
by link, sent the proforma (Autofill 14 fields, all right) and the commercial invoice (26 fields, all right; account
number and marks marked unsure), each signed with his name and the e-mailed code, and named Gulf Star Container Line
(Kuwait) for the bill. The line, by its own link (Arabic-first e-mail as a Kuwaiti company), sent the bill (11 fields
right: to the shipper's order, 3 originals, shipped 30 October); Chen Hao recorded the 3 originals sent by DHL Express.
Reem sent the documents on, recorded the originals received; the line issued the delivery order (GSA-DO-26-4701) and
it went to Al-Waha, who collected it; Reem sent it to customs. Noura's pre-arrival desk: one minor signal (sent on the
day of arrival, the post asks 3 days before), 4 of 4 documents, PAI's inspection and sample test noted, 11 checks
passed. Khalid approved and signed the sheet (customs value KWD 10,951.102 at 0.309004, duty KWD 547.555, 5% on each
line, checked by hand) and recorded it filed (SWK-26-104471); Reem marked the goods released. Every party read in
Arabic at phone width.

Defects (fixed, D894 to D898):
- D894: the broker's lead waited for the proforma while the order wasn't accepted.
- D895: the overdue reminder said the goods twice and named the documents "Invoice, B/L".
- D896: the line's e-mail put the delivery order under the supplier's ask.
- D897: the Arabic avatar read "E" for Ningbo Everbright (a direction mark taken as a letter).
- D898: the line's Arabic e-mail "تستلم Al-Waha…" against its page's "يستلم المخلّص Al-Waha…".

Owner questions:
- Still open from round 1 (M9, title): the supplier is asked to courier the originals of a bill made out to its own
  order with no word that it endorses them first (in blank, or to the buyer). The line's page says only that the
  original is "endorsed by Bayan Foods Trading". Tell the supplier to endorse before sending?
- The declaration sheet's "Shipping agent" row names Gulf Star Container Line, the party on the file, while the
  delivery order it filed was issued by Gulf Star Shipping Agency, the line's agent. The delivery order's form doesn't
  take its issuer. Read the issuer from the delivery order and give it on the sheet?

## Round of 1 December: every party's window, by hand, on the current code (134b39c)

A local copy of 134b39c (its own Postgres and Keycloak, the live web build, the sandbox; the reader off, so senders
type), reset to the demo scenario. One browser window per person, driven one action at a time (each click decided from
what the screen said). First pass: the eleven demo files (sea, air and road; open account, advance, a D/P collection,
a credit), each read from every party's window: the importer, the supplier, the broker, the bank, the line and its
agent, the forwarder, customs' pre-arrival desk. Acted by hand on SF-26-0415: Siam Tyre confirmed the certificate of
origin's stamp reading, which presented the set to Qibla Bank.

Findings:
- M273 (when, the importer's lead): on SF-26-0418 (at sea, the delivery order from 5 Dec, the declaration later) and
  SF-26-0416 (two corrections open), the lead's title is a later act, "Mark the goods released once customs releases
  them", while its button is the act due now ("Record the originals received"). The lead names what is due now.
- M274 (dates): the same step reads two dates. SF-26-0418's "The supplier's documents" is 27 Nov 2026 to the importer
  and 29 Nov 2026 to the shipping agent (the day they reached it), both "3 documents, all in".
- M275 (customs' window): "Al-Mirqab Brokerage prepares the declaration from the documents: one is still open" and
  "Documents in 5 of 6" without naming it (the delivery order, due from the arrival), while the broker's lead says all
  the declaration's documents are in and checked.
- M276 (when documents are asked): SF-26-0412, the order not accepted yet (the importer's lead "Waiting for Ningbo
  Everbright Lighting to accept your order"; the supplier's "Your documents are asked once you accept"), the
  importer's Documents tab and home list the supplier's invoice, packing list, KUCAS report and bill of lading as due
  in 3 days, each with Remind.
- M277 (when, a credit): SF-26-0415, the seller not yet presenting (the bank: "Waiting for Siam Tyre Industry to present
  the documents"), the importer's lead says "Settle with Qibla Bank to receive the documents. The bank is examining the
  documents presented under your letter of credit" with "Record the release"; its own step list says the documents are
  presented with the last one. After the presentation the bank waits for the originals and examines within five
  banking days of receipt, while the importer still reads that it is examining. The act bank.settle opens once the
  seller's documents are in Sila and the bank settles outside (policy.ts bankSettlesOutside), whatever was presented.
- M278 (the lead, a dead button): SF-26-0415, the supplier's lead "Present the documents to Qibla Bank · Present them"
  goes to #bank, a part the page doesn't have, while what was due was confirming the certificate of origin's stamp
  ("Sila read … 58% sure"), on the Documents tab. Confirmed, the set was presented with it.
- M279 (demo data): Qibla Bank has a person signed in, with its workspace, while its company is `member: false` (reached
  by request links only): the importer's window treats the bank as outside Sila (M277), the bank's as on it.
- M280 (title): the supplier's page on SF-26-0405 and the forwarder's on SF-26-0409 read "Documents for Al-Mirqab
  Brokerage", the company that sent the link; Ningbo Everbright's on SF-26-0412 reads "Documents for Gulf Horizon
  Trading", the buyer.
- M281 (words): the broker's wait on SF-26-0405 says the day twice: "Sila e-mailed the request on 25 Nov 2026, and it has
  been opened. Sent on 25 Nov 2026."
- M282 (words, a correction): SF-26-0389, the CMR sent back (23,140 kg against 21,900 kg on the invoice and packing
  list), the importer and the broker wait for "Najd Food Industries to correct the road consignment note", while the
  supplier's lead reads "Send the road consignment note (CMR) · Due 1 Dec 2026".
- M283 (withdrawn): the declaration sheet's subtitle doesn't end on a separator: on screen the "·" stands between the
  goods and the importer's flag and name, which the text read left out (seen on SF-26-01001's sheet, 1 December).

### Run 24 by hand: documents against acceptance, sea, paper bill, CIF (SF-26-01001)

Jebel Ali Distribution to Gulf Horizon Trading, swivel seats (9401.39), USD 38,500, Shuwaikh; Gulf Bank not on Sila,
reached by its request link and signing with the e-mailed code; Pearl Gulf Line issuing the bill and the delivery
order; Al-Mirqab declaring. Run to the goods released; the draft's payment at maturity (1 Mar 2027) is past the local
clock. The arrival was moved to the day of the run by the line, for the same reason.

What held: the order, proforma and collection instruction (URC 522 Art. 4 fields: account, charges, tenor, protest,
non-acceptance) in order; the packing list asked once the invoice gave no packages or weights; Customs Instruction
43/2024 shown on the invoice (origin stated on each line, no certificate asked); the container check digit caught on
the bill (ISO 6346) and corrected by the line; the set sent for collection with the last document; the originals by
courier; the bank's request for acceptance as its presentation; the importer's acceptance, then the bank's record with
the maturity; the delivery order against an endorsed original bill; the attestation note (Customs Instruction 24/2024)
on filing; the importer marking the release with customs' reference.

- M284 (who, fixed): the broker's step list read "The proforma invoice · By Gulf Horizon Trading", undated, while the
  importer's had it done on 1 Dec by "you, Gulf Bank and Jebel Ali Distribution": the broker never sees the proforma.
  The proforma's step is now the sale's parties' and their banks', as the payment's already was (file-page.ts
  guideSteps). Test: manual-r3.test.ts.
- M285 (words, fixed): Gulf Bank, asked to record the originals received, wasn't told how they came, though the supplier
  recorded the courier and tracking number (its own set page and the importer's notice had them). The bank's step now
  reads "Jebel Ali Distribution sent the originals by DHL Express on 1 Dec 2026, tracking number 4417902233." until it
  has them. Test: manual-r3.test.ts.
- M286 (words, fixed): under documents against acceptance the bank's step read "Confirm Gulf Horizon Trading's payment
  and release the documents" over the importer's accepted draft. It now reads "Confirm Gulf Horizon Trading's
  acceptance of the draft and release the documents" (URC 522 Art. 7). Test: manual-r3.test.ts.
- M287 (words, fixed): the bank's act line read "GB-IC-26-5520/ACC · 1 Dec 2026 · · matures 1 Mar 2027". Test:
  manual-r3.test.ts.
- M288 (words, fixed): the importer's title said when twice: "Pay the accepted draft at maturity once the draft falls
  due". Test: manual-r3.test.ts.
- M289 (order, fixed by practice): once the goods are released the importer's step list read "Payment under the
  documentary collection · 1 Mar 2027" above "The customs declaration · 1 Dec 2026", done. The documents released
  against an accepted draft, what is left of the payment is the draft at maturity, long after clearance: that step now
  follows the declaration (process.ts). Test: manual-r3.test.ts.
- M290 (when, fixed by practice): the supplier's lead asked for the bill of exchange before the bill of lading was
  issued. The draft is drawn last, on the shipping documents' figures and date: it is now asked once the transport
  document is in (workflow/acts.ts rowDue). Test: manual-r3.test.ts.
- M291 (when, no change): the line issued the delivery order with no separate record of an original bill handed in.
  The carrier's agent issuing the order is its record of the original surrendered (with a bank's guarantee instead, the
  guarantee's own steps): the key facts read the original as with the agent once the order is in (bills.ts
  originalsAt). Nothing to add.
- M275 again on customs' window ("one is still open", unnamed: the delivery order).

### Run 13 by hand: letter of credit, sea, paper bill to the issuing bank's order, CIF (SF-26-01002)

Ningbo Everbright Lighting to Gulf Horizon Trading, LED lamps (8539.52, KUCAS), USD 64,000; Gulf Bank by its link,
signing with the e-mailed code; Pearl Gulf Line; Al-Mirqab declaring; the importer sending the documents on itself;
customs seeing the file before arrival. Run to the goods released, the arrival moved to the day of the run by the line.

What held: the proforma with the beneficiary's bank; the bank's request page (applicant, beneficiary and advising
bank, the documents to call for, the import licence with its validity); the credit's fields (40E, 43P, 46A
consignee, presentation days, insurance cover); the supplier's lead under the credit (ship by, expiry, amendment
before shipping); the invoice standing for the certificate of origin and the packing list (Customs Instruction
43/2024); the copy of the credit "for reference, the advised credit operative"; the originals by courier with the
tracking number on the set; examination within five banking days of receipt; honour, the bank's request for payment,
the importer's settlement, the release with the goods consigned to the bank; customs' review before arrival; the
attestation note on filing.

- M292 (words, fixed): the supplier waiting for the credit read "Next for you: send its commercial invoice". "Next for
  you" now takes the act in the second person ("send your commercial invoice"; workflow/act-words.ts, form "next").
  Test: manual-r3.test.ts.
- M293 (words, fixed): naming the bank said "Sila sends it the proforma invoice and your import licence with your
  request for the credit", and the lead that followed said Sila doesn't e-mail a bank outside Sila and the importer
  sends it the link. Now "With your request for the credit it gets …".
- M295 (words, fixed): the broker, waiting for the importer to send the documents on, read "Waiting for Gulf Horizon
  Trading to send the broker appointment to Customs at Shuwaikh Port" over "commercial invoice and bill of lading are
  in.": the importer's release plan was read in the broker's view, where the invoice and the bill are held back, so it
  named the one document left. The documents are named only where the reader sees them all; the line starts with a
  capital. Test: manual-r3.test.ts.
- M277 again, fixed by practice: the bank examines only once it has the documents (UCP 600 Art. 14(b)). The
  importer's settlement stays open as soon as the seller's documents are in, since the seller may present outside Sila
  on paper through its own bank, but now reads "The bank examines the documents presented under your letter of credit
  once it has them, within five banking days, and asks you to settle", never that it is examining. Test:
  manual-r3.test.ts.
- M294 (title, fixed by practice): the credit called for a bill "to the order of the issuing bank" (46A) and the line's
  form offered the consignee as "Gulf Bank". A negotiable bill names a bank to its order: the form now offers it as "To
  the order of Gulf Bank", unless the credit asks for the bank itself (entry-words.ts consigneeOptionWords). Test:
  manual-r3.test.ts.
- M296 (when, fixed): from the documents' release the importer read "Waiting for Al-Mirqab Brokerage to collect the
  delivery order", 19 days before the arrival the order is issued on. A wait on an act that itself waits only for a
  time now says it: "… once the goods arrive" (workflow/act-words.ts). Test: manual-r3.test.ts.
- M280 again: the line's page on this file is headed "Documents for Ningbo Everbright Lighting" (the shipper), while
  its lead issues the delivery order for Gulf Horizon Trading.

### The screens of runs 24 and 13, looked at (1 December)

Each party's page in each file was screenshotted and looked at, on a 1366-wide window, once at phone width (390) and
once in Arabic. The layouts hold: step lists, the bank's link pages, the declaration sheet, customs' pack and the key
facts read cleanly, with nothing cut off or overlapping except as below.

- V1 (the owner's design): the Suggestions pill sits over the right-hand column while scrolling: the key facts'
  Payment and Invoice values on the importer's file, the check mark of a row on the supplier's page, a step's title at
  phone width. The pages leave room below their last row, so nothing stays hidden; the pill is as the owner asked it
  ("clear enough to be seen while working").
- V2 (the owner's call): the sign-in page shows a render of the word SILA in serif crystal letters over the sea film,
  where the design rules keep the crystal S beside the sans wordmark and no serif faces.
- V3 (rule, for the owner): a released file says "Released" four times on one screen: the header's badge, the lead
  "Released by customs", the tracker and the key facts' declaration line ("a status shows once per screen").
- V4 (nits): at phone width a step's "· 1 document, all in" wraps onto a line of its own, opening on its separator; the
  order line breaks "1 Dec 2026" over two lines on both widths.
- Times read "(UTC)" only because the hand's browser ran on UTC; from now on its windows run on Kuwait time.

### The earlier findings of this round, settled (1 December)

- M275 (fixed): customs' pack named no document when it said "one is still open". It now names them: "Al-Mirqab
  Brokerage prepares the declaration from the documents: the delivery order is still to come." Test:
  manual12-words.test.ts.
- M276 (fixed): before the supplier accepts the order its documents (and its forwarder's), its proforma aside, list as
  later on every reader's lists, "once the supplier accepts the order", with no due day and no Remind (item-words.ts
  notYet, bank.ts heldForOrder). SF-26-0412, paid in advance with no proforma on the file, had nothing else holding
  them. Test: manual-r3.test.ts.
- (found by the walk record of these fixes) a company asked for a document by the same change that told it something
  else heard neither: the seller whose eBL was issued, its bill of exchange newly asked by the issue, lost "eBL issued,
  held by you". A notice the command sends itself no longer takes the company's one place (workflow/act-words.ts).
- M280 (withdrawn): "Documents for …" names the company that asked for them (the shipper for its bill, the broker for
  the forwarder it asked), as designed.
- M281 (fixed): the order's wait gives the day the request went once ("Sila e-mailed the request on …"), not again as
  "Sent on …". Test: manual-r3.test.ts.
- M282 (fixed): a document sent back reads as a correction to its sender too: "Correct the commercial invoice", where
  its lead read "Send …" as if it had never been sent. Test: manual-r3.test.ts.

### eBL by hand: open account, sea, CIF (SF-26-01003)

Jebel Ali Distribution to Gulf Horizon Trading, routers and hubs (8517.62.20.00.04, made in Taiwan, shipped from the UAE;
CITRA type approval and the Ministry of Information's approval before shipping), USD 45,000 CIF Shuwaikh, open account;
Pearl Gulf Line issuing the eBL in Sila and the delivery order; Al-Mirqab declaring; customs seeing the file; the
importer sending documents on automatically. Every party's window screenshotted at each step (1366 wide; the importer
once at phone width in Arabic), on Kuwait time. Run to the goods released; the line moved the arrival to the day of the
run.

What held: the order and proforma; the supplier naming the line for its bill, the line's draft (its container check
digit caught a mistyped number), the supplier's approval, the issue to the shipper and the hand-over to the buyer; the
packing list asked while the invoice gave no packages or weights, and off again once a corrected invoice gave them; the
permits; the broker's acceptance with the documents sent on to it; customs' pack, its short-notice signal and its
further tests; the surrender, the delivery order against it, the sheet, the filing and the release.

Findings:
- M297 (fixed): the line's file said one act three ways: the lead "Send the draft eBL to Jebel Ali Distribution", its
  button "Draft the eBL in Sila", and the bill's row "Issue the eBL in Sila" before any draft existed. The row now
  says "Draft the eBL in Sila" (party-words.ts blActionWords).
- M298 (fixed): the shipper's lead "Check the draft eBL from Pearl Gulf Line" had the button "Open the documents" for
  one draft. It reads "Open the draft".
- M300 (fixed): once issued, the line's bill page showed only "Issued as an eBL to order on 1 Dec 2026. Held by Jebel
  Ali Distribution.": the bill itself was gone. The page builder dropped the block because its heading "As issued" was
  said by the line above it, though the block's body is the bill. A block that draws a document of its own stays
  (page.ts drawn).
- M302 (fixed): on open account the hand-over button had under it "The buyer" and the law's article, a role and no
  reason. It reads "The buyer, who takes delivery of the goods with it", as the bank paths give theirs.
- M303 (fixed): "Type approval for the models" passed ("CITRA-TA-26-1187: GHR-300") while the invoice named no model:
  nothing was compared. An invoice line with no model under a certificate for named models (CITRA's type approval,
  the Gulf type-examination certificate) is flagged: "The invoice names no model to match: type approval … covers …".
- M304 (fixed): the sheet's filing step calls recording the temporary declaration number optional (the importer's
  release waits only on the approval), while the line above it, once approved, read "Approved. File it in the
  customs system, then record its number". The steps say it; the line goes.
- M305 (withdrawn): the importer's "The customs declaration · By you" names whoever still has an act in the step (the
  broker not yet appointed, then only the release left); done, it reads "By Al-Mirqab Brokerage and you".
- V5 (fixed): before a mode is chosen the new-shipment page said "where the goods leave from … come later" above the
  question "Where do the goods ship from?". It now says "the place of loading" comes later.
- V6 (for the owner): the line's home shows its one act twice, in "Needs you" and as the button of the "Bills of
  lading" card ("Send the draft eBL to Jebel Ali Distribution"), the card built so on purpose (D461).
- V7 (fixed): the bill named the port of discharge with its country ("Shuwaikh Port, Kuwait") and the port of loading
  without ("Jebel Ali"). Both now carry the country.
- V8 (fixed): the shipper's page said the same wait twice: the lead "Waiting for Pearl Gulf Line to issue the eBL" and,
  under "You approved the draft eBL", "Pearl Gulf Line issues the eBL next.". The card says it in the lead's words,
  so the page says it once; under another lead it stays.
- V9 (fixed): with the eBL agreed on the file, the line read "Choose how to issue it" over one form, already chosen. It
  says so only where there is a choice.
- V10, V11 (fixed, nits): the importer's own signing sheet said "Into the file of: Gulf Horizon Trading", its own; its
  surrender sheet named Pearl Gulf Line twice, as carrier and as "Surrender to". Each is said once.
- V12, V13 (fixed): the line's surrender card set the vessel's name as code, and kept the bill's six particulars once
  the delivery order was out. The vessel reads as text; the particulars show until the order is issued.
- V14 (data, for the owner): in Arabic the port of loading reads "Jebel Ali" in Latin letters beside "ميناء الشويخ":
  foreign ports come from UN/LOCODE without Arabic names.
- V15 (fixed): once surrendered, the line's own bill page read "Surrendered to Pearl Gulf Line for delivery". It reads
  "Surrendered to you".
- Not findings: the packing list asked while the invoice gave no packages or weights is the rule (its form has "Add
  packages and weights", which the run missed at first); the invoice's correction leaves its total blank, to be added
  up again from the corrected lines (entry-rules.ts fromPrevious); no exchange rate is loaded on the local copy, so the
  sheet's KWD value is blank there.

Tests: manual-r4.test.ts.

### Sea waybill by hand: advance payment, CFR, a new supplier by link (SF-26-01004)

Anatolia Home Textiles (Türkiye, new, by its link, signing with the e-mailed code) to Gulf Horizon Trading, terry cotton
towels (6302.60), USD 28,000 CFR Shuwaikh, paid in advance against the proforma; a sea waybill the supplier uploads as
its carrier issued it; Gulf Maritime Agencies issuing the delivery order; Al-Mirqab declaring; customs seeing the file;
the importer sending documents on itself. Every party's window screenshotted at each step. Run to the goods released,
the importer marking the release with no filing number recorded (the optional path).

What held: the order, the proforma with the seller's bank (its IBAN check caught a mistyped number), the MT103 and the
seller's confirmation, the invoice with its packages and weights (no packing list asked), the waybill and its
correction, the importer's sending on (the invoice and waybill to the broker and customs, its appointment to customs;
the delivery order to customs, the broker having it as the party collecting it), the sheet without a notional
insurance (the GCC value rules set none), the release, customs' "sent on or after arrival" signal.

Findings:
- M306 (fixed): the importer waiting on the order read "Once it accepts, it sends the proforma invoice. Then you pay
  against it through your bank, and upload its transfer confirmation. The file moves on once it is accepted.", as if
  the payment were what is accepted. To the buyer the last sentence goes; the others still read that the file waits
  on the acceptance.
- M307 (fixed): the seller waiting on the payment read "Next for you: confirm the payment reached its account". The
  act's own "next" words now say "your account".
- V16 (fixed): the form for an uploaded transport document took a container number without the check-digit warning
  Sila's eBL form shows beside it; the file's check flagged it only once signed. The form says it beside the field.
- V17 (for the owner): the agent issuing the delivery order against a sea waybill sees no waybill particulars on its
  page (number, consignee), where the line answering an eBL surrender sees the bill's.
- Not findings: the send-on lead names no documents when the importer's own papers are among them (its rule: the title
  alone, the dialog listing each with whom it goes to); the goods shipped before the advance was confirmed only
  because the run typed a sailing date three weeks back.

Tests: manual-r4.test.ts, manual12-words.test.ts.

### Air by hand: FCA Paris CDG, open account, the importer's forwarder (SF-26-01005)

Maison Lavande Parfums (France, new, by its link) to Gulf Horizon Trading, liquid perfumes (3303.00.10), EUR 42,000 FCA
Paris CDG, open account; Falcon Air Cargo, the importer's own forwarder, new by its link, booking the flight, issuing
the house air waybill, its freight invoice and the delivery order; the Ministry of Health's release request letter from
the importer; Al-Mirqab declaring; documents sent on automatically. Every party's window screenshotted at each step.
Run to the goods released.

What held: the wizard (FCA and the sea rules marked for air; the forwarder asked for the air waybill and the delivery
order, the checklist saying so); the e-mails in the reader's language first (Arabic to the Kuwaiti forwarder, English to
the French supplier); the forwarder's booking dates, house air waybill and freight invoice; the invoice's batch,
production and expiry per line for the Ministry of Health (Resolution 340/2025, Art. 3) and the certificate of analysis
naming the batch; the sheet (the freight from the freight invoice under FCA, the release request among the permits).

Findings:
- M308 (fixed): the forwarder booking the flight for the importer had "Name your forwarder" beside "Add the booking's
  dates", a button meant for the importer booking its own carriage (act-plan.ts carriage.book).
- M309 (fixed): the importer waiting on its broker read "Once it accepts, it becomes the file's broker.", the title
  again. It reads what the acceptance brings: "Once it accepts, it gets the file and prepares the declaration from the
  checked documents."
- M310 (fixed): the sheet named Falcon Air Cargo "Forwarder's agent", though it is the forwarder, its own agent at the
  arrival airport. It reads "Forwarder and agent at the arrival airport", as the parties card does.
- V18 (nit, for the owner): the forwarder issuing its own delivery order is asked "Issued by (the airline's handling
  agent or the cargo terminal)", a field for an order received from another.

Tests: manual-r4.test.ts.

### Road by hand: DAP, open account, GCC origin (SF-26-01006)

Al-Jazira Plastics Factory (Saudi Arabia, new, by its link) to Gulf Horizon Trading, food containers (3924.10.10.00.02),
SAR 65,000 DAP Shuwaikh Industrial, open account; a CMR from the supplier's trucker; Nuwaiseeb; Al-Mirqab declaring
before the truck reaches the border (pre-clearance); documents sent on automatically. Every party's window
screenshotted at each step. Run to the goods released.

What held: the GCC certificate of origin asked for Saudi goods (duty-free entry); the e-mail to the Saudi supplier in
Arabic first; the DAP place from the importer's address; the CMR form (truck plate, the border post of entry); the
duty-free origin claim check caught a GCC certificate issued by a chamber of commerce, where the GCC rule wants the
producing state's government agency (GCC Unified Economic Agreement, Art. 3(2)), and cleared on the corrected one; the
sheet's pre-clearance reference; customs' late-notice signal.

Findings:
- M311 (fixed): the new-shipment page said the supplier would be asked "for its 4 other documents" once its proforma
  was in, counting the packing list asked only if the invoice gives no packages or weights; the order it then reads
  names three. The count leaves that list out where it isn't kept (food, a credit's call).
- V19 (for the owner): while the origin claim check flagged the certificate, the sheet's duty estimate still read
  "None, as the goods are of GCC origin under certificate …", resting on the claim the check doubted.
- V20 (for the owner): by land the declaration's number is the truck's pre-clearance reference, yet the sheet still
  calls recording it optional, and nothing carries it to the supplier or its trucker.

Tests: manual-r4.test.ts.

### Bulk by hand: a chartered vessel, CFR Shuaiba, open account, GCC origin (SF-26-01007)

Sohar Aggregates LLC (Oman, new, by its link) to Gulf Horizon Trading, crushed aggregates for concrete
(2517.10.00.00.01), about KWD 310,000 CFR Shuaiba, open account; in bulk on a chartered vessel under a charter party
bill (three originals by courier) and a draft-survey weight certificate in place of a packing list; Gulf Maritime
Agencies issuing the delivery order against an original; Al-Mirqab declaring; documents sent on automatically. Every
party's window screenshotted at each step. Run to the goods released.

What held: the wizard's bulk choice under a paper bill ("a charter party bill of lading, and no containers"; a weight
certificate for the packing list); the weight certificate's form; the GCC certificate from Oman's ministry; the charter
party bill's own date and originals; the courier record and the importer's "Record them received" naming the courier
and tracking number; the broker collecting the delivery order against an endorsed original; the sheet's "In bulk"
packages and the weight from the weight certificate.

Findings:
- V22, V24 (fixed): the bulk invoice asked "Shipping marks, as printed on the packages", and the charter party bill's
  form container numbers and packages: goods in bulk have none of them. A bulk file's forms leave them out.
- V21 (nit): the reminded order wait reads "Sila reminded it today. Sent today. Once it accepts …", the reminder before
  the sending (seen in the walk record of M306).
- V23 (data, for the owner): the goods search finds nothing for "gabbro", the Gulf's usual name for crushed aggregate
  (2517.10).

Tests: manual-r4.test.ts.

### Multimodal by hand: by sea to Jebel Ali, on by road through Nuwaiseeb, CPT, open account (SF-26-01008)

Ningbo Everbright Lighting (on Sila) to Gulf Horizon Trading, office swivel chairs (9401.39), USD 36,000 CPT Shuwaikh
Industrial, open account; one FIATA multimodal bill from Ningbo (three originals by courier) and the declaration at the
first point of entry (Jebel Ali, in transit to Kuwait); Al-Mirqab declaring before the truck reaches Nuwaiseeb;
documents sent on automatically. Every party's window screenshotted at each step. Run to the goods released.

What held: the wizard's multimodal bill under land ("One bill from origin: by sea to a GCC port, then on by truck";
its originals by courier or through the banks, not with the truck); the first point of entry's form (the country, the
customs office, the entitlement number, whether the duty was paid there or the goods are in transit), named on the
sheet as the transit declaration it is; the courier record; the sheet's pre-clearance reference.

Findings:
- M312 (fixed): by land the importer recording the originals read "so that Al-Mirqab Brokerage can collect the delivery
  order from the shipping agent against one of them", and the broker heard "Gulf Horizon Trading gives you one,
  endorsed, to collect the delivery order from the shipping agent": by land there is no agent and no delivery order.
  Both now say the goods are delivered against one, endorsed.
- V25 (for the owner): the multimodal bill's form asks no port of discharge, the GCC port where the sea leg ends and the
  goods first enter.
- Not a finding: "CFR" was picked by mistake at first (its description by road begins as CPT's does, then names CPT as
  the rule for road); corrected to CPT.

Tests: manual-r4.test.ts.

### No commercial value by air: CPT Kuwait International Airport, from Jebel Ali (SF-26-01009), not finished

Jebel Ali Distribution (on Sila, in JAFZA) to Gulf Horizon Trading, pump impellers made in Germany (8413.91), no
commercial value, by air CPT Kuwait International Airport; documents sent on automatically; Al-Mirqab declaring. Run
as far as the broker's delivery order: the order accepted, the no-commercial-value proforma invoice (JAD-NCV-26-019),
the air waybill and its correction, the broker's acceptance. The local copy was then reset for the demo film, so the
run stopped there.

Findings:
- V27 (fixed): the supplier typed the air waybill 176-44120931 and nothing on the form said its check digit was wrong;
  the file's check flagged "its last digit should be 0" only once it was signed. The form now says it under the number
  as it is typed, as it does for a container number (engine.ts awbSlip).
- V26 (for the owner): the air waybill's list of the airline's cargo agents offers Gulf Maritime Agencies, a shipping
  agency.

Tests: manual-r4.test.ts.

# Audit runs, 6 December 2026

Agent SCN of the completion audit (`docs/audit/PROMPT.md` M9), on `release0` on the first local stack (server :8080,
Keycloak :8180, database `sila_manual`), the reader off. Each run reset the demo scenario first (every seeded person on
the audit password) and drove one browser window per person, signed in at Keycloak, one act at a time. Screenshots at
deviceScaleFactor 1 in the session scratchpad `audit/SCN/shots/` (named `<run>-<n>-<what>.png`), each run's log in
`audit/SCN/runs/<run>.log`. Findings in `docs/audit/findings/SCN.md`; every row in `docs/audit/matrices/M9-exceptions.csv`.

1. **E8, cancelling at each stage (run E8).** Gulf Horizon Trading (Fatima Al-Mutawa), Jebel Ali Distribution, Gulf
   Maritime Agencies, Al-Mirqab, Kuwait Auto Parts (Talal Al-Ajmi), Qibla Bank (Dalal Al-Ajmi), Siam Tyre. SF-26-0412
   (nobody else had worked on it) deleted; SF-26-0418 (shipped 4 Dec, arriving 10 Dec, paper bill) closed with one
   click, every party reading "Cancelled" (SCN-001); SF-26-0377 and SF-26-0361 (arrived) offer no Close; SF-26-0415
   (credit issued) asks Qibla Bank to cancel the credit, the bank's lead "Send Siam Tyre Industry the request to
   cancel". Shots E8-01 to E8-13.
2. **E9, changing the file (run E9).** Gulf Horizon, Jebel Ali, Kuwait Auto Parts, Qibla Bank, Sahara (Hamad
   Al-Shammari), Al-Bahar (Ali Al-Bahar), Al-Mirqab. On SF-26-0418 at sea: the payment to advance (applied; the supplier
   reads the order to accept again), CFR to FOB (applied; freight invoice asked, the seller's invoice sent back), the
   mode fixed once the bill is in, the dates dialog. On SF-26-0415 under the credit: the payment fixed; CFR to CIF
   applied with no amendment, an insurance certificate asked of the seller, the bank not told (SCN-002). On SF-26-0405:
   the broker changed to Al-Bahar, which finds it in its Requests. Shots E9-01 to E9-14.
3. **E10, several parties (run E10).** Gulf Horizon, a new second supplier by link (Yiwu Sunrise Trading,
   `export@yiwu-sunrise.example.com`), Jebel Ali. Another supplier's invoice added to SF-26-0412 (paid in advance): its
   link asks its commercial invoice at once, with no order, proforma or payment of its own (SCN-007). Shots E10-01 to
   E10-05.
4. **E11, companies and people (runs E11, E11b).** Sila's reviewer (Mariam Al-Ali), Gulf Horizon, Jebel Ali. Jebel Ali
   suspended: its people read "Your company's account is suspended"; the importer's lead on SF-26-0418 offers "Name
   another supplier", which the form then refuses (SCN-006). Yousef Al-Hajri removed ("Their access ends now. Their name
   stays on what they did."); Izmir Steel Profiles' verification rejected. Shots E11-01 to E11-09, E11b-01 to E11b-06.
5. **E12, timing (run E12).** Gulf Horizon, Gulf Maritime Agencies, Sahara. SF-26-0418's arrival moved from 10 to 20
   Dec (supplier, broker and agent e-mailed); the agent's own dates dialog; SF-26-0409's documents (nothing overdue, no
   Remind); SF-26-0405 waiting for its bank to be named. Shots E12-01 to E12-06.
6. **E4, agencies (runs E4, E4b).** The server has no setting that turns agencies' acts on, so what the trade sees was
   run: Sila's reviewer checked and recorded PAFN 77/2026 (turmeric from India) and 78/2026 (dates from Saudi Arabia)
   from their text, then the lift of 77/2026. SF-26-0398 (arrived) read Held, "You can also close the file" with no
   Close offered (SCN-003); SF-26-0389 cancelled under the ban; after the lift SF-26-0398 read Ready to declare. Shots
   E4-01 on, E4b-01 on.
7. **Reproductions (runs REPRO1, REPRO2),** each on a fresh reset: SCN-006 (the dead "Name another supplier"), SCN-001
   (SF-26-0418 closed at sea), SCN-002 (CFR to CIF under the credit). Shots REPRO1-01 to -05, REPRO2-01 to -05.
8. **Configurations left on 1 December.** No commercial value by air: `samples.cjs` run unchanged (25 PASS, shots
   NCVair-*), then continued by hand on SF-26-01001 (run ncv-air, shots NCVair2-*, NCVhand-01 to -05): Zhongshan
   Brightway's air waybill 176-44120930 from its link, the cargo agent's delivery order KWI-DO-26-91001 from its link,
   the clerk's preparation. The licensed broker's Approve and sign stayed disabled: the seller's insurance certificate
   (CIP) was still to come and the air waybill not yet released to the broker (the sheet's Box 17, flight and airports
   read "—"). Stopped there; the walk runs it to release. Goods returned after repair by air:
   `exempt.cjs` run unchanged (25 PASS, shots repair-*). Credits by eBL, air, road and bulk, D/P by every carriage, D/A
   by eBL, air and road, Murabaha: walked with every party's screen checked (`SILA_WALKS=full`, all 15 passed), not by
   hand.

## Audit runs, 6 December 2026

### Agent RUN: wave 3 runs, importer (local stack three: 8082, 8182, sila_manual3, `release0`)
Rows in `docs/audit/matrices/F1-runs.csv`; findings `docs/audit/findings/RUN.md`; screenshots in the session scratchpad
`audit/RUN/shots/`. The demo scenario was the start of every run (no live suite was run to build `everyone*.cjs`
states). The switches afterFilingOn, agenciesOn, agenciesAct, helpOn and EBL_INTEROP have no server setting, so each
switch run is the off case only.

1. W3-IMP-01 Company papers and settings: licence lapse named on Home; renewal read by the open file's consignee check;
   customs code to box 43; contact changed. Bugs: any two characters taken as the customs code (RUN-001); a company
   closes with declarations not yet filed and its broker is never told (RUN-002).
2. W3-IMP-02 Lists outside a file: partners, documents, two seats for one person: right.
3. W3-IMP-03 Order changed after acceptance (FOB to CFR, freight row gone; a withdrawn change), invoice prices differing
   from the proforma confirmed by the importer: right.
4. W3-IMP-04 Documents beyond the rules: asks before the proforma reach no one, a withdrawal does (RUN-003); the add
   dialog lacks the library's types (RUN-004); KUCAS as good to add, share, send on, messages: right.
5. W3-IMP-05 Credit amended, cancelled: the bank's decisions under its references, right; the beneficiary in a seat
   can't answer the cancellation and both sides still wait after the bank records it (RUN-005). Decline to issue,
   advice and the broker's ask not reachable from the demo.
6. W3-IMP-06 Bank outside Sila, goods consigned to a bank: not reachable from the demo (no documents at a bank).
7. W3-IMP-07 Insurance by Incoterm: CIF and CIP ask the same certificate, no clauses, no 110%, no currency check
   (INT-005, DOC-004 again); FOB asks nothing.
8. W3-IMP-08 Reminders: one per party on its open request; a seat also gets the day's e-mail on the same items
   (RUN-006). Free time not reachable (no delivery order to issue in the demo, no test clock).
9. W3-IMP-09 After filing (off): release refused before filing, taken after with no customs reference (LKW-008);
   later steps refused with a reason already met (RUN-007).
10. W3-IMP-10 Supplier's standing carried to a new file; messages only within the file: right.

### Agent RUN: wave 3 runs, other parties (same stack)
1. W3-SUP-01 Collection instruction (D/P, the demo has no D/A): refused before the collecting bank is named, then kept
   with account, remitting bank, charges, protest; not said to be under URC 522 (INT-008). Bank acts not reachable.
2. W3-FWD-01 Forwarder's desk, decline with reason (importer told, asked to name another; refused once documents
   sent), booking confirmation added: right. No VGM on an air file (right).
3. W3-LIN-01 Line declines the bill, supplier told: right. eBL to another platform refused (interop is a code constant,
   off); the site still claims it (WRD-005).
4. W3-BRK-01 Client page with usual suppliers and codes, codes confirmed and shown to the importer: right. WCO data
   leaves out the certificates the sheet lists (RUN-008). Bank set refused to the broker on both kinds of file
   (U-RUN-04).
5. W3-BRK-02 No shipment opened by a broker: right. W3-BRK-03 desk search: right.
6. W3-BNK-01 Bank's question through its link, importer answers, nobody else sees it: right.
7. W3-CUS-01 Look-up by each number: right, but a container or air waybill in its plain form finds nothing and says no
   file carries it (RUN-009).
8. W3-CUS-02 Post notice and arrivals in the daily e-mail: right. W3-CUS-03 November brief and its PDF, verifiable:
   right. W3-CUS-04 export declaration signal, views shown to the importer by post, the law behind a check: right.
9. W3-AGY-01 PAFN's desk in preview: files shown, every act refused as view only; a file whose goods leave its remit
   stays on the desk (RUN-010).
10. W3-SIL-01 to 05: suspend, reinstate, remove, team permissions, account deletion, diligence, audit log: right. A
    weight-certificate rule drops the packing list from open files (RUN-011). Outside a sandbox `/admin/reset` still
    offers "Clear every file" (W1-014, CR3-006).
11. W3-PUB-01 EICAR in a PDF kept with no antivirus; the security page says uploads are screened (SEC-A007).

## Demo runs on Test, 10 December 2026 (the demo account)

The owner asked (10 December) for an account "demo" on Test holding every seat, each with its person, as if registered,
then by-hand runs so that each party is in the others' quick picks and the manual runs have several suppliers to choose
from. Five runs, every party's window read at each step, each defect traced to its root and fixed on the work branch with
its test (server/test/demo-runs.test.ts). Test ran 9a5469ea throughout; the fixes go out with the next release.

- Run 1, SF-26-01278: Ningbo Everbright to Gulf Horizon, LED lamps, letter of credit through Qibla Bank, CIF Shuwaikh,
  paper bill to the bank's order. Fixed: the bank's set printed that bill as "Consignee Qibla Bank" (now "To the order
  of"); the delivery order coming in reopened the finished step "The customs broker" (sending the documents on is the
  declaration step's). For the owner: R1-6, the credit calls for an invoice stating packages, weights and marks, and the
  invoice form signs without them.
- Run 2, SF-26-01279: Mumbai Spice to Al-Dhow, black pepper, open account, sea waybill, CFR Shuaiba, a brokerage new to
  the importer, appointed by e-mail. Fixed: "The customs broker · By you" while the brokerage was asked (R2-2); a sea
  waybill asked "To order or straight" (R2-3); the certificate's "original only" reason named customs, not the agency
  (R2-4); the record of an original health certificate was titled for the bills of lading (R2-5). For the owner: R2-1,
  "black pepper" finds no pepper in the tariff search; R2-6, nothing on an open account reminds the importer to pay or
  records it paid.
- Run 3, SF-26-01280: Izmir Steel to Sahara, rebar, documentary collection (D/P) through Qibla, paper bill to the
  shipper's order. Fixed: a number field took "80 bundles", showed it and saved none (R3-1); the invoice standing in for
  the packing list printed no packages, weights or marks (R3-2). For the owner: R3-3, nothing reminds the seller to
  endorse a bill to its own order before the originals go; R3-4, the bank's set lists "Commercial invoice v2".
- Run 4, SF-26-01281: Siam Tyre to Kuwait Auto Parts, car tyres, air, FCA Suvarnabhumi, advance payment, the forwarder
  Al-Wafra arranging the clearance and naming Al-Mirqab. Fixed: the importer read "Waiting for Al-Mirqab to accept"
  before it had signed Al-Mirqab's appointment (R4-1); a house air waybill was held to the airline's prefix and check
  digit (R4-4). For the owner (law): R4-5, decree KUCAS goods (tyres, rebar) get no PAI release item, where agency-5
  goods do; it needs the primary source.
- Run 5, SF-26-01282: Najd Food Industries to Gulf Horizon, processed cheese slices, land through Nuwaiseeb, DAP, open
  account, the standing broker Al-Mirqab; PAFN's desk and customs at Nuwaiseeb read it. Fixed: a packing list giving one
  invoice line in two batches went back as "the file declares 1 line; the packing list has 2", and its second batch
  escaped the shelf-life check (R5-1: engine.ts lotsAnswering, a goods line packed in lots, read by the checks and the
  declaration sheet); the duty read "None once the certificate of origin backs the claim" where the national invoice
  stood for the certificate (R5-4: originClaim passes on it); "the original health certificate travels with the truck"
  began lower case (R5-3); "sent the original certificates" of one (R5-5); "The original health certificate, reached
  you from" (R5-6); PAFN's desk was told the broker records its decision, which the MVP doesn't do (R5-8). For the
  owner: R5-2, the packing list's correction form shows an HS code field the first form doesn't.

Run artefacts, not defects: Test's clock can't move, so documents are dated the day they were sent, and in run 5 the
broker moved the truck's arrival to the same day. On Test, run 5's packing list was re-sent on one line to go on.

Root causes (the owner, 11 December: "root cause it, fix at the root"). The first fixes above were patched where each
showed; each is now traced to the rule beneath it and fixed there:
- R1-7 and the bill's form: three readers each worked out how a bill was made out (to order or straight) from a different
  field, the eBL's form, the paper bill as stated, the draft made in Sila. One reader now (engine.ts madeOutOf, orderBill),
  read by the checks, the bank's set, the consignee box and the delivery's release. It also found a paper bill stated
  straight that the checks held as negotiable.
- R1-12: each act carried its step typed by hand in the act table, beside the rule that places every event in a step
  and orders the steps (process.ts stepOfEvent), with nothing holding the two together: ten acts disagreed. An act's step
  is now its event's (workflow/acts.ts stepOfAct); the event rule was corrected where the table was right (the collecting
  bank named at the deal, the original bill the loading's). It also found the bank's link opening the finished order
  step again once the importer asked its bank for a credit: the link now comes in the credit's step. The walks hold
  every finished step to it (journeys.test.ts stepReopens): it opens again only for a document of its own to send
  again, or an act marked as changing what it finished (the credit amended or cancelled, paper in place of an eBL).
- R2-2: four copies of "the companies on a file" each missed some (the brokerage awaited, the forwarder, the bank
  holding the goods, the guarantor). One list now (file-companies.ts), read by the view, the messages and the leak
  check, which so checks every company on a file. By road, the broker now reads "Waiting for Qibla Bank to release the
  goods" where it read "Not ready to sign yet": its view showed the bank, the list didn't.
- R2-3: the form for a sea waybill was patched field by field. The form is now the document the bill's row stands for
  on the file (doc-fields.ts formType: a waybill's own fields), on screen, in the reader and at signing.
- R3-1 (the owner's question): the rule is right, an invoice that states no packages needs a packing list; the defect was
  the box showing "80 bundles" and saving 0 without a word. It was the only number box typed freely; it takes numbers only.
- R3-2: the paper printed packages, weights and marks only for a packing list. It prints whatever the document states.
- R4-1, after the full walks: once the importer no longer read "Waiting for … to accept" before signing, nothing on its
  file named the brokerage awaiting its signature. It reads "… , registered: sign its appointment".
- R5-1: the line reader matched descriptions by first words. It reads codes by their digits in any format, goods by
  their words (numbers, batches and plurals aside, Arabic where no English), and lots by their count.
- R5-2: the packing list's correction form asked a tariff code on each lot of a line packed in two: the form took the
  invoice's rule (a code on every line once the document lists more lines than the file has goods). A packing list never
  states the code, its lines placed by their goods and counts: its form asks none (entry-rules.ts asksLineCode).
- The forms audit that followed (the owner, 11 December: "each document's boxes require only what is mandatory and
  necessary on that document"): the cause was that boxes were added per feature and never held to what the document must
  state. Now a tariff code is asked only on the export declaration (entry-rules.ts statesLineCode): the file's codes are
  recorded at its opening, so the commercial invoice and the certificate of origin no longer ask them. A proforma's bank
  is asked, not required (an advance is not always paid by bank transfer); an open-account invoice's stays required. Every
  required box names why the document must state it (doc-fields.ts Row.why), and server/test/form-needs.test.ts fails a
  required box without one.
- The owner's answers (11 December): R2-6, an open account's payment stays outside Sila for now; R3-3, no reminder to
  endorse a bill to the seller's own order; R4-5 is not done: "we don't do authority decisions in the platform"
  (the owner, 11 December). Decree KUCAS goods get no PAI release item; PAI's release stays in PAI's own system.
- R2-1, R3-4, R1-6 fixed at their rules (11 December):
  - R2-1: the tariff search matched a line by its own words, but every screen names a line by the level above where its
    own say little ("Neither crushed nor ground" is "Pepper of the genus Piper"); the search now reads a line by the name
    it is shown by, and ranks first the lines that match the query's head word (the last in English, the first in Arabic).
  - R3-4: a document handed on (the bank's set, the broker's package, the declaration's source) carried Sila's version
    count; it is named by the library's name and told apart by its own number and date.
  - R1-6: the credit Sila drafts asks the invoice to state each line's origin and packing where it calls for no
    certificate of origin or packing list, but the invoice form didn't require them. One rule now says what the credit
    asks the invoice to state (bank.ts invoiceStatesUnderCredit); the credit's wording, the invoice form and the server
    all read it (agency.ts formRequires).
- R5-4: the duty-free claim's state was worked out again by each reader. The claim's own state is read by the duty,
  the customs card and the signals.

