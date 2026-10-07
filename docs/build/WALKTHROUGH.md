# Walkthrough with the owner (hosted app, step by step)

The owner goes through the workflow by hand on the hosted app, one party at a time; each finding is logged here with
what was decided and where it stands. Nothing is deployed until the owner says so (commits carry `[skip render]`).

## Importer: opening a file (`/trade/new/`)

| # | Finding | Decision | Status |
|---|---|---|---|
| W1 | "The whole payment part is confusing. It also depends on the terms, FOB or something else; the way it's made isn't clear." Payment is asked on the supplier step, the terms (Incoterm) three steps later under transport, and the payment choices talk about where the originals go. | One step for **the deal** with the supplier, as the proforma states it: how the goods travel, the **delivery terms** grouped by who books the transport ("You book the transport": EXW, FCA, FOB; "The supplier books the transport": CFR, CIF, CPT, CIP, DAP), then **payment** (how the supplier is paid, one plain line each). Under them, what they mean together for this file: who books and pays the transport, whether a bank handles the documents (a credit's are examined, a collection's only presented), how a paper bill of lading's originals travel. The forwarder is asked on the transport step: "Your forwarder" under E and F terms, "The supplier's forwarder, if you know it" under C and D terms. Steps: Supplier, Goods, Deal, Transport, Broker. | Done, not deployed |
| W2 | Goods: "there should be a list with categories, not just a type bar"; typing "basmatti rice" finds nothing. | The tariff can be **browsed**: its 21 sections and 97 chapters, then headings, then the 12-digit lines, with a path back up. The search forgives typing slips ("basmatti" finds Basmati), knows common trade names (basmati, smartphone, laptop, tyres, ghee…) and ranks the line's own words above its heading's. | Done, not deployed |
| W3 | Dates: "How do you know when it's supposed to arrive, and why ask before there is a definitive date for both? Or should there be?" | No dates are needed to open a file. The importer gives them if it knows them (from the proforma or a booking); otherwise the file says "once booked", and the forwarder, shipping line or importer sets them later. Requests go out at once (the supplier prepares its documents before shipping); deadlines that count from the dates start once the dates are known. The transport document's dates set them (a bill of lading issued in Sila: its shipped-on-board date); the forwarder, the supplier (on its request link) or the importer can set them earlier from the file. Until then the file's rows show no deadline rather than "not known yet" on each. | Done, not deployed |
| W4 | Transport: "Leaves from as well, does the customer even know at this stage?" | Often only roughly: the supplier's country is known, the port is on the proforma under F-terms (FOB Ningbo) but may change, and the bill of lading settles it. "Leaves from" becomes optional ("if you know it"); until it is known the file shows the supplier's country, and the port of loading on the transport document (or on the bill of lading issued in Sila) fills it in. | Done, not deployed |
| W5 | Last step: "You're sending Vas, aka the broker, the request; why does it say you haven't appointed one?" Vas was the name given as the supplier on the first step, and the summary never says who Vas is. | Every party is named with its role in the summary and on the button ("Your supplier, Vas, gets one request for 5 documents", "Open the file and ask your supplier"). The broker step offers: an appointed broker, another brokerage on Sila (its appointment is signed as the file opens), "Invite my broker" (Sila e-mails the invitation) or "Choose later". | Done, not deployed |

## Importer: the opened file

| # | Finding | Decision | Status |
|---|---|---|---|
| W6 | "As soon as I submitted the request this shows up, but the broker didn't request anything yet." The PAAF permit's line read "Requested by the broker from the Public Authority for Agriculture…", as if it had been done. | The line says who applies, not that anyone has: "Applied for by the importer or its broker at the Public Authority for Agriculture Affairs and Fish Resources" (and the same for PAFN, MOH and the other agencies). Sila records the permit once it is uploaded with the agency's reference. | Done, not deployed |
| W7 | "The e-mail invitation didn't arrive." | Sila's Gmail account was never connected (Google's consent wasn't finished), so the hosted app couldn't send; each try counted as a failure. E-mails now wait in the outbox until the account is connected, then go out. Sila's admin connects it at `/api/admin/gmail/start`. | Done, not deployed; consent pending (owner) |
| W8 | "How will the e-mail I put connect to the already opened brokerage in the simulation?" | It doesn't: an invitation creates a new brokerage record for that e-mail, waiting for it to register. A brokerage already on Sila (like the simulation's) is appointed, not invited: inviting one by its e-mail is refused with "This brokerage is on Sila already: appoint it". Both are now offered side by side, on the broker step and in the file. | Done, not deployed |
| W9 | "Now that I opened this file, how do I assign it to a broker?" | The file's first card says "Your turn: choose your broker", and its facts show "Broker: not chosen yet · Choose your broker": an appointed broker gets the file at once; a brokerage on Sila is appointed (signed) and gets the file in the same step; one not on Sila is invited. A file only goes to a broker the importer has appointed. | Done, not deployed |

## Sila admin: the workflow simulation (`/sandbox/`)

| # | Finding | Decision | Status |
|---|---|---|---|
| W10 | "Your button says delete instead of reset. I need it to reset on request: progress deleted, back to square one." | The button already undid everything done since the simulation's start and kept the parties; it said "Delete the simulation". It now says what it does: "Reset the simulation", confirmed with "Reset it", then "The simulation is back at its start". The audit log reads "Reset the workflow simulation to its start". | Done, not deployed |

## A–Z on the hosted simulation: SF-26-01005, basmati rice from India, FOB, paid by letter of credit

Sila's admin worked as every party in turn: the importer (Al-Sanabel), its broker (Ras Salmiya, asked from the file and
accepting), the supplier, the forwarder and the bank on their request links, customs' pre-arrival desk. Documents were
printed for each party and uploaded with what they state. Each finding, and what was done.

| # | Finding | Fix | Status |
|---|---|---|---|
| A1 | The file led with "Your turn: the food release (PAFN)", an approval given after the declaration, while the credit (before shipping) was owed. | What can be sent now comes first; a release applied for early comes after it. | Done |
| A2 | Files not yet booked said "Your turn: the arrival notice". | The arrival notice and the delivery order wait for the goods to be loaded while the arrival date isn't known. | Done |
| A3 | Rows read "Due not known yet · not known yet" (file, links, home). | No deadline text until the dates that set it are known; a sent document says when it was sent. | Done |
| A4 | The appointment just signed showed "To be submitted" and a Submit button. | It reads "Signed; waiting for the broker to accept", under the broker. | Done |
| A5 | Customs consent ticked as the file opened was lost when the broker had still to accept. | The consent holds; the file is shared with customs when the broker accepts. One consent control on the broker step. | Done |
| A6 | A broker who accepts later left the agencies' approvals with the importer (one appointed at opening got them). | The broker takes what the rules give the broker when it accepts, unless the importer already applied. | Done |
| A7 | The bank could be asked to upload the PAFN and PAAF approvals. | The bank is asked only for what a bank issues (the credit, a guarantee, its advices). | Done |
| A8 | Under a letter of credit the bill of lading could only be consigned to the importer; the credit calls for "to the order of" the bank. | The consignee may be the credit's bank (the draft starts there), and Kuwait's consignee check accepts it with the bank's endorsement to the importer. The server refuses any other consignee or notify party. | Done |
| A9 | The bill's draft had no goods: it was started before the importer released the shipper's invoice and packing list to the forwarder. | The release suggests the forwarder for the invoice and packing list, the supplier for the credit, customs and the agencies once shared; the editor offers "Fill from the shipper's invoice and packing list". | Done |
| A10 | Customs saw the shared file but none of its documents, and nothing prompted sharing at all. | "Share with customs" while waiting, for whoever may share; the release then suggests customs and the agencies. | Done |
| A11 | A credit dated tomorrow went in as checked. | A document dated after today is refused. | Done |
| A12 | The sidebar said "Importer · verified" while the banner said the papers are being checked. | "Verified" only when it is. | Done |
| A13 | Small copy: doubled full stops after "Pvt. Ltd.", "1 steps", "about KWD 0.000" for duty-free goods, "asks you for Letter of credit", the supplier's full name three times per payment option, "Sila reads it" while reading is off, "password and code" when there is no code, a link signer shown by the e-mail's first part, the B/L "for the consolidation" on full containers, unlabelled date boxes, a one-option "Fill in the form" page. | Each fixed. | Done |
| A14 | The shipper asked for a change to the draft bill: the draft vanished from its page with no word. | Its page says the change went to the issuer and a new draft follows. | Done |
| A15 | "Pvt. Ltd.." and `party.". Edit`: doubled full stops wherever a name ending in a stop closes a sentence (bill of lading, draft check, bank set). | Every sentence the app builds is tidied once, in the shared wording helper. | Done |
| A16 | The forwarder signed as "ops", the bank as "tradefinance": names made from their e-mail addresses. | A desk Sila knows only by its mailbox signs as "The name you type below"; the typed name becomes its name. | Done |
| A17 | After issue, the bill of lading page still showed the whole form under "As it will be issued". | Once issued, the page is the bill as issued. | Done |
| A18 | "Appointment, … PAAF permit and B/L from Shree Laxmi and Oceanic": the importer's own papers credited to others. | The senders are named only when every document came from someone else. | Done |
| A19 | Releasing to customs didn't suggest PAFN, the agency the rice needs. | The agencies the goods need are suggested with customs once the file is shared. | Done |
| A20 | One release sent every picked document to every picked party: the credit went to customs and PAFN. | A release opens on one group (documents bound for the same parties); the next group follows. | Done |
| A21 | A correction started from a blank form (number, issuer, codes retyped); the bank's credit form left "Issuing bank" blank. | A correction starts from the version it replaces (so does a document asked again in a question); a bank uploading a credit is its issuer. | Done |
| A22 | The supplier's list said "5 of 5 still to upload" when all five were corrections; it also listed both versions of the credit. | "5 to correct"; only the latest version of a document shows. | Done |
| A23 | The broker's card said only "is correcting the packing list" while six documents were out for correction. | One card: who is correcting what. A viewer's own correction comes first. | Done |
| A24 | Under the credit, "Your turn: the food release (PAFN)" outranked collecting the originals from the bank, which the delivery order needs. | The originals come before an early application; the card says "apply for". The PAFN row no longer repeats its timing. | Done |
| A25 | Customs' question wasn't on the broker's card ("Your turn: the answer to customs"), the answer sat under the supplier's documents, and customs saw "Other document submitted" with nothing to open. | The card quotes the question with an Answer button; questions sit under the declaration; customs sees the answer's number and opens it. | Done |
| A26 | Bank set: certificates "issued by" the supplier; "Terms of sale" from the file (FOB India) not the invoice (FOB Mundra). | The certificate's issuer (chamber, EIC, plant quarantine); the invoice's terms. | Done |
| A27 | "Other documents" listed earlier versions with no number and nothing saying they were replaced. | Each shows its number and "replaced by v2". | Done |
| A28 | The insurance certificate was described as for "CIF and CIP shipments" on an FOB file. | It says who insures under which terms. | Done |
| A29 | Customs' signed review still showed "Assigned to: No one yet". | Once reviewed, the review (who, when) is the record. | Done |
| A30 | On the forwarder's link the signatory read "Rakesh Iyer" (the first name typed there) while Faisal Al-Enezi signed. | Wherever the signature is a typed name, the signatory is "The name you type below". | Done |
| A31 | The agent's link gave no sign that the charges were paid and the original handed in when the delivery order was due. | Its row says so beside the usual date. | Done |
| A32 | PAFN's check still flagged the health certificate's missing code after the corrected certificate came in answer to PAFN's own question. | The newest document of a type, the one sent in answer included, is the one the checks read. | Done |
| A33 | Declaration sheet for duty-free rice: "Sila's estimate: KWD 0.000. Al-Sanabel pays it on the customs eServices." | "None, as the goods are duty-free." | Done |
| A34 | "Return the empty container" for a file with two containers. | Counted from the bill of lading's containers. | Done |
| A35 | The supplier in India was e-mailed about every step in Kuwait: charges paid, original handed in, declared, checked, released, collected, container returned. | Port, customs and agency steps go to the parties working the goods in Kuwait (importer, broker, the agent), not the seller. | Done |
| A36 | The letter of credit (and its corrected version) was released to customs and PAFN; the filing package for MicroClear could carry any document on the file. | Customs and each agency get only what they use under Kuwait's procedure (`web/src/lib/sila/gov.ts`): customs the trade, transport, licence and permit documents; an agency the invoice, packing list, origin, transport document, delivery order and its own certificates. A release can't send them anything else, older releases no longer show it, and the filing package and its checks hold customs' documents only. Anything sent in answer to their own question still reaches them. | Done |
| A37 | Every CIF and CIP file asked the supplier for an insurance certificate. | Kuwait values goods CIF from the invoice and doesn't ask for one: the rule is retired (a credit that calls for it says so in its own terms). | Done |

## Two more workflows on the hosted simulation, 7 October

**SF-26-01006, road:** UHT milk and cheese from Al Ain (UAE) by truck to Nuwaiseeb, GCC origin, DAP, paid in advance,
PAFN. **SF-26-01007, air:** circuit breakers and LED floodlights from Dresden by air to the airport, FCA, cash against
documents, PAI (KUCAS). Every party through its own seat or link: importer, supplier, carrier or forwarder, broker,
customs, PAFN or PAI.

| # | What happened | Now | State |
|---|---|---|---|
| B1 | With a new supplier and a new forwarder, the last step's checklist credited the supplier's invoice, packing list and certificates to the forwarder. | Each new party has its own stand-in, so each document names its sender. | Done |
| B2 | "Deadlines that count from the sailing" on road and air files. | "From departure". | Done |
| B3 | A GCC certificate naming a producer Sila hasn't verified yet was sent back: "a company registered to trade goods, not make them". Nothing on record said so. | Only a registry that says "trader" (or another country) fails the claim; an unverified producer is a caution ("Sila hasn't confirmed yet that it makes them"), not a correction the supplier can't make. | Done |
| B4 | The first next step after opening was "Release the broker appointment" to customs. | The broker's authorization is registered with customs once, in KGAC's own system: it is no longer sent per shipment, and the step is gone. | Done |
| B5 | "Asked for 1 documents" on a one-document request link. | "Asked for one document. Upload it here." | Done |
| B6 | "The gCC certificate of origin", and other labels starting with an acronym lowered mid-sentence. | Acronyms keep their capitals. | Done |
| B7 | The land pre-clearance reference was a separate item due before the declaration, listed as "still open" on the declaration sheet, though it is the declaration filed before the truck reaches the border. | It is part of the declaration step on road files, and recording the MicroClear filing fills it with that number. | Done |
| B8 | PAFN's signing panel read "Official act · Customs". | It names the agency signing. | Done |
| B9 | Key facts said "None, as the goods are duty-free" while the GCC certificate was sent back. | "None once the certificate of origin backs the duty-free claim; about KWD … otherwise." | Done |
| B10 | Customs' file: "Notice given: 1 days". | "1 day". | Done |
| B11 | PAFN saw the row of a question customs asked (not the document). | A government party sees only its own questions' rows. | Done |
| B12 | Preparing a signature took over 10 seconds on the third signature in a row (free plan). | Hosting (LAUNCH.md, section 1). | Open |
| B13 | The CMR, air waybill or bill of lading form threw "Invalid time value" while its ship or arrival date was still empty (a file with no dates yet). | The dates are taken only once both are given. | Done |
| B14 | On an air file the new-file checklist said the delivery order comes from "the carrier's shipping agent". | "The airline's cargo agent". | Done |
| B15 | The GCC certificate was then sent back because the producer's chamber "isn't confirmed yet": Sila's own check still running. | A caution; only a suspended membership fails the claim. | Done |
| B16 | On the road file the broker's card led with "apply for the food release" (due 12 Oct) though the truck arrives on 9 Oct. | Once its documents are in, a road file's declaration comes first: "the declaration, before the truck reaches the border". | Done |
| B17 | After paying the duty the importer read "Waiting for the customs check" while it still owed the KUCAS certificate of conformity, applied for on the filed declaration. | The certificate is its next step; then the wait. | Done |
| B18 | The supplier's collection set listed the air waybill as "Not in the file yet": it was in the file, not shared with the supplier. | "In the file; Al-Sanabel hasn't shared it with you yet". | Done |

### Owner's calls on the open design decisions (7 October)

Built:
- The file is titled with the goods as the invoice names them, the tariff's line underneath (those who don't see the invoice keep the tariff's name).
- The importer names its bank from the Central Bank of Kuwait's list of licensed banks (`lib/sila/banks.ts`, CBK chart of 30 Sep 2025).
- Under a credit or a collection the transport document is the importer's to share with the supplier: a "share" task, never automatic.
- A cash-against-documents file names its collecting bank, as a credit names its issuing bank. The seller presents its set to that bank in Sila, through its own bank; the bank records on its link what it did, with its reference: under a credit complying or discrepant, then released to the importer (UCP 600); under a collection presented, then released against payment or unpaid (URC 522). Both parties see it; it is in the file's record.
- Each document is checked against the credit's terms as it arrives: the invoice within the credit's amount and currency and stating its number, and the shipment by the latest shipment date.
- A question from customs or an agency is a conversation on the file: the importer or its broker answers in words, the officer replies. A question asking for a document still adds it to the checklist.
- The signing panel leads with what is signed and who signs; the digest is under "Details" (`docs/build/shots/signing-panel-before-after.png`).
- The simulation page lists the open files with whose turn it is and one click into that party, and moves a shipped file to its arrival.

Kept as they are:
- The importer releases every document (the forwarder's invoice and packing list, the supplier's transport document): nothing is shared without it.
- What customs or an agency asks for reaches the asker once the importer shares it.
- A certificate keeps the goods lines, prefilled from the invoice: they catch a certificate issued for other goods.
- Who releases the goods in Kuwait comes from the transport document (the bill names who to apply to for delivery): no new question.

Decided and built (7 October, second round):
- The Incoterm's named place is optional when the file opens (picked from UN/LOCODE, under C terms the arrival port);
  otherwise it comes from the supplier's invoice. An invoice on another rule or place is flagged ("Invoice on the deal's
  terms") and goes back to the supplier; the importer can correct the file's terms if the deal changed.
- Sharing a file with customs is one signed step that sends what customs and each agency use under Kuwait's procedure
  (gov.ts) and nothing else; what they ask for reaches them when it is answered; later documents wait for the importer.
- The customs value is CIF at Kuwait's port or place of import, from the documents' own figures (GCC Common Customs
  Law, implementing rules on customs value): under EXW, FCA, FAS and FOB the freight invoice (now on the checklist,
  sent by the importer's forwarder, or the importer without one) is added; the insurance premium where the buyer insured; C and D terms include what their
  price covers. The duty estimate, the key facts and the declaration sheet use it, and say when the freight is still to
  come.

Found and fixed in the hosted run of 7 October (porcelain tiles from India, FOB Mundra, sea, open account, the buyer's
forwarder, Ras Salmiya as broker, shared with customs):
- Searching the tariff for "porcelain tiles" listed tyres: "tiles" was taken for a slip of the trade name "tires".
  A word the tariff has is now taken as written, and trade phrases find their line (porcelain or vitrified tiles,
  6907.21; ceramic, floor and wall tiles, 6907).
- A file opened from the tariff was titled "Flags and paving". Tariff names keep their first clause whole when it is
  short ("Flags and paving, hearth or wall tiles"), drop botanical names and exclusions ("other than those of
  6907.30"), and a long invoice description gives its first clause ("Glazed porcelain floor tiles").
- Under E and F terms the freight invoice is the importer's forwarder's to send, with the bill of lading (the
  forwarder bills the freight); without a forwarder it stays the importer's. A forwarder named later takes the
  bill of lading and the freight invoice, and nothing of the supplier's.
- The importer released the supplier's four documents in three signatures (each group went to different parties).
  One signature now releases everything waiting, each document only to the parties that use it; "Choose yourself"
  keeps the manual choice.
- The importer's own document (the freight invoice, a permit) needed a second signature to release it. Signing it
  into the file now sends it to the parties that use it, and the signing panel says who ("Then seen by").
- The bill of lading's port of loading is filled from FOB or FAS terms; a forwarder not yet verified, which can't
  issue an eBL, is offered a sea waybill as the suggestion instead.
- A document dated after today is caught on the form, before the signature, as the server holds it.
- The KUCAS inspection report form asks for the technical evaluation report it rests on (or the GCC conformity
  certificate instead), as PAI's check does; the inspection date is no longer prefilled with today.
- The simulation overview says each party's turn as its own screen does: "Choose the broker", "Accept the
  appointment", "Apply for the agriculture permit (PAAF)".
- A forwarder that is also the shipping agent shows once on the file ("Forwarder and shipping agent").
- A document sent in answer to customs' or an agency's question goes to whoever asked, even after the declaration is
  filed (PAI's corrected KUCAS report reached only the broker).
- An agency's correction request reads as one ("Corrected technical inspection report (KUCAS)"; a document not on the
  file yet: "Health certificate, asked by PAFN"), and stops saying "before the goods arrive" once they have.
- The broker's "Answer" to a customs question did nothing: links to a tab of the same file now switch the tab.
- Document names keep their acronyms when lowercased in a sentence ("the technical inspection report (KUCAS)").
- The declaration's duty field is announced by its visible label ("Duty MicroClear calculated").
