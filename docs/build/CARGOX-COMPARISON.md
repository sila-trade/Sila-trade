# Sila and CargoX, 28 October 2026

What Sila does the same as CargoX, what it does differently and why, and where CargoX is still ahead. CargoX's side is
from our study of its product, API and site (`research/01`, `research/02`, the notes they cite); Sila's is the code on
the work branch, walked (`TRADE-COVERAGE.md`, `SOURCE-CHECK.md`).

## The same

| | CargoX | Sila |
|---|---|---|
| Verified companies only | KYB per company; documents only between accepted contacts | Kuwaiti companies verified on their papers (CR, import licence, broker licence, signatories); a foreign supplier through its link, vouched by the Kuwaiti party, verified before it holds an eBL |
| Documents as signed records | Each transfer signed with the user's key, fingerprinted | Each binding act signed (passkey today; Kuwait Mobile ID once PACI connects Sila), fingerprinted, on a hash-chained ledger; a token per document per recipient, as CargoX, published to a chain once one is connected |
| eBL with title | Issue, endorse, transfer, surrender, amend, switch to paper; DCSA PINT between platforms | The same, drafted in Sila by the line or forwarder and checked by the shipper; PINT transfer in and out |
| The parties of a trade | Shipper, consignee, carrier, forwarder, banks, customs | The same, plus the broker, the shipping agent, the agencies and whoever arranges the clearance |
| Notices and e-mail | Notification centre, e-mail per event | Every notice catalogued (EN/AR); a file's e-mails to one address go as one, leaving out what the person already read in Sila |
| An API | REST API, webhooks, OAuth | API keys today; webhooks and OAuth later |

## Different, and why

| | CargoX | Sila | Why |
|---|---|---|---|
| The unit of work | The envelope: any document to any contact | The shipment file: one per import, every party in it | A trade is one shipment with an order: who sends what, when, to whom. A mailbox can't tell an importer what is missing; a file can |
| Guidance | None: the user decides what to send | Each party's next step, from the trade's rules (Incoterms, UCP 600, URC 522, Kuwait's import rules) | CargoX's users already know the process. Sila's buyers are importers and brokers who run it by WhatsApp today; the guide is the product |
| What a shipment needs | Not known to the platform | Kuwait's checklist per tariff line: the documents, who issues each, which agency releases the goods, with the law's articles | Customs and the agencies are where Kuwaiti shipments stop. Knowing the requirement before the goods ship is the value |
| Document checks | Paid AI pre-check (TradeSun), staff can override | Free, on every document: fixed rules on the fields read from it and on the tariff; the sender confirms what was read with low confidence | AI only reads uploads into fields (`research/21`). A check a broker or customs relies on has to be a rule anyone can read and repeat |
| Banks | A bank API for eLC presentation (BDT) | The bank as a party on the file (account or link): credits, collections, refusals, waivers, financing (trust receipt, Murabaha); a bank not on Sila recorded from its letter | Kuwaiti banks won't integrate first. The file works with or without them, and records each decision under the bank's reference |
| Customs | Filing gateways (Egypt ACI, UAE MPCI, Abu Dhabi): the platform is the channel | Officers' tools beside the customs system: verification by number, the file before arrival, questions, an integrity brief; the declaration stays in the customs system | Complement the incumbent until asked to replace it. Decisions stay with customs, under its reference |
| Who pays | Per document (prepaid units), subscriptions, filing fees | Free for brokers and customs; paid features later | Value before asking anyone to pay (`research/05`) |
| Where data lives | Cloud abroad; public chain (Polygon) | Built for Kuwait hosting; files stay in Sila; a chain only for fingerprints | Government-grade from day one; Kuwaiti data stays in Kuwait |
| Languages | 12 interface languages | Arabic and English | Kuwait's trade works in Arabic and English; the supplier abroad gets English |

## Where CargoX is ahead

| CargoX has | Sila | Plan |
|---|---|---|
| A network: 180,000+ companies (its own figure), carriers issuing on it, IG P&I approval, ISO 27001 | None yet | Design partners, then brokers (free); the outside penetration test and ISO 27001 are in the readiness plan (step 9) |
| Any document to any company, outside a shipment; forwarding | Within a file, to its parties | Later, by decision: every Sila document belongs to a shipment |
| Government gateways in other countries; customs-to-customs corridors | Kuwait only | After Kuwait (`research/04`) |
| eBL for bulk under a charter party | Charter party bills on paper only | Later, by decision |
| Webhooks, OAuth, SSO, head offices over several companies | API keys | Later, by decision |

## Where Sila is ahead

- The shipment file with Kuwait's checklist, each requirement with its law, and each party's next step.
- Free checks on every document, and on documents read together (the invoice against the packing list, the bill, the
  credit, the tariff).
- Credits and collections as the rules run them: amendments, refusals with UCP 600's four dispositions, waivers,
  unpaid collections, protest, release free of payment, shipping guarantees; financing by trust receipt or Murabaha.
- The broker's declaration sheet, and customs' and the agencies' work before arrival.
- Defects resolved in the file: a document returned, documents disagreeing, a party declining or replaced, dates moved,
  a ban mid-way, each walked to its resolution (`DEFECTS.md`).
