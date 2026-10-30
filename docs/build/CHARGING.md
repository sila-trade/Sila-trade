# Charging: how CargoX does it, and what Sila should do

Written 31 October 2026 for the owner's question: how, when and whom we charge, and whether it happens inside the
platform. CargoX's side is from our study of its price list, help centre and app (`research/01` §12,
`research/notes/01` §14.2, `research/notes/03` §5); the Kuwaiti payment rails from `research/notes/14` §5; Sila's plan
from `research/05` §4 and `research/09` §3. Nothing here is built yet: Sila charges nobody today.

## CargoX in one table

| Question | CargoX's answer |
|---|---|
| **Whom** | The **sender** of a document by default ("I will pay"). The sender can instead make the **first recipient** pay ("pay-to-collect"): the recipient accepts and pays, or rejects and the envelope goes back. For customs filings (Egypt ACI) the **exporter** pays, with no collect option. A principal choosing a representative decides which of the two pays. |
| **When** | **Once in a document's life, at its first transfer.** Drafting, sealing and uploading are free. Everyone after the first transfer forwards, returns, surrenders or finalises free ("CargoX never double-charges"). |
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

| Stage | Whom | When | How | Inside Sila? |
|---|---|---|---|---|
| **Now (pilot)** | Nobody | | | |
| **1: after the pilot** | **Importers and forwarders** that open files: a company plan (around KD 600 a year, `research/09` §3) with the history, analytics and the team over 10 people. Large **brokerages**: premium seats (SSO, branches, API, bulk export) | Yearly or monthly, from the day the company chooses the plan | **Invoice and bank transfer**, or KNET through a registered provider (Tap, Hesabe, UPayments or MyFatoorah: payment links on the invoice) | **Yes**: a Billing page for the company's admin (plan, invoices to download, pay by link). Sila's admin issues and marks invoices paid. No prepaid units |
| **2: once customs runs the pre-arrival pilot** | **The importer**, per file on the fast lane (KD 3–4), **collected by its broker** inside the broker's own fee; the broker keeps a share | When the file is declared (the broker's step that ends it), never before value is given | **One monthly invoice to each brokerage** for its declared files on the lane, itemised by file; the broker bills its clients as it does today | **Yes**: the brokerage's Billing page lists the month's files; the importer sees the fee on its file |
| **2: banks** | **The bank**, per checked document set (KD 1.5–3) | When the bank opens a checked set | A yearly contract with a monthly statement | Statement in Sila; payment outside, by transfer |
| **3: delivery orders, releases, gate slots** | **The consignee**, through the shipping agent or terminal that issues | When the delivery order or release is issued | The issuer's own invoice, Sila's share settled monthly with the issuer | Outside: the issuer collects |
| **Never** | Customs, the agencies, suppliers abroad, brokers for the core flow | | | |

**Who decides the price** is the owner; the figures above are `research/09` §3's base case, each under the cost it
removes (one day of demurrage on one box is KD 10–20).

## Decisions for the owner

1. **When charging starts**: after the pilot, at a set date, or when a company's use passes a threshold (for example
   its 21st file in a month).
2. **The first paid thing**: the company plan for importers and forwarders (simplest), or the per-file fee collected by
   brokers (largest, but needs customs' fast lane to be worth it).
3. **Postpaid invoices or prepaid**: invoices are proposed (Kuwaiti B2B practice); prepaid only for companies abroad,
   if ever.
4. **The payment provider** for KNET and cards: Tap, Hesabe, UPayments or MyFatoorah (each a CBK-registered provider;
   Sila needs only a merchant account, as it collects its own fees), or direct KNET through a bank (cheaper at scale,
   next-day settlement).
5. **VAT**: none in Kuwait today; the invoices are built to carry it once a law brings it.

## What it takes to build (once decided)

- A plan on each company (free, company, premium seats) and the features each opens, checked in the policy as any
  other permission.
- A Billing page for the company's admin: the plan, the invoices (PDF, Sila's seal), a payment link for each.
- Sila's admin: issue an invoice, record a payment (bank transfer reference) or take it from the provider's signed
  webhook, suspend a company 30 days after an unpaid invoice (it keeps reading its files; it opens no new ones).
- For the per-file fee: the declared files on the lane counted per brokerage per month, the statement to download.
- About a week of work for the first two; the provider's merchant account (a Kuwaiti company and bank account) takes
  longer than the code.
