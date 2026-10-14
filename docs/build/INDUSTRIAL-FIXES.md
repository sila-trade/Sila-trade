# Industrial readiness: fix list and decisions

Merged from the five Phase 1 audits (a1 link parties, a2 banks, a3 customs and agencies, a4 importer and broker,
a5 code and text). Every finding is accepted unless it is listed under "Rejected or deferred", with the reason. The
order is the build order: core (chronology, requests, views) first, then the screens, then text and hard-coding.
"Done" marks what is built and tested; the commit is named where it helps.

## Decisions on the design questions the audits raised

1. **Customs' and the agencies' side** (reviews, views, questions, plans, outcomes, the declaration and its filing,
   officers' names) is seen by the importer, its broker, customs and the agencies only. Suppliers, the carrier's side
   and banks see that a file is shared, and the questions behind what they are asked themselves (a1-01, a2-01, a3-17).
2. **Each body sees its own questions**: an agency doesn't read customs' valuation query or another agency's question
   (a3-12). Customs keeps the agencies' status.
3. **One link per party per file**; every later ask reopens it. A non-bank link closes once the file is declared,
   unless the party still owes a document or holds the eBL (a1-03, a1-04).
4. **A bank's link runs while its role runs**: the issuing bank while its credit runs, the collecting bank until it
   records release, acceptance or non-payment, the seller's bank while a set it presented has a next act, any bank
   while goods are consigned to it unreleased or it holds the eBL. The importer can't close an issuing bank's space
   mid-examination (a2-04, a2-05, a2-06, a2-08, a4-11).
5. **The banking side outlives the declaration**: the credit or collection is separate from clearance (UCP 600
   Art. 4), so presentation, examination, waiver and release run after customs is done (a4-12).
6. **Accounts**: a company that claimed an account gets requests on its desk with an e-mail and no new links; banks
   keep their exchange space (their working surface) with an account too (a1-05, a4-09, a4-14).
7. **Link signatures** take a code sent to the company's own mailbox, for every binding act, not only a bank's or
   title acts (a1-02).
8. **Registration is asked at the point title needs it** (issuing, holding or passing an eBL), never before sending a
   proforma or a credit (a4-10).
9. **The carrier's documents**: a forwarder or line may upload a bill it issued in its own system; only an eBL must be
   issued in Sila (a1-16). A bill issued in Sila and sent back becomes an amendment by its issuer (a1-13).
10. **A bank's refusal** goes to the presenter only. A carrier asked to amend its document sees a neutral request from
    the shipper, never the bank's words (a2-03).
11. **Any agency the tariff names** is a body on Sila with a default regime (no plan step; released or refused, with
    its reference) until its own regime is written; customs post heads can't switch off another body's rules
    (a3-05..a3-09).
12. **Filing in MicroClear** waits for the goods to arrive and the delivery order by sea and air (a4-02); by land the
    declaration may be filed before arrival.
13. **Deployment settings** live in one place each: `periods.ts` (every day count), `home.ts` (country, time zone,
    date locale), `incoterms.ts` (who books, insures, bears risk), `countries.ts` (the language Sila writes in).

## Build order and status

### Done (commits e825042 and after)
- a1-01, a2-01, a3-01, a3-17: customs' and agencies' side kept to the importer's side; outside parties see that a
  file is shared, and their own questions only.
- a1-02 mailbox code on every link signature.
- a1-03, a1-04, a1-05, a1-30: one request per party per file; link lifetime; members on desks.
- a1-06, a1-07, a1-08, a1-28: request e-mails (who asks, consignee by terms, sea waybill sheet, signed by a named
  person or the company).
- a1-09: under a credit the importer's forwarder is asked once the credit counts.
- a1-10: freight invoice asked at loading.
- a1-11: expected arrival on a bill issued in Sila; no delivery order before the arrival is known.
- a1-13: returning a Sila-issued bill opens an amendment.
- a1-14: the supplier holding the eBL is told to pass it on.
- a1-15, a1-29: the seller's forwarder sees the seller's shipping papers; the importer can't name a forwarder under C
  and D terms.
- a1-18: a bill to the shipper's order under any terms.
- a2-02, a2-21, a2-23: the broker, customs and the agencies see no banking step; the banks' rows stay with the sale.
- a2-03: a bank's refusal goes to the presenter; a carrier asked to amend sees the shipper's neutral request.
- a2-04, a2-05, a2-06, a2-08, a4-11, a5-01: a bank's link, space and what was sent into it last while its role runs;
  the importer can't close a space the bank is working in; closing ends what was sent into it.
- a2-07: no bank switch once the credit is in.
- a2-11: the bank page no longer fails on a file without a credit.
- a2-13: sea waybill under a credit (the bank's set and the consignee line).
- a3-02: customs and the agencies ask on a declared file, until it is cancelled.
- a3-03: agencies hear of the filing in MicroClear.
- a3-04: a valuation answer (a bank paper) reaches the body that asked, once the importer sends it, and no one else.
- a3-05: a post head can't switch off another body's rules.
- a3-06..a3-09, a5-03: any agency the tariff names: Sila's staff put it on the platform by its body; a default regime
  (released or refused, with its reference; no plan step); bodies not on Sila named to the importer and on customs'
  agencies card; documents, rules, measures and plan rules by authority, never by record id.
- a3-10: refusals counted over the configured lookback; the wording reads the period.
- a3-11, a3-14, a3-18..a3-22: wording (who customs asks, who sees a shared file, access log, look-up, agency desk
  titled Files, halal named only where on file, questions pages).
- a3-12: each body reads its own questions only.
- a3-13: officers at the pre-arrival desk get every post's arrivals each morning.
- a3-15: the brief counts failed checks, labelled as what the checks found.
- a3-16: customs hears of an agency's decision.
- a3-23: agency acts checked in policy (plan only where the scheme plans; measures only where its rules provide them;
  outcomes only its own).
- a4-01 appointment ended or expired; a4-02 filing waits for arrival and delivery order (sea, air); a4-03 the bank
  before the delivery order; a4-04 nothing to send on a declared file.
- a4-05: "review and send" e-mail only when the importer sends by hand; a document back for correction says with
  whom; automatic sending tells it in the day's e-mail.
- a4-06: the brokerage's licensed brokers hear when a declaration is prepared for them to approve.
- a4-07: the importer chooses whether files go to customs before signing any appointment.
- a4-08: one list of the companies a file is shown to (line, bill issuer, banks), shared with the server's index.
- a4-09: account holders appear as "On Sila" in the requests card; a request counts as sent once their people are
  e-mailed.
- a4-10: registration only for the eBL's title acts; the rest of the link works before it.
- a4-13, a4-14, a4-17, a4-18: wording; the importer hears when a document goes back to its supplier.
- a4-15: the terms offered come from the Incoterms table (FAS and DPU added; DDP not offered, the importer clears).
- a4-16: the origin's certificate shown as its rule states it.
- a5-02: one halal goods list for the checklist, PAFN's checks and the law page.
- Hard-coding: periods (incl. the appointment period in every signature screen), home country and time zone,
  Incoterms table, language by country, link-party rule in one place.
- a2-09, a2-10: banks' e-mails keep each event's kind (an act to record, an answer); the request to a bank asks for
  the credit or the collection, with no customs line (commit 38a2d15).
- a2-12, a2-14..a2-16, a2-18..a2-20: the credit's own presentation period and tolerance; a presentation checked as of
  its day, a late one on the file; five banking days to examine on the deployment's working week, a refusal after
  them on the file; a refusal states what the bank does with the documents (holding, returning, or holding until a
  waiver), then "returned"; under D/A the accepted draft's maturity, then paid or dishonoured; the corrected set
  presented by the last day (38a2d15).
- a2-22, a2-24..a2-29: wording (sea waybill in the set, D/A "when you accept the draft", the file's transport document
  by mode), the bank's release on its desk, the bill of exchange under D/A, the credit's own count, no end date while
  the bank's role runs (38a2d15).
- a1-12, a1-25: a paper bill's originals: by courier, through the banks, or surrendered at origin (telex release), on
  the upload and on the line's issue page, and how many were issued (the full set), on the bill and the file.
- a1-16: a forwarder or line uploads a bill it issued in its own system, beside issuing it in Sila (an eBL is issued
  in Sila).
- a1-17, a1-20: by air the airline's cargo agent is named (on the upload, on correcting the file; a forwarder in
  Kuwait for its own air waybill) and issues the delivery order; the agent's notice names who named it and says the
  arrival date as an arrival; by land there is no agent.
- a1-19, a1-22: what the delivery order is given against, as a phrase: a straight bill handed in by its named
  consignee; the consignee's identity by air and land, or the release of the bank named.
- a1-21: the documents sent to a link party are titled "Sent to you", each row naming its sender.
- a1-24: Salmi and Abdali land posts; the transport document's arrival place lists only its mode's posts, "Place of
  delivery" by land.
- a1-26: the seller who booked the carriage itself (C and D terms, no forwarder) moves the arrival from its link.
- a1-27: the seller and the forwarder it booked through write to each other on the file.
- a5-04: a collection named by its terms, documents against payment or against acceptance, on the sheet, the file
  and the issue page.
- a5-05: the round exchange rates are the demo's only; the product converts at the Central Bank's table from the feed,
  names its source and day on the sheet, and says when no rate is loaded.
- a5-06, a5-10: the bank set says nothing of a Sila check; its footer is one function for the page and the PDF, with
  the deployment's own verify address everywhere (and on the filing package and paper bills).
- a5-07, a5-24 (in part): the delivery order's "how to get it" from what the file's transport document calls for; the
  approved inspection bodies from their list; legalisation where Kuwait's embassy requires it.
- a5-08: the add-rule command's lists are the core's own; a test parses every catalog rule with it.
- a5-09: a bank's link is said to run while the credit runs, else for the configured period.
- a5-11, a5-12: no day counts written in the code: paper expiry warning, due-soon window and the daily round hour are
  in `periods.ts`; the diligence text names no cycle.
- a5-13: one home clock (`homeAt`, `homeClock`, from HOME.timeZone) for every local time, browser and server.
- a5-14: customs and Sila by one constant each (CUSTOMS, OPERATOR); one system caller on the server.
- a5-15, a5-22: the kind of goods an approval marks, and each agency's short name, are on the body in the law corpus;
  goodsOf, the approvals row and agencies Sila's staff add read them (PAI's laboratories, 53, now count).
- a5-16, a5-19: the unused requirements reader, dead components and dead exports removed.
- a5-17: one list of documents of carriage and one of the checklist's transport documents.
- a5-18: a bank on a file is pushed the file's changes (the server's list is the core's).
- a5-20, a5-21, a5-23: the declaration's status once per screen; "اعتُمد البيان" for an approved declaration; a
  closed document's sheet says when it came, the badge says it is checked.

### Phase 4: three independent reviews (practice, screens per party, code), and what was fixed
Practice (p-01 to p-21):
- p-01, p-02, p-03: past the declaration the banks' side still runs (a refused document corrected, a document only the
  credit calls for, the credit's amendments); a collection can start on a land file declared before arrival; the
  delivery order is taken on a file approved before it (UCP 600 Art. 4, 10, 16; URC 522).
- p-04: the payment term stays while the bank is at work (credit issued or set presented); changing it otherwise
  rebuilds the payment's papers (proforma and credit; the draft under D/A).
- p-05: a re-upload that changes the credit's terms is refused unless sent as a numbered amendment (Art. 10).
- p-06: straight eBLs are issued to the shipper and pass by hand along the payment path to the consignee they name; a
  bank named consignee releases the goods.
- p-07: the importer's next step ends at the bank's final act (paid, dishonoured, returned).
- p-08: under D/A the seller is asked for its bill of exchange (rule P-BOE, published with the release).
- p-09: no examine-by date when the set went through the seller's bank (Sila doesn't see the day it arrives).
- p-11: agencies record a temporary release under undertaking, a non-final outcome.
- p-12: the post must take the file's mode, and by land face the neighbour the truck comes from.
- p-13, p-14, p-16: D/A eBL handover needs a presented set; dishonour only at maturity, maturity not before
  acceptance; one waiver answer per refusal, only while the bank holds the documents; no release after a notice of return.
- p-15: a waybill naming the buyer under bank payment is flagged for the sale's parties and banks.
- p-17 (part): the seller's bank sees the credit and hears the beneficiary's answer to an amendment.
- p-21: an agency's outcome is flagged until the declaration is filed in MicroClear.

Code (c-01 to c-29): the agency refusal outcome, bank steps hidden from other parties, the currency list without a
rate table, date checks on the bill, the acting company's id on each history step, the home currency in HOME, the
operator's id in one constant (SQL parameters on the server), KGAC food numbers through isFoodBy, shared enums in the
command specs, desk days through kwDays, amended bills updating the file's dates and originals, one-way insurance
substitution, conformity groups by authority, filing after a lapsed appointment, bank eBL plan, eta on new drafts,
one due-soon rule each for desks and reminders, idle windows from the round hour, dead code, orphaned comments.

Screens (s-01 to s-30): supplier and seller views drop the importer's broker step and the customs side; the next
step follows the import's order; one way to the declaration sheet; bank pages lead with what was presented and by when;
link parties message whoever asked them; the supplier list shows only suppliers shipped with; agency steps one at a
time, "Arrived" once in; officers don't see the trader's stage; signals in one line with details on the file; the
duty-free claim named when it fails; Arabic: plan names, telex release, لـال joins, goods names, plurals, titles.

### Phase 5: hosted replay (SF-26-01031, air, open account, food under PAFN)
Supplier in Dammam, importer and broker in Kuwait, the airline's cargo agent on a link, customs and PAFN through
Sila's admin desk view. Every step through the product, my own test companies and mailboxes.

What went right: the supplier is asked for the invoice first and told when nothing more is needed; the duplicate
invoice and the origin claim are caught; the cargo agent is e-mailed as "the airline's cargo agent" with the arrival
date; the delivery order waits for arrival, goes in through the agent's link with an e-mailed code, and the importer
is asked to send it on; the broker prepares, the licensed broker signs, the MicroClear number is recorded; customs sees
the failed duty-free claim with the duty at stake and PAFN's status; PAFN sees its check, its plan with the resolution
cited, and is asked for the outcome only once the declaration is filed.

Found and fixed on the way (deployed and checked on hosted):
- Who's on the file, the sheet, messages and e-mails named the airline's cargo agent "shipping agent".
- The delivery order step said "or the release of the bank it names" on an open-account file; the bank is named only
  when the goods are paid through one, and a bank consignee's release alone when the waybill names a bank.
- The declaration sheet said "None: GCC origin" while the file and customs showed the claim failing with KWD 308 at
  stake; the sheet, the filing step and the package now say the same thing from one function.
- The currency row compared the invoice currency with the literal text "${HOME.currency.code}" (slipped in with the
  currency refactor); fixed.
- The agent's link kept saying "when the goods arrive" after arrival and after the order was in; it now says the
  goods arrived, and that nothing is left once the order is in.
- The delivery order's description said "shipping agent" and "against the bill of lading" for every mode; it is the
  carrier's agent's, against the transport document.
- A corrected invoice left the file's invoice number on the old one; journey steps on the same day sorted out of order.

## Owner's decisions, 13 Oct (morning)

- Public site: a bank's link is "open while the credit or collection runs" (banks page and FAQ, deployed efc9267).
- Pre-arrival notice stays in days for every mode, air included: early notice is the platform's purpose, so a file
  shared late carries the signal.
- Banks: Sila is a document exchange, not the banks' working space. A bank posts its decisions on the file, with its
  own reference; its examination, payment and internal steps stay in its own systems. p-10 (the seller's bank's
  examination) and a2-17 (maturity reminders) are dropped; p-18 and p-20 are taken up only as decisions a bank records.
- Credit request (afternoon): the request carries the pro-forma, the import licence and the credit's details; the bank
  asks the importer for anything else by name.
- Bank page (owner: "no categorisation by account names, no outstanding requests; what's necessary is unclear"):
  - The page is named for the customer's credit or collection. Its lead says who asked, when, for how much and for
    whom, then what the bank still waits for, once.
  - Cards by party: "Asked of you by {importer}" (the credit, with when it was asked), then "From {importer}" (what
    it sent, and the bank's asks still out). Every link party's received documents are grouped by sender, with the
    issuer named where another company issued it.
  - What the bank may ask for fits the file. Insurance cover only where the buyer insures; under CIF/CIP the seller
    insures and presents the certificate, and under the D rules the seller carries the risk. Plus the contract of
    sale and the purchase order, each with why. Permits are no longer offered: Kuwaiti banks take a declaration on
    their own form; a dual-use statement is the exporter's; Ministry of Health release follows the declaration.
    Asking is for credits only; a collecting bank acts on the seller's instruction.
  - "Documents to present" is now "Documents to call for": the credit's usual set from the beneficiary, after
    shipment, not the import papers.
  - Issuing while asks are out is flagged and recorded, not refused: when to issue is the bank's call. The broker is no
    longer flagged on what the bank asked the importer for.
- A credit counts as soon as the importer's bank uploads it (owner, 13 Oct). The supplier is asked for its documents at
  once; Sila no longer holds them until it has verified the issuing bank. In practice the beneficiary's own bank
  authenticates the credit when it advises it (UCP 600, Art. 9), between the banks; Sila doesn't vouch for banks. The
  start-up catch-up that came with it (a file held under the earlier rule asked its supplier when the server started)
  is gone: on SF-26-01029 it e-mailed Fawaz & Co a second "needs 6 documents" in the same second as the real request
  on the new SF-26-01032, and the documents went to the old file. A restart only rechecks; asking is a party's act.
- Signing on a link (owner, 13 Oct: "the code is requested on every little action"): the e-mailed code is asked once
  per sitting, as the password is for seats. A code typed on a link leaves an httpOnly cookie in that browser, scoped
  to signing; for 15 minutes that link's next statements sign on it, by the same person, each still shown and
  confirmed, its evidence naming the code-signed signature it rests on. Another browser holding the link (whoever sent
  it) still needs a code, and acts on an eBL's title always take their own.
- Reused papers (owner, 13 Oct, SF-26-01032: the reused invoice was flagged, the reused packing list, certificate of
  origin, sea waybill and health certificate were not): the check covers every paper issued for one consignment, not
  only the invoice. The seller's invoice, packing list and weight certificate, the document of carriage, the delivery
  order, the certificate of origin, the official health, veterinary and phytosanitary certificates (issued per
  consignment), the food release, fumigation and inspection certificates, the insurance certificate and the export
  declaration: the same kind and number on an earlier live file, from the same supplier or the same named
  issuer, is the same paper used twice. Each row goes back with its own paper and the other file; the check and the
  customs signal name them all. Papers that outlast a shipment are not compared (licences, an open policy, a product's
  or establishment's certificate: halal, conformity and permits can be either; the contract, the pro-forma, a credit). A cancelled file's papers no longer count as used. Shipped
  on the owner's word; SF-26-01029's reused papers went back at once.
- Deleting a file (owner, 13 Oct: "delete the matter entirely, no loose ends besides the blockchain"): the importer, or
  the broker who opened it, deletes a file until its declaration is approved, unless an eBL's title is on it. Its
  documents and every version, the stored files and readings nothing else uses, its links, reviews, bank sets,
  messages, e-mails (sent and queued) and the notices about it all go; the company's papers stay on its account. The
  ledger keeps the history, as it keeps every change. The parties working in Sila are told it was deleted; a later
  file whose checks named it is checked again.
- A supplier with an account works in it (owner, 13 Oct: "I got a supplier account, it takes me to the link"). The
  supplier's screen (what it is asked for, the line and the forwarder it names, the dates it books, its documents) was
  only on the request link, so a company that had claimed its account was still sent there. The screen is now one
  component (components/sila/party-screen.tsx): the link shows it to a company not on Sila, the account's file page
  shows it to a supplier or forwarder signed in at its seat, and a link opened by a company with an account signs in
  and opens the file in the account. Its e-mails since the account carry the file's address, not the link. Banks keep
  their exchange spaces.
- When a supplier gives company papers (owner, 13 Oct: "is it triggered by eBL only?"): never for its documents. It
  is asked to verify (its registry extract, who signs for it, the account its invoices are paid to, signed) in two
  cases only: an eBL on its file passes through it (it registers before it acts, as title passes only between
  verified companies), or it is named the producer on a certificate of origin behind a duty-free GCC or Arab origin
  claim. An account it opens of its own accord asks nothing more. Under a letter of credit its own bank vouches for it
  (UCP 600, Art. 9); customs asks nothing of it; sanctions screening reads registries, not its papers.
- One e-mail per file, not per event (owner, 13 Oct: six "submitted" e-mails in two minutes "spams the inbox"). A
  file's e-mails to one address wait in the outbox and go out as one, five minutes after the last of them and at most
  fifteen after the first, as Jira and Linear batch theirs: "6 documents submitted · SF-…" with each on its line, the
  sender once, and the button of the event that asks most. One the person already read in Sila meanwhile is left out.
  What someone asked for just now goes at once: a reminder, invitations and appointments, verification, the account's
  own e-mails (codes, passwords) and the day's e-mail. The window is MAIL_BATCH_MINUTES (and MAIL_BATCH_MAX_MINUTES); a
  server resting when idle stays up until the window's e-mail is out.
- The bank's own asks and the payment under a credit (owner, 13 Oct, SF-26-01032: "if the bank requested these docs,
  do they become mandatory?"; "all docs are submitted, what happens next?"). What the importer's bank asks the importer
  for (a sales contract, a purchase order) is between the two of them: it no longer holds the credit's step (done once
  the credit is in) nor "ready to declare", which it did through the file's stage and the declaration step. Under a
  credit or a collection the steps now show the payment: the supplier presents the documents to the importer's bank
  once they are in and the goods have shipped (by the credit's last day to present), then the bank's decision as it
  records it, with its reference. Seen by the importer, the supplier and the banks; the broker and customs don't see it.
- The owner's run, round 3 (SF-26-01032). The supplier presents under the credit as soon as the documents are ready:
  the steps and its plan say "now", with the credit's last day as the limit, not as the date to aim for. A pro-forma
  invoice states the seller's bank (the bank, its SWIFT code, the account), asked on its form and read by Autofill, and
  the credit request carries it as the beneficiary's (advising) bank: a credit applied for without it had nowhere to
  be advised. The delivery order's line, with no shipping agent on the file, offers "Name the shipping agent" (one on
  Sila, or a company by its e-mail): the agent gets its own link and is told to issue the order there on arrival;
  uploading it as received stays the fallback. A document opens as its sender uploaded it, stamps and signatures and
  all, for every party (customs and the agencies included) and in the bank set; what Sila read from it opens on
  demand. The agency's plan card leads with the plan, when and where, and one button; the reasons and the legal
  references open under "Why this plan". Shipment rows name their file number. A duty-free GCC or Arab origin rests
  on its certificate of origin, which the issuing chamber vouches for and customs checks with it: the producer is no
  longer asked to verify its company for it, and the origin check uses only what Sila already knows of the producer
  (a producer registered to trade, not make, still fails it). Only an eBL asks a supplier to verify.
- The owner's run, round 4. No set to make under a credit or a collection: the documents the credit calls for reach
  the importer's bank as they come into the file (it sees them, marked as not presented yet), and with the last of
  them, confirmed by its sender, they are presented to it in the seller's name; the bank examines them from then and
  records its decision as before. Sila holds them only when its own pre-check against the credit finds something (an
  amount over the credit, a late presentation, a credit number the invoice gets wrong): the seller corrects the
  document, and the corrected set goes the same way, or presents them as they are, signed, its call kept on the file. A
  set the bank refused goes again once every document it sent back is corrected. The seller's signing dialog names the
  bank its document also goes to. Customs' "Goods and value" tab leads with a Value card: the customs value and the
  duty, then what Sila compared it with, line by line (Kuwait's import prices for the product from that country, the
  other shipments of the code at the post, the export declaration), each with what it found or why there was nothing to
  compare with, and the duty at stake; then the officer's comparison with MicroClear. The invoice card no longer shows a
  bare warning icon for a supplier Sila hasn't verified (not customs' concern, as the signals already held).
- The owner's run, round 5. The shipping agent works as the supplier does: from its link, or from an account if it
  chooses one; registering is required only when the file's eBL passes through it. With an account, its link opens the
  file there, at its seat, on the same screen as the link (the shipping line likewise); its home lists its files by
  arrival and only its own deadlines, and shows the bills and eBLs only when it has any. Under an eBL the importer
  surrenders title to the agent only once the agent has registered (Sila refuses the surrender before, and the
  importer's step says it waits for the registration). The declaration no longer waits for the delivery order to be
  prepared: the broker prepares it as soon as everything it is made from is in and checked, before the goods arrive. By
  sea and air MicroClear takes it only after arrival, against the delivery order the shipping agent files then (research
  24 §2; pre-arrival filing exists only by land, Customs Instruction 24/2026): the licensed broker approves it, and it
  is filed, once the order is in, and the broker's step and the sheet say so.

## Rejected or deferred

- a1-24 (posts as editable data): the missing land and sea posts are added to the posts list now; making the list
  editable by Sila's admin is deferred, as it needs a migration of every file's post reference.
- a2-17 (maturity tracking for usance credits): the credit records how it is available and its tenor, and the plans
  name the one path that applies; a collection against acceptance records the draft's maturity and its payment or
  dishonour. Recording a usance credit's maturity and reminding before it is deferred to the bank workstream.
- a5-25 (the verify result written twice, the mail shell twice, the send plan in a component): no user-facing defect;
  merged when those screens are next changed.
- Public site: the banks page and the FAQ still say a bank's link is open "for 30 days or until the importer closes it";
  the product now keeps it open while the credit runs. Public claims change only with the owner's approval.
- p-10 (the seller's advising, nominated or confirming bank acting on the set: its own examination, honour or
  refusal, forwarding): needs a set of acts for the presenting bank and a "confirmed by" field on the credit; the
  seller's bank now sees the credit. Deferred to the bank workstream with p-18 (the issuing bank's role ending at
  expiry), p-19 (straight or to-order on an uploaded paper bill) and p-20 (holding goods for a collecting bank only with
  its agreement).
- c-15 (KGAC numbers in the catalog's rules): the rules are data keyed by the tariff's agency numbers, published and
  hashed as such; replacing them with lookups would change every published rule. Kept as data.
- c-16 (carriage lists in some screens), c-20 (incoterm literals in two screens), c-26 (default originals expression),
  c-14 remainder: no wrong behaviour; merged when those screens next change.
- Screens s-08, s-23 (the demo's seeded files and signing methods): demo only, not the product.
- a1-23 (CMR named only on a CMR route): needs a verified list of the convention's contracting states, kept as data;
  until then the land document keeps its present name.
