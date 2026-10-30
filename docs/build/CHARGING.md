# Charging: how CargoX does it, and what Sila should do

Written 30 October 2026 for the owner's question: how, when and whom we charge, and whether it happens inside the
platform. CargoX's side is from our study of its price list, help centre and app (`research/01` §12,
`research/notes/01` §14.2, `research/notes/03` §5); the Kuwaiti payment rails from `research/notes/14` §5; Sila's plan
from `research/05` §4 and `research/09` §3, set on the owner's word of 31 October: the importer pays per import
shipment, brokers never. Nothing here is built yet: Sila charges nobody today.

## CargoX in one table

| Question | CargoX's answer |
|---|---|
| **Whom** | The **sender** of a document by default ("I will pay"). The sender can instead make the **first recipient** pay ("pay-to-collect"): the recipient accepts and pays, or rejects and the envelope goes back. For Egypt's advance cargo filing (ACI) the **exporter abroad** files and pays by default; the fee can be put on the importer instead. A principal choosing a representative decides which of the two pays. |
| **When** | **Once in a document's life, at its first transfer**: the moment the sender sends it. The units are taken from the sender's prepaid balance then; too few and the transfer waits until topped up. With pay-to-collect the recipient pays when it accepts, before it opens the documents. Drafting, sealing and uploading are free; every transfer after the first is free ("CargoX never double-charges"). |
| **How much** | Prepaid units, 1 unit = 1 USD. eBL 15 (free until end-2026, volume discounts monthly); waybills 3; documents sent for authenticity only 3; bill of exchange 60; Egypt ACI envelope 160; UAE MPCI about 2 a filing or monthly bundles of 160–200; company verification 15, then 10 a year; paper instead of an eBL 100; manual handling 100 a document. |
| **Subscriptions** | Per user, monthly or yearly: Free (up to 10 users, every flow) and Standard (priority support, the security settings, finer user management, full audit log). 35 "entitlement" switches decide what a plan unlocks. |
| **Inside the platform?** | **Yes, all of it.** A billing area in the app (settings: billing, subscriptions, add-ons) and a units ledger. Units are bought by bank wire against a pro-forma invoice (from the company's own account, at least 15 units), by card (Adyen, Stripe) or PayCargo. A transfer with too few units is refused until topped up. Large customers get postpay, set by CargoX's staff per service. Units expire after 3 years of inactivity. |

What makes CargoX's model work for it: the sender is a company abroad that already pays for courier and paper; each
transfer replaces a courier (USD 50–100), so 15 units is easy to accept. Filings are paid because a government made them
mandatory.

## Why Sila can't copy it as it is

- **Sila's unit of work is the shipment file, not the envelope.** A file carries ten to twenty documents from five or
  six parties. Charging each document's sender would bill the supplier abroad, the forwarder, the line and the bank for
  one importer's shipment: many small invoices, to parties who gain least.
- **The value lands with the importer and the broker**: the checklist, the checks, the declaration sheet, fewer
  rejections, less demurrage. The supplier abroad gains nothing it would pay for, and charging it slows the documents
  Sila exists to collect.
- **The north star says free first** (`research/05` §4): free for brokers and customs, value before asking anyone to
  pay.
- **Kuwaiti payment rails**: KNET is KWD-only and redirect-only, and its merchant terms forbid card surcharges. A
  prepaid wallet of "units" is unfamiliar for B2B in Kuwait, where companies pay by invoice and bank transfer.

## What Sila should do

**The importer pays, per import shipment.** Brokers never pay: the broker's desk stays free, and Sila sends brokers no
invoice and asks them to collect nothing. Customs, the agencies, exporters and suppliers abroad never pay either.

| | |
|---|---|
| **Who pays** | The importer of record on the file, whoever opened it. In Kuwait that is always a Kuwaiti company: a commercial import is declared under a Kuwaiti import licence. When the seller abroad bears the costs (DDP), the file can put the fee on it instead, paid by card, as CargoX lets a filing's fee fall on either side |
| **What** | One fee per import file: around KD 3–4 (`research/09` §3), below one day of demurrage on one box (KD 10–20) |
| **When** | Once per import file, at a step the importer's side takes, never the broker's (the broker declares, not the client). **Open, for you:** when the file is opened, or, as CargoX does, when the first document is sent into it. A file cancelled before that step costs nothing |
| **How** | One invoice a month from Sila to each importer, listing its declared files by number; paid by bank transfer or by KNET through a payment link on the invoice |
| **Inside Sila?** | **Yes.** The importer's admin sees the month's files and the invoices on a Billing page and pays from there; Sila's admin issues the invoices and records each payment |
| **From when** | Free through the pilot; charging starts on a date you set, announced to the importers a month before |

Exports, transit and re-exports are free for now. Banks' checked sets (KD 1.5–3 a set, the bank pays), and later
delivery orders and gate slots (the consignee, through the agent or terminal that issues them), are separate streams for
later (`research/09` §3).

`research/09` §3 had the broker collect the fee inside its own invoice and keep 20% of it, to give brokers a reason to
bring their clients. That is dropped: Sila bills the importer itself. A share for brokers who bring importers can come
back later as a referral credit, if you want one.

**Who decides the price** is you; the figures are `research/09` §3's base case.

## Decisions for you

1. **The price per shipment** (KD 3, 4, or another figure), and whether a large importer gets a monthly cap.
2. **The date charging starts** after the pilot.
3. **The payment provider** for KNET and cards: Tap, Hesabe, UPayments or MyFatoorah (each registered with the Central
   Bank; Sila needs only a merchant account), or direct KNET through a bank (cheaper at volume, next-day settlement).
4. **VAT**: none in Kuwait today; the invoices are built to carry it once a law brings it.

## What it takes to build (once decided)

- The fee counted per importer per month from the files that passed the charging step; a file cancelled before it, free.
- A Billing page for the importer's admin: the month's files, the invoices (PDF, with Sila's seal), a payment link on each.
- Sila's admin: issue the month's invoices, record a payment (a bank transfer's reference) or take it from the provider's
  signed notice, and suspend a company 30 days after an unpaid invoice (it keeps reading its files; it opens no new ones).
- About a week of work. The provider's merchant account (a Kuwaiti company and bank account) takes longer than the code.
