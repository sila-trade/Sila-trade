# Manual runs of every shipment configuration (from 15 November 2026)

The owner, 15 November: "I want platform consolidated. I want every shipment configuration run manually."

The audit of 14–15 November (AUDIT-15NOV.md) drove most configurations with scripts and read the screens they kept;
only D/A by air, D/P refused and protested, and the end of a cancelled credit were driven by hand. This plan runs every
configuration by hand.

## Consolidation: where it stands

- The code: every screen's text and decisions come from the shared core. The guards that count what is left are at 0
  (check-wording: no screen holds text of its own; check-facts: 0 in each of its 11 kinds).
- Open: D607 (the owner's answers to D4 and D5), being finished; and whatever these runs find, each fixed at its source
  (the one function that says it or decides it), never on the screen alone.

## How each run is done

- On a local copy of the current code (Postgres, Keycloak, the server, the live web build). Test runs the old code and
  nothing is released until the owner says.
- Driven by hand: one action at a time, as each party in turn, signed in as that party. Each click is decided from what
  the screen says; no script decides the path. Documents go in as PDFs from the packs, read by the reader, and their
  fields confirmed or corrected as a sender would.
- Beyond the plain path, on each screen: the other buttons a user could press, going back, a wrong entry, a document in
  the wrong slot.
- Read: every screen in English; each party's screen in Arabic on a phone at each new state; every e-mail.
- Logged in MANUAL-RUNS-LOG.md: per run, every action and what the screen showed, and the findings (M1, M2, ...).
  Minor ones (plumbing, wording, layout) are fixed at their source with a test; major ones (who acts, when, order, a
  new step or field, money, title, the declaration, another body's decision) go to the owner.
- A short report after each run.

## The configurations

Every payment with every transport document it can travel with; every other choice (Incoterms rule, goods and the
agencies they bring, origin, port, who books the carriage, how the broker is chosen, supplier on Sila or new by link,
documents sent on automatically or held) spread so that each value is used at least once.

| # | Payment | Transport document | Other choices |
|---|---|---|---|
| 1 | Open account | Sea, paper bill | CFR Shuwaikh, lamps (KUCAS), China, supplier books with its line, broker signed at opening |
| 2 | Open account | Sea, paper bill, telex release | FOB, biscuits (PAFN), Egyptian goods from Jebel Ali, importer's forwarder books, broker chosen later |
| 3 | Open account | Sea waybill | CIF Doha, tomatoes (PAFN, plant quarantine), supplier new by link, a brokerage new to Sila invited |
| 4 | Open account | Straight eBL | CIP, routers (KUCAS, CITRA), broker named by the line's agent |
| 5 | Open account | Air, house air waybill | FCA, lipstick (Ministry of Health), the forwarder names the broker |
| 6 | Open account | Road, CMR | DAP Nuwaiseeb, beef (PAFN, halal), Saudi maker, the supplier names the broker |
| 7 | Open account | Bulk, charter party bill | FOB Shuaiba, rice |
| 8 | Open account | Multimodal, sea and road via Dammam | CPT Salmi |
| 9 | Advance | Sea, paper bill | CFR; the transfer to another account, then put right |
| 10 | Advance | Straight eBL | DAP |
| 11 | Advance | Air | EXW, importer books itself |
| 12 | Advance | Road | From Iraq through Abdali, supplier new by link |
| 13 | Letter of credit | Sea, paper bill to the bank's order | CIF, mixed goods (three agencies), shipping guarantee, then originals to the agent |
| 14 | Letter of credit, own terms | Sea, paper bill | FOB; its own period, "about", insurance cover, an inspection certificate, available with the seller's bank; broker by API |
| 15 | Letter of credit, eUCP | eBL | CFR |
| 16 | Letter of credit | Air, consigned to the bank | CPT |
| 17 | Letter of credit | Road, CMR | DAP, Saudi maker |
| 18 | Letter of credit | Bulk, charter party bill | FOB |
| 19 | Letter of credit | Sea, paper bill | Murabaha; a trust receipt on a second file |
| 20 | D/P | Sea, paper bill | FAS, paid |
| 21 | D/P | eBL | DPU |
| 22 | D/P | Air, consigned to the collecting bank | DDP |
| 23 | D/P | Road | |
| 24 | D/A | Sea, paper bill | Accepted, paid at maturity |
| 25 | D/A | eBL | |
| 26 | D/A | Air | Run by hand on 15 November; again after D607 |
| 27 | D/A | Road | |
| 28 | No commercial value | Air | Goods returned after repair (exempt) |
| 29 | No commercial value | Air | Samples (exempt up to SAR 5,000) |

## The exceptions

Each on a file of its own, walked through by hand; several on one file where they don't exclude each other.

| # | Exceptions |
|---|---|
| E1 | Corrections: a document sent back by the importer, by the broker, every document; a corrected version; a document in the wrong slot; an invoice that differs from the proforma; origin corrected; the broker changes a code |
| E2 | Declining: the supplier, the line, the agent, the forwarder, a bank (a credit, a collection); the broker declines the appointment, quits, or its appointment is ended |
| E3 | Customs: asks for a document, asks again, an answer in words, a follow-up question; the release |
| E4 | Agencies: review, a test, a ban, the ban lifted, a file cancelled under a ban, an exemption, a certificate asked of the supplier |
| E5 | Credit: discrepancies refused, waived, not waived and returned, waiver declined, refused twice; presented late, short, as is, corrected for the bank; amendment declined, rejected, accepted; credit cancelled or kept |
| E6 | Collection endings: unpaid and held, lapsed, delivered, returned, protested, released free of payment, held then returned, refused again; the draft dishonoured; originals short; maturity differs |
| E7 | Title: shipping guarantee, trust receipt, eBL hand-over and surrender, telex release, originals by courier |
| E8 | Cancelling: deleted untouched, cancelled at opening, after sharing, after the declaration is drafted, after arrival, with an eBL issued |
| E9 | Changing the file: goods, payment, Incoterms rule, bill form, broker, dates, mode |
| E10 | Several parties: two suppliers, two invoices, a shared container, the supplier's forwarder handing documents on |
| E11 | Companies and people: supplier suspended or removed, a person leaves, a licence lapses, a monitoring match, verification refused, the bank's people changed |
| E12 | Timing: a bank late, the importer late to pay, arrival moves, reminders, a file opened after shipping or after arrival, the broker named after the documents, at arrival or after release |

Outside a file, once each in English and Arabic and at phone width: sign-up and sign-in, the company's verification,
team, settings, partners, the library, look-up, the document verification page, customs' tools, the agencies' desk,
the admin pages, the public site.

## Time

About 40 files and the outside screens, at two to three hours each by hand: about 100 hours, four to five days of
continuous work. Order: D607 finished and committed; the local copy up; run 1; then in the order above.
