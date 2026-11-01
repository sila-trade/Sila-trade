# Release of 1 November (seventh)

Every change since `0e1b404` (live since 31 October, 15:31 UTC), in the order it went onto `sila-redesign`.

## In it

- F31: the Messages panel on a link lists only those Sila takes a message to, and whoever wrote: the company asked by
  its e-mail no longer sees the broker there (found on hosted after the sixth release, run 14).
- F32 (the owner, 1 November): the invoice's origin is each line's box, required unless a certificate of origin is
  sent; no tick; signing a document certifies what it states ("I certify that what this document states is accurate").
- F33 (the owner, 1 November): a document a party asks for is shown to the company that asked and the company that
  sent it, nobody else; nobody is sent it; it stands for none of the file's documents.
- F34: a line the invoice gives no origin for takes the certificate of origin's, for the duty, the anti-dumping
  measure, the price signal and the declaration's dataset.
- F35 (the owner, 31 October): a requested document is shared on by its sender, as it sends it or after, or by its
  asker once it is in, with other companies on the file, who are told.
- F36 (the owner, 31 October): a file its importer cancelled leaves customs' desk.
- F37 (the owner, 31 October): the invoice stands for the packing list only with the shipping marks, which its form now
  asks.
- F38 (the owner, 31 October): the proforma asks only what is done on it before shipment; the commercial invoice decides
  the certificate of origin and the packing list, which is asked only once an invoice is in that doesn't cover it; a
  credit application suggests a detailed invoice in their place; the seller's account is checked against the one it
  verified on Sila.
- F39 (the owner, 31 October): the order is the first step and the importer waits for its acceptance; one way to ask
  on the bank's link; "ship by" on the supplier's credit banner; a document on another file replaced, not corrected;
  the filing package says what it leaves out; the bank corrects its own upload of a pending amendment; the endorsement
  card says it's the bank's call; a past "pay by" day kept and flagged.
- F40 (the owner, 31 October): "Where do the goods ship from?" when the supplier's country isn't the origin; the bill's
  port code looked up in its own country (CNSHA and CNNGB as the carriers' ports); foreign goods leaving from another GCC
  country by sea or air: that country's declaration asked, and no duty charged again where it shows it paid; from a free
  zone there, nothing asked and the duty charged; Kuwait's airport on the air waybill's form; a type approval's models
  required and read from its text. Packs 10 and 11 redone.
- F41 (the owner, 1 November): where the goods ship from is any country, with "Local market" or "Free zone" for foreign
  goods in a GCC country; Sila no longer compares the issued credit with the application: the importer reads it and
  sends it back to ask for an amendment.
- The pack generator in the repo (`scripts/packs/`): every manual-run pack with its "00 What to select" per shipment.
- CI (the owner, 1 November): the release run's walks in four jobs side by side, each auditing what its walks tell;
  nothing of the release run is run on the machine first (`CLAUDE.md`).

## Checks

- `scripts/check.sh --db` on the batch; `first-entry`, `owner-answers`, `reader-rules`, `journeys` (the credit paces in
  full); the live suites `empty`, `samples`, `balance`, `defects-money`, `everyone-road`, `everyone-air`, `live`,
  `credit-draws`, `everyone-ebl-credit`, `everyone` on local builds of F38–F40;
- `proforma-invoice`, `several-invoices`, `several-suppliers`, `credit-request`, `core-spec`; `choices`, `origin-packing`, `adaptive-rules`, `auto-release`, `checks`, `reach`,
  `deal-terms`, `reader-rules`; the walks' turns "origin-uncertified" and "asks-around"; CI's release run; on hosted,
  run 14 again, the invoice form and a requested document.

## Released

`be4c200c` on `sila-redesign`, live on hosted 1 November 2026, 01:50 UTC (Render service `sila`).

- CI's release run 174 (41260490138) on `be4c200c`: all eleven jobs green — server (typecheck, db lane, the rules
  core's coverage floor), web, contracts, walks 1–4 of 4 with their audits, live (features), live (defects),
  live (imports-1), live (imports-2).
- Hosted after the deploy: `sila-trading.com` and `sila-iyj8.onrender.com` both answer, `/api/health` reports the new
  web build; the sign-in works and the shipment list opens as the test importer. The build served for
  `/trade/new/` carries "Where do the goods ship from?" with its full country list and the "Local market" / "Free zone"
  answer and both explanations (F40, F41); nothing of the withdrawn credit comparison is left in it (no
  "Check the credit against your application", no `credit-check` tab, no `confirmCredit`).

## Known gap

- The ship-from question and the GCC first-entry declaration have the server's tests (`first-entry`) and the walks, but
  no live suite drives them on a screen yet. Worth a live case in the next batch.
