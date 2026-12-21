# What "ready to ship" means for Sila

The bar a release must clear before real companies use it for real shipments (the owner, 21 December 2026).
Infrastructure (hosting, backups, monitoring, keys) is judged apart; this is the product itself. Each area says what
"ready" means and how it is proved. Ready means: no blocking and no major finding open in any area, every minor one
listed, and the proof for each area written down.

## 1. The workflow for every shipment's configuration
Every combination a real import can take sets up the right file and runs to release:
- mode: sea (container, reefer, bulk on a chartered vessel), air, land (from the GCC, through Saudi Arabia, Abdali from
  Iraq), multimodal;
- payment: open account, advance, no commercial value, collection against payment (D/P) or acceptance (D/A), letter of
  credit (sight, deferred, partial shipments), financed (Murabaha, trust receipt);
- transport document: paper bill (to order, to the bank's order, straight), telex release, sea waybill, eBL, air
  waybill, CMR, charter party bill, FIATA multimodal bill;
- every Incoterms 2020 rule, and who books the carriage and insures under it;
- who opens and runs it: the importer, its broker for a client on Sila or off it, a forwarder, line or supplier
  arranging clearance;
- the goods: every agency's goods, mixed lines, two suppliers, GCC and Arab origin, free zones;
- the turns: a document sent back, an amendment, a partial or late shipment, a refusal, a cancellation, a broker or
  supplier replaced, the goods arriving early or late.

Ready: for each, the checklist asks the right documents of the right parties in the right order, every party sees its
step, and the file reaches the filed declaration, the release mark and the delivery order. Proved by the generated
walks (every pair of choices, and every turn, with every party's screen checked at every step) and by hand on Test for
a sample of each family.

## 2. The legal database
Everything Sila asks because of the law comes from its data, and that data is right:
- **the tariff:** every 12-digit line, its description in both languages, duty rate, unit, the agencies it names, its
  KUCAS group, against Kuwait's published tariff;
- **the requirements registry** (`web/src/lib/sila/regulation/`): each requirement's trigger, the document it asks,
  who gives it and when, what follows when it's missing, and the article it rests on, against that article;
- **prohibitions and measures:** the boycott law, the UN goods bans, the food bans and their lifts, anti-dumping
  duties with their producers and dates, each in force on the day it should be;
- **the law corpus** (`web/public/law/`): every instrument that governs a step, its version in force, whether the copy
  is official, every citation on a screen pointing at the provision that says it;
- **circulars and changes:** a new circular reaches the files it touches.

Ready: a sample of tariff lines from every chapter and every agency, every requirement, every measure, checked against
its source with the source named; nothing a screen claims about the law without its provision.

## 3. Customs and the agencies see what they need, for the goods in front of them
For each kind of goods, each agency's desk, and customs, shows the tests and inspections its law sets (PAFN's food groups, PAI and
KUCAS conformity, PAAF's veterinary and plant quarantine, MOH, EPA, CITRA, MOCI), the documents it reads and the
permits that must come first. Customs sees the file before arrival: the checks, the declared values, the signals, the
pack. Decisions stay with the body that owns them, in its own system: Sila records no agency's decision (the owner, 11
December), and records customs' only as the broker reports the filing and the release.

Ready: for a sample of goods per agency, the desk lists exactly what that agency tests and asks, with its law, and
nothing it doesn't; customs' tools show each file's checks and values correctly.

## 4. Values and prices
- the customs value built by the Incoterm (freight and insurance added where the terms leave them out), in KWD at the
  right exchange rate and day, and the duty on it;
- the invoice against the proforma, the credit (UCP 600 Art. 30 tolerances), the packing list and the payment;
- **underpricing and overpricing:** a price far under or over the benchmark for the goods and origin is flagged to
  customs only (a fixed rule on the benchmark, never a guess), with the basis shown; a price right on it raises
  nothing;
- Sila's own fee: three free files, then the fee, charged once, to the right company, shown the same everywhere.

Ready: worked examples per Incoterm and currency match a hand calculation to the fils; benchmark flags fire where they
should and not elsewhere.

## 5. Mechanics and plumbing
Every action works: the screen and the server agree on who may do what; every link opens the right page in the right
state; every e-mail goes once to the right party; signing codes, uploads and the reader, payments, live updates between
parties, PDFs and downloads; two people at once; a double click; a session that ran out; wrong input caught with a clear
message; access between companies refused.

Ready: every command reached from a screen by its party, on Test and in the walks; no action that silently does
nothing.

## 6. Messaging
Notices on screen, e-mails, messages and questions between parties, reminders and deadlines: the right party, at the
right moment, once, saying what happened and what to do, with a link that works, in the reader's language.

Ready: every message the catalogue holds (`docs/build/EMAILS.html`, the notice tables) met at least once in a real
inbox or on a screen, and checked.

## 7. Wording, in English and Arabic
Every screen, e-mail and printed document in both languages: the trade's own names (one name per document), correct
Arabic (agreement, numbers, dates, mixed direction), no English left in Arabic text, no placeholders or raw codes,
nothing promised that the product doesn't do.

Ready: every screen read in both languages at desktop and phone width; no finding above minor.

## 8. Practice and common sense
The right party acts, in the order the trade works; nobody is asked for what they can't have (a GCC certificate for
Chinese goods, an endorsement on a straight bill); Sila never shows itself or a user deciding what customs, an agency,
a bank or a carrier decides; every check is a fixed rule on confirmed fields.

Ready: every step judged against the rule that governs it; differences are findings or owner decisions.

## 9. Volume
Real use at size: a brokerage with 500 open files and 50 people; a file with an invoice of thousands of lines and
hundreds of documents; thousands of notices and messages; long histories. Lists page, sort, search and filter; screens
stay readable and fast (the slowest twentieth of requests under 300 ms at 10 a second, the nightly load test); the
reader copes with long PDFs; e-mails don't flood (digests, limits).

Ready: the load test passes, and every list screen and the busiest file screens are checked by hand at that size.

## 10. Joining, accounts and teams
Registration for each kind of company, its papers, Sila's verification, colleagues, roles and who may sign or change
what, the account page, two-step sign-in, leaving and closing.

Ready: every way in tried with good and bad input, by every kind of company; what each role may do matches the
owner's decisions; nothing done before verification that the rules hold back.

## 11. Records
Each file's history, its Record (PDF), the audit trail, the data left for customs and the screening pilot: complete,
consistent with the screens, kept for the legal period.

Ready: for files of every family, the Record, the filing package and the customs pack agree with the screens field by
field, and carry only confirmed data.

## 12. Dates and time
Kuwait's time zone everywhere, working days and holidays (banks' and official), deadlines counted as the rules count
them, reminders, expiries (papers, credits, links, D/A maturity).

Ready: with the clock moved forward, each deadline, reminder and expiry falls on the day the rule sets, holidays
counted.

## 13. Reference data kept current
The tariff, the bans and their lifts, anti-dumping measures, circulars, holidays (the Hijri ones for each coming year),
exchange rates and price benchmarks: each with its source, the day it was read, and who refreshes it and how often. A
change reaches the open files it touches.

Ready: every dataset in date for the coming year, with its owner named.

## 14. What is switched on at launch
Which features real companies get on Production: the eBL, live payments (Tap) or none, the agency desks (off on
Production today, so no agency sees anything), the reader's providers. Each switch decided by the owner, and Production's
settings exercised once on the local copy (links tied to their party, no test bank, no demo sign-in).

## 15. The reader
How often a field read wrong reaches a check unnoticed: the reference set stays at "no field sure and wrong", every
low-confidence field goes to its sender to confirm, and a long invoice (many pages, thousands of lines) gets onto the
file by a defined way.

## Done by the audit itself (the owner, 21 December: "we are in Kuwait, audit it yourself")
- The whole tariff read in customs' own HS search, and what customs and the agencies published since the last read,
  from a computer in Kuwait (the sites refuse machines abroad).
- The law texts Sila lacks found at their official sources and added to the library; what can't be found is a gap.
- Sila's declaration sheet compared with MicroClear's declaration, field by field.
- The Arabic read as a Kuwaiti trade reader reads it.
The owner still decides what is on at launch and the open findings that need a design or workflow decision.

## How it is proved
- The release run on the commit: every walk, the live suites, the contracts, coverage (automatic).
- The nightly load test (automatic).
- The A to Z audit (`docs/build/AUDIT-PROMPT-TEST-AZ.md`): eight workstreams and a verifier, on Test by hand as every
  party with real inboxes, and on the local copy for volume, the clock, every message and Production's settings; the
  legal database read against its sources; customs and each agency checked goods by goods; values worked by hand.
- One report: per area, ready or not, with what is open.
