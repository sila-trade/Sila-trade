# From now to a product ready for real shipments

Rewritten 27 October 2026, night, after the owner's review of strategy. It replaces the earlier version of this plan.
Nothing merges into `sila-redesign` or deploys until the owner has gone through the work (step 7).

## The aim, and the yardstick

The core of Sila is shipping and trading: the documents between buyer, seller, carriers, banks and broker. Customs is
the easier part. A client lost because one of its shipments can't go through Sila is lost for all of them, so the core
must carry the standard configurations of the trade, the way the trade runs them.

The line between enough and too much is CargoX: whatever a CargoX customer can do, Sila must let a client do; what
CargoX doesn't do, Sila builds only where it is common in Kuwait. The two products differ: CargoX moves any document
between any companies and guides nothing; Sila guides each shipment by its rules. Sila keeps its guidance, and adds the
few exits that stop a client hitting a wall.

## How we know whether anything is missing

Lists made from memory missed two things already (a broker not always appointed by the importer; a supplier's forwarder
sending its documents). Without practitioners to check us, the check is the trade's own reference models: anything not
in them isn't standard practice, and anything in them is covered, out by decision, or a hole.

| Reference | What it lists |
|---|---|
| UN/CEFACT Buy-Ship-Pay reference model | Every party role and process in an international trade transaction |
| WCO Data Model | The parties and roles a declaration names |
| Incoterms 2020 | The 11 rules: who books, insures and clears |
| UCP 600, ISBP 821 | Credits, and every kind of transport, insurance and commercial document (Arts. 18–28) |
| URC 522 | Collections |
| DCSA | The eBL's parties and events |
| CargoX (`research/01`) | What the yardstick product does |

Each line of each reference gets a status on Sila: **guided** (built, with a rules test and a walk), **by hand**
(possible on Sila without guidance), **missing**, or **out by decision**. The map is `docs/build/TRADE-COVERAGE.md`, step 2.

## The first pass, by dimension

From today's review and the code; step 2 completes it line by line against the references.

| Dimension | Guided | Missing | Out by decision |
|---|---|---|---|
| Parties | Buyer, one or several sellers, each side's forwarder, line, agent at arrival, broker (or whoever arranges the clearance), the buyer's, seller's and confirming banks, the bank financing the goods; a company sending another's documents for it. Certificate issuers (chamber, authority, inspection company, insurer) through the seller or importer, as the trade does | A buying agent buying in the importer's name | |
| Processes | Order and proforma, booking dates, carriage, arrival and delivery order, the declaration prepared and filed, settlement through the banks, financing by the bank | | What follows the filing |
| Incoterms | All 11; under EXW the buyer's own carrier issues the transport document (on the work branch) | | |
| Transport documents | Bill of lading (paper, to order or straight), sea waybill, eBL, charter party bill, multimodal bill by sea and road, air waybill, road consignment note, delivery order, shipping guarantee | eBL for bulk; switch bills | Courier and post receipts |
| Payment | Open account, advance, deposit then balance, collections (D/P, D/A), credits (sight, deferred, acceptance, confirmed, amended, refused, drawn over several shipments, electronic) | Transferable, revolving and standby credits; deposit with the balance under a credit or collection | |
| Financing | Import loan against a trust receipt; Murabaha (through a credit or a collection against payment) | Financing on open account or in advance | |
| Cargo | Containers, shared containers (LCL), bulk, air, trucks | | |
| Shipment structure | Several invoices on one shipment; several suppliers in one shipment; one invoice or one credit over several shipments | | |
| Title and release | Originals by courier or through the banks, telex release, eBL title, sea waybill, shipping guarantee | Goods sold at sea to another buyer | |
| Customs regimes | Home use, exemptions, returned goods, re-export, GCC first entry by road | | Temporary admission, transit, free zones, couriers, individuals |
| Who acts for whom | The broker for the importer; the forwarder, line or supplier naming the broker; any company the supplier, a forwarder or the line hands its documents to, per shipment | | |
| Changes after opening | Most choices (on the work branch) | | |
| Things going wrong | Each document check failing once and corrected; the banks' refusals; parties declining | The full catalogue (step 6) | |

## Everything to do, in order

**1. Finish what is in flight.** Choices corrected after opening, each by the party that makes it (how the goods travel,
the telex release, drawing under a credit already issued, the origin, the clearance left to another party), and EXW's
transport document: the walks and the live journey run, then the full test run once on the batch. The first entry's
declaration for goods shipped from another GCC state comes out of this batch (parked below).

**2. The coverage map** (`docs/build/TRADE-COVERAGE.md`): every line of the references above with its status on Sila, and
the CargoX column. Brought to the owner before anything new is built: it is the answer to "what have we missed". Then
each configuration's workflow checked step by step at its source, not only against Sila's code: the articles of the ICC
rules, the GCC and Kuwaiti laws, and the documents the trade publishes (carriers' bill of lading terms, banks' credit
applications and trust receipt and Murabaha forms, the agencies' procedure manuals); a step that disagrees is fixed. The
Kuwaiti sources that answer only from Kuwait are fetched there by the owner's contact, from a brief that names each page,
what is needed from it and why. And the CargoX column made a comparison the owner can rely on: what Sila does the same,
what it does differently, and why.

**3. Two exits from the guided path.**
- *Ask for a document*: the importer or its broker asks any party on the file for a document the law doesn't require
  (any type Sila knows, or one named). It shows in the checklist as asked by them, never blocks a customs step, and
  Sila's checks run on it where they know its type. Today a party can add an extra document itself, and the importer can
  ask for the optional documents Sila knows; it can't ask someone for something else.
- *Hand to another company*, per shipment: the supplier, a forwarder or the line hands one, several or all of its
  documents to another company, one on the file or a new one by e-mail with its own link, from an account or a link.
  What it sends stays the first party's document, marked as sent for it. Never handed: the proforma (the seller's
  offer), the bill of exchange and the promissory note, the importer's signature on the broker's appointment, the
  credit, the payment and its confirmation, an eBL and the delivery order given against it. The first party takes them
  back any time for what isn't sent; the company acting for it can't pass them on. The importer's side doesn't hand
  over: its own documents are its signature, credit and payment, its broker already acts for it, and the clearance it
  leaves to another party is arranged instead. Built: it replaced the supplier-only version.

**4. Financing, one choice beside the payment.** Not financed; an import loan against a trust receipt; Murabaha. Built,
through a credit or a collection against payment: the importer asks (at opening or later, changed or withdrawn until
granted); the bank grants it under its reference with the day it is repaid, or declines with its reason, and where the
bank doesn't work on Sila the importer records its decision from its letter; under Murabaha the transport document is
made out to the bank's order (Sila already handles it), and the bank's sale of the goods to the importer is recorded
before the documents are released (AAOIFI Shari'ah Standard No. 8). Sources: KFH's credit application (bills of lading
and air waybills to its order), ABK's import trust receipt loans. Financing on open account or in advance: later.

**5. The holes the map shows**, built in the order clients would meet them, against CargoX. Several suppliers in one
shipment (moved up by the owner) is built: each other supplier joins the file through its own invoice, from its own
link, paid between it and the importer; the importer says which supplier sends a certificate; a file under a credit or
a collection keeps its one supplier.

**6. Every defect, and how it is resolved.** Kept as test data: each way a shipment goes wrong (a document missing,
late, wrong or disagreeing; a party silent, declining, named wrongly, replaced; a payment short or late; a credit
overdrawn or expired; a bank refusal; originals lost; dates moved; goods short; a ban mid-way; the file opened after the
goods arrived), who resolves it, how, and what stays on the record, each walked to its resolution. Then each run by hand
on the local stack, in the browser, by every party it reaches: a wrong document, documents disagreeing, a document
missing or late, one returned, a bank's refusal, a party declining, a payment short. The windows are looked at as the
shipment goes wrong and as it is resolved, and fixed where they don't make plain what happened and who acts.

**7. Consolidation and the owner's review.** The full gate (every walk, every party's screen at every step), every live
journey, the stack from an empty database twice, every window on a phone and on a laptop, each in English and in Arabic, the
text audit; then the owner goes through all the new work.

**8. Release and the owner's run.** Merge, CI, deploy to staging, the owner's run as each party.

**9. Ready for real shipments** (the owner's decisions): terms and privacy, the eBL rulebook, support, the first design
partners, Kuwait hosting and the outside penetration test.

The full test run takes over half an hour on this machine: it runs once per batch, in the background, never after
each change.

## Later, by decision

Groups of companies under one head
office; a new file pre-filled from an earlier one; a standing hand-over for every file with a partner; goods sold at sea
to another buyer; a deposit with the balance under a credit or collection; transferable, revolving and standby credits;
eBL for bulk; the first entry's declaration for goods shipped from another GCC state; blockchain on Polygon PoS
(`MVP-PLAN.md` step 10).

## What the owner decides

1. Step 2: what in the coverage map is built, and what is out.
2. Step 4: the financing choice, once researched.
3. Step 9: the pilot's terms, the eBL rulebook, support, the design partners, the hosting.
